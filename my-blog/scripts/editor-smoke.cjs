const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright')
const assert = require('node:assert/strict')
const base = process.env.BLOG_URL || 'http://localhost:4176'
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
    await page.goto(base + '/playground/?test=' + Date.now())
    const editor = page.getByRole('textbox', { name: 'Rust 源代码' })
    await editor.fill('fn main() { println!("editor verified"); }')
    await page.getByRole('button', { name: '▶ 运行', exact: true }).click()
    await page.getByRole('status').filter({ hasText: '执行成功' }).waitFor({ timeout: 60000 })
    assert.ok((await page.locator('.runner-result').innerText()).includes('editor verified'))
    await page.reload()
    assert.equal((await editor.innerText()).trim(), 'fn main() { println!("editor verified"); }')
    const external = new URL(
      await page.getByRole('link', { name: '在官方 Playground 打开' }).getAttribute('href')
    )
    assert.equal(external.searchParams.get('code'), (await editor.innerText()).trim())
    await editor.fill('fn main() { let number: u32 = "wrong"; }')
    await editor.press('Control+Enter')
    await page.getByRole('status').filter({ hasText: '编译或运行失败' }).waitFor({ timeout: 60000 })
    assert.ok((await page.locator('.runner-result').innerText()).includes('mismatched types'))
    await editor.fill('#[test]\nfn arithmetic() { assert_eq!(2 + 2, 4); }')
    await page.getByLabel('操作', { exact: true }).selectOption('test')
    await page.getByRole('button', { name: '运行测试' }).click()
    await page.getByRole('status').filter({ hasText: '执行成功' }).waitFor({ timeout: 60000 })
    assert.ok((await page.locator('.runner-result').innerText()).includes('1 passed'))
    await page.route('https://play.rust-lang.org/execute', (r) => r.abort('failed'))
    await page.getByRole('button', { name: '运行测试' }).click()
    await page.getByRole('alert').waitFor()
    assert.ok((await page.getByRole('alert').innerText()).includes('Playground'))
    await page.unroute('https://play.rust-lang.org/execute')
    await page.route('https://play.rust-lang.org/execute', async (r) => {
      await new Promise((resolve) => setTimeout(resolve, 1200))
      await r.abort().catch(() => {})
    })
    await page.getByRole('button', { name: '运行测试' }).click()
    await page.getByRole('button', { name: '停止等待' }).click()
    await page.getByRole('status').filter({ hasText: '已停止等待' }).waitFor()
    await page.getByRole('button', { name: '恢复原始代码' }).click()
    assert.ok((await editor.innerText()).trim().includes('Hello,'))
    await page.getByRole('button', { name: 'Switch to English' }).click()
    await page.getByRole('textbox', { name: 'Rust source code' }).waitFor()
    await page.getByRole('button', { name: 'Appearance', exact: false }).click()
    await page.getByRole('button', { name: '☾ Dark' }).click()
    await page.keyboard.press('Escape')
    await page.setViewportSize({ width: 390, height: 844 })
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth))
    await page.locator('.main-nav a[href="/"]').click()
    await page.locator('.main-nav a[href="/playground/"]').click()
    assert.ok(
      (await page.getByRole('textbox', { name: 'Rust source code' }).innerText()).trim().includes(
        'Hello,'
      )
    )
    if (process.env.EDITOR_FIXTURE) {
      await page.goto(base + '/__editor-check/')
      await page.waitForSelector('.rust-runner')
      assert.equal(await page.locator('.rust-runner').count(), 2)
      assert.ok(
        (await page.locator('.rust-runner').first().getByRole('textbox').innerText()).includes('<script> & {{ safe }}')
      )
      assert.equal(await page.locator('.article-content pre.language-java').count(), 1)
      await page.locator('.rust-runner').first().getByRole('textbox').fill('fn main() { println!("draft one"); }')
      await page.reload()
      assert.ok((await page.locator('.rust-runner').first().getByRole('textbox').innerText()).includes('draft one'))
      assert.ok((await page.locator('.rust-runner').nth(1).getByRole('textbox').innerText()).includes('second block'))
    }
    assert.deepEqual(errors, [])
    console.log(
      'PASS: real Rust run, compiler diagnostics, tests, draft persistence, Playground handoff, failure/cancellation, reset, language, dark mode, mobile, route navigation' +
        (process.env.EDITOR_FIXTURE
          ? ', Markdown rust/rs blocks, escaped code, isolated drafts, Java unchanged'
          : '')
    )
  } finally {
    await browser.close()
  }
})().catch((e) => {
  console.error(e)
  process.exit(1)
})
