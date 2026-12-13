# Rust 编辑器语法高亮与基础补全 — 实施计划

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 把 RustRunner 的纯 textarea 替换为 CodeMirror 6，获得 Rust 语法高亮、基础自动补全，并保留全部现有功能。

**Architecture:** 新增独立模块 `rust-editor.js` 封装全部 CodeMirror 逻辑（懒加载、补全源、明暗主题同步），`RustRunner.vue` 通过动态 `import()` 加载它并通过一个小接口交互；加载失败时降级为原有 textarea。补全 = 关键字/类型/宏列表 + 文档中已出现的标识符 + 少量片段。

**Tech Stack:** VuePress 1 (Vue 2, webpack 4)、CodeMirror 6、Playwright 浏览器验收。

**工作目录：** `/tmp/bertking-category-update`（main 分支，起点 commit ec19480f，工作树干净）。部署用 gh-pages 工作树 `/tmp/bertking-pages-release`。

**验收脚本约定**（沿用现有 `scripts/editor-smoke.cjs` 风格）：
- `PLAYWRIGHT_MODULE`：Playwright 包路径，本机为 `/Users/bertking/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright`
- `BLOG_URL`：站点地址（本地默认 `http://127.0.0.1:4187`）
- `BROWSER_PROXY=http://127.0.0.1:7892`：浏览器需要代理访问外网时传入
- `LIVE=1`：走真实 Playground API，否则拦截 `https://play.rust-lang.org/execute` 返回桩数据

---

### Task 1: 编写验收脚本（先红）

**Files:**
- Create: `my-blog/scripts/editor-highlight-smoke.cjs`

- [ ] **Step 1: 创建 `my-blog/scripts/editor-highlight-smoke.cjs`，完整内容如下**

```js
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright')
const assert = require('node:assert/strict')
const base = process.env.BLOG_URL || 'http://127.0.0.1:4187'
const LIVE = process.env.LIVE === '1'
let runMode = 'ok'
const RUN_RESPONSES = {
  ok: { success: true, stdout: 'hello from highlight smoke\n', stderr: '' },
  err: { success: false, stdout: '', stderr: 'error[E0308]: mismatched types\n' },
}
;(async () => {
  const browser = await chromium.launch({
    executablePath: process.env.BROWSER_EXECUTABLE || undefined,
    headless: true,
    ...(process.env.BROWSER_PROXY
      ? { proxy: { server: process.env.BROWSER_PROXY, bypass: 'localhost,127.0.0.1' } }
      : {}),
  })
  try {
    const page = await browser.newPage({ viewport: { width: 1440, height: 1000 } })
    const errors = []
    page.on('pageerror', (e) => errors.push(e.message))
    if (!LIVE) {
      await page.route('https://play.rust-lang.org/execute', (route) =>
        route.fulfill({
          status: 200,
          contentType: 'application/json',
          body: JSON.stringify(RUN_RESPONSES[runMode]),
        })
      )
    }
    await page.goto(base + '/playground/?test=' + Date.now())
    await page.locator('.cm-editor').waitFor({ timeout: 20000 })

    // 1. 语法高亮：关键字与字符串 token
    assert.ok((await page.locator('.cm-editor .tok-keyword').count()) > 0, 'keyword tokens present')
    assert.ok((await page.locator('.cm-editor .tok-string').count()) > 0, 'string tokens present')

    // 2. 输入触发补全
    const editor = page.getByRole('textbox', { name: 'Rust 源代码' })
    await editor.click()
    await editor.press('Meta+a')
    await page.keyboard.type('pri')
    const tooltip = page.locator('.cm-tooltip-autocomplete')
    await tooltip.waitFor({ timeout: 5000 })
    assert.ok((await tooltip.innerText()).includes('println!'), 'completion offers println!')
    await page.keyboard.press('Enter')
    assert.ok((await editor.inputValue()).includes('println!'), 'completion inserted')

    // 3. Ctrl+Space 显式补全，Esc 关闭
    await editor.click()
    await editor.press('Meta+a')
    await page.keyboard.type('let x = 1')
    await page.keyboard.press('Control+Space')
    await tooltip.waitFor({ timeout: 5000 })
    await page.keyboard.press('Escape')
    await tooltip.waitFor({ state: 'hidden', timeout: 5000 })

    // 4. 运行成功（本地用桩响应）
    runMode = 'ok'
    await editor.click()
    await editor.press('Meta+a')
    await page.keyboard.insertText('fn main() { let name = "Rust"; println!("Hello, {name}!"); }')
    await page.getByRole('button', { name: '▶ 运行', exact: true }).click()
    await page.getByRole('status').filter({ hasText: '执行成功' }).waitFor({ timeout: LIVE ? 60000 : 5000 })
    assert.ok((await page.locator('.runner-result').innerText()).includes('hello from highlight smoke'))

    // 5. 编译错误（本地用桩响应），Control+Enter 运行
    runMode = 'err'
    await editor.click()
    await editor.press('Meta+a')
    await page.keyboard.insertText('fn main() { let x: i32 = "s"; }')
    await page.keyboard.press('Control+Enter')
    await page.getByRole('status').filter({ hasText: '编译或运行失败' }).waitFor({ timeout: LIVE ? 60000 : 5000 })
    assert.ok((await page.locator('.runner-result').innerText()).includes('E0308'))

    // 6. 草稿持久化
    await editor.click()
    await editor.press('Meta+a')
    await page.keyboard.insertText('// highlight-smoke draft marker\n')
    await page.waitForTimeout(400)
    await page.reload()
    await page.locator('.cm-editor').waitFor({ timeout: 20000 })
    assert.ok(
      (await page.getByRole('textbox', { name: 'Rust 源代码' }).inputValue()).includes(
        'highlight-smoke draft marker'
      ),
      'draft survives reload'
    )

    // 7. 明暗模式跟随
    await page.evaluate(() => document.documentElement.setAttribute('data-mode', 'dark'))
    await page.waitForFunction(
      () => getComputedStyle(document.querySelector('.cm-editor')).backgroundColor === 'rgb(18, 23, 21)',
      { timeout: 5000 }
    )
    await page.evaluate(() => document.documentElement.removeAttribute('data-mode'))
    await page.waitForFunction(
      () => getComputedStyle(document.querySelector('.cm-editor')).backgroundColor === 'rgb(255, 251, 250)',
      { timeout: 5000 }
    )

    // 8. 移动端
    await page.setViewportSize({ width: 375, height: 667 })
    await page.goto(base + '/playground/?m=1')
    await page.locator('.cm-editor').waitFor({ timeout: 20000 })
    const overflow = await page.evaluate(() => document.scrollingElement.scrollWidth - window.innerWidth)
    assert.ok(overflow <= 1, 'no horizontal overflow, got ' + overflow)

    assert.deepEqual(errors, [], 'no page errors: ' + errors.join(' | '))
    console.log('PASS editor-highlight-smoke (highlight, completion, mocked run, drafts, mode sync, mobile)')
  } finally {
    await browser.close()
  }
})().catch((err) => {
  console.error('FAIL', err.message)
  process.exit(1)
})
```

- [ ] **Step 2: 确认本地可跑，验证当前是「红」**

当前构建产物还没有 CodeMirror，脚本应在第 1 步就失败：

```bash
cd /tmp/bertking-category-update/my-blog
ls blog/.vuepress/dist/assets/js/ | head   # 若无 dist，先跳过本步，Task 6 构建后再跑
(cd blog/.vuepress/dist && python3 -m http.server 4187 >/tmp/bertking-serve.log 2>&1 &) || true
PLAYWRIGHT_MODULE=/Users/bertking/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright \
  BLOG_URL=http://127.0.0.1:4187 node scripts/editor-highlight-smoke.cjs
```

Expected: 输出 `FAIL`（找不到 `.cm-editor`，等待超时或断言失败），退出码 1。

- [ ] **Step 3: 提交测试脚本**

```bash
cd /tmp/bertking-category-update && git add my-blog/scripts/editor-highlight-smoke.cjs && git commit -m "Add browser smoke test for Rust editor highlighting and completion

Co-Authored-By: Claude Code <noreply@anthropic.com>"
```

---

### Task 2: 安装 CodeMirror 依赖

**Files:**
- Modify: `my-blog/package.json`（npm 自动写入）
- Modify: `my-blog/package-lock.json`（npm 自动更新）

- [ ] **Step 1: 安装依赖**

```bash
cd /tmp/bertking-category-update/my-blog
npm install --save-dev \
  codemirror@^6 \
  @codemirror/view@^6 @codemirror/state@^6 @codemirror/commands@^6 \
  @codemirror/language@^6 @codemirror/autocomplete@^6 @codemirror/lang-rust@^6 \
  @codemirror/theme-one-dark@^6 @lezer/highlight@^1
```

若因网络失败，重试：`HTTPS_PROXY=http://127.0.0.1:7892 npm install --save-dev ...`

- [ ] **Step 2: 验证**

```bash
node -e "const p=require('./package.json').devDependencies; for (const k of ['codemirror','@codemirror/view','@codemirror/state','@codemirror/commands','@codemirror/language','@codemirror/autocomplete','@codemirror/lang-rust','@codemirror/theme-one-dark','@lezer/highlight']) if(!p[k]) throw new Error('missing '+k); console.log('deps ok')"
ls node_modules/@codemirror/lang-rust/dist/index.cjs   # 确认 CJS 构建存在
```

Expected: `deps ok`，且 `index.cjs` 存在。

- [ ] **Step 3: 提交**

```bash
cd /tmp/bertking-category-update && git add my-blog/package.json my-blog/package-lock.json && git commit -m "Add CodeMirror 6 dependencies for Rust editor

Co-Authored-By: Claude Code <noreply@anthropic.com>"
```

---

### Task 3: 创建 rust-editor.js 模块

**Files:**
- Create: `my-blog/blog/.vuepress/theme/components/rust-editor.js`

- [ ] **Step 1: 创建文件，完整内容如下**

```js
// CodeMirror 6 集成模块：Rust 语法高亮 + 基础自动补全 + 明暗主题跟随。
// 由 RustRunner.vue 通过动态 import() 懒加载，只有含 Rust 代码块的页面
// 和 playground 页才下载该 chunk。
import { basicSetup } from 'codemirror'
import { EditorState, Compartment } from '@codemirror/state'
import { EditorView, keymap } from '@codemirror/view'
import { indentWithTab } from '@codemirror/commands'
import { rust } from '@codemirror/lang-rust'
import { autocompletion, snippet } from '@codemirror/autocomplete'
import { syntaxHighlighting, HighlightStyle } from '@codemirror/language'
import { tags } from '@lezer/highlight'
import { oneDark } from '@codemirror/theme-one-dark'

const RUST_KEYWORDS = [
  'as', 'async', 'await', 'break', 'const', 'continue', 'crate', 'dyn', 'else',
  'enum', 'extern', 'fn', 'for', 'if', 'impl', 'in', 'let', 'loop', 'match',
  'mod', 'move', 'mut', 'pub', 'ref', 'return', 'self', 'Self', 'static',
  'struct', 'super', 'trait', 'type', 'unsafe', 'use', 'where', 'while',
]
const RUST_TYPES = [
  'bool', 'char', 'f32', 'f64', 'i8', 'i16', 'i32', 'i64', 'i128', 'isize',
  'str', 'u8', 'u16', 'u32', 'u64', 'u128', 'usize',
  'String', 'Vec', 'Option', 'Result', 'Box', 'HashMap', 'Iterator',
]
const RUST_VALUES = ['true', 'false', 'Some', 'None', 'Ok', 'Err']
const RUST_MACROS = [
  'println!', 'print!', 'eprintln!', 'format!', 'vec!', 'panic!',
  'assert!', 'assert_eq!', 'assert_ne!', 'write!', 'writeln!',
  'todo!', 'unimplemented!', 'unreachable!', 'dbg!', 'matches!',
]
const SNIPPETS = [
  snippet('fn main() {\n\t${}\n}', 'fn main() { … }', 'snippet'),
  snippet('for ${x} in ${iter} {\n\t${}\n}', 'for … in …', 'snippet'),
  snippet('println!("${}")', 'println!(…)', 'snippet'),
  snippet('let ${name} = ${value};', 'let binding', 'snippet'),
]
const IDENT_RE = /[A-Za-z_][A-Za-z0-9_]*/g
const WORD_RE = /[\w!]*/

// 浅色模式语法配色（取自站点暖色系：accent #b14970 / muted #8a6b72 / ink #443034）
const lightHighlight = HighlightStyle.define([
  { tag: [tags.keyword, tags.modifier, tags.operatorKeyword, tags.definitionKeyword, tags.moduleKeyword, tags.controlKeyword, tags.self], color: '#7a3c8f' },
  { tag: [tags.typeName, tags.className, tags.enumName, tags.structName, tags.namespace], color: '#8a4b12' },
  { tag: [tags.function(tags.variableName)], color: '#3f5fa8' },
  { tag: [tags.propertyName, tags.attributeName], color: '#9a5b1d' },
  { tag: [tags.string, tags.special(tags.string)], color: '#2f7d4f' },
  { tag: [tags.number, tags.bool], color: '#b14970' },
  { tag: [tags.comment], color: '#8a6b72', fontStyle: 'italic' },
  { tag: [tags.macroName], color: '#a03a5f' },
  { tag: [tags.operator], color: '#443034' },
  { tag: [tags.punctuation], color: '#8a6b72' },
])

// 编辑器外观：背景/前景色来自站点 CSS 变量（--rust-editor-bg / --rust-editor-ink，
// 在 index.css 中按 data-mode 定义），放在模式主题之后以覆盖其背景色。
const baseChrome = EditorView.theme({
  '&': {
    height: '100%',
    backgroundColor: 'var(--rust-editor-bg)',
    color: 'var(--rust-editor-ink)',
  },
  '&.cm-focused': { outline: 'none' },
  '.cm-content': {
    fontFamily: 'ui-monospace, SFMono-Regular, Consolas, monospace',
    fontSize: 'var(--runner-font-size, 16px)',
    lineHeight: '1.8',
    padding: '20px',
    caretColor: 'var(--accent)',
  },
  '.cm-cursor': { borderLeftColor: 'var(--accent)' },
  '.cm-selectionBackground, &.cm-focused .cm-selectionBackground': { background: 'var(--soft)' },
  '.cm-activeLine': { backgroundColor: 'transparent' },
  '.cm-gutters': { display: 'none' },
  '.cm-scroller': { overflow: 'auto' },
})

// 暗色模式下补全弹窗等浮层的配色
const darkChrome = EditorView.theme({
  '.cm-tooltip': {
    backgroundColor: '#2b3330',
    border: '1px solid var(--line)',
    color: '#eeeee6',
  },
  '.cm-tooltip-autocomplete ul li[aria-selected]': {
    backgroundColor: 'var(--soft)',
    color: '#eeeee6',
  },
  '.cm-panels': { backgroundColor: '#2b3330', color: '#eeeee6' },
})

const modeCompartment = new Compartment()

function isDarkMode() {
  return document.documentElement.getAttribute('data-mode') === 'dark'
}

function modeExtensions(dark) {
  return dark
    ? [oneDark, darkChrome]
    : [syntaxHighlighting(lightHighlight)]
}

// 监听 <html data-mode> 变化，返回解除监听的函数
function watchMode(callback) {
  const el = document.documentElement
  const read = () => callback(el.getAttribute('data-mode') === 'dark')
  read()
  const observer = new MutationObserver(read)
  observer.observe(el, { attributes: true, attributeFilter: ['data-mode'] })
  return () => observer.disconnect()
}

function completionSource(context) {
  const word = context.matchBefore(WORD_RE)
  if (!word || (word.from === word.to && !context.explicit)) return null
  const input = word.text
  const use = (label) => !input || label.startsWith(input)
  const options = []

  for (const s of SNIPPETS) if (use(s.label)) options.push(s)

  if (input.endsWith('!')) {
    for (const label of RUST_MACROS) if (use(label)) options.push({ label, type: 'macro' })
  } else {
    const builtins = [
      ...RUST_KEYWORDS.map((label) => ({ label, type: 'keyword' })),
      ...RUST_TYPES.map((label) => ({ label, type: 'type' })),
      ...RUST_VALUES.map((label) => ({ label, type: 'constant' })),
      ...RUST_MACROS.map((label) => ({ label, type: 'macro' })),
    ]
    for (const item of builtins) if (use(item.label)) options.push(item)
  }

  // 文档中已出现过的标识符（长度 >= 2），作为局部补全
  const builtinNames = new Set(
    [...RUST_KEYWORDS, ...RUST_TYPES, ...RUST_VALUES, ...RUST_MACROS].map((s) => s.replace(/!$/, ''))
  )
  const seen = new Set(builtinNames)
  for (const m of context.state.doc.toString().matchAll(IDENT_RE)) {
    const name = m[0]
    if (name.length >= 2 && !seen.has(name)) {
      seen.add(name)
      if (use(name)) options.push({ label: name, type: 'variable' })
    }
  }

  if (!options.length) return null
  return { from: word.from, options, validFor: WORD_RE }
}

/**
 * 在 container 中挂载 Rust 编辑器。
 * @param {object} options
 * @param {HTMLElement} options.container
 * @param {string} options.initialCode
 * @param {string} options.ariaLabel
 * @param {(code: string) => void} options.onDocChange
 * @param {() => void} options.onRun
 * @returns {{ setCode(code: string): void, focus(): void, destroy(): void }}
 */
export function createRustEditor({ container, initialCode, ariaLabel, onDocChange, onRun }) {
  const updateListener = EditorView.updateListener.of((update) => {
    if (update.docChanged) onDocChange(update.state.doc.toString())
  })

  const view = new EditorView({
    parent: container,
    state: EditorState.create({
      doc: initialCode,
      extensions: [
        basicSetup,
        EditorView.contentAttributes.of({
          role: 'textbox',
          'aria-multiline': 'true',
          'aria-label': ariaLabel,
          spellcheck: 'false',
          autocapitalize: 'off',
          autocorrect: 'off',
        }),
        rust(),
        keymap.of([
          { key: 'Mod-Enter', run: () => { onRun(); return true } },
          { key: 'Ctrl-Enter', run: () => { onRun(); return true } },
          indentWithTab,
        ]),
        autocompletion({ override: [completionSource], maxRenderedOptions: 40 }),
        updateListener,
        modeCompartment.of(modeExtensions(isDarkMode())),
        baseChrome,
      ],
    }),
  })

  const stopWatching = watchMode((dark) => {
    view.dispatch({ effects: modeCompartment.reconfigure(modeExtensions(dark)) })
  })

  return {
    setCode(code) {
      if (code !== view.state.doc.toString()) {
        view.dispatch({ changes: { from: 0, to: view.state.doc.length, insert: code } })
      }
    },
    focus() {
      view.focus()
    },
    destroy() {
      stopWatching()
      view.destroy()
    },
  }
}
```

- [ ] **Step 2: 提交**

```bash
cd /tmp/bertking-category-update && git add my-blog/blog/.vuepress/theme/components/rust-editor.js && git commit -m "Add CodeMirror-based Rust editor module with highlighting and completion

Co-Authored-By: Claude Code <noreply@anthropic.com>"
```

---

### Task 4: 集成 RustRunner.vue

**Files:**
- Modify: `my-blog/blog/.vuepress/theme/components/RustRunner.vue`

- [ ] **Step 1: 替换模板中的 textarea（原第 81-92 行）为以下内容**

原内容：

```html
    <textarea
      ref="editor"
      class="rust-source"
      v-model="code"
      :aria-label="t('Rust 源代码', 'Rust source code')"
      spellcheck="false"
      autocapitalize="off"
      autocomplete="off"
      autocorrect="off"
      :style="{ fontSize: fontSize + 'px', height: editorHeight + 'px' }"
      @keydown="onKeydown"
    ></textarea>
```

替换为：

```html
    <div
      v-if="!editorFailed"
      ref="editor"
      class="rust-source rust-editor-host"
      :style="{ '--runner-font-size': fontSize + 'px', height: editorHeight + 'px' }"
    >
      <div v-if="!editor" class="runner-loading">
        {{ t('正在加载编辑器…', 'Loading editor…') }}
      </div>
    </div>
    <textarea
      v-else
      ref="editor"
      class="rust-source"
      v-model="code"
      :aria-label="t('Rust 源代码', 'Rust source code')"
      spellcheck="false"
      autocapitalize="off"
      autocomplete="off"
      autocorrect="off"
      :style="{ fontSize: fontSize + 'px', height: editorHeight + 'px' }"
      @keydown="onKeydown"
    ></textarea>
```

- [ ] **Step 2: data() 增加两个字段**

在 `data()` 的 return 对象中，`code: this.initialCode,` 之后加入：

```js
      editor: null,
      editorFailed: false,
```

- [ ] **Step 3: mounted() 末尾增加编辑器初始化**

在 `mounted()` 中现有 ResizeObserver 代码块之后加入：

```js
    this.initEditor()
```

- [ ] **Step 4: beforeDestroy() 增加清理**

在 `beforeDestroy()` 开头加入：

```js
    this._destroyed = true
    if (this.editor) this.editor.destroy()
```

- [ ] **Step 5: load() 末尾同步编辑器内容**

在 `load()` 方法的 `try { ... } catch (_) {}` 块之后加入：

```js
    if (this.editor) this.editor.setCode(this.code)
```

- [ ] **Step 6: reset() 同步编辑器内容**

`reset()` 方法中 `this.code = this.initialCode` 之后加入：

```js
    if (this.editor) this.editor.setCode(this.code)
```

- [ ] **Step 7: copy() 的失败回退路径改用编辑器焦点**

把 `copy()` 的 catch 块：

```js
      } catch (_) {
        this.$refs.editor.focus()
        this.$refs.editor.select()
      }
```

替换为：

```js
      } catch (_) {
        if (this.editor) this.editor.focus()
        else {
          this.$refs.editor.focus()
          this.$refs.editor.select()
        }
      }
```

- [ ] **Step 8: 新增 initEditor 方法**

在 `methods` 中 `onKeydown` 之前加入：

```js
    async initEditor() {
      try {
        const mod = await import(/* webpackChunkName: 'rust-editor' */ './rust-editor.js')
        if (this._destroyed || this.editorFailed) return
        this.$refs.editor.innerHTML = ''
        this.editor = await mod.createRustEditor({
          container: this.$refs.editor,
          initialCode: this.code,
          ariaLabel: this.t('Rust 源代码', 'Rust source code'),
          onDocChange: (code) => {
            this.code = code
          },
          onRun: () => this.run(),
        })
      } catch (err) {
        console.warn('Rust editor failed to load, falling back to plain textarea.', err)
        this.editorFailed = true
        if (this.resizeObserver) {
          this.resizeObserver.disconnect()
          this.resizeObserver.observe(this.$refs.editor)
        }
      }
    },
```

- [ ] **Step 9: 提交**

```bash
cd /tmp/bertking-category-update && git add my-blog/blog/.vuepress/theme/components/RustRunner.vue && git commit -m "Integrate CodeMirror editor into RustRunner with textarea fallback

Co-Authored-By: Claude Code <noreply@anthropic.com>"
```

---

### Task 5: 样式

**Files:**
- Modify: `my-blog/blog/.vuepress/theme/styles/index.css`

- [ ] **Step 1: 在文件末尾追加以下规则**

```css
/* CodeMirror 挂载容器与明暗变量 */
.rust-editor-host {
  position: relative;
  overflow: hidden;
  padding: 0;
  background: transparent;
  color: inherit;
}
.rust-editor-host .cm-editor {
  height: 100%;
}
.runner-loading {
  padding: 20px;
  color: var(--muted);
  font: 13px/1.8 ui-monospace, SFMono-Regular, Consolas, monospace;
}
.rust-runner {
  --rust-editor-bg: var(--surface);
  --rust-editor-ink: var(--ink);
}
:root[data-mode='dark'] .rust-runner {
  --rust-editor-bg: var(--code);
  --rust-editor-ink: #e8eae7;
}
```

- [ ] **Step 2: 提交**

```bash
cd /tmp/bertking-category-update && git add my-blog/blog/.vuepress/theme/styles/index.css && git commit -m "Style CodeMirror host and per-mode editor colors

Co-Authored-By: Claude Code <noreply@anthropic.com>"
```

---

### Task 6: 构建与 chunk 验证

- [ ] **Step 1: 构建**

```bash
cd /tmp/bertking-category-update/my-blog && npm run build 2>&1 | tail -15
```

Expected: `✔ Generated static files in .vuepress/dist`（或等价成功输出），无编译错误。

- [ ] **Step 2: 验证懒加载 chunk 与主包**

```bash
ls blog/.vuepress/dist/assets/js/ | grep rust-editor
grep -c 'rust-editor' blog/.vuepress/dist/assets/js/app.*.js || true
```

Expected: 存在 `rust-editor.<hash>.js`；`app.*.js` 中只有动态 import 的引用（`grep -c` 有少量命中属正常，不应包含完整高亮逻辑）。

- [ ] **Step 3: 本地起服务并快速人工检查**

```bash
cd /tmp/bertking-category-update/my-blog/blog/.vuepress/dist && python3 -m http.server 4187 >/tmp/bertking-serve.log 2>&1 &
curl -s -o /dev/null -w '%{http_code}\n' http://127.0.0.1:4187/playground/
```

Expected: `200`。

---

### Task 7: 运行验收脚本并修复问题

- [ ] **Step 1: 运行新脚本（本地桩模式）**

```bash
cd /tmp/bertking-category-update/my-blog
PLAYWRIGHT_MODULE=/Users/bertking/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright \
  BLOG_URL=http://127.0.0.1:4187 node scripts/editor-highlight-smoke.cjs
```

Expected: `PASS editor-highlight-smoke (...)`

若失败，按失败断言排查（常见点：`.tok-*` class 名、补全弹窗时序、`--rust-editor-bg` 计算色值），修复后重跑。

- [ ] **Step 2: 运行既有 editor-smoke.cjs（真实 Playground API）**

```bash
PLAYWRIGHT_MODULE=/Users/bertking/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright \
  BLOG_URL=http://127.0.0.1:4187 \
  BROWSER_PROXY=http://127.0.0.1:7892 node scripts/editor-smoke.cjs
```

Expected: 全部通过（真实编译执行）。注意：`editor.inputValue()` 对 contenteditable 返回 innerText；若「reload 后草稿相等」断言因行尾空白失败，把该断言改为两边 `.trim()` 后比较，并提交这个微调。

- [ ] **Step 3: 文章内代码块验证**

先找一个含 Rust 代码块的文章并确认其本地 URL：

```bash
grep -rl '```rust' blog/_posts blog/_rust blog/_essays blog/_interview blog/_mobile blog/_servers blog/_webs blog/_database 2>/dev/null | head -3
```

对找到的文章，按其 dist 中的目录结构确认 URL（例如 `blog/_rust/foo.md` → `http://127.0.0.1:4187/rust/foo/`，以 dist 里实际生成的 html 为准），然后用浏览器打开检查：`.rust-runner` 内出现 `.cm-editor` 且有 `.tok-*` 高亮；同页其他语言代码块仍是普通 `pre` 不受影响。确认后把该 URL 记入 commit message 或注释即可。

- [ ] **Step 4: 提交测试过程中的修复（如有）**

```bash
cd /tmp/bertking-category-update && git add -A && git commit -m "Fix issues found by browser smoke tests

Co-Authored-By: Claude Code <noreply@anthropic.com>" || true
```

---

### Task 8: 部署与线上验证

- [ ] **Step 1: 推送 main（源码）**

```bash
cd /tmp/bertking-category-update && git push origin main
```

- [ ] **Step 2: 发布 gh-pages**

若 `/tmp/bertking-pages-release` 不存在，先：`git clone -b gh-pages https://github.com/Bert-King/BertKingBlog.git /tmp/bertking-pages-release`

```bash
rsync -a --delete --exclude=.git /tmp/bertking-category-update/my-blog/blog/.vuepress/dist/ /tmp/bertking-pages-release/
cd /tmp/bertking-pages-release && git add -A && git commit -m "Add Rust editor syntax highlighting and completion" && git push
```

- [ ] **Step 3: 等待 Pages 部署**

```bash
HTTPS_PROXY=http://127.0.0.1:7892 /Users/bertking/.local/bin/gh run list --repo Bert-King/BertKingBlog --limit 1 --json databaseId,status,headSha
```

若 status 为 queued/in_progress：`HTTPS_PROXY=http://127.0.0.1:7892 /Users/bertking/.local/bin/gh run watch <databaseId> --repo Bert-King/BertKingBlog --interval 10 --exit-status`，直到成功。

- [ ] **Step 4: 线上桩模式验收**

```bash
cd /tmp/bertking-category-update/my-blog
PLAYWRIGHT_MODULE=/Users/bertking/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright \
  BLOG_URL=https://bertking.top \
  BROWSER_PROXY=http://127.0.0.1:7892 node scripts/editor-highlight-smoke.cjs
```

- [ ] **Step 5: 线上真实运行验收**

```bash
PLAYWRIGHT_MODULE=/Users/bertking/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright \
  BLOG_URL=https://bertking.top LIVE=1 \
  BROWSER_PROXY=http://127.0.0.1:7892 node scripts/editor-highlight-smoke.cjs
```

Expected: 两个脚本均 PASS（LIVE 模式真实调用 Rust Playground）。

- [ ] **Step 6: 收尾**

杀掉本地 http.server（`pkill -f 'http.server 4187'`），确认 `/tmp/bertking-category-update` 工作树干净。

---

## 兼容性退路（仅当 Task 6 构建报错时启用）

若 webpack 4 在打包 CM6 时报 `SyntaxError: Unexpected token`（指向 `node_modules/@codemirror/*`）：这些包发布的是 ES2015+ 语法的 CJS，需要 babel 转译。在 `my-blog/scripts/vuepress.js` 中给 spawn 的 vuepress 命令追加参数 `--no-cache` 无效的情况下，改用以下方式：在该脚本顶部把 `process.env` 保持不变，并修改 `require.resolve('vuepress/cli.js')` 调用前注入：

```js
process.env.VUEPRESS_TRANSPILE = (process.env.VUEPRESS_TRANSPILE || '') + ',@codemirror,@lezer'
```

并在 `my-blog/blog/.vuepress/config.js`（若不存在则创建）中导出：

```js
module.exports = {
  chainWebpack(config) {
    const deps = (process.env.VUEPRESS_TRANSPILE || '').split(',').filter(Boolean)
    if (deps.length) config.resolve.extensions // 触发配置对象创建
    config.module
      .rule('js')
      .include.add(/node_modules[\\/]@codemirror/)
      .add(/node_modules[\\/]@lezer/)
      .end()
  },
}
```

实际以构建报错信息为准调整；此退路仅在有报错时启用，正常情况下不创建 `config.js`。
