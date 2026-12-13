// CodeMirror 6 集成模块：Rust 语法高亮 + 基础自动补全 + 明暗主题跟随。
// 由 RustRunner.vue 通过动态 import() 懒加载，只有含 Rust 代码块的页面
// 和 playground 页才下载该 chunk。
import { basicSetup } from 'codemirror'
import { EditorState, Compartment } from '@codemirror/state'
import { EditorView, keymap } from '@codemirror/view'
import { indentWithTab } from '@codemirror/commands'
import { rust } from '@codemirror/lang-rust'
import { autocompletion, snippetCompletion } from '@codemirror/autocomplete'
import { syntaxHighlighting, HighlightStyle } from '@codemirror/language'
import { tags } from '@lezer/highlight'
import { oneDarkHighlightStyle } from '@codemirror/theme-one-dark'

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
  snippetCompletion('fn main() {\n\t${}\n}', { label: 'fn main() { … }', detail: 'snippet', type: 'snippet' }),
  snippetCompletion('for ${x} in ${iter} {\n\t${}\n}', { label: 'for … in …', detail: 'snippet', type: 'snippet' }),
  snippetCompletion('println!("${}")', { label: 'println!(…)', detail: 'snippet', type: 'snippet' }),
  snippetCompletion('let ${name} = ${value};', { label: 'let binding', detail: 'snippet', type: 'snippet' }),
]
const IDENT_RE = /[A-Za-z_][A-Za-z0-9_]*/g
const WORD_RE = /[\w!]*/

// 浅色模式语法配色（取自站点暖色系：accent #b14970 / muted #8a6b72 / ink #443034）。
// 使用静态 tok-* 类名：DOM 可读、验收脚本可稳定断言。
const lightHighlight = HighlightStyle.define([
  { tag: [tags.keyword, tags.modifier, tags.operatorKeyword, tags.definitionKeyword, tags.moduleKeyword, tags.controlKeyword, tags.self], class: 'tok-keyword' },
  { tag: [tags.typeName, tags.className, tags.namespace], class: 'tok-typeName' },
  { tag: tags.function(tags.variableName), class: 'tok-function' },
  { tag: [tags.propertyName, tags.attributeName], class: 'tok-propertyName' },
  { tag: [tags.string, tags.special(tags.string)], class: 'tok-string' },
  { tag: [tags.number, tags.bool], class: 'tok-number' },
  { tag: tags.comment, class: 'tok-comment' },
  { tag: tags.macroName, class: 'tok-macroName' },
  { tag: tags.operator, class: 'tok-operator' },
  { tag: tags.punctuation, class: 'tok-punctuation' },
])

const lightTokens = EditorView.theme({
  '.tok-keyword': { color: '#7a3c8f' },
  '.tok-typeName': { color: '#8a4b12' },
  '.tok-function': { color: '#3f5fa8' },
  '.tok-propertyName': { color: '#9a5b1d' },
  '.tok-string': { color: '#2f7d4f' },
  '.tok-number': { color: '#b14970' },
  '.tok-comment': { color: '#8a6b72', fontStyle: 'italic' },
  '.tok-macroName': { color: '#a03a5f' },
  '.tok-operator': { color: '#443034' },
  '.tok-punctuation': { color: '#8a6b72' },
})

// 编辑器外观：背景/前景色来自站点 CSS 变量（--rust-editor-bg / --rust-editor-ink，
// 在 index.css 中按 data-mode 定义），放在模式主题之后以覆盖其背景色。
const baseChrome = EditorView.theme({
  '&': {
    height: '100%',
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
const ariaCompartment = new Compartment()

function contentAttrs(ariaLabel) {
  return EditorView.contentAttributes.of({
    role: 'textbox',
    'aria-multiline': 'true',
    'aria-label': ariaLabel,
    spellcheck: 'false',
    autocapitalize: 'off',
    autocorrect: 'off',
  })
}

// 底色放在模式主题内（compartment 重配置后新主题优先级最高）。
// 暗色只取 oneDark 的高亮配色，不用其主题（其自带背景会盖过站点底色）。
const modeBg = EditorView.theme({
  '&': { backgroundColor: 'var(--rust-editor-bg)' },
})

function isDarkMode() {
  return document.documentElement.getAttribute('data-mode') === 'dark'
}

function modeExtensions(dark) {
  return dark
    ? [syntaxHighlighting(oneDarkHighlightStyle), darkChrome, modeBg]
    : [syntaxHighlighting(lightHighlight), lightTokens, modeBg]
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
  // 显式触发（Ctrl+Space）时展示全部候选，不按前缀过滤
  const use = context.explicit ? () => true : (label) => !input || label.startsWith(input)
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
      if (name !== input && use(name)) options.push({ label: name, type: 'variable' })
    }
  }

  if (!options.length) return null
  // filter: false —— 选项已按前缀过滤过；CM 默认会按光标下文本再过滤一次，
  // 会把显式补全（如光标停在数字后按 Ctrl+Space）的全部候选滤掉。
  return { from: word.from, options, validFor: WORD_RE, filter: false }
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
        ariaCompartment.of(contentAttrs(ariaLabel)),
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
    setAriaLabel(label) {
      view.dispatch({ effects: ariaCompartment.reconfigure(contentAttrs(label)) })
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
