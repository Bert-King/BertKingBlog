;(function () {
  try {
    var p = JSON.parse(localStorage.getItem('bertking-appearance') || '{}')
    var root = document.documentElement
    root.dataset.theme =
      ['paper', 'ocean', 'forest', 'violet', 'rose'].indexOf(p.theme) >= 0 ? p.theme : 'paper'
    root.dataset.mode =
      p.mode === 'dark' ||
      (p.mode !== 'light' && window.matchMedia('(prefers-color-scheme: dark)').matches)
        ? 'dark'
        : 'light'
    root.lang = p.lang === 'en' ? 'en' : 'zh-CN'
  } catch (_) {}
})()
