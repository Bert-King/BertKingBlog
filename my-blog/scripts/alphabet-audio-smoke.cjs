const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright')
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
    await page.goto(
      (process.env.BLOG_URL || 'http://localhost:4176') + '/kids/?audio=' + Date.now()
    )
    const response = page.waitForResponse(
      (r) => r.url().includes('/audio/alphabet-clear-v3/') && r.ok()
    )
    await page.getByRole('button', { name: '开始探险' }).click()
    await response
    console.log(
      await page.evaluate(async () => {
        const base = '/audio/alphabet-clear-v3/'
        const r = await fetch(base + 'manifest.json')
        if (!r.ok) throw Error('manifest missing')
        const m = await r.json()
        if (
          m.voice !== 'Samantha' ||
          Object.keys(m.utterances).length !== 26 ||
          m.utterances.D !== 'dee'
        )
          throw Error('incorrect voice or alphabet')
        const context = new AudioContext()
        try {
          for (const letter of 'ABCDEFGHIJKLMNOPQRSTUVWXYZ') {
            if (!m.utterances[letter]) throw Error('missing isolated utterance ' + letter)
            const response = await fetch(base + letter + '.mp3')
            if (!response.ok) throw Error('missing ' + letter)
            const clip = await context.decodeAudioData(await response.arrayBuffer())
            if (
              clip.duration < 0.2 ||
              clip.duration > 3 ||
              !clip.getChannelData(0).some((v) => Math.abs(v) > 0.01)
            )
              throw Error('invalid audio ' + letter)
          }
          return 'PASS: isolated US letter-name inputs, 26 decodable non-silent clips, automatic playback uses versioned assets'
        } finally {
          await context.close()
        }
      })
    )
  } finally {
    await browser.close()
  }
})().catch((e) => {
  console.error(e)
  process.exit(1)
})
