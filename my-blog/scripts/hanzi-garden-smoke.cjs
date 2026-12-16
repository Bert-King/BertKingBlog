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
    const base = process.env.BLOG_URL || 'http://localhost:4176'
    await page.goto(base + '/kids/hanzi/?verify=' + Date.now())
    await page.evaluate(() => {
      localStorage.setItem('bertking-kids-auto-sound', 'off')
      localStorage.setItem(
        'bertking-hanzi-v1',
        JSON.stringify({
          天: { wins: 1, seen: true, missed: false },
          地: { wins: 2, seen: true, missed: false },
        })
      )
    })
    await page.reload()
    await page.getByRole('button', { name: '🌼 我的花园', exact: true }).click()
    assert.equal(await page.locator('.hanzi-plant-grid>button').count(), 2)
    const plant = (c) =>
      page
        .locator('.hanzi-plant-grid>button')
        .filter({ has: page.locator('strong', { hasText: c }) })
    assert.ok((await plant('地').innerText()).includes('🌼'))
    assert.ok((await plant('天').innerText()).includes('🌷'))
    await plant('天').click()
    await page.locator('.hanzi-choices').getByRole('button', { name: '天', exact: true }).click()
    await page.getByRole('button', { name: '看看小花园', exact: false }).click()
    assert.ok((await page.locator('.hanzi-reward').innerText()).includes('本轮新开花：1'))
    assert.ok((await page.locator('.hanzi-finish .hanzi-plant-grid').innerText()).includes('🌼'))
    await page.getByRole('button', { name: '看看我的花园', exact: false }).click()
    await plant('地').click()
    await page.locator('.hanzi-choices button').filter({ hasNotText: '地' }).first().click()
    await page.locator('.hanzi-choices').getByRole('button', { name: '地', exact: true }).click()
    await page.getByRole('button', { name: '看看小花园', exact: false }).click()
    await page.getByRole('button', { name: '去复习', exact: false }).click()
    assert.equal(await page.locator('.hanzi-review-chips button').count(), 1)
    assert.ok((await page.locator('.hanzi-review-chips').innerText()).includes('地'))
    await page.locator('.hanzi-review-chips button').click()
    await page.locator('.hanzi-choices').getByRole('button', { name: '地', exact: true }).click()
    await page.getByRole('button', { name: '看看小花园', exact: false }).click()
    await page.getByRole('button', { name: '去复习', exact: false }).click()
    assert.equal(await page.locator('.hanzi-review-chips button').count(), 0)
    await page.getByRole('button', { name: '📚 全部汉字', exact: true }).click()
    await page.getByRole('searchbox').fill('人')
    await page.locator('.hanzi-grid button').click()
    await page.getByRole('button', { name: '学这个字', exact: false }).click()
    await page.getByRole('button', { name: '看看小花园', exact: false }).click()
    assert.ok((await page.locator('.hanzi-reward').innerText()).includes('翻字卡不会直接开花'))
    assert.ok((await page.locator('.hanzi-finish .hanzi-plant-grid').innerText()).includes('🌱'))
    await page.getByRole('button', { name: '用这些字玩找字游戏', exact: false }).click()
    await page.locator('.hanzi-choices').getByRole('button', { name: '人', exact: true }).click()
    await page.getByRole('button', { name: '看看小花园', exact: false }).click()
    assert.ok((await page.locator('.hanzi-finish .hanzi-plant-grid').innerText()).includes('🌷'))
    await page.reload()
    await page.getByRole('button', { name: '🌼 我的花园', exact: true }).click()
    assert.equal(await page.locator('.hanzi-plant-grid>button').count(), 3)
    assert.ok((await plant('天').innerText()).includes('🌼'))
    await page.setViewportSize({ width: 390, height: 844 })
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth))
    assert.deepEqual(errors, [])
    console.log(
      'PASS visible sprouts/buds/flowers, new-flower reward, flashcards-to-practice, wrong-book add/retain/remove, reload persistence and mobile layout; no browser errors'
    )
  } finally {
    await browser.close()
  }
})().catch((e) => {
  console.error(e)
  process.exit(1)
})
