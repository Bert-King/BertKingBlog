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

## 儿童乐园

独立入口 `/kids/` 提供英文字母游戏，支持大写、小写和混合模式。每轮随机覆盖 A–Z 各一次，支持实体键盘及屏幕字母按钮，忽略长按重复事件。正确反馈期间锁定作答，避免连续触发。

答对基础分 100；首次答对额外获得连击奖励（每连击 10 分，最高 100）及速度奖励（最高 50，5 秒后为 0）。答错不扣分，取消当前字母的额外奖励并重置连击。准确率为答对数 / 总作答数。评级：S 准确率至少 95% 且最高连击至少 20；A 至少 85% 且最高连击至少 10；B 至少 70%；其余为 C。完成整轮才记录成绩，主动结束不计榜。

排行榜仅保存在本浏览器，不上传昵称或成绩；每模式保存前 50 条并显示前 10 条，按得分降序、准确率降序、用时升序排序。更换浏览器或清理站点数据不会保留记录。默认字母发音使用随站点发布的美式童声音频，也可选择设备美式英语。

使用前述 Playwright 环境变量运行 `node scripts/kids-smoke.cjs` 可验证整轮答题、评级、错误重试、分模式排行持久化、手机与中英文界面。

### 字母专注模式与童声

屏幕键盘默认隐藏，可展开。字母区域已放大，支持原生全屏；不支持原生全屏的浏览器使用铺满窗口的模式，Escape 或退出按钮可返回。

默认自动播放美式儿童女声 Ana（`en-US-AnaNeural`）的预生成字母音频，A–Z 全部随网站部署，不依赖访客设备的系统音色。Z 使用美式 Zee 发音。可关闭自动发音、手动重播，或选择设备提供的美式英语音色。浏览器阻止播放时会提示点击喇叭启用。设备音色缺失时会明确提示，不会改用其他口音。

音频生成脚本：`scripts/generate-alphabet-audio.py`（需要 edge-tts==7.3.1 和 ffmpeg；可设置 `ALPHABET_AUDIO_PROXY`、`ALPHABET_FFMPEG`）。产物位于 `blog/.vuepress/public/audio/alphabet-ana-v2/`，日常构建无须重新生成。音色信息见 [Microsoft 语音支持](https://learn.microsoft.com/en-us/azure/ai-services/speech-service/language-support)。专注模式交互测试：`node scripts/kids-focus-smoke.cjs`。

字母读音通过明确语境 `The letter A.` 等合成，再按服务的 WordBoundary 时间点截取字母，避免将 Ay / En / Ef 等拼写当作单词朗读。音频采用 v2 路径，更新后不会复用旧版缓存。`manifest.json` 记录各字母的生成语境与分词边界。

### 趣味字母游戏

儿童乐园首页提供独立游戏入口，保留原有字母练习：

- `/kids/moles/` 字母打地鼠：45 秒一局，6 个洞位、最多 3 只同时出现的地鼠，同屏字母不重复。轻松模式停留 5 秒，挑战模式停留 3 秒。键盘或点选击中目标；过期地鼠计为漏击并中断连击。
- `/kids/frog/` 青蛙过河：按下一片发光荷叶的字母或点击它完成跳跃。每段 4 片荷叶，5 段共 20 跳；动画期间锁定输入，没有倒计时。

正确 +100，连击每次额外 +10、最高 +100。按错不扣分，但连击重置。准确率 = 正确 /（正确 + 按错 + 漏击）。打地鼠评级：S 准确率≥95% 且击中≥25；A ≥85% 且击中≥15；B ≥70%；其余 C。青蛙评级：S ≥95% 且最高连击≥15；A ≥85% 且连击≥10；B ≥70%；其余 C。

支持暂停、页面隐藏自动暂停、全屏、手机触控、英文界面和美式童声音频。暂停时不推进游戏时间或地鼠寿命。完成一局才保存记录，退出或跳转不会计榜。各游戏及地鼠难度独立排行；只保存在本浏览器，按得分、准确率、用时排序，每类保存 50 条并展示前 10 名。

运行 `scripts/arcade-smoke.cjs`（使用前述 Playwright 环境变量）验证游戏入口、整局计分、漏击、暂停、跳跃动画锁、排行持久化、自动暂停、全屏及手机布局。

Rust 编辑器默认高度为 480px、字号为 16px。工具栏可调整高度（280–1000px）与字号（12–26px），也可拖拽编辑区右下角调整宽高；高度和字号随该编辑器的草稿保存。「重置视图」恢复默认高度和字号。

「英语」导航指向英语标签，资源入口维护在 `blog/_essays/英语学习资源.md`。
