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
    const page = await browser.newPage({ viewport: { width: 1440, height: 1000 } })
    const errors = []
    page.on('pageerror', (e) => errors.push(e.message))
    await page.clock.install()
    const base = process.env.BLOG_URL || 'http://localhost:4176'
    await page.goto(base + '/kids/?test=' + Date.now())
    await page.getByLabel('你的昵称').fill('Star')
    await page.getByRole('button', { name: '开始探险' }).click()
    const seen = new Set()
    for (let i = 0; i < 26; i++) {
      const letter = await page.locator('.target-letter').innerText()
      assert.match(letter, /^[A-Z]$/)
      assert.ok(!seen.has(letter))
      seen.add(letter)
      await page.keyboard.press(letter.toLowerCase())
      if (i === 0) {
        await page.keyboard.press(letter)
        assert.ok((await page.locator('.game-progress').innerText()).includes('1 / 26'))
        assert.equal(await page.locator('.target-letter').innerText(), letter)
      }
      await page.clock.runFor(650)
    }
    assert.equal(await page.locator('.rank-medal').innerText(), 'S')
    assert.ok((await page.locator('.rank-list').innerText()).includes('Star'))
    assert.ok((await page.locator('.game-result').innerText()).includes('100%'))
    await page.reload()
    await page.waitForSelector('.rank-list')
    assert.ok((await page.locator('.rank-list').innerText()).includes('Star'))
    await page.getByRole('button', { name: /小写字母/ }).click()
    await page.getByRole('button', { name: '开始探险' }).click()
    await page.getByRole('button', { name: '显示屏幕键盘' }).click()
    let first = await page.locator('.target-letter').innerText()
    assert.match(first, /^[a-z]$/)
    const wrong = first === 'a' ? 'B' : 'A'
    for (let j = 0; j < 5; j++) await page.keyboard.press(wrong)
    assert.equal(await page.locator('.target-letter').innerText(), first)
    for (let i = 0; i < 26; i++) {
      const letter = await page.locator('.target-letter').innerText()
      await page.getByRole('button', { name: '选择 ' + letter.toUpperCase(), exact: true }).click()
      await page.clock.runFor(650)
    }
    assert.equal(await page.locator('.rank-medal').innerText(), 'B')
    assert.ok((await page.locator('.game-result').innerText()).includes('84%'))
    assert.ok((await page.locator('.practice-note').innerText()).includes(first.toUpperCase()))
    assert.equal(await page.locator('.rank-list li').count(), 1)
    await page.getByRole('button', { name: '选择其他挑战' }).click()
    await page.getByRole('button', { name: /混合挑战/ }).click()
    await page.getByRole('button', { name: '开始探险' }).click()
    await page.getByRole('button', { name: '结束本次练习' }).click()
    await page.getByRole('button', { name: 'Switch to English' }).click()
    await page.getByRole('heading', { name: 'Alphabet adventure', exact: true }).waitFor()
    await page.setViewportSize({ width: 390, height: 844 })
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth))
    await page.getByRole('button', { name: 'Let’s explore' }).click()
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth))
    await page.getByRole('button', { name: 'Appearance', exact: false }).click()
    await page.getByRole('button', { name: '☾ Dark' }).click()
    await page.keyboard.press('Escape')
    await page.screenshot({ path: '/tmp/bertking-kids-mobile.png', fullPage: true })
    await page.locator('.main-nav a[href="/playground/"]').click()
    await page.getByRole('textbox', { name: 'Rust source code' }).waitFor()
    await page.keyboard.press('A')
    assert.deepEqual(errors, [])
    console.log(
      'PASS: all 26 distinct letters, keyboard and touch, lock against double input, perfect S rank, mistakes/retry/B rank, mode-specific persistent leaderboard, mixed mode/quit, English, dark mode, mobile layout, Rust editor regression'
    )
  } finally {
    await browser.close()
  }
})().catch((e) => {
  console.error(e)
  process.exit(1)
})
