module.exports = {
  head: [['script', { src: '/appearance.js' }]],
  description: 'BertKing 的技术笔记与生活随想 · Notes on code and life',
  title: 'BertKing', // Title for the site. This will be displayed in the navbar.
  theme: require('path').resolve(__dirname, 'theme'),
  themeConfig: {
    directories: [
      {
        id: 'posts',
        dirname: '_posts',
        title: '全部博客',
        path: '/',
        itemPermalink: '/:year/:month/:day/:slug',
      },
      {
        id: 'mobile',
        dirname: '_mobile',
        title: '移动端',
        path: '/mobile/',
        itemPermalink: '/:year/:month/:day/:slug',
      },

      {
        id: 'rust',
        dirname: '_rust',
        title: 'Rust 工程实践',
        path: '/rust/',
        itemPermalink: '/:year/:month/:day/:slug',
      },
      {
        id: 'essays',
        dirname: '_essays',
        title: '阅读与随笔',
        path: '/essays/',
        itemPermalink: '/:year/:month/:day/:slug',
      },
      // Keep legacy index URLs and article permalinks available.
      { id: 'webs', dirname: '_webs', path: '/webs/', title: '阅读与随笔' },
      { id: 'servers', dirname: '_servers', path: '/servers/', title: '阅读与随笔' },
      {
        id: 'database',
        dirname: '_database',
        title: '数据库',
        path: '/database/',
        itemPermalink: '/:year/:month/:day/:slug',
      },
      {
        id: 'interview',
        dirname: '_interview',
        title: '面试',
        path: '/interview/',
        itemPermalink: '/:year/:month/:day/:slug',
      },
    ],
  },
  plugins: [
    '@vuepress/last-updated',

    '@vuepress/back-to-top', // 返回顶部
    '@vuepress/nprogress', // 加载进度条
  ],
}
