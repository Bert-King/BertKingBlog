<template>
  <section class="star-alphabet">
    <header class="star-page-header">
      <router-link to="/kids/">← {{ t('儿童乐园', 'Kids’ Park') }}</router-link>
      <div><span class="star-eyebrow">ALPHABET ODYSSEY</span><h1>{{ t('星际学字母', 'Alphabet Odyssey') }}</h1></div>
      <div class="star-audio-controls"><button class="star-sound-toggle" :aria-pressed="String(soundEnabled)" @click="toggleSound">{{ soundEnabled ? t('🔊 发音开启', '🔊 Sound on') : t('🔇 发音关闭', '🔇 Sound off') }}</button><button class="star-hear-letter" :disabled="!soundEnabled || !ready || phase !== 'finding'" :aria-label="t('再听字母发音', 'Hear the letter again')" @click="speakLetter">🔈</button></div>
      <button class="star-expand" :aria-pressed="String(expanded)" @click="expanded = !expanded">{{ expanded ? t('缩小 ↙', 'Minimize ↙') : t('放大玩 ↗', 'Expand ↗') }}</button>
    </header>
    <section ref="stage" class="star-universe" :class="{ 'star-universe-expanded': expanded }" :aria-label="t('星际字母探险', 'Space alphabet adventure')">
      <div ref="canvas" class="star-universe-canvas" aria-hidden="true"></div>
      <div class="star-nebula" aria-hidden="true"></div>
      <p v-if="audioNotice" class="star-audio-notice" role="status">{{ audioNotice }}</p>
      <div class="star-mission-bar"><span>✦ {{ t('第', 'LEVEL ') }}{{ level }}{{ t('关', '') }} <b>{{ t('顺序星球探险', 'WORLDS IN ORDER') }}</b></span><span class="star-count">🧑‍🚀 {{ completedFlights }} / 13 {{ t('次跳跃', 'jumps') }}</span><button v-if="expanded" class="star-exit" @click="expanded = false">{{ t('退出放大', 'Minimize') }} ↙</button></div>
      <div class="star-current-stop" :data-world-id="(flying ? nextStop : currentStop).id"><span>{{ flying ? t('下一站', 'NEXT STOP') : t('你来到了', 'YOU ARE ON') }}</span><h2>{{ name(flying ? nextStop : currentStop) }}</h2><p v-if="!flying && phase !== 'complete'">{{ t('点击字母，让宇航员跳到下一颗星球', 'Tap the letter to jump') }} <b>{{ target }}</b></p></div>
      <div v-if="unavailable" class="star-fallback-world" :style="{ background: currentStop.color }" aria-hidden="true"></div>
      <button v-if="phase === 'finding' || phase === 'correct'" class="star-letter" :class="{ 'star-letter-correct': phase === 'correct', 'star-letter-fallback': unavailable }" :style="letterStyle" :disabled="phase !== 'finding' || !ready" :aria-label="t('点击字母 ', 'Tap letter ') + target" @click="collect(target)"><span>{{ target }}</span><small>{{ phase === 'correct' ? '✓' : '✦' }}</small></button>
      <div class="star-message" :class="{ 'star-message-success': phase === 'correct' }" role="status" aria-live="polite"><template v-if="phase === 'correct'">{{ t('答对啦！跳到 ' + nextStop.letter + ' 星球！', 'You got it! Let’s jump to Planet ' + nextStop.letter + '!') }} 🧑‍🚀</template><template v-else-if="flying">{{ t('宇航员正在跳跃：' + currentStop.letter + ' 星球 → ' + nextStop.letter + ' 星球', 'Jumping from Planet ' + currentStop.letter + ' to Planet ' + nextStop.letter) }}</template><template v-else-if="phase === 'landing'">{{ t('抵达 ' + currentStop.letter + ' 星球啦！', 'Welcome to Planet ' + currentStop.letter + '!') }}</template><template v-else-if="phase === 'finding'">{{ feedback || t('点 ' + target + '，跳到 ' + nextStop.letter + ' 星球！', 'Tap ' + target + ' to fly to Planet ' + nextStop.letter + '!') }}</template></div>

      <RewardFireworks v-if="phase === 'complete'" class="star-fireworks" :flowers="3" />
      <div v-if="phase === 'complete'" class="star-level-complete" role="status"><span class="star-complete-stars">✧ ★ ✧</span><p>{{ t('已跳到 ' + currentStop.letter + ' 星球 · 完成 13 次跳跃', 'Arrived at Planet ' + currentStop.letter + ' · 13 jumps complete') }}</p><h2>{{ t('太棒啦，小小宇航员！', 'Amazing work, little astronaut!') }}</h2><p class="star-praise">{{ t('13 个字母朋友，都被你找到啦！认真观察、勇敢探索的你，真棒！', 'You found all 13 letter friends! You looked carefully and explored bravely. Well done!') }}</p><div class="star-collected-letters">{{ letters.join(' ') }}</div><button @click="startLevel(level + 1, true)">{{ t('下一关 · 再跳 13 次', 'Next level · 13 more jumps') }} →</button><button class="star-replay" :disabled="!soundEnabled" @click="congratulate">🔊 {{ t('再听夸奖', 'Hear your praise again') }}</button><button class="star-replay" @click="startLevel(level)">{{ t('本关重玩 · 字母换一换', 'Replay this route · New letters') }}</button></div>
      <footer class="star-map" :aria-label="t('本关 14 个星球，13 次跳跃', '14 worlds and 13 jumps in this level')"><div v-for="(stop, i) in stops" :key="stop.id" class="star-map-stop" :data-world-id="stop.id" :class="{ reached: i <= completedFlights, active: i === completedFlights }"><i :style="{ background: stop.color }">{{ i < completedFlights ? '✓' : '' }}</i><small>{{ stop.letter }}</small></div></footer>
      <small class="star-art-note">{{ t('欢迎来到字母宇宙 · 每一颗星球，都是一位字母朋友', 'Welcome to the alphabet universe · A letter friend on every world') }}</small>
    </section>
    <div class="star-parent-controls"><p>{{ t('沿着星球的排列顺序逐颗前进，每关跳跃 13 次。字母在旅程开始时就放好了，跳过去和落地后都不会变。', 'Visit neighboring worlds in order, with 13 jumps per level. Letters are placed before the journey and stay the same as you approach and land.') }}</p><button :disabled="phase === 'correct' || flying || !ready" @click="startLevel(level)">{{ t('↻ 本关重玩 · 换字母', '↻ Replay this route · New letters') }}</button></div>
  </section>
</template>
<script>
import { STAR_STOPS, STAR_FLIGHT_MS, createStarRoute, createStarWorlds } from './star-alphabet-data'
import RewardFireworks from './RewardFireworks.vue'
export default {
  components: { RewardFireworks },
  inject: { blogPreferences: { default: null } },
  data: () => ({ worlds: STAR_STOPS.slice(), route: STAR_STOPS.slice(0, 14), soundEnabled: true, audioNotice: '', level: 1, completedFlights: 0, phase: 'finding', ready: false, unavailable: false, expanded: false, feedback: '', anchor: { x: 50, y: 47 } }),
  computed: {
    stops() { return this.route },
    letters() { return this.route.slice(0,13).map(stop=>stop.letter) },
    target() { return this.letters[Math.min(this.completedFlights, 12)] },
    currentStop() { return this.stops[this.completedFlights] },
    nextStop() { return this.stops[Math.min(this.completedFlights + 1, 13)] },
    flying() { return this.phase === 'flying' },
    letterStyle() { return { left: this.anchor.x + '%', top: this.anchor.y + '%' } },
  },
  async mounted() {
    this.disposed = false
    this.worlds = createStarWorlds()
    this.route = createStarRoute('A', this.worlds)
    try { this.soundEnabled = localStorage.getItem('bertking-star-alphabet-sound') !== 'off' } catch (_) {}
    this.letterAudio = new Audio()
    this.letterAudio.preload = 'auto'
    this.lastSpokenTarget = ''
    this.keyHandler = e => {
      if (e.key === 'Escape') { this.expanded = false; return }
      if (e.repeat || e.ctrlKey || e.metaKey || e.altKey || /^(INPUT|SELECT|TEXTAREA)$/.test(e.target.tagName) || e.target.isContentEditable) return
      if (/^[a-z]$/i.test(e.key) && this.phase === 'finding' && this.ready) { e.preventDefault(); this.collect(e.key.toUpperCase()) }
    }
    window.addEventListener('keydown', this.keyHandler)
    try {
      const { createAlphabetSpaceScene } = await import(/* webpackChunkName: "star-alphabet-3d" */ './alphabet-space-scene')
      if (this.disposed) return
      this.space = createAlphabetSpaceScene(this.$refs.canvas, this.worlds, () => this.arrive(), position => {
        if (Math.abs(this.anchor.x - position.x) > .05 || Math.abs(this.anchor.y - position.y) > .05) this.anchor = position
      })
      this.space.finish(this.currentStop.id)
    } catch (_) { this.unavailable = true }
    if (!this.disposed) { this.ready = true; if (this.soundEnabled) this.speakLetter() }
  },
  beforeDestroy() { this.disposed = true; this.clearTimers(); this.stopAudio(); window.removeEventListener('keydown', this.keyHandler); if (this.space) this.space.dispose() },
  methods: {
    t(zh, en) { return this.blogPreferences && this.blogPreferences.lang === 'en' ? en : zh },
    name(stop) { return this.t(stop.zh, stop.en) },
    clearTimers() { clearTimeout(this.rewardTimer); clearTimeout(this.landingTimer); clearTimeout(this.flightTimer) },
    stopAudio() {
      this.audioRequest = (this.audioRequest || 0) + 1
      if (this.letterAudio) { this.letterAudio.pause(); this.letterAudio.currentTime = 0 }
    },
    toggleSound() {
      this.soundEnabled = !this.soundEnabled
      try { localStorage.setItem('bertking-star-alphabet-sound', this.soundEnabled ? 'on' : 'off') } catch (_) {}
      this.stopAudio(); this.audioNotice = ''
      if (this.soundEnabled) {
        if (this.phase === 'complete') this.congratulate()
        else if (this.phase === 'finding') this.speakLetter()
      }
    },
    playClip(path, letter = '') {
      if (!this.soundEnabled || !this.letterAudio || this.disposed) return
      this.stopAudio(); this.audioNotice = ''
      const request = this.audioRequest
      this.letterAudio.src = this.$withBase(path)
      this.letterAudio.play().then(() => {
        if (request === this.audioRequest && letter) this.lastSpokenTarget = letter
      }).catch(error => {
        if (request !== this.audioRequest || error.name === 'AbortError' || this.disposed) return
        this.audioNotice = error.name === 'NotAllowedError'
          ? this.t('点一下顶部的小喇叭，就能听到发音。', 'Tap the speaker above to enable audio.')
          : this.t('声音暂时未能播放，可以点喇叭重试。', 'Audio could not play. Tap the speaker to retry.')
      })
    },
    speakLetter() {
      if (!['finding', 'correct'].includes(this.phase) || !this.ready) return
      const letter = this.target, directory = letter === 'A' ? 'alphabet-a-v4' : 'alphabet-clear-v3'
      this.playClip('/audio/' + directory + '/' + letter + '.mp3', letter)
    },
    congratulate() {
      if (this.phase === 'complete') this.playClip('/audio/dorami-celebration-zh-v2/congratulations.mp3')
    },
    collect(letter) {
      if (!this.ready || this.phase !== 'finding') return
      if (letter !== this.target) { this.feedback = this.t('找找看，这颗星球上的字母是 ' + this.target + '。', 'Look for ' + this.target + ' on this world.'); return }
      if (this.soundEnabled && this.lastSpokenTarget !== this.target) this.speakLetter()
      this.phase = 'correct'; this.feedback = ''
      this.rewardTimer = setTimeout(() => { if (!this.disposed) this.launch() }, 1400)
    },
    launch() {
      if (this.phase !== 'correct') return
      this.phase = 'flying'; this.stopAudio(); this.audioNotice = ''
      if (this.space) this.space.travel(this.currentStop.id, this.nextStop.id)
      this.flightTimer = setTimeout(() => this.arrive(), STAR_FLIGHT_MS + 80)
    },
    arrive() {
      if (!this.flying) return
      this.clearTimers()
      if (this.space) this.space.finish(this.nextStop.id)
      this.completedFlights++
      this.feedback = ''; this.lastSpokenTarget = ''
      this.phase = 'landing'
      this.landingTimer = setTimeout(() => {
        if (this.disposed) return
        this.phase = this.completedFlights === 13 ? 'complete' : 'finding'
        if (this.soundEnabled) {
          if (this.phase === 'complete') this.congratulate()
          else this.speakLetter()
        }
      }, 300)
    },
    startLevel(level, continueFromHere = false) {
      if (!this.ready || this.flying || this.phase === 'correct') return
      const startId = continueFromHere ? this.currentStop.id : this.route[0].id
      this.clearTimers(); this.stopAudio()
      if (!continueFromHere) this.worlds = createStarWorlds(this.worlds)
      this.route = createStarRoute(startId, this.worlds)
      if (this.space) this.space.setWorlds(this.worlds)
      this.level = level; this.completedFlights = 0; this.phase = 'finding'; this.feedback = ''; this.audioNotice = ''; this.lastSpokenTarget = ''
      if (this.space) this.space.finish(this.currentStop.id)
      if (this.soundEnabled) this.speakLetter()
    },
  },
}
</script>
<style>
.star-alphabet{max-width:1400px;margin:auto;padding:26px 28px 44px}.star-alphabet *{box-sizing:border-box}.star-page-header{display:flex;align-items:center;gap:28px;margin-bottom:22px}.star-page-header>a{font-size:12px;color:inherit;text-decoration:none}.star-page-header>div{flex:1}.star-eyebrow{font-size:9px;letter-spacing:3px;opacity:.5}.star-page-header h1{font-size:28px;margin:5px 0 0}.star-expand,.star-parent-controls button{font:inherit;font-size:12px;border:1px solid #8a959b55;border-radius:30px;padding:10px 16px;background:transparent;color:inherit;cursor:pointer}.star-universe{position:relative;height:calc(100dvh - 250px);min-height:580px;max-height:900px;border-radius:24px;overflow:hidden;background:radial-gradient(ellipse at 70% 60%,#102744,#050a19 80%);color:#f2f6ff;isolation:isolate}.star-universe-expanded{position:fixed;inset:8px;height:auto;max-height:none;min-height:0;z-index:1000;box-shadow:0 0 0 30px #050a19}.star-universe-canvas{position:absolute;inset:0;touch-action:none}.star-universe-canvas canvas{display:block;width:100%;height:100%}.star-nebula{position:absolute;width:450px;height:450px;right:-200px;top:-150px;background:radial-gradient(circle,#7472e014,transparent 70%);pointer-events:none}.star-mission-bar{position:absolute;left:28px;right:28px;top:24px;display:flex;align-items:center;gap:16px;font-size:11px;letter-spacing:1px}.star-mission-bar>b{font-weight:500}.star-mission-bar b{color:#b6dbe6;margin-left:12px}.star-count{margin-left:auto;border:1px solid #a5c8dd33;background:#10203588;border-radius:30px;padding:9px 14px}.star-exit{background:transparent;color:#fff;border:1px solid #ffffff44;border-radius:20px;padding:9px 12px;cursor:pointer}.star-current-stop{position:absolute;top:96px;left:36px;pointer-events:none;text-shadow:0 2px 20px #0009}.star-current-stop>span{font-size:10px;letter-spacing:3px;color:#9dbbd4}.star-current-stop h2{color:white;font-size:32px;margin:10px 0}.star-current-stop p{font-size:12px;color:#c0d4e5}.star-current-stop p b{color:#fff4b1;margin-left:6px}.star-letter{position:absolute;transform:translate(-50%,-50%);width:116px;height:130px;display:grid;place-content:center;border:1px solid #fff6;border-radius:28px;background:linear-gradient(150deg,#fffdf8f5,#d9edfff0);box-shadow:0 12px 0 #1d366a88,0 16px 50px #94c8ff70,inset 0 2px 0 white;color:#19365a;cursor:pointer;z-index:2}.star-letter>span{font-family:Arial,sans-serif;font-weight:800;font-size:86px;line-height:1;animation:star-letter-float 2.5s ease-in-out infinite}.star-letter small{position:absolute;right:-12px;top:-12px;width:32px;height:32px;display:grid;place-items:center;border:3px solid #fff3;border-radius:50%;background:#fbd66d;color:#5d4318;font-size:15px}.star-letter:hover{filter:brightness(1.08)}.star-letter:focus-visible{outline:4px solid #ffdf83;outline-offset:9px}.star-letter-correct{background:linear-gradient(135deg,#c2ffda,#83e8ca);border-color:#bbffcf;animation:star-letter-celebrate .6s ease-in-out infinite alternate}.star-letter:disabled{cursor:default}.star-message{position:absolute;left:20px;right:20px;bottom:145px;text-align:center;font-size:15px;color:#b8d0e9;pointer-events:none;text-shadow:0 2px 15px #000}.star-message-success{font-size:22px;font-weight:600;color:#c4ffdc}.star-map{position:absolute;bottom:43px;left:8%;right:8%;display:flex;justify-content:space-between;gap:6px}.star-map:before{content:'';position:absolute;top:10px;left:10px;right:10px;height:1px;background:#bed4ef33;z-index:-1}.star-map-stop{display:flex;flex-direction:column;align-items:center;gap:9px;opacity:.38}.star-map-stop i{width:22px;height:22px;display:grid;place-items:center;border:2px solid #193047;border-radius:50%;box-shadow:inset -4px -3px 6px #0005;font-size:11px;font-style:normal;color:white}.star-map-stop small{font-size:10px}.star-map-stop.reached{opacity:1}.star-map-stop.active i{outline:2px solid #aee7e1;outline-offset:4px}.star-art-note{position:absolute;bottom:13px;left:14px;right:14px;text-align:center;font-size:9px;color:#67839f;letter-spacing:.5px}.star-parent-controls{display:flex;justify-content:space-between;align-items:center;gap:22px;margin-top:20px}.star-parent-controls p{font-size:12px;opacity:.6;line-height:1.8}.star-parent-controls>div{display:flex;align-items:center;gap:8px;white-space:nowrap}.star-parent-controls>div>span{font-size:11px;opacity:.5;margin-right:4px}.star-parent-controls button[aria-pressed="true"]{background:#b0c9cd22;border-color:#548b93}.star-parent-controls button:disabled{opacity:.4;cursor:default}.star-level-complete{position:absolute;inset:80px 10% 120px;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;border:1px solid #c6e8ff33;border-radius:28px;background:#08182aeF;z-index:3;box-shadow:0 24px 100px #0008;padding:24px}.star-complete-stars{font-size:48px;letter-spacing:12px;color:#ffe49c}.star-level-complete p{font-size:14px;color:#b1d9e8}.star-level-complete h2{color:white;font-size:30px;margin:10px 0 20px}.star-collected-letters{color:#c4ecff;font-size:20px;letter-spacing:4px;line-height:1.8}.star-level-complete button{margin-top:24px;border:0;background:#b2efd9;color:#123e41;padding:16px 25px;border-radius:30px;font:inherit;font-size:15px;cursor:pointer}.star-level-complete button.star-replay{background:transparent;color:#adc9de;font-size:12px;margin-top:4px}.star-fallback-world{position:absolute;left:50%;top:47%;transform:translate(-50%,-50%);width:260px;height:260px;border-radius:50%;box-shadow:inset -45px -30px 65px #0009,0 0 50px #9fcff522}@keyframes star-letter-float{0%,100%{margin-top:-4px}50%{margin-top:5px}}@keyframes star-letter-celebrate{from{filter:brightness(1)}to{filter:brightness(1.15);box-shadow:0 0 75px #a3ffca99}}@media(prefers-reduced-motion:reduce){.star-letter,.star-letter>span{animation:none}}@media(max-width:760px){.star-alphabet{padding:20px 16px 32px}.star-page-header{gap:15px;margin-bottom:18px;flex-wrap:wrap}.star-page-header>a{font-size:11px}.star-page-header h1{font-size:21px}.star-eyebrow{font-size:7px;letter-spacing:2px}.star-expand{padding:8px 12px;font-size:11px}.star-universe{height:calc(100dvh - 240px);min-height:560px;border-radius:20px}.star-mission-bar{left:18px;right:18px;top:18px;font-size:10px;gap:8px}.star-mission-bar b{margin-left:5px}.star-count{font-size:10px;padding:8px 10px}.star-current-stop{top:80px;left:24px}.star-current-stop h2{font-size:27px}.star-current-stop p{font-size:11px}.star-letter{width:96px;height:108px;border-radius:23px}.star-letter>span{font-size:72px}.star-message{font-size:12px;bottom:136px;line-height:1.8}.star-message-success{font-size:17px;left:28px;right:28px}.star-map{left:20px;right:20px;gap:3px;bottom:43px}.star-map-stop i{width:15px;height:15px;font-size:8px;border-width:1px}.star-map:before{top:7px}.star-map-stop small{font-size:8px}.star-map-stop.active i{outline-offset:3px}.star-art-note{font-size:7px;bottom:15px;letter-spacing:0}.star-parent-controls{flex-direction:column;align-items:flex-start;gap:5px}.star-parent-controls p{font-size:11px;margin:0 0 12px}.star-parent-controls button{font-size:11px;padding:8px 13px}.star-level-complete{inset:65px 16px 115px;padding:20px}.star-level-complete h2{font-size:24px}.star-collected-letters{font-size:16px;letter-spacing:3px}.star-level-complete p{font-size:12px}.star-level-complete button{font-size:13px;padding:14px 18px}.star-complete-stars{font-size:34px}.star-universe-expanded{inset:5px;height:auto;min-height:0}.star-exit{font-size:9px;padding:7px}.star-universe-expanded .star-current-stop{top:95px}}

.star-letter{width:150px;height:160px;background:transparent;border:0;border-radius:50%;box-shadow:none;color:#fff;text-shadow:0 4px 0 #34235a88,0 0 28px #b6eaff88;transition:filter .15s}.star-letter>span{font-size:130px}.star-letter small{background:#ffdf91;color:#634324;top:0;right:0}.star-letter-correct{background:transparent;border:0;animation:none;color:#bbffdf;text-shadow:0 0 45px #a3ffca99}.star-letter:hover{filter:drop-shadow(0 0 18px #def6ff)}.star-letter-correct>span{animation:star-glyph-glow .5s ease-in-out infinite alternate}@keyframes star-glyph-glow{from{text-shadow:0 0 15px #afffc9}to{text-shadow:0 0 45px #afffc9}}.star-universe-canvas{background:radial-gradient(ellipse at 30% 60%,#25204b88,transparent 65%)}@media(max-width:760px){.star-letter{width:112px;height:124px}.star-letter>span{font-size:100px}.star-letter small{width:25px;height:25px;font-size:12px}.star-message{bottom:144px}.star-message-success{font-size:17px}.star-art-note{font-size:8px}}

.star-audio-controls{display:flex;align-items:center;gap:6px}.star-audio-controls button{font:inherit;border:1px solid #8a959b55;border-radius:24px;background:transparent;color:inherit;padding:10px 12px;font-size:12px;cursor:pointer}.star-audio-controls button:disabled{opacity:.4;cursor:default}.star-audio-controls .star-hear-letter{padding:10px;min-width:38px}.star-audio-notice{position:absolute;top:60px;right:28px;left:28px;text-align:right;color:#d3dfb4;font-size:11px;z-index:3;pointer-events:none}.star-fireworks.reward-fireworks{z-index:5}.star-praise{max-width:470px;line-height:1.9;margin:0 0 16px!important;color:#c1eadb!important;font-size:15px!important}.star-level-complete{inset:60px 10% 110px;padding:24px}.star-level-complete h2{margin-bottom:12px}.star-level-complete .star-collected-letters{font-size:19px;letter-spacing:4px}.star-level-complete button:disabled{opacity:.45;cursor:default}.star-parent-controls>button{white-space:nowrap}@media(max-width:760px){.star-page-header{gap:10px}.star-page-header>div:first-of-type{min-width:130px}.star-audio-controls{margin-left:auto}.star-audio-controls button{padding:8px 10px;font-size:10px}.star-audio-controls .star-hear-letter{padding:8px;min-width:32px}.star-expand{font-size:10px}.star-level-complete{inset:56px 14px 105px;padding:20px 16px}.star-level-complete h2{font-size:23px}.star-complete-stars{font-size:30px}.star-praise{font-size:12px!important;line-height:1.8;margin-bottom:8px!important}.star-level-complete .star-collected-letters{font-size:15px;letter-spacing:3px}.star-level-complete button{margin-top:16px;font-size:12px;padding:12px 16px}.star-level-complete button.star-replay{font-size:11px;padding:8px 12px;margin-top:2px}.star-audio-notice{font-size:9px;top:56px;left:20px;right:20px}}

.star-page-header>div.star-audio-controls{flex:0 0 auto}.star-audio-controls button{white-space:nowrap}@media(max-width:760px){.star-page-header{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:12px}.star-page-header>a{grid-row:1;grid-column:1}.star-page-header>div:first-of-type{grid-row:2;grid-column:1;min-width:0}.star-page-header>div.star-audio-controls{grid-row:2;grid-column:2;margin:0}.star-expand{grid-row:1;grid-column:2;justify-self:end}.star-audio-controls .star-sound-toggle{min-width:86px}}

/* Keep the actual 3D glyph visible throughout flight and landing. The DOM
   button supplies the accessible hit area, not a second letter renderer. */
.star-letter>span{opacity:0}.star-letter.star-letter-fallback>span{opacity:1}

@media(max-width:700px){.star-current-stop p{display:none}}
</style>
