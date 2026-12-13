# Rust 编辑器语法高亮与基础补全 — 设计

日期：2026-12-13

## 背景

博客的 Rust 编辑器（独立 playground 页 + 文章内 `rust`/`rs` 代码块，共用 `RustRunner.vue`）目前是纯 `<textarea>`，没有语法高亮和代码提示。用户希望支持：关键字高亮、基础补全（Rust 关键字、文中已出现的标识符、常用代码片段）。

## 方案：CodeMirror 6

Rust Playground 官方同款编辑器。官方 `@codemirror/lang-rust` 提供完整 Rust 高亮；`@codemirror/autocomplete` 提供补全 UI。约 100KB (gzip)，动态加载，不影响其他页面。

不采用 Monaco（体积 20 倍以上且 Rust 无现成补全）、rust-analyzer WASM（20-30MB，用户已排除）。

## 改动

### 依赖（my-blog/package.json，沿用现有 devDependencies 惯例）

- `codemirror`（meta 包，含 basicSetup 常用键位/括号配对/历史）
- `@codemirror/view`、`@codemirror/state`、`@codemirror/language`
- `@codemirror/lang-rust`
- `@codemirror/autocomplete`
- `@codemirror/theme-one-dark`（暗色主题）

CM6 官方发布 CJS 构建，与 VuePress 1 的 webpack 4 兼容（实现时验证，如有问题在 `scripts/vuepress.js` 的 webpack 配置里加 `transpileDependencies`）。

### RustRunner.vue

- `<textarea>` 替换为容器 `<div ref="editor">`；在 `mounted()` 中动态 `import()` CodeMirror 并创建 `EditorView`（SSR 安全，构建期只生成占位静态 HTML）。
- 创建前先动态加载（`loading` 状态：编辑区显示占位文字「正在加载编辑器…」，加载完成前禁用运行按钮）。加载失败时保留降级：仍渲染一个普通 textarea，运行功能照常可用。
- `beforeDestroy()` 调用 `view.destroy()`，同时保留现有 ResizeObserver / AbortController / 计时器清理。
- 内容同步：CM 变更 → `code` → 现有 `save()` 落 localStorage（存储格式不变，旧草稿直接兼容）。`load()`/`reset()` 时以 `dispatch({changes})` 整段替换文档，避免循环触发。
- 外层包裹 `.rust-source` 样式的容器：保留原生 `resize: both` 拖拽和 ResizeObserver → `editorHeight` 同步；CM 通过 CSS 填满容器（`.cm-editor { height: 100% }`）。高度/字号滑块逻辑不变；字号通过容器上的 CSS 变量 `--runner-font-size` 传入 CM 主题，无需重新配置。
- `Ctrl/⌘+Enter` 运行改用 CM keymap（`Mod-Enter`）；Tab 缩进由 basicSetup 提供（与现有提示文案一致）。
- 复制按钮从 `view.state.doc` 取文本；「恢复原始代码」「在官方 Playground 打开」等逻辑不变。

### 补全

`autocompletion({ override: [rustSource] })`，触发方式为输入字母或 `Ctrl+Space`：

1. Rust 关键字与常用项：`fn let mut impl match pub struct enum trait use mod for while loop if else return self Self async await const static ref where type dyn as in move`、常用类型（`String Vec Option Result Box i32 u64 usize f64 bool str char`）、常见值/宏（`Some None Ok Err true false println! print! format! vec! panic! assert! assert_eq! write!`）。
2. 文中已出现过的标识符（扫描当前文档中长度 ≥ 2 的单词，作为局部补全源）。
3. 代码片段（`snippet()`）：`fn main() { … }`、`for … in …`、`println!("…")` 模板。

不引入 lint、类型推断、rustdoc 悬停（YAGNI）。

### 主题

跟随网站 `<html data-mode>`：`MutationObserver` 监听属性变化，浅色模式用自定义浅色主题（背景 `--code` 亮色变体、文字深色，与博客暖色风格协调），暗色模式用 One Dark。注意：这会把编辑区在浅色模式下从「深色面板」变为浅色——这是已确认设计的视觉变化。行号不启用（保持现有外观），后续需要可一行开关。

### 加载与性能

CodeMirror 经动态 `import()` 单独成为异步 chunk，只有含 Rust 代码块的页面 / playground 页才加载；主包不变。PWA 插件会正常预缓存新 chunk。

## 测试

1. 本地 `npm run build` 通过，确认新 chunk 生成。
2. 浏览器实测（Playwright）：
   - 高亮生效：代码中出现语法高亮 span（关键字/字符串/注释各有 token class）。
   - 补全：输入 `pri` 出现 `println!` 候选，回车插入；`Ctrl+Space` 弹出；Esc 关闭。
   - 编辑内容改动后运行，输出与之前一致；编译错误诊断正常显示。
   - 草稿持久化：改代码后刷新，内容保留；旧版存的草稿仍能加载。
   - 字号/高度滑块、拖拽 resize、重置视图、Tab 缩进、`Ctrl+⌘+Enter`、停止等待、网络失败提示。
   - 明暗模式切换后高亮配色跟随；中英文界面；移动端布局；无控制台报错。
   - 文章内 rust 代码块与 playground 页同时生效；非 Rust 代码块不受影响。
3. 构建产物发布 gh-pages 后线上复验一次。

## 风险

- webpack 4 与 CM6 打包兼容：CM6 提供 CJS 构建，风险低；退路为 transpileDependencies。
- 编辑区在浅色模式下变为浅色面板：属于设计内变更，发布说明中告知。
