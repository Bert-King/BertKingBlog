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
      HTMLMediaElement.prototype.play = function () {
        return Promise.resolve()
      }
      HTMLMediaElement.prototype.pause = function () {}
    })
    await page.clock.install()
    const base = process.env.BLOG_URL || 'http://localhost:4176'
    await page.goto(base + '/kids/?arcade=' + Date.now())
    await page.locator('.kids-game-cards a[href="/kids/moles/"]').click()
    await page.getByLabel('你的昵称').fill('Mole Star')
    await page.getByRole('button', { name: '开始游戏' }).click()
    assert.equal(await page.locator('.letter-mole').count(), 1)
    await page.clock.runFor(1900)
    const letters = await page.locator('.letter-mole strong').allTextContents()
    assert.equal(letters.length, 3)
    assert.equal(new Set(letters).size, 3)
    await page.getByRole('button', { name: '暂停', exact: true }).click()
    const frozen = await page.locator('.game-stats').innerText()
    await page.clock.runFor(10000)
    assert.equal(await page.locator('.game-stats').innerText(), frozen)
    await page.getByRole('button', { name: '继续游戏' }).click()
    await page.clock.runFor(6000)
    assert.ok((await page.locator('.game-feedback').innerText()).includes('地鼠'))
    await page.getByRole('button', { name: '结束练习' }).click()
    assert.equal(await page.locator('.rank-list li').count(), 0)
    await page.getByRole('button', { name: '开始游戏' }).click()
    for (let tick = 0; tick < 51; tick++) {
      if (await page.locator('.game-result').count()) break
      for (const l of await page.locator('.letter-mole strong').allTextContents())
        await page.keyboard.press(l.toLowerCase())
      await page.clock.runFor(900)
    }
    await page.waitForSelector('.game-result')
    assert.equal(await page.locator('.rank-medal').innerText(), 'S')
    assert.ok((await page.locator('.rank-list').innerText()).includes('Mole Star'))
    await page.reload()
    assert.equal(await page.locator('.rank-list li').count(), 1)
    await page.getByRole('button', { name: '开始游戏' }).click()
    await page.locator('.letter-mole').first().click()
    assert.ok((await page.locator('.game-stats').innerText()).includes('110'))
    await page.getByRole('button', { name: '结束练习' }).click()
    await page.locator('.kids-rules a[href="/kids/frog/"]').click()
    await page.getByLabel('你的昵称').fill('Frog Star')
    await page.getByRole('button', { name: '开始游戏' }).click()
    const target = await page.locator('.frog-goal strong').innerText()
    for (let i = 0; i < 5; i++) await page.keyboard.press(target === 'A' ? 'B' : 'A')
    assert.ok((await page.locator('.game-stats').innerText()).includes('0 / 20'))
    for (let i = 0; i < 20; i++) {
      const l = await page.locator('.frog-goal strong').innerText()
      if (i % 2 === 0) await page.keyboard.press(l.toLowerCase())
      else await page.getByRole('button', { name: '荷叶 ' + l, exact: true }).click()
      if (i === 0) {
        await page.keyboard.press(l)
        assert.ok((await page.locator('.game-stats').innerText()).includes('1 / 20'))
      }
      await page.clock.runFor(700)
    }
    await page.waitForSelector('.game-result')
    assert.equal(await page.locator('.rank-medal').innerText(), 'B')
    assert.ok((await page.locator('.game-stats').innerText()).includes('80%'))
    assert.equal(await page.locator('.rank-list li').count(), 1)
    await page.reload()
    assert.ok((await page.locator('.rank-list').innerText()).includes('Frog Star'))
    await page.getByRole('button', { name: '开始游戏' }).click()
    await page.evaluate(() => {
      Object.defineProperty(document, 'hidden', { configurable: true, value: true })
      document.dispatchEvent(new Event('visibilitychange'))
    })
    await page.getByRole('button', { name: '继续游戏' }).waitFor()
    await page.evaluate(() =>
      Object.defineProperty(document, 'hidden', { configurable: true, value: false })
    )
    await page.getByRole('button', { name: '继续游戏' }).click()
    await page.getByRole('button', { name: '全屏放大' }).click()
    assert.ok(await page.evaluate(() => !!document.fullscreenElement))
    await page.getByRole('button', { name: '退出全屏' }).click()
    await page.setViewportSize({ width: 390, height: 844 })
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth))
    await page.screenshot({ path: '/tmp/bertking-frog-mobile.png', fullPage: true })
    await page.getByRole('button', { name: '结束练习' }).click()
    await page.getByRole('button', { name: 'Switch to English' }).click()
    await page.getByRole('button', { name: 'Start game' }).waitFor()
    await page.goto(base + '/kids/moles/')
    await page.getByRole('button', { name: 'Start game' }).click()
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth))
    await page.screenshot({ path: '/tmp/bertking-moles-mobile.png', fullPage: true })
    await page.locator('.main-nav a[href="/playground/"]').click()
    await page.getByRole('textbox', { name: 'Rust source code' }).waitFor()
    await page.clock.runFor(50000)
    assert.deepEqual(errors, [])
    console.log(
      'PASS: hub entries; distinct live moles; keyboard/touch hits; expiry; paused time; quit not ranked; S rank and persisted mole scores; 20 frog hops with animation lock, errors/B rank and separate scores; visibility pause; fullscreen; mobile/English; route cleanup; Rust editor regression'
    )
  } finally {
    await browser.close()
  }
})().catch((e) => {
  console.error(e)
  process.exit(1)
})
