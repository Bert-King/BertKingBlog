const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright')
const assert = require('node:assert/strict')
;(async () => {
  const browser = await chromium.launch({
    executablePath: process.env.BROWSER_EXECUTABLE || undefined,
    headless: true,
    ...(process.env.BROWSER_PROXY
      ? { proxy: { server: process.env.BROWSER_PROXY, bypass: 'localhost,127.0.0.1' } }
      : {}),
  })
  try {
    const page = await browser.newPage({ viewport: { width: 1440, height: 1100 } })
    const errors = []
    page.on('pageerror', (e) => errors.push(e.message))
    await page.addInitScript(() => {
      window.played = []
      HTMLMediaElement.prototype.play = function () {
        window.played.push(this.src)
        return Promise.resolve()
      }
      HTMLMediaElement.prototype.pause = function () {}
    })
    await page.clock.install()
    const base = process.env.BLOG_URL || 'http://localhost:4176'
    await page.goto(base + '/kids/?focus=' + Date.now())
    assert.equal(
      await page.getByRole('button', { name: '🔊 自动发音已开启' }).getAttribute('aria-pressed'),
      'true'
    )
    await page.getByRole('button', { name: '开始探险' }).click()
    assert.equal(await page.locator('.letter-keyboard').count(), 0)
    const first = await page.locator('.target-letter').innerText()
    assert.ok((await page.evaluate(() => window.played)).at(-1).endsWith('/' + first + '.mp3'))
    assert.ok((await page.locator('.letter-stage').boundingBox()).height >= 350)
    await page.keyboard.press(first)
    await page.clock.runFor(650)
    assert.equal((await page.evaluate(() => window.played)).length, 2)
    await page.getByRole('button', { name: '🔊 自动发音已开启' }).click()
    const second = await page.locator('.target-letter').innerText()
    await page.keyboard.press(second)
    await page.clock.runFor(650)
    assert.equal((await page.evaluate(() => window.played)).length, 2)
    await page.getByRole('button', { name: '显示屏幕键盘' }).click()
    assert.equal(await page.locator('.letter-keyboard button').count(), 26)
    await page.getByRole('button', { name: '隐藏屏幕键盘' }).click()
    await page.getByRole('button', { name: '全屏放大' }).click()
    assert.ok(await page.evaluate(() => !!document.fullscreenElement))
    assert.ok((await page.locator('.letter-stage').boundingBox()).height > 400)
    await page.getByRole('button', { name: '退出全屏' }).click()
    assert.equal(await page.evaluate(() => !!document.fullscreenElement), false)
    await page.locator('.alphabet-game').evaluate((el) => {
      el.requestFullscreen = () => Promise.reject(new Error('unsupported'))
    })
    await page.getByRole('button', { name: '全屏放大' }).click()
    await page.waitForFunction(() =>
      document.querySelector('.alphabet-game').classList.contains('game-expanded')
    )
    await page.keyboard.press('Escape')
    assert.equal(await page.locator('.game-expanded').count(), 0)
    await page.setViewportSize({ width: 390, height: 844 })
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth))
    assert.ok((await page.locator('.letter-stage').boundingBox()).height >= 300)
    await page.getByRole('button', { name: '全屏放大' }).click()
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth))
    await page.getByRole('button', { name: '退出全屏' }).click()
    await page.screenshot({ path: '/tmp/bertking-kids-focus-mobile.png', fullPage: true })
    await page.getByRole('button', { name: '结束本次练习' }).click()
    await page.getByRole('button', { name: 'Switch to English' }).click()
    await page.getByRole('button', { name: 'Fullscreen ↗' }).waitFor()
    assert.deepEqual(errors, [])
    console.log(
      'PASS: keyboard hidden/toggle; larger letter; automatic child audio per question; mute; native fullscreen and unsupported fallback/Escape; mobile; English; no browser errors'
    )
  } finally {
    await browser.close()
  }
})().catch((e) => {
  console.error(e)
  process.exit(1)
})
