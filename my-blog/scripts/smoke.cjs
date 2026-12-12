const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright')
const assert = require('node:assert/strict')
const baseURL = process.env.BLOG_URL || 'http://localhost:4173'
;(async () => {
  const browser = await chromium.launch({
    executablePath: process.env.BROWSER_EXECUTABLE || undefined,
    headless: true,
  })
  try {
    const page = await browser.newPage({ viewport: { width: 1440, height: 1000 } })
    const errors = []
    page.on('pageerror', (e) => errors.push(e.message))
    await page.goto(baseURL)
    await page.waitForSelector('.post-row')

    assert.equal(await page.locator('.post-row').count(), 8)
    await page.getByRole('button', { name: 'Switch to English' }).click()
    await page.getByRole('heading', { name: 'Stay curious. Keep growing.' }).waitFor()
    await page.getByRole('button', { name: 'Appearance', exact: false }).click()
    for (const [name, id] of [
      ['Ocean', 'ocean'],
      ['Forest', 'forest'],
      ['Iris', 'violet'],
      ['Rose', 'rose'],
      ['Paper', 'paper'],
    ]) {
      await page.getByRole('button', { name, exact: true }).click()
      assert.equal(await page.locator('html').getAttribute('data-theme'), id)
      for (const [name, id] of [
        ['☾ Dark', 'dark'],
        ['☀ Light', 'light'],
      ]) {
        await page.getByRole('button', { name, exact: true }).click()
        assert.equal(await page.locator('html').getAttribute('data-mode'), id)
      }
    }
    await page.getByRole('button', { name: 'Ocean', exact: true }).click()
    await page.getByRole('button', { name: '☾ Dark', exact: true }).click()
    await page.reload()
    await page.waitForSelector('.post-row')
    assert.equal(await page.locator('html').getAttribute('data-theme'), 'ocean')
    assert.equal(await page.locator('html').getAttribute('data-mode'), 'dark')
    assert.equal(await page.locator('html').getAttribute('lang'), 'en')

    await page.getByRole('button', { name: 'Appearance', exact: false }).click()
    await page.getByRole('button', { name: '◐ Auto', exact: true }).click()
    await page.emulateMedia({ colorScheme: 'light' })
    await page.waitForFunction(() => document.documentElement.dataset.mode === 'light')
    await page.emulateMedia({ colorScheme: 'dark' })
    await page.waitForFunction(() => document.documentElement.dataset.mode === 'dark')
    await page.keyboard.press('Escape')
    assert.equal(await page.locator('#appearance-panel').count(), 0)
    await page.getByRole('searchbox').fill('Binder')
    assert.ok((await page.locator('.post-row').count()) > 0)
    await page.getByRole('searchbox').fill('zzzz-not-found')
    await page.getByRole('heading', { name: 'No notes found' }).waitFor()
    await page.getByRole('button', { name: 'Reset filters' }).click()
    await page.getByRole('button', { name: 'Next →' }).click()
    assert.match(await page.locator('.pagination>span').innerText(), /^2 \/ \d+$/)
    await page.locator('.category-tabs a').filter({ hasText: 'Mobile' }).click()
    assert.ok(
      (await page.locator('.post-category').allTextContents()).every((t) => t.includes('Mobile'))
    )
    await page.locator('.post-row h3 a').first().click()
    await page.waitForSelector('.article-content')
    assert.ok((await page.locator('.article-content').innerText()).length > 100)
    await page.reload()
    await page.waitForSelector('.article-content')

    await page.goto(baseURL + '/tag/')
    await page.locator('.tag-filter button').nth(1).click()
    assert.ok((await page.locator('.post-row').count()) > 0)
    await page.goto(baseURL + '/tag/android/')
    await page.waitForSelector('.post-row')
    assert.ok((await page.locator('.post-tags').allTextContents()).every(text => text.includes('Android')))
    await page.setViewportSize({ width: 390, height: 844 })
    await page.goto(baseURL)
    await page.waitForSelector('.post-row')
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth))
    await page.getByRole('button', { name: 'Appearance', exact: false }).click()
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth))
    await page.goto(baseURL + '/404.html')
    await page.getByRole('heading', { name: 'This page wandered off' }).waitFor()
    assert.deepEqual(errors, [])
    console.log(
      'PASS: desktop/mobile, 5 palettes × light/dark, persisted settings, system mode, language, search, pagination, categories, article reload, tags, 404; no browser errors'
    )
  } finally {
    await browser.close()
  }
})().catch((e) => {
  console.error(e)
  process.exit(1)
})
