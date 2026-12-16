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
    const page = await browser.newPage()
    const errors = []
    page.on('pageerror', (e) => errors.push(e.message))
    const base = process.env.BLOG_URL || 'http://localhost:4180'
    await page.goto(base + '/kids/robot/?v=' + Date.now())
    await page.getByRole('button', { name: '开始游戏 →', exact: true }).click()
    const progress = page.getByRole('progressbar')
    const actor = page.locator('.robot-walker')
    const initial = await actor.getAttribute('style')
    await page.keyboard.press('b')
    assert.equal(await progress.getAttribute('aria-valuenow'), '0')
    assert.equal(await actor.getAttribute('style'), initial)
    assert.ok((await page.getByRole('status').innerText()).includes('停在原地'))
    await page.keyboard.press('a')
    assert.equal(await progress.getAttribute('aria-valuenow'), '1')
    const first = await actor.getAttribute('style')
    await page.keyboard.press('a')
    assert.equal(await progress.getAttribute('aria-valuenow'), '1')
    assert.equal(await actor.getAttribute('style'), first)
    for (const letter of 'BCDEFGHIJKLMNOPQRSTUVWXYZ') await page.keyboard.press(letter)
    assert.equal(await progress.getAttribute('aria-valuenow'), '26')
    await page.getByRole('heading', { name: '🎉 你带机器猫到达终点啦！' }).waitFor()
    await page.keyboard.press('z')
    assert.equal(await progress.getAttribute('aria-valuenow'), '26')
    await page.getByRole('button', { name: '再玩一次 ↻', exact: true }).click()
    assert.equal(await progress.getAttribute('aria-valuenow'), '0')
    await page.keyboard.press('Control+a')
    assert.equal(await progress.getAttribute('aria-valuenow'), '0')
    await page.keyboard.down('a')
    await page.keyboard.down('a')
    await page.keyboard.up('a')
    assert.equal(await progress.getAttribute('aria-valuenow'), '1')
    await page.getByRole('button', { name: '重新开始', exact: true }).click()
    await page.setViewportSize({ width: 390, height: 844 })
    await page.getByRole('button', { name: 'A', exact: true }).click()
    assert.equal(await progress.getAttribute('aria-valuenow'), '1')
    await page.getByRole('button', { name: 'C', exact: true }).click()
    assert.equal(await progress.getAttribute('aria-valuenow'), '1')
    await page.getByRole('button', { name: 'B', exact: true }).click()
    assert.equal(await progress.getAttribute('aria-valuenow'), '2')
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth))
    await page.getByRole('button', { name: 'Switch to English' }).click()
    await page.getByRole('heading', { name: 'Robot Cat Alphabet Walk' }).waitFor()
    await page.locator('.robot-game > a').click()
    await page.getByRole('link', { name: /Robot Cat Alphabet Walk/ }).click()
    await page.getByRole('heading', { name: 'Robot Cat Alphabet Walk' }).waitFor()
    assert.deepEqual(errors, [])
    console.log(
      'PASS: wrong answer stays still, lowercase/uppercase, A–Z completion, restart, modifier/repeat ignored, mobile taps/layout, English, park entry, no browser errors'
    )
  } finally {
    await browser.close()
  }
})().catch((e) => {
  console.error(e)
  process.exit(1)
})
