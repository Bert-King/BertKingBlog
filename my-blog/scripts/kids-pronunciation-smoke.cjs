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
    await page.addInitScript(() => {
      Math.random = () => 0.999
      window.testSpeech = []
      window.testAudio = []
      Object.defineProperty(window, 'speechSynthesis', {
        value: {
          getVoices: () => [{ lang: 'zh-CN', name: 'Mandarin' }],
          speak: (u) => window.testSpeech.push(u.text),
          cancel: () => {},
        },
      })
      window.SpeechSynthesisUtterance = class {
        constructor(text) {
          this.text = text
        }
      }
      window.Audio = class {
        constructor() {
          this.currentTime = 0
        }
        pause() {}
        play() {
          window.testAudio.push(this.src)
          return Promise.resolve()
        }
      }
    })
    const base = process.env.BLOG_URL || 'http://localhost:4176'
    await page.goto(base + '/kids/hanzi/?verify=' + Date.now())
    await page.locator('.hanzi-audio-toggle').click()
    assert.equal(await page.locator('.hanzi-audio-toggle').getAttribute('aria-pressed'), 'false')
    await page.getByRole('button', { name: '📚 全部汉字', exact: true }).click()
    await page.getByRole('searchbox').fill('一')
    await page.locator('.hanzi-grid button').click()
    assert.deepEqual(await page.evaluate(() => testSpeech), ['一'])
    await page.getByRole('button', { name: '学这个字', exact: false }).click()
    assert.deepEqual(await page.evaluate(() => testSpeech), ['一'])
    await page.getByRole('button', { name: '听读音', exact: false }).click()
    assert.deepEqual(await page.evaluate(() => testSpeech), ['一', '一'])
    await page.reload()
    assert.equal(await page.locator('.hanzi-audio-toggle').getAttribute('aria-pressed'), 'false')
    await page.goto(base + '/kids/')
    const toggle = page.getByRole('button', { name: '🔇 自动发音已关闭', exact: true })
    await toggle.waitFor()
    await page.getByRole('button', { name: '开始探险', exact: false }).click()
    await page.waitForSelector('.target-letter')
    assert.deepEqual(await page.evaluate(() => testAudio), [])
    for (const [letter, next] of [
      ['a', 'B'],
      ['b', 'C'],
      ['c', 'D'],
    ]) {
      await page.keyboard.press(letter)
      await page.locator('.target-letter').filter({ hasText: next }).waitFor()
    }
    await page.getByRole('button', { name: '听字母发音', exact: true }).click()
    assert.ok(
      (await page.evaluate(() => testAudio)).at(-1).endsWith('/audio/alphabet-clear-v3/D.mp3')
    )
    await page.goto(base + '/kids/frog/')
    await page.getByRole('button', { name: '🔇 自动发音已关闭', exact: true }).waitFor()
    await page.getByRole('button', { name: '开始游戏', exact: false }).click()
    assert.deepEqual(await page.evaluate(() => testAudio), [])
    await page.getByRole('button', { name: '听字母', exact: true }).click()
    assert.equal((await page.evaluate(() => testAudio)).length, 1)
    await page.getByRole('button', { name: '🔇 自动发音已关闭', exact: true }).click()
    await page.reload()
    await page.getByRole('button', { name: '🔊 自动发音已开启', exact: true }).waitFor()
    assert.deepEqual(errors, [])
    console.log(
      'PASS: Hanzi speaks only 一; shared auto-sound survives reload; no automatic playback when off; manual playback works when off in all games; D uses isolated v3 audio; no browser errors'
    )
  } finally {
    await browser.close()
  }
})().catch((e) => {
  console.error(e)
  process.exit(1)
})
