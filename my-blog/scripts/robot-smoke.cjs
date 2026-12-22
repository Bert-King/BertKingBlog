const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright')
const assert = require('node:assert/strict')
;(async () => {
  const browser = await chromium.launch({
    executablePath: process.env.BROWSER_EXECUTABLE || undefined,
    headless: true,
    args: ['--enable-unsafe-swiftshader'],
    ...(process.env.BROWSER_PROXY ? { proxy: { server: process.env.BROWSER_PROXY, bypass: 'localhost,127.0.0.1' } } : {}),
  })
  try {
    const page = await browser.newPage({ viewport: { width: 1280, height: 1000 } })
    const errors = []
    page.on('pageerror', e => errors.push(e.message))
    // Record playback requests without requiring an audio device in headless tests.
    await page.addInitScript(() => {
      window.playedLetters = []
      HTMLMediaElement.prototype.play = function () { window.playedLetters.push(this.src); return Promise.resolve() }
      HTMLMediaElement.prototype.pause = function () {}
    })
    const base = process.env.BLOG_URL || 'http://localhost:4181'
    await page.goto(base + '/kids/robot/?v=' + Date.now())
    await page.locator('.scene-ready canvas').waitFor()
    const auto = page.getByRole('checkbox', { name: '自动播放读音' })
    assert.equal(await auto.isChecked(), true)
    assert.equal(await page.evaluate(() => window.playedLetters.length), 0)
    await page.getByRole('combobox', { name: '你的昵称', exact: true }).fill('小雨')
    await page.getByRole('button', { name: '开始游戏 →', exact: true }).click()
    const progress = page.getByRole('progressbar')
    assert.equal(await progress.getAttribute('aria-valuemax'), '13')
    assert.equal(await page.getByRole('combobox', { name: '你的昵称', exact: true }).isDisabled(), true)
    const target = async () => (await page.locator('.robot-next strong').innerText()).trim()
    const settled = () => page.locator('.robot-board[data-moving="false"]').waitFor()
    // Force A once to check the corrected letter-name recording, independently of the random draw.
    await page.evaluate(() => {
      const game = document.querySelector('.robot-game').__vue__
      game.roundLetters = ['A', ...game.roundLetters.filter(letter => letter !== 'A')].slice(0, 13)
      game.speak()
    })
    const initial = await target()
    assert.ok((await page.evaluate(() => window.playedLetters.at(-1))).includes('/alphabet-a-v4/A.mp3'))
    const audio = await page.evaluate(async () => {
      const context = new AudioContext()
      try {
        const response = await fetch('/audio/alphabet-a-v4/A.mp3')
        const clip = await context.decodeAudioData(await response.arrayBuffer())
        const samples = clip.getChannelData(0)
        return { duration: clip.duration, peak: samples.reduce((max, sample) => Math.max(max, Math.abs(sample)), 0) }
      } finally { await context.close() }
    })
    assert.ok(audio.duration > .3 && audio.duration < 2)
    assert.ok(audio.peak > .05 && audio.peak <= 1)
    assert.ok((await page.evaluate(() => window.playedLetters.at(-1))).endsWith('/' + initial + '.mp3'))
    const wrong = initial === 'A' ? 'B' : 'A'
    await page.keyboard.press(wrong.toLowerCase())
    assert.equal(await progress.getAttribute('aria-valuenow'), '0')
    assert.ok((await page.locator('.robot-feedback').innerText()).includes('停在原地'))
    await auto.uncheck()
    const mutedCount = await page.evaluate(() => window.playedLetters.length)
    // Keyboard input must still work while the audio checkbox has focus.
    await page.keyboard.press(initial.toLowerCase())
    assert.equal(await progress.getAttribute('aria-valuenow'), '1')
    await settled()
    assert.equal(await page.evaluate(() => window.playedLetters.length), mutedCount)
    await page.getByRole('button', { name: '🔊 再听一次', exact: true }).click()
    assert.equal(await page.evaluate(() => window.playedLetters.length), mutedCount + 1)
    await auto.check()
    assert.equal(await page.evaluate(() => window.playedLetters.length), mutedCount + 2)
    const selected = [initial]
    for (let i = 1; i < 13; i++) {
      const letter = await target()
      selected.push(letter)
      await page.getByRole('button', { name: letter, exact: true }).click()
      await settled()
    }
    assert.equal(new Set(selected).size, 13)
    assert.notEqual(selected.join(''), selected.slice().sort().join(''))
    assert.equal(await progress.getAttribute('aria-valuenow'), '13')
    await page.getByRole('heading', { name: '🎉 你带哆啦美到达终点啦！' }).waitFor()
    await page.waitForFunction(() => {
      const scene=document.querySelector('.adventure-canvas')
      return scene.dataset.waving==='true' && Number(scene.dataset.faceVisibility)>.95
    })
    assert.equal(await page.locator('.adventure-canvas').getAttribute('data-expression'), 'happy')
    assert.ok((await page.locator('.celebration-banner').innerText()).includes('你是最棒的！'))
    assert.equal(await page.locator('.reward-fireworks').count(), 1)
    assert.ok(await page.locator('.firework-spark').count() >= 100)
    assert.equal(await page.locator('.reward-flower-badge').count(), 2)
    assert.ok(await page.locator('.reward-fireworks').evaluate(el => getComputedStyle(el).pointerEvents === 'none'))
    await page.emulateMedia({ reducedMotion: 'reduce' })
    assert.equal(await page.locator('.firework-burst').first().evaluate(el => getComputedStyle(el).display), 'none')
    assert.equal(await page.locator('.still-celebration').evaluate(el => getComputedStyle(el).display), 'block')
    await page.emulateMedia({ reducedMotion: 'no-preference' })
    const flowerTotal = await page.locator('.my-flower-total strong').innerText()
    assert.equal(flowerTotal, '2', 'one mistake earns two cumulative flowers')
    await page.evaluate(() => { const game=document.querySelector('.robot-game').__vue__;game.finishMove();game.finishMove() })
    assert.equal(await page.locator('.my-flower-total strong').innerText(), flowerTotal)
    await page.waitForFunction(() => window.playedLetters.some(src => src.includes('/dorami-celebration-zh-v2/congratulations.mp3')))
    const celebrationCount = () => page.evaluate(() => window.playedLetters.filter(src => src.includes('/dorami-celebration-zh-v2/')).length)
    assert.equal(await celebrationCount(), 1, 'one automatic congratulations after arrival')
    await page.waitForTimeout(400)
    assert.equal(await celebrationCount(), 1, 'render frames must not repeat the greeting')
    const fireworkStart = await page.locator('.firework-spark').first().evaluate(el => el.getAnimations()[0].startTime)
    await auto.uncheck()
    await page.getByRole('button', { name: '🔊 再听祝贺', exact: true }).click()
    assert.equal(await celebrationCount(), 2, 'manual replay works with automatic sound off')
    assert.equal(await page.locator('.firework-spark').first().evaluate(el => el.getAnimations()[0].startTime), fireworkStart, 'audio replay does not restart fireworks or grant more flowers')
    const greetingAudio = await page.evaluate(async () => {
      const context = new AudioContext()
      try {
        const response = await fetch('/audio/dorami-celebration-zh-v2/congratulations.mp3')
        const clip = await context.decodeAudioData(await response.arrayBuffer())
        return { duration: clip.duration, nonSilent: clip.getChannelData(0).some(sample => Math.abs(sample) > .01) }
      } finally { await context.close() }
    })
    assert.ok(greetingAudio.duration > 2 && greetingAudio.duration < 10 && greetingAudio.nonSilent)
    const firstWave = Number(await page.locator('.adventure-canvas').getAttribute('data-wave-angle'))
    await page.waitForTimeout(220)
    const secondWave = Number(await page.locator('.adventure-canvas').getAttribute('data-wave-angle'))
    assert.ok(Math.abs(firstWave-secondWave)>.015, 'arrival greeting waves its hand')
    await page.getByRole('button', { name: '再玩一次 ↻', exact: true }).click()
    assert.equal(await progress.getAttribute('aria-valuenow'), '0')
    assert.equal(await page.locator('.reward-fireworks').count(), 0, 'new round removes old fireworks')
    const nextRoundFirst = await target()
    await page.keyboard.press('Control+' + nextRoundFirst.toLowerCase())
    assert.equal(await progress.getAttribute('aria-valuenow'), '0')
    await page.getByRole('button', { name: '地图全屏', exact: true }).click()
    await page.locator('.map-expanded').waitFor()
    await page.getByRole('button', { name: nextRoundFirst, exact: true }).click()
    assert.equal(await progress.getAttribute('aria-valuenow'), '1')
    await settled()
    await page.getByRole('button', { name: '退出全屏', exact: true }).click()
    assert.equal(await page.evaluate(() => document.body.style.overflow), '')
    // Exercise the fixed overlay fallback, including Escape and touch-sized layout.
    await page.evaluate(() => { document.querySelector('.robot-board').requestFullscreen = undefined })
    await page.setViewportSize({ width: 390, height: 844 })
    await page.getByRole('button', { name: '地图全屏', exact: true }).click()
    await page.locator('.map-expanded').waitFor()
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth))
    const touchLetter = await target()
    await page.getByRole('button', { name: touchLetter, exact: true }).click()
    assert.equal(await progress.getAttribute('aria-valuenow'), '2')
    await settled()
    await page.keyboard.press('Escape')
    assert.equal(await page.locator('.map-expanded').count(), 0)
    await auto.uncheck()
    await page.reload()
    assert.equal(await auto.isChecked(), false)
    assert.equal(await page.getByRole('combobox', { name: '你的昵称', exact: true }).inputValue(), '小雨')
    assert.equal(await page.locator('.my-flower-total strong').innerText(), '2', 'refresh and unfinished rounds keep the prior total')
    await page.getByRole('button', { name: '开始游戏 →', exact: true }).click()
    assert.equal(await page.evaluate(() => window.playedLetters.length), 0)
    // Clicking the map/background can leave focus on body. Letters must continue working.
    await page.evaluate(() => { document.activeElement.blur() })
    const bodyTarget = await target()
    await page.keyboard.press(bodyTarget.toLowerCase())
    assert.equal(await progress.getAttribute('aria-valuenow'), '1')
    await page.waitForTimeout(600)
    const sceneState = await page.locator('.adventure-canvas').evaluate(el => ({ progress: Number(el.dataset.progress), facing: Number(el.dataset.facingDot), mode: el.dataset.cameraMode }))
    assert.equal(sceneState.mode, 'follow')
    assert.ok(Number(await page.locator('.adventure-canvas').getAttribute('data-face-visibility')) > .5, 'face is visible while walking')
    assert.ok(sceneState.progress > 0 && sceneState.progress < 1/13, 'visible intermediate walking position')
    assert.ok(sceneState.facing > .85, 'actor faces along the path rather than backwards')
    await settled()
    // Finish another round with automatic sound disabled: smiling stays, audio stays silent.
    await page.evaluate(() => {
      const game = document.querySelector('.robot-game').__vue__
      game.step = 12
    })
    await page.waitForFunction(() => Number(document.querySelector('.adventure-canvas').dataset.progress) > .92)
    await page.getByRole('button', { name: await target(), exact: true }).click()
    await settled()
    await page.getByRole('heading', { name: '🎉 你带哆啦美到达终点啦！' }).waitFor()
    await page.waitForTimeout(1200)
    assert.equal(await page.evaluate(() => window.playedLetters.length), 0, 'muted completion stays silent')
    assert.equal(await page.locator('.adventure-canvas').getAttribute('data-expression'), 'happy')
    assert.equal(await page.locator('.my-flower-total strong').innerText(), '5', 'second, perfect completion adds three flowers')
    // Enabling sound at the finish plays the greeting; restarting restores the normal smile.
    await auto.check()
    assert.equal(await celebrationCount(), 1)
    await auto.uncheck()
    await page.getByRole('button', { name: '再玩一次 ↻', exact: true }).click()
    await page.waitForFunction(() => document.querySelector('.adventure-canvas').dataset.expression === 'smile')
    // Text fields and long-press repeats must not submit game answers.
    await page.evaluate(() => { const input=document.createElement('input');input.id='keyboard-regression';document.body.appendChild(input);input.focus() })
    await page.keyboard.press((await target()).toLowerCase())
    assert.equal(await progress.getAttribute('aria-valuenow'), '0')
    await page.evaluate(() => document.querySelector('#keyboard-regression').remove())
    await page.getByRole('button', { name: 'Switch to English' }).click()
    await page.getByRole('checkbox', { name: 'Auto-play pronunciation' }).waitFor()
    await page.getByRole('button', { name: 'Fullscreen map', exact: true }).waitFor()
    await page.goto(base + '/kids/')
    await page.locator('.flower-ranking').waitFor()
    assert.ok((await page.locator('.flower-ranking').innerText()).includes('小雨'))
    assert.equal(await page.locator('.flower-ranking .flower-count b').first().innerText(), '5')
    await page.goto(base + '/')
    assert.equal(await page.locator('.flower-board').count(), 0, 'journal homepage has no kids leaderboard')
    // A second nickname has an independent cumulative record and appears below the leader.
    await page.goto(base + '/kids/robot/')
    await page.getByRole('combobox', { name: /Your nickname|你的昵称/ }).fill('小明')
    await page.getByRole('button', { name: /Start game|开始游戏/ }).click()
    await page.evaluate(() => { const game=document.querySelector('.robot-game').__vue__;game.step=12;game.mistakes=4 })
    await page.waitForFunction(() => Number(document.querySelector('.adventure-canvas').dataset.progress) > .92)
    await page.getByRole('button', { name: await target(), exact: true }).click()
    await settled()
    assert.equal(await page.locator('.my-flower-total strong').innerText(), '1')
    await page.goto(base + '/kids/')
    await page.locator('.flower-ranking').waitFor()
    assert.deepEqual(await page.locator('.flower-ranking strong').allTextContents(), ['小雨', '小明'])
    assert.deepEqual(await page.locator('.flower-count b').allTextContents(), ['5', '1'])
    assert.deepEqual(errors, [])
    console.log('PASS: 3D rendering, 13 unique random letters, wrong answer/retry, lowercase, completion/restart, default audio, mute/replay/persistence, native and fallback fullscreen, body/checkbox keyboard focus, forward walking and visible face, arrival smile/turn/wave, Chinese/English congratulations auto-play/replay/mute, cumulative flowers/nicknames/ranking/reload, kids-only leaderboard, fireworks and reduced motion, corrected A audio, touch layout, English, no page errors')
  } finally { await browser.close() }
})().catch(e => { console.error(e); process.exit(1) })
