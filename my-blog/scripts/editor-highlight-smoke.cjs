const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright')
const assert = require('node:assert/strict')
const base = process.env.BLOG_URL || 'http://127.0.0.1:4187'
const LIVE = process.env.LIVE === '1'
let runMode = 'ok'
const RUN_RESPONSES = {
  ok: { success: true, stdout: 'hello from highlight smoke\n', stderr: '' },
  err: { success: false, stdout: '', stderr: 'error[E0308]: mismatched types\n' },
}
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
    if (!LIVE) {
      await page.route('https://play.rust-lang.org/execute', (route) =>
        route.fulfill({
          status: 200,
          contentType: 'application/json',
          body: JSON.stringify(RUN_RESPONSES[runMode]),
        })
      )
    }
    await page.goto(base + '/playground/?test=' + Date.now())
    await page.locator('.cm-editor').waitFor({ timeout: 20000 })

    console.log("step 1: highlighting")
    // 1. 语法高亮：关键字与字符串 token
    assert.ok((await page.locator('.cm-editor .tok-keyword').count()) > 0, 'keyword tokens present')
    assert.ok((await page.locator('.cm-editor .tok-string').count()) > 0, 'string tokens present')

    console.log("step 2: completion on type")
    // 2. 输入触发补全
    const editor = page.getByRole('textbox', { name: 'Rust 源代码' })
    await editor.click()
    await editor.press('Meta+a')
    await page.keyboard.type('pri')
    const tooltip = page.locator('.cm-tooltip-autocomplete')
    await tooltip.waitFor({ timeout: 5000 })
    assert.ok((await tooltip.innerText()).includes('println!'), 'completion offers println!')
    await page.waitForTimeout(400)
    await page.keyboard.press('Enter')
    await page.waitForTimeout(600)
    const afterAccept = await editor.innerText()
    assert.ok(
      ['print!', 'println!', 'println!("")'].includes(afterAccept),
      'completion accepted, got: ' + afterAccept
    )

    console.log("step 3: Ctrl+Space")
    // 3. Ctrl+Space 显式补全，Esc 关闭
    await editor.click()
    await editor.press('Meta+a')
    await page.keyboard.type('let x = 1')
    await page.keyboard.press('Control+Space')
    await tooltip.waitFor({ timeout: 5000 })
    await page.keyboard.press('Escape')
    await tooltip.waitFor({ state: 'hidden', timeout: 5000 })

    console.log("step 4: run success")
    // 4. 运行成功（本地用桩响应）
    runMode = 'ok'
    await editor.click()
    await editor.press('Meta+a')
    await page.keyboard.insertText('fn main() { let name = "Rust"; println!("Hello, {name}!"); }')
    await page.getByRole('button', { name: '▶ 运行', exact: true }).click()
    await page.getByRole('status').filter({ hasText: '执行成功' }).waitFor({ timeout: LIVE ? 60000 : 5000 })
    assert.ok(
      (await page.locator('.runner-result').innerText()).includes(
        LIVE ? 'Hello, Rust' : 'hello from highlight smoke'
      )
    )

    console.log("step 5: compile error")
    // 5. 编译错误（本地用桩响应），Control+Enter 运行
    runMode = 'err'
    await editor.click()
    await editor.press('Meta+a')
    await page.keyboard.insertText('fn main() { let x: i32 = "s"; }')
    await page.keyboard.press('Control+Enter')
    await page.getByRole('status').filter({ hasText: '编译或运行失败' }).waitFor({ timeout: LIVE ? 60000 : 5000 })
    assert.ok((await page.locator('.runner-result').innerText()).includes('E0308'))

    console.log("step 6: draft persistence")
    // 6. 草稿持久化
    await editor.click()
    await editor.press('Meta+a')
    await page.keyboard.insertText('// highlight-smoke draft marker\n')
    await page.waitForTimeout(400)
    await page.reload()
    await page.locator('.cm-editor').waitFor({ timeout: 20000 })
    assert.ok(
      (await page.getByRole('textbox', { name: 'Rust 源代码' }).innerText()).includes(
        'highlight-smoke draft marker'
      ),
      'draft survives reload'
    )

    console.log("step 7: mode sync")
    // 7. 明暗模式跟随
    await page.evaluate(() => document.documentElement.setAttribute('data-mode', 'dark'))
    await page.waitForFunction(
      () => getComputedStyle(document.querySelector('.cm-editor')).backgroundColor === 'rgb(18, 23, 21)',
      null,
      { timeout: 5000 }
    )
    await page.evaluate(() => document.documentElement.removeAttribute('data-mode'))
    await page.waitForFunction(
      () => getComputedStyle(document.querySelector('.cm-editor')).backgroundColor === 'rgb(255, 254, 250)',
      null,
      { timeout: 5000 }
    )

    console.log("step 8: mobile")
    // 8. 移动端
    await page.setViewportSize({ width: 375, height: 667 })
    await page.goto(base + '/playground/?m=1')
    await page.locator('.cm-editor').waitFor({ timeout: 20000 })
    const overflow = await page.evaluate(() => document.scrollingElement.scrollWidth - window.innerWidth)
    assert.ok(overflow <= 1, 'no horizontal overflow, got ' + overflow)

    assert.deepEqual(errors, [], 'no page errors: ' + errors.join(' | '))
    console.log('PASS editor-highlight-smoke (highlight, completion, mocked run, drafts, mode sync, mobile)')
  } finally {
    await browser.close()
  }
})().catch((err) => {
  console.error('FAIL', err.message)
  process.exit(1)
})
