# BertKing Blog

VuePress 1 个人博客，采用本地自定义主题。保留 Markdown 文章与原有文章地址。

## 本地运行

```sh
cd my-blog
npm install
npm run dev
```

构建：`npm run build`，输出目录为 `blog/.vuepress/dist`。启动脚本自动处理 webpack 4 在 OpenSSL 3 / 新版 Node 环境下的兼容参数，并把临时文件放入 `.vuepress-temp`。

## 界面功能

- 暖纸、海洋、森林、鸢尾、玫瑰五套配色。
- 浅色、深色、跟随系统，配色和显示模式独立切换。
- 中文 / English 界面切换；文章标题、正文和作者标签保留原文，未生成英文译文。
- 外观和语言偏好保存在当前浏览器；系统模式实时响应系统外观变化。
- 首页汇总所有目录文章，支持标题、摘要、标签搜索，分类、标签筛选和分页。
- 手机布局、键盘焦点、跳转正文、文章目录及代码高亮。

主题入口：`blog/.vuepress/theme/index.js`；页面：`theme/layouts/Layout.vue`；样式：`theme/styles/index.css`（后两者相对 `blog/.vuepress`）。首次加载外观脚本：`blog/.vuepress/public/appearance.js`。

## 浏览器检查

构建后在一个终端运行：

```sh
python3 -m http.server 4173 --directory blog/.vuepress/dist
```

另一个终端运行检查（需要可用的 Playwright 和 Chromium）：

```sh
PLAYWRIGHT_MODULE=/path/to/playwright BROWSER_EXECUTABLE=/path/to/chrome node scripts/smoke.cjs
```

若项目环境已安装 Playwright 及其 Chromium，可直接运行 `node scripts/smoke.cjs`。检查涵盖五套配色、深浅模式、偏好持久化、系统外观变化、语言切换、搜索、分页、分类、文章刷新、标签、手机布局和 404。可通过 `BLOG_URL` 覆盖默认 `http://localhost:4173`。

此改动未发布线上。部署前使用构建产物预览；原 `deploy.sh` 会强制推送 `gh-pages`，请按实际发布流程执行。当前站点按自定义域名根路径配置；如改为 GitHub Pages 的仓库子路径，需要同步配置 VuePress `base` 和外观脚本 URL。

## 分类维护

Rust 文章放入 `blog/_rust/`，网站显示为「Rust 工程实践 / Rust Engineering」。支持现有 Markdown 元信息格式，未添加文章时显示分类介绍，不生成占位文章。

阅读与随笔使用 `blog/_essays/`；历史 `_posts/`、`_webs/`、`_servers/` 文章统一归入此分类。历史目录仅用于保留已发布文章链接，前端和服务端入口不再显示。新随笔请放入 `_essays/`。

## Rust 在线编辑与运行

导航「Rust 编辑器」指向 `/playground/`，可编辑、运行、测试或编译单文件 Rust 代码。代码与编译选项保存在当前浏览器，文章代码块与独立编辑器分别保存草稿。

文章使用标准 Markdown 围栏代码块，语言标记为 `rust` 或 `rs` 时自动显示交互编辑器；其他语言保持原有显示。代码片段缺少入口函数时，可勾选「补充 fn main()」，测试代码可选择「测试」，库代码可选择「编译库」。正文原始 Markdown 不会因访客编辑而改变。

只有点击运行时，才向 `https://play.rust-lang.org/execute` 发送代码；依赖与资源限制遵循 [Rust Playground](https://play.rust-lang.org/help)。超过 45 秒会停止等待，也可手动取消等待。无法连接时可使用「在官方 Playground 打开」携带当前代码继续编辑；此入口会把代码放入目标链接。

编辑器验证：在本地构建并启动静态预览后，使用与前述检查相同的 Playwright 环境变量执行 `node scripts/editor-smoke.cjs`。可通过 `BLOG_URL` 指定站点，通过 `BROWSER_PROXY` 指定测试浏览器代理。此检查会向官方服务执行示例程序、编译错误样例和单元测试，并验证草稿、异常处理、语言、暗黑模式和手机布局。
