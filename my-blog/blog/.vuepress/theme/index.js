const path = require('path')
const removeMarkdown = require('remove-markdown')
module.exports = (config) => ({
  plugins: [
    [
      '@vuepress/blog',
      {
        directories: config.directories,
        frontmatters: [{ id: 'tag', keys: ['tags'], path: '/tag/' }],
        globalPagination: { lengthPerPage: 1000 },
      },
    ],
  ],
  extendPageData(page) {
    if (!page.relativePath || !page.relativePath.endsWith('.md')) return
    page.isArticle = true
    page.category = (page.relativePath.match(/^_(\w+)\//) || [null, 'posts'])[1]
    page.displayTitle = page.frontmatter.title || path.basename(page.relativePath, '.md')
    const content = (page._strippedContent || '').replace(/<!--[\s\S]*?-->/g, '')
    page.summary =
      page.frontmatter.summary ||
      removeMarkdown(content.replace(/```[\s\S]*?```/g, '').replace(/^#+ .*$/gm, ''))
        .replace(/\s+/g, ' ')
        .trim()
        .slice(0, 150)
    page.readMinutes = Math.max(1, Math.ceil(content.length / 700))
  },
})
