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
    const page = await browser.newPage({ viewport: { width: 1280, height: 1000 } })
    const errors = []
    page.on('pageerror', (e) => errors.push(e.message))
    const base = process.env.BLOG_URL || 'http://localhost:4176'
    await page.goto(base + '/kids/?test=' + Date.now())
    await page.locator('.kids-game-cards a[href="/kids/hanzi/"]').click()
    await page.getByRole('button', { name: '📚 全部汉字', exact: true }).click()
    assert.equal(await page.locator('.hanzi-grid button').count(), 700)
    await page.getByRole('searchbox').fill('tian')
    assert.ok((await page.locator('.hanzi-grid button').count()) > 0)
    await page.getByRole('searchbox').fill('天')
    assert.equal(await page.locator('.hanzi-grid button').count(), 1)
    await page.locator('.hanzi-grid button').click()
    await page.getByRole('button', { name: '学这个字', exact: false }).click()
    assert.equal(await page.locator('.hanzi-big strong').innerText(), '天')
    await page.getByRole('button', { name: '看看小花园', exact: false }).click()
    await page.getByRole('button', { name: '再选一关', exact: true }).click()
    await page.getByRole('button', { name: '🌱 闯关花园', exact: true }).click()
    await page.locator('.hanzi-mode select').selectOption('pinyin')
    const chars = [...'天地人你我他一二']
    for (let round = 0; round < 2; round++) {
      await page.locator('.hanzi-levels button').first().click()
      for (const [i, char] of chars.entries()) {
        if (round === 0 && i === 0) {
          const wrong = page.locator('.hanzi-choices button').filter({ hasNotText: '天' }).first()
          await wrong.click()
          assert.equal(await page.locator('.hanzi-choices button:disabled').count(), 0)
        }
        await page
          .locator('.hanzi-choices')
          .getByRole('button', { name: char, exact: true })
          .click()
        assert.equal(await page.locator('.hanzi-choices button:disabled').count(), 4)
        await page
          .getByRole('button', { name: i === 7 ? '看看小花园' : '下一个字', exact: false })
          .click()
      }
      await page.getByRole('button', { name: '再选一关', exact: true }).click()
    }
    const saved = await page.evaluate(() => JSON.parse(localStorage.getItem('bertking-hanzi-v1')))
    assert.equal(saved['天'].wins, 1)
    assert.equal(saved['地'].wins, 2)
    assert.equal(saved['天'].missed, false)
    await page.reload()
    await page.getByRole('button', { name: '📚 全部汉字', exact: true }).click()
    await page.locator('.hanzi-filters select').nth(1).selectOption('mastered')
    assert.equal(await page.locator('.hanzi-grid button').count(), 7)
    await page.getByRole('button', { name: '🌱 闯关花园', exact: true }).click()
    await page.locator('.hanzi-mode select').selectOption('listen')
    await page.locator('.hanzi-levels button').first().click()
    await page.waitForSelector('.hanzi-choices')
    assert.equal(await page.locator('.hanzi-choices button').count(), 4)
    await page.getByRole('button', { name: '结束本轮', exact: true }).click()
    await page.getByRole('button', { name: 'Switch to English' }).click()
    await page.getByRole('heading', { name: '🌱 Hanzi Garden' }).waitFor()
    await page.getByRole('button', { name: 'Appearance', exact: false }).click()
    await page.getByRole('button', { name: '☾ Dark', exact: true }).click()
    await page.keyboard.press('Escape')
    await page.setViewportSize({ width: 390, height: 844 })
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth))
    await page.screenshot({ path: '/tmp/hanzi-mobile.png', fullPage: false })
    assert.deepEqual(errors, [])
    console.log(
      'PASS 700 unique cards, pinyin search, learn one character, wrong/retry, two complete rounds, mastery and persistence, listening mode, bilingual labels, dark mode, mobile layout; no browser errors'
    )
  } finally {
    await browser.close()
  }
})().catch((e) => {
  console.error(e)
  process.exit(1)
})
