const algorithmGroups = require('./data/algorithm-map.json')
const path = require("path");
const removeMarkdown = require("remove-markdown");
const crypto = require("crypto");
module.exports = (config) => ({
  additionalPages: [
    { path: '/interview/map/', frontmatter: { title: '刷题地图 · 一种方法解决一类题', layout: 'Layout' } },
    ...algorithmGroups.map(g => ({ path: '/interview/map/' + g.id + '/', frontmatter: { title: g.title + ' · 刷题地图', layout: 'Layout' } })),
    { path: '/kids/supermarket/', frontmatter: { title: '小熊的大超市 · 儿童乐园', layout: 'Layout' } },
    { path: '/kids/bakery/', frontmatter: { title: '小熊点心铺 · 儿童乐园', layout: 'Layout' } },
    { path: '/kids/post/', frontmatter: { title: '森林小邮差 · 儿童乐园', layout: 'Layout' } },
    { path: '/kids/garden/', frontmatter: { title: '神奇小花匠 · 儿童乐园', layout: 'Layout' } },
    { path: '/kids/star-alphabet/', frontmatter: { title: '星际学字母 · 儿童乐园', layout: 'Layout' } },
    { path: '/kids/space/', frontmatter: { title: '星际旅行 · 儿童乐园', layout: 'Layout' } },
    {
      path: "/kids/math/",
      frontmatter: { title: "数学星球 · 儿童乐园", layout: "Layout" },
    },
    {
      path: "/kids/robot/",
      frontmatter: { title: "哆啦美字母漫步 · 儿童乐园", layout: "Layout" },
    },
    {
      path: "/kids/hanzi/",
      frontmatter: { title: "汉字小花园 · 儿童乐园", layout: "Layout" },
    },
    {
      path: "/kids/moles/",
      frontmatter: { title: "字母打地鼠 · 儿童乐园", layout: "Layout" },
    },
    {
      path: "/kids/frog/",
      frontmatter: { title: "青蛙过河 · 儿童乐园", layout: "Layout" },
    },
    {
      path: "/kids/",
      frontmatter: { title: "儿童乐园 · 字母小探险", layout: "Layout" },
    },
    {
      path: "/playground/",
      frontmatter: { title: "Rust 在线编辑器", layout: "Layout" },
    },
  ],
  extendMarkdown(md) {
    const fence = md.renderer.rules.fence;
    md.renderer.rules.fence = (tokens, index, options, env, self) => {
      const token = tokens[index];
      const language = token.info.trim().split(/[\s,]/)[0].toLowerCase();
      if (!["rust", "rs"].includes(language))
        return fence(tokens, index, options, env, self);
      const code = md.utils.escapeHtml(JSON.stringify(token.content));
      const key = crypto
        .createHash("sha256")
        .update((env.relativePath || "") + ":" + index + ":" + token.content)
        .digest("hex")
        .slice(0, 20);
      return `<RustRunner :initial-code="${code}" storage-key="block-${key}"></RustRunner>\n`;
    };
  },
  plugins: [
    [
      "@vuepress/blog",
      {
        directories: config.directories,
        frontmatters: [{ id: "tag", keys: ["tags"], path: "/tag/" }],
        globalPagination: { lengthPerPage: 1000 },
      },
    ],
  ],
  extendPageData(page) {
    if (!page.relativePath || !page.relativePath.endsWith(".md")) return;
    page.isArticle = true;
    const directory = (page.relativePath.match(/^_(\w+)\//) || [
      null,
      "posts",
    ])[1];
    page.category =
      page.frontmatter.category ||
      (["posts", "webs", "servers"].includes(directory) ? "essays" : directory);
    page.displayTitle =
      page.frontmatter.title || path.basename(page.relativePath, ".md");
    const content = (page._strippedContent || "").replace(
      /<!--[\s\S]*?-->/g,
      ""
    );
    page.summary =
      page.frontmatter.summary ||
      removeMarkdown(
        content.replace(/```[\s\S]*?```/g, "").replace(/^#+ .*$/gm, "")
      )
        .replace(/\s+/g, " ")
        .trim()
        .slice(0, 150);
    page.readMinutes = Math.max(1, Math.ceil(content.length / 700));
  },
});
