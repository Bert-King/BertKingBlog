<template>
  <section
    ref="game"
    class="robot-game"
    tabindex="-1"
    :aria-label="t('哆啦美字母漫步', 'Dorami Alphabet Walk')"
  >
    <router-link class="text-link" to="/kids/"
      >← {{ t('返回儿童乐园', 'Back to Kids’ Park') }}</router-link
    >
    <header class="robot-intro">
      <span>✦ A LITTLE STEP, A BIG ADVENTURE ✦</span>
      <h1>{{ t('哆啦美字母漫步', 'Dorami Alphabet Walk') }}</h1>
      <p>
        {{
          t(
            '沿着小路穿过森林、湖泊和群山，陪哆啦美走进字母宫殿。',
            'Follow the trail through the forest, lake and mountains to the alphabet palace!'
          )
        }}
      </p>
    </header>
    <div class="robot-achievements">
      <label>{{ t('你的昵称', 'Your nickname') }}<input v-model="nickname" maxlength="12" list="dorami-players" :disabled="phase === 'playing'" @change="selectName" autocomplete="off" :placeholder="t('小探险家', 'Explorer')" /></label>
      <datalist id="dorami-players"><option v-for="player in flowerPlayers" :key="player.name" :value="player.name" /></datalist>
      <div class="my-flower-total"><span aria-hidden="true">🌺</span><strong>{{ currentFlowers }}</strong><span>{{ t('累计小红花', 'flowers earned') }}</span></div>
      <small>{{ t('通关 1 朵 · 最多错 2 次再加 1 朵 · 全对再加 1 朵', 'Finish +1 · At most 2 mistakes +1 · Perfect +1') }}</small>
      <p v-if="!flowersSaved" class="flower-storage-note" role="status">{{ t('本次小红花暂时无法保存，关闭页面后可能丢失。', 'Flowers could not be saved and may be lost when this page closes.') }}</p>
    </div>
    <div ref="board" :data-moving="moving ? 'true' : 'false'" class="robot-board" :class="{ 'map-expanded': expanded }">
      <div class="robot-score">
        <span
          >{{ t('前进步数', 'Steps') }} <strong>{{ step }} / {{ roundSize }}</strong></span
        ><span
          >{{ t('错误次数', 'Mistakes') }} <strong>{{ mistakes }}</strong></span
        ><button @click="toggleFullscreen" :aria-pressed="expanded">{{ expanded ? t('退出全屏', 'Exit fullscreen') : t('地图全屏', 'Fullscreen map') }}</button><button @click="restart">{{ t('重新开始', 'Restart') }}</button>
      </div>
      <div class="robot-settings">
        <label><input type="checkbox" v-model="autoSound" @change="changeAutoSound" /> {{ t('自动播放读音', 'Auto-play pronunciation') }}</label>
        <button @click="speak" :disabled="phase !== 'playing' || moving">🔊 {{ t('再听一次', 'Hear again') }}</button>
        <span>{{ t('每轮随机 13 个字母 · 不重复', '13 random letters per round · no repeats') }}</span>
      </div>
      <p v-if="audioNotice" class="audio-notice" role="status">{{ audioNotice }}</p>
      <div class="robot-landscape" :class="{ 'scene-ready': sceneReady }">
        <AdventureScene :progress="step / roundSize" @ready="sceneReady = true" @arrived="finishMove" @unavailable="sceneFailed" />
        <svg aria-hidden="true" class="adventure-map" viewBox="0 0 1000 620" preserveAspectRatio="none" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <linearGradient id="adventure-sky" x2="0" y2="1"><stop stop-color="#95d9ed"/><stop offset="1" stop-color="#f8f4d9"/></linearGradient>
            <linearGradient id="adventure-land" x2=".3" y2="1"><stop stop-color="#b5d995"/><stop offset="1" stop-color="#519d71"/></linearGradient>
            <linearGradient id="adventure-water" x2=".6" y2="1"><stop stop-color="#72d6dd"/><stop offset="1" stop-color="#278fb5"/></linearGradient>
            <linearGradient id="adventure-leaf"><stop stop-color="#80ba75"/><stop offset=".5" stop-color="#39865f"/><stop offset="1" stop-color="#23634e"/></linearGradient>
            <linearGradient id="adventure-wall"><stop stop-color="#fff2cf"/><stop offset=".65" stop-color="#efd39e"/><stop offset="1" stop-color="#cba675"/></linearGradient>
            <radialGradient id="adventure-glow"><stop stop-color="#fff5aa" stop-opacity=".85"/><stop offset="1" stop-color="#fff5aa" stop-opacity="0"/></radialGradient>
            <g id="adventure-tree"><ellipse cy="9" rx="27" ry="10" fill="#174f41" opacity=".18"/><path d="M-5 0V-64H6V0" fill="#89654a"/><path d="M0-130C-62-100-45-55-26-52C-56-12 42-10 32-52C65-76 34-119 0-130" fill="url(#adventure-leaf)"/><path d="M-15-103Q-34-81-22-65" fill="none" stroke="#b7d990" stroke-width="6" stroke-linecap="round" opacity=".5"/></g>
            <g id="adventure-tower"><path d="M-22 0V-75H22V0" fill="url(#adventure-wall)"/><ellipse cy="0" rx="22" ry="7" fill="#c49f74"/><path d="M-30-73 0-123 30-73Z" fill="#be6682"/><path d="M0-123 30-73H0Z" fill="#8d496f"/><path d="M-5-48Q0-58 5-48V-31H-5Z" fill="#567782"/><path d="M0-123V-149L26-140 0-133" fill="#edbc56" stroke="#ad7d48" stroke-width="2"/></g>
          </defs>
          <path fill="url(#adventure-sky)" d="M0 0H1000V620H0Z"/>
          <circle cx="775" cy="85" r="100" fill="url(#adventure-glow)"/><circle cx="775" cy="85" r="32" fill="#fff2b5"/>
          <g fill="#fff" opacity=".7"><path d="M56 85Q65 56 92 67Q121 32 145 69Q177 65 185 85Z"/><path d="M475 54Q493 24 519 42Q548 18 567 54Z"/></g>
          <path d="M0 231 108 117 191 203 316 87 452 242 574 110 711 240 836 130 1000 223V620H0Z" fill="#8fb9ac"/>
          <path d="m252 160 64-73 65 76-45-18-20 16-22-25Z" fill="#f5f3df"/>
          <path d="M0 311Q155 198 318 275T650 244T1000 260V620H0Z" fill="#94bf87"/>
          <path d="M0 343Q216 283 376 312T719 290T1000 307V620H0Z" fill="url(#adventure-land)"/>
          <path d="M0 601Q300 555 530 598T1000 581V620H0Z" fill="#347759"/>
          <ellipse cx="533" cy="408" rx="158" ry="75" fill="#448865"/>
          <ellipse cx="533" cy="399" rx="151" ry="68" fill="url(#adventure-water)"/>
          <g fill="none" stroke="#bcf2e5" stroke-width="3" opacity=".6"><path d="M417 398q35 8 65 0m83-29 45 0m-100 57q40 9 87-2m-157 17h36"/></g>
          <path :d="routePath" fill="none" stroke="#42785b" stroke-width="44" stroke-linecap="round" transform="translate(0 8)"/>
          <path :d="routePath" fill="none" stroke="#c7a979" stroke-width="35" stroke-linecap="round"/>
          <path :d="routePath" fill="none" stroke="#f6ddb0" stroke-width="27" stroke-linecap="round"/>
          <path d="M451 418 602 380" stroke="#765e43" stroke-width="38"/>
          <path d="M451 413 602 375" stroke="#d7aa70" stroke-width="30"/>
          <path v-for="n in 13" :key="'plank'+n" :d="'M'+(444+n*11)+' '+(400-n*2.8)+'l7 25'" stroke="#957047" stroke-width="2"/>
          <path d="M449 389 600 351M453 419 604 381" stroke="#f6d39a" stroke-width="4"/>
          <path d="M449 389v25m50-38v25m50-38v25m51-37v25" stroke="#8c6949" stroke-width="5"/>
          <g v-for="(tree, i) in trees" :key="'tree'+i" :transform="'translate('+tree[0]+' '+tree[1]+') scale('+tree[2]+')'"><use href="#adventure-tree"/></g>
          <g transform="translate(711 313)"><ellipse rx="60" ry="18" fill="#346b55" opacity=".25"/><path d="M-57 0-24-77 3-43 23-97 64-4Z" fill="#8c9d8a"/><path d="m23-97 41 93-42-25-19-14Z" fill="#647c71"/><path d="m8-65 15-32 15 34-16-8Z" fill="#e7edda"/></g>
          <g transform="translate(866 240)"><ellipse cy="10" rx="96" ry="24" fill="#436e58" opacity=".25"/><path d="M-78 0v-61H78V0Z" fill="url(#adventure-wall)"/><path d="M-50-61v-9h17v9h17v-9H1v9h17v-9h17v9h17v-9h17v20H-69v-20h19Z" fill="#fff0cd"/><use href="#adventure-tower" x="-67"/><use href="#adventure-tower" x="67"/><use href="#adventure-tower" y="-43"/><path d="M-18 7v-31q18-32 36 0V7" fill="#805d63"/><path d="M-12 7v-30q12-21 24 0V7" :fill="phase === 'won' ? '#ffe69a' : '#b18c70'"/></g>
          <g v-for="(point, i) in routePoints" :key="'stone'+i">
            <ellipse :cx="point[0]" :cy="point[1]+3" rx="8" ry="5" :fill="i <= step * 2 ? '#5a9972' : '#c6a678'"/>
            <ellipse :cx="point[0]" :cy="point[1]" rx="8" ry="5" :fill="i <= step * 2 ? '#fff0ab' : '#fff3d2'"/>
          </g>
          <g fill="#f7e2a2"><circle cx="115" cy="554" r="4"/><circle cx="143" cy="572" r="3"/><circle cx="337" cy="474" r="4"/><circle cx="756" cy="394" r="4"/></g>
        </svg>
        <div class="journey-caption">{{ currentPlace }}</div>
        <div v-if="phase === 'playing'" class="trail-target" :class="{ travelling: moving }">
          <span>{{ moving ? t('正在前进', 'Walking') : t('找到这个字母', 'Find this letter') }}</span>
          <strong>{{ moving ? '👣' : nextLetter }}</strong>
          <small>{{ moving ? t('看看沿途的风景', 'Enjoy the scenery') : t('直接按键盘字母', 'Type the letter') }}</small>
          <button v-if="!moving" @click="speak" :aria-label="t('播放当前字母', 'Play current letter')">🔊</button>
        </div>
        <RewardFireworks v-if="phase === 'won'" :flowers="earnedFlowers" />
        <div v-if="phase === 'won'" class="celebration-banner">
          <strong>{{ t('你是最棒的！', 'You’re the best!') }}</strong>
          <span>Congratulations!</span>
          <div class="round-flowers"><span v-for="n in earnedFlowers" :key="n" class="reward-flower-badge" :style="{ animationDelay: (1.3 + n * .22) + 's' }">🌺</span><span>{{ t('本次获得', 'Earned') }} {{ earnedFlowers }} {{ t('朵小红花', 'flowers') }}</span></div>
          <button @click="congratulate">🔊 {{ t('再听祝贺', 'Hear congratulations') }}</button>
        </div>
        <button v-if="phase === 'ready'" class="trail-start robot-primary" @click="start">{{ t('出发探险', 'Begin adventure') }} →</button>
        <div aria-hidden="true" class="robot-walker" :class="{ walking: feedback === 'correct', arrived: phase === 'won' }" :style="walkerStyle">
          <svg viewBox="0 -18 130 178" class="robot-cat" xmlns="http://www.w3.org/2000/svg">
            <ellipse cx="65" cy="153" rx="46" ry="5" fill="#29654a" opacity=".17" />
            <ellipse
              cx="39"
              cy="142"
              rx="24"
              ry="12"
              fill="white"
              stroke="#244659"
              stroke-width="2"
            />
            <ellipse
              cx="91"
              cy="142"
              rx="24"
              ry="12"
              fill="white"
              stroke="#244659"
              stroke-width="2"
            />
            <rect
              x="28"
              y="82"
              width="74"
              height="60"
              rx="25"
              fill="#f5d443"
              stroke="#244659"
              stroke-width="2"
            />
            <ellipse cx="65" cy="110" rx="28" ry="26" fill="#fff" />
            <path d="M45 110h40a20 20 0 0 1-40 0" fill="#ef6671" stroke="#244659" stroke-width="2" />
            <path d="M47 116h36m-33 6h30m-22-11v18m8-18v18m8-18v15" stroke="#fff" stroke-width="2" opacity=".85" />
            <path
              d="M28 97 14 115M102 97l14 18"
              stroke="#f5d443"
              stroke-width="15"
              stroke-linecap="round"
            />
            <circle cx="13" cy="116" r="10" fill="white" stroke="#244659" stroke-width="2" />
            <circle cx="117" cy="116" r="10" fill="white" stroke="#244659" stroke-width="2" />
            <ellipse
              cx="65"
              cy="49"
              rx="51"
              ry="46"
              fill="#f5d443"
              stroke="#244659"
              stroke-width="2"
            />
            <ellipse cx="65" cy="59" rx="43" ry="33" fill="#fff" />
            <ellipse cx="52" cy="39" rx="4" ry="7" fill="#244659" />
            <ellipse cx="78" cy="39" rx="4" ry="7" fill="#244659" />
            <path d="M47 32l-3-4m6 3-1-5m31 6 3-4m-6 3 1-5" stroke="#244659" stroke-width="2" stroke-linecap="round" />
            <ellipse cx="65" cy="51" rx="5" ry="4" fill="#e95d70" />
            <ellipse cx="36" cy="58" rx="9" ry="6" fill="#f7b6b1" /><ellipse cx="94" cy="58" rx="9" ry="6" fill="#f7b6b1" />
            <path d="M65 55v11m-20 0q20 23 40 0" fill="none" stroke="#244659" stroke-width="2" stroke-linecap="round" />
            <path d="M64 6Q41-18 31-10L35 15Q49 20 64 8M66 6Q89-18 99-10L95 15Q81 20 66 8" fill="#e84f60" stroke="#244659" stroke-width="2" />
            <path d="M44-5 54 5m32-10L76 5" stroke="#ffadb1" stroke-width="3" stroke-linecap="round" />
            <ellipse cx="65" cy="7" rx="8" ry="9" fill="#ef6671" stroke="#244659" stroke-width="2" />
            <rect
              x="28"
              y="85"
              width="74"
              height="8"
              rx="4"
              fill="#ed5360"
              stroke="#244659"
              stroke-width="2"
            />
            <circle cx="65" cy="96" r="9" fill="#ffda57" stroke="#244659" stroke-width="2" />
            <path d="M58 94h14m-7 5v5" stroke="#244659" stroke-width="2" />
          </svg>
          <span class="robot-speech">{{
            phase === 'won' ? '🎉' : phase === 'ready' ? 'Hi!' : nextLetter
          }}</span>
        </div>

      </div>
      <ol class="journey-chapters" :aria-label="t('探险路线', 'Adventure route')">
        <li v-for="(place, i) in places" :key="i" :class="{ reached: step * 2 >= place.at, active: chapterIndex === i }" :aria-current="chapterIndex === i ? 'step' : null"><span>{{ place.icon }}</span>{{ t(place.zh, place.en) }}</li>
      </ol>
      <div
        class="robot-progress"
        role="progressbar"
        :aria-label="t('字母进度', 'Alphabet progress')"
        :aria-valuenow="step"
        aria-valuemin="0"
        :aria-valuemax="roundSize"
      >
        <span :style="{ width: (step / roundSize) * 100 + '%' }"></span>
      </div>
      <div class="robot-prompt">
        <template v-if="phase === 'ready'"
          ><h2>{{ t('准备好一起出发了吗？', 'Ready for a little adventure?') }}</h2>
          <p>
            {{
              t(
                '每轮随机抽取 13 个不同的字母。听读音、找字母，答对就沿小路前进！',
                'Find 13 randomly chosen letters. Listen, find the letter and move along the trail!'
              )
            }}
          </p>
          <button class="robot-primary" @click="start">
            {{ t('开始游戏', 'Start game') }} →
          </button></template
        ><template v-else-if="phase === 'won'"
          ><h2>🎉 {{ t('你带哆啦美到达终点啦！', 'You made it to the finish!') }}</h2>
          <p>{{ t('13 个随机字母全部完成，真棒！', 'All 13 random letters completed. Well done!') }}</p>
          <p class="flower-win-summary">{{ roundName }} · {{ t('本局获得', 'This round') }} 🌺 {{ earnedFlowers }} · {{ t('累计', 'Total') }} 🌺 {{ currentFlowers }}</p>
          <button class="robot-primary" @click="restart">
            {{ t('再玩一次', 'Play again') }} ↻
          </button></template
        ><template v-else
          ><div class="robot-next">
            {{ t('下一个字母', 'Next letter') }} <strong>{{ nextLetter }}</strong
            ><span>{{ nextLetter.toLowerCase() }}</span>
          </div>
          <p>
            {{
              t(
                moving ? '哆啦美正在向前走，马上到下一站！' : '直接按键盘上的字母即可，也可以点击下方按钮。',
                moving ? 'Walking to the next stop!' : 'Type a letter on your keyboard or tap a button below.'
              )
            }}
          </p></template
        >
      </div>
      <p
        class="robot-feedback"
        :class="{ wrong: feedback === 'wrong' }"
        role="status"
        aria-live="polite"
        aria-atomic="true"
      >
        {{ feedbackText }}
      </p>
      <div class="robot-letters" :aria-label="t('字母按钮', 'Letter buttons')">
        <button
          v-for="(letter, i) in letters"
          :key="letter"
          :disabled="phase !== 'playing' || moving"
          :class="{ completed: roundLetters.slice(0, step).includes(letter) }"
          :aria-label="letter"

          @click="answer(letter)"
        >
          {{ letter }}<small>{{ letter.toLowerCase() }}</small>
        </button>
      </div>
    </div>
  </section>
</template>
<script>
import { EVENT as FLOWER_EVENT, KEY as FLOWER_KEY, loadFlowers, selectPlayer, nameOf, awardFlowers } from './flower-rewards'
import AdventureScene from './AdventureScene.vue'
import RewardFireworks from './RewardFireworks.vue'
export default {
  components: { AdventureScene, RewardFireworks },
  inject: { blogPreferences: { default: null } },
  data: () => ({
    phase: 'ready',
    nickname: '',
    roundName: '',
    roundId: '',
    earnedFlowers: 0,
    flowerPlayers: [],
    flowersSaved: true,
    roundSize: 13,
    roundLetters: [],
    autoSound: true,
    audioNotice: '',
    sceneReady: false,
    expanded: false,
    step: 0,
    moving: false,
    mistakes: 0,
    feedback: '',
    lastLetter: '',
    letters: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split(''),
    routePoints: [[90,548],[120,532],[151,516],[180,496],[192,474],[187,451],[208,432],[242,424],[279,430],[317,443],[353,447],[387,437],[420,425],[454,412],[490,403],[527,393],[564,384],[601,375],[629,360],[644,340],[639,319],[659,299],[696,287],[735,283],[775,271],[815,255],[866,247]],
    trees: [[64,457,.8],[117,437,1],[246,360,.95],[304,375,.7],[66,550,1.1],[282,530,1.1],[337,376,.6],[380,346,.65],[941,329,.9],[974,397,1.2],[794,368,.65]],
    places: [
      { at: 0, icon: '🌼', zh: '花间小路', en: 'Meadow' },
      { at: 4, icon: '🌳', zh: '精灵森林', en: 'Forest' },
      { at: 12, icon: '💧', zh: '湖上木桥', en: 'Lake bridge' },
      { at: 18, icon: '⛰️', zh: '云朵山谷', en: 'Mountains' },
      { at: 26, icon: '🏰', zh: '字母宫殿', en: 'Palace' },
    ],
  }),
  computed: {
    currentFlowers() {
      const name = nameOf(this.phase === 'ready' ? this.nickname : this.roundName)
      const player = this.flowerPlayers.find(player => player.name === name)
      return player ? player.flowers : 0
    },
    routePath() {
      return this.routePoints.map((p, i) => `${i ? 'L' : 'M'}${p[0]} ${p[1]}`).join(' ')
    },
    walkerStyle() {
      const [x, y] = this.routePoints[this.step * 2]
      return { left: x / 10 + '%', top: y / 6.2 + '%', '--actor-scale': .96 - this.step * .024 }
    },
    chapterIndex() {
      return this.places.reduce((last, place, i) => this.step * 2 >= place.at ? i : last, 0)
    },
    currentPlace() {
      const place = this.places[this.chapterIndex]
      return `${place.icon} ${this.t(place.zh, place.en)}`
    },
    nextLetter() {
      return this.roundLetters[this.step] || ''
    },
    feedbackText() {
      if (this.feedback === 'wrong')
        return this.t(
          `不对哦，你按了 ${this.lastLetter}。哆啦美停在原地，请找 ${this.nextLetter}！`,
          `Oops, you pressed ${this.lastLetter}. Stay here and try ${this.nextLetter}!`
        )
      if (this.phase === 'won')
        return this.t('宫殿的大门打开啦！13 颗字母宝石全部收集完成！', 'The palace gates are open! All 13 alphabet gems collected!')
      if (this.feedback === 'correct')
        return this.t(
          `${this.lastLetter} 答对啦！${this.currentPlace}，继续寻找 ${this.nextLetter}。`,
          `${this.lastLetter} is right! One step forward. Next is ${this.nextLetter}.`
        )
      return this.t('慢慢来，每一步都算数。', 'Take your time. Every step counts.')
    },
  },
  mounted() {
    const flowers = loadFlowers()
    this.nickname = flowers.data.activeName || ''
    this.refreshFlowers()
    window.addEventListener(FLOWER_EVENT, this.refreshFlowers)
    window.addEventListener('storage', this.onFlowerStorage)
    this.letterAudio = new Audio()
    this.letterAudio.preload = 'auto'
    try { this.autoSound = localStorage.getItem('bertking-dorami-auto-sound') !== 'off' } catch (_) {}
    window.addEventListener('keydown', this.onKey)
    document.addEventListener('fullscreenchange', this.onFullscreenChange)
  },
  beforeDestroy() {
    window.removeEventListener('keydown', this.onKey)
    document.removeEventListener('fullscreenchange', this.onFullscreenChange)
    this.stopAudio()
    window.removeEventListener(FLOWER_EVENT, this.refreshFlowers)
    window.removeEventListener('storage', this.onFlowerStorage)
    clearTimeout(this.moveFallback)
    if (document.fullscreenElement === this.$refs.board) document.exitFullscreen().catch(() => {})
    this.restoreScroll()
  },
  methods: {
    t(zh, en) {
      return this.blogPreferences && this.blogPreferences.lang === 'en' ? en : zh
    },
    start() {
      if (this.phase === 'ready') this.newRound()
      this.phase = 'playing'
      this.$refs.game.focus({ preventScroll: true })
      if (this.autoSound) this.speak()
    },
    restart() {
      this.stopAudio()
      this.newRound()
      this.moving = false
      clearTimeout(this.moveFallback)
      this.step = 0
      this.mistakes = 0
      this.feedback = ''
      this.lastLetter = ''
      this.start()
    },
    answer(letter) {
      if (this.phase !== 'playing' || this.moving) return
      this.lastLetter = letter.toUpperCase()
      if (this.lastLetter !== this.nextLetter) {
        this.mistakes++
        this.feedback = 'wrong'
        if (this.autoSound) this.speak()
        return
      }
      this.moving = true
      this.stopAudio()
      this.step++
      this.feedback = 'correct'
      // Also complete the step if WebGL is unavailable or its context was lost.
      this.moveFallback = setTimeout(this.finishMove, this.sceneReady ? 10000 : 1800)
    },
    finishMove() {
      if (!this.moving) return
      clearTimeout(this.moveFallback)
      this.moving = false
      if (this.step === this.roundSize) {
        this.phase = 'won'
        const reward = awardFlowers({ roundId: this.roundId, name: this.roundName, mistakes: this.mistakes, completed: this.step === this.roundSize })
        this.earnedFlowers = reward.earned
        this.flowersSaved = reward.saved
        this.flowerPlayers = reward.data.players
        this.stopAudio()
        // Let the companion turn and smile before the greeting begins.
        if (this.autoSound) this.congratulationTimer = setTimeout(() => {
          if (this.autoSound && this.phase === 'won') this.congratulate()
        }, 1000)
      }
      else if (this.autoSound) this.speak()
    },
    sceneFailed() {
      this.sceneReady = false
    },
    refreshFlowers() {
      const result = loadFlowers()
      this.flowerPlayers = result.data.players
      this.flowersSaved = result.saved
    },
    onFlowerStorage(e) { if (e.key === FLOWER_KEY || e.key === null) this.refreshFlowers() },
    selectName() {
      this.nickname = nameOf(this.nickname)
      const result = selectPlayer(this.nickname)
      this.flowersSaved = result.saved
    },
    newRound() {
      this.selectName()
      this.roundName = nameOf(this.nickname)
      this.roundId = window.crypto && window.crypto.randomUUID ? window.crypto.randomUUID() : Date.now() + '-' + Math.random().toString(36).slice(2)
      this.earnedFlowers = 0
      const pool = this.letters.slice()
      for (let i = pool.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1))
        ;[pool[i], pool[j]] = [pool[j], pool[i]]
      }
      this.roundLetters = pool.slice(0, this.roundSize)
    },
    stopAudio() {
      clearTimeout(this.congratulationTimer)
      this.audioRequest = (this.audioRequest || 0) + 1
      if (this.letterAudio) { this.letterAudio.pause(); this.letterAudio.currentTime = 0 }
    },
    speak() {
      if (this.phase !== 'playing' || !this.nextLetter || !this.letterAudio) return
      const directory = this.nextLetter === 'A' ? 'alphabet-a-v4' : 'alphabet-clear-v3'
      this.playClip('/audio/' + directory + '/' + this.nextLetter + '.mp3', false)
    },
    congratulate() {
      if (this.phase !== 'won' || !this.letterAudio) return
      this.playClip('/audio/dorami-celebration-zh-v2/congratulations.mp3', true)
    },
    playClip(path, celebration) {
      this.stopAudio()
      this.audioNotice = ''
      const request = this.audioRequest
      this.letterAudio.src = this.$withBase(path)
      this.letterAudio.play().catch(error => {
        if (request !== this.audioRequest || error.name === 'AbortError') return
        this.audioNotice = celebration
          ? this.t('祝贺语音未能播放，请点击“再听祝贺”重试。', 'Greeting could not play. Tap Hear congratulations to retry.')
          : this.t('读音未能播放，请点击“再听一次”重试。', 'Audio could not play. Tap Hear again to retry.')
      })
    },
    changeAutoSound() {
      try { localStorage.setItem('bertking-dorami-auto-sound', this.autoSound ? 'on' : 'off') } catch (_) {}
      this.stopAudio()
      this.audioNotice = ''
      if (this.autoSound) {
        if (this.phase === 'won') this.congratulate()
        else this.speak()
      }
    },
    restoreScroll() {
      if (this.previousOverflow !== undefined) {
        document.body.style.overflow = this.previousOverflow
        this.previousOverflow = undefined
      }
    },
    onFullscreenChange() {
      if (!document.fullscreenElement) { this.expanded = false; this.restoreScroll() }
    },
    async toggleFullscreen() {
      if (this.expanded) {
        if (document.fullscreenElement === this.$refs.board) await document.exitFullscreen().catch(() => {})
        this.expanded = false
        this.restoreScroll()
        return
      }
      this.previousOverflow = document.body.style.overflow
      document.body.style.overflow = 'hidden'
      this.expanded = true
      if (this.$refs.board.requestFullscreen) {
        try { await this.$refs.board.requestFullscreen() } catch (_) { /* Fixed overlay on browsers without native fullscreen. */ }
      }
      this.$refs.game.focus({ preventScroll: true })
    },
    onKey(e) {
      if (e.key === 'Escape' && this.expanded && !document.fullscreenElement) {
        this.expanded = false; this.restoreScroll(); return
      }
      if (
        this.phase !== 'playing' ||
        e.repeat ||
        e.isComposing ||
        e.ctrlKey ||
        e.metaKey ||
        e.altKey ||
        !/^[a-z]$/i.test(e.key)
      )
        return
      if (
        e.target instanceof Element &&
        e.target.closest('textarea,select,[contenteditable="true"],input:not([type="checkbox"]):not([type="radio"]):not([type="button"]):not([type="range"])')
      )
        return
      e.preventDefault()
      this.answer(e.key)
    },
  },
}
</script>
<style scoped>
.robot-game {
  padding: 30px 0 10px;
  max-width: 1000px;
  margin: auto;
  outline: none;
}
.robot-intro {
  text-align: center;
  margin: 28px 0;
}
.robot-intro > span {
  font: 10px ui-monospace, monospace;
  letter-spacing: 2px;
  color: var(--accent);
}
.robot-intro h1 {
  font-size: 34px;
  margin: 10px 0;
}
.robot-intro p,
.robot-prompt p {
  font-size: 13px;
  color: var(--muted);
}
.robot-board {
  border: 1px solid var(--line);
  border-radius: 22px;
  background: var(--surface);
  overflow: hidden;
}
.robot-score {
  display: flex;
  align-items: center;
  gap: 25px;
  padding: 16px 24px;
  font-size: 12px;
}
.robot-score strong {
  color: var(--accent);
  margin-left: 6px;
}
.robot-score button {
  margin-left: auto;
  border: 1px solid var(--line);
  border-radius: 8px;
  padding: 5px 10px;
}
.robot-landscape {
  height: 280px;
  position: relative;
  overflow: hidden;
  background: linear-gradient(#d9f2ff, #effbff 80%);
}
.robot-cloud {
  position: absolute;
  color: white;
  font-size: 80px;
  top: 4px;
  line-height: 1;
}
.cloud-left {
  left: 12%;
}
.cloud-right {
  right: 25%;
  top: 35px;
  font-size: 55px;
}
.robot-sun {
  position: absolute;
  right: 7%;
  top: 18px;
  color: #f6bb38;
  font-size: 50px;
}
.robot-hill {
  position: absolute;
  border-radius: 50% 50% 0 0;
  background: #bde2b4;
  width: 65%;
  height: 180px;
  bottom: -55px;
  left: -5%;
}
.hill-two {
  left: 48%;
  height: 140px;
  background: #cbe8ba;
}
.robot-ground {
  position: absolute;
  bottom: 0;
  height: 36px;
  width: 100%;
  background: #89bf78;
  border-top: 7px solid #69a965;
}
.robot-finish {
  position: absolute;
  right: 5%;
  bottom: 36px;
  font-size: 32px;
  z-index: 1;
}
.robot-walker {
  position: absolute;
  bottom: 27px;
  width: 108px;
  height: 140px;
  transform: translateX(-50%);
  z-index: 2;
  transition: left 0.38s ease;
}
.robot-cat {
  width: 100%;
  height: 100%;
}
.robot-speech {
  position: absolute;
  right: -13px;
  top: -12px;
  border-radius: 14px 14px 14px 0;
  padding: 4px 12px;
  background: white;
  color: #20546d;
  border: 2px solid #acd5e6;
  font-weight: 750;
  font-size: 24px;
}
.robot-progress {
  height: 7px;
  background: var(--soft);
}
.robot-progress span {
  height: 100%;
  display: block;
  background: var(--accent);
  transition: width 0.38s;
}
.robot-prompt {
  text-align: center;
  padding: 24px 20px 0;
  min-height: 140px;
}
.robot-prompt h2 {
  font-size: 24px;
  margin: 0 0 10px;
}
.robot-primary {
  background: var(--accent);
  color: var(--bg);
  font-weight: 650;
  border-radius: 12px;
  padding: 12px 26px;
  min-height: 48px;
}
.robot-next {
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 16px;
  color: var(--muted);
  font-size: 13px;
}
.robot-next strong {
  font-size: 54px;
  line-height: 1.1;
  color: var(--accent);
}
.robot-next span {
  font-size: 30px;
  color: var(--muted);
}
.robot-feedback {
  min-height: 30px;
  margin: 12px 20px;
  text-align: center;
  color: var(--accent);
  font-size: 14px;
}
.robot-feedback.wrong {
  color: #bd3c48;
  background: var(--soft);
  padding: 10px;
  border-radius: 10px;
}
.robot-letters {
  display: grid;
  grid-template-columns: repeat(13, minmax(0, 1fr));
  gap: 8px;
  padding: 10px 24px 24px;
}
.robot-letters button {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  border: 1px solid var(--line);
  background: var(--bg);
  border-radius: 10px;
  font: 700 23px/1.2 ui-monospace, monospace;
  min-height: 58px;
  padding: 8px 0;
}
.robot-letters small {
  font-size: 12px;
  color: var(--muted);
  font-weight: 400;
}
.robot-letters button.current {
  border: 2px solid var(--accent);
  background: var(--soft);
  color: var(--accent);
}
.robot-letters button.completed {
  background: var(--soft);
  color: var(--accent);
}
.robot-letters button:disabled {
  opacity: 0.6;
}
.robot-letters button:hover:enabled {
  outline: 2px solid var(--accent);
  outline-offset: 2px;
}
@media (max-width: 760px) {
  .robot-intro h1 {
    font-size: 26px;
  }
  .robot-score {
    padding: 14px;
    gap: 12px;
    font-size: 11px;
    flex-wrap: wrap;
  }
  .robot-landscape {
    height: 240px;
  }
  .robot-walker {
    width: 80px;
    height: 110px;
  }
  .robot-speech {
    font-size: 20px;
    right: -5px;
  }
  .robot-letters {
    grid-template-columns: repeat(7, minmax(0, 1fr));
    gap: 6px;
    padding: 10px 12px 20px;
  }
  .robot-letters button {
    min-height: 51px;
    font-size: 20px;
  }
  .robot-prompt h2 {
    font-size: 20px;
  }
  .robot-intro > span {
    font-size: 8px;
    letter-spacing: 1px;
  }
}
@media (prefers-reduced-motion: reduce) {
  .robot-walker,
  .robot-progress span {
    transition: none;
  }
}
</style>

<style scoped>
.robot-landscape { height: auto; aspect-ratio: 1000 / 620; background: #a4d7d9; isolation: isolate; }
.adventure-map { position: absolute; inset: 0; width: 100%; height: 100%; }
.journey-caption { position: absolute; left: 22px; top: 20px; padding: 10px 18px; border: 1px solid #ffffff9c; border-radius: 30px; background: #fff9e9e8; color: #365f50; box-shadow: 0 5px 16px #2b654515; font-weight: 700; font-size: 14px; }
.robot-walker { top: auto; bottom: auto; width: 90px; height: 123px; transform: translate(-50%, -94%) scale(var(--actor-scale)); transform-origin: 50% 100%; transition: left .65s ease-in-out, top .65s ease-in-out, transform .65s; filter: drop-shadow(3px 6px 2px #274a4933); }
.robot-cat { filter: drop-shadow(-2px -2px 1px #fff6); }
.robot-walker.walking .robot-cat { animation: adventure-hop .65s ease-in-out; }
.robot-walker.arrived .robot-speech { background: #fff2a7; }
.robot-speech { font-size: 21px; top: -4px; right: -16px; box-shadow: 0 4px 0 #417b6020; }
.journey-chapters { display: flex; list-style: none; margin: 0; padding: 18px 12px; gap: 8px; background: var(--surface); }
.journey-chapters li { flex: 1; text-align: center; font-size: 12px; color: var(--muted); opacity: .6; }
.journey-chapters li span { display: block; font-size: 23px; margin-bottom: 5px; }
.journey-chapters li.reached { opacity: 1; }
.journey-chapters li.active { color: var(--accent); font-weight: 750; }
@keyframes adventure-hop { 0%,100% { transform: translateY(0) rotate(0); } 30% { transform: translateY(-10px) rotate(-4deg); } 70% { transform: translateY(-4px) rotate(4deg); } }
@media(max-width:760px) {
 .robot-landscape { aspect-ratio: 1.25; }
 .robot-walker { width: 60px; height: 83px; }
 .robot-speech { font-size: 16px; right: -6px; padding: 2px 7px; }
 .journey-caption { top: 12px; left: 12px; padding: 7px 12px; font-size: 12px; }
 .journey-chapters { padding: 12px 5px; gap: 3px; }
 .journey-chapters li { font-size: 10px; }
 .journey-chapters li span { font-size: 19px; }
}
@media(prefers-reduced-motion:reduce) { .robot-walker { transition: none; } .robot-walker.walking .robot-cat { animation: none; } }
</style>

<style scoped>
.scene-ready .adventure-map, .scene-ready .robot-walker { display: none; }
.robot-landscape { aspect-ratio: 16 / 10; }
.robot-settings { display:flex; align-items:center; flex-wrap:wrap; gap:12px 20px; padding:0 24px 14px; font-size:12px; }
.robot-settings label { display:flex; align-items:center; gap:8px; cursor:pointer; }
.robot-settings input { accent-color:var(--accent); width:18px; height:18px; }
.robot-settings button { border:1px solid var(--line); padding:8px 12px; border-radius:10px; min-height:40px; }
.robot-settings span { color:var(--muted); }
.audio-notice { padding:0 24px; font-size:13px; }
.robot-score button { min-height:40px; }
.robot-board.map-expanded { position:fixed; inset:0; z-index:1000; border:0; border-radius:0; width:100%; height:100dvh; overflow:auto; background:var(--surface); }
.robot-board:fullscreen { width:100%;height:100%; }
.map-expanded .robot-score { padding:10px 20px; }
.map-expanded .robot-settings { padding-bottom:8px; }
.map-expanded .robot-landscape { height: min(60dvh, calc(100dvh - 330px)); min-height:220px; aspect-ratio:auto; }
.map-expanded .journey-chapters { display:none; }
.map-expanded .robot-prompt { min-height:0; padding:12px 16px 0; }
.map-expanded .robot-prompt p { margin:6px 0; }
.map-expanded .robot-next strong { font-size:36px; }
.map-expanded .robot-feedback { min-height:20px; margin:8px 16px; }
.map-expanded .robot-letters { padding:6px 16px 16px; }
.map-expanded .robot-letters button { min-height:44px; }
@media(max-width:760px) {
 .robot-landscape { aspect-ratio:1; }
 .robot-settings { padding:0 14px 12px; gap:8px 14px; }
 .robot-settings span { width:100%; }
 .robot-score { gap:8px; }
 .robot-score button { margin-left:0; }
 .map-expanded .robot-landscape { min-height:200px; height:calc(100dvh - 440px); }
 .map-expanded .robot-score { padding:8px 12px; }
 .map-expanded .robot-settings span { display:none; }
 .map-expanded .robot-prompt p { display:none; }
}
</style>

<style scoped>
.robot-game { max-width:1440px; }
.robot-intro { margin:16px 0; }
.robot-intro h1 { font-size:28px; }
.robot-intro p { margin-bottom:12px; }
.robot-landscape { height: min(76dvh, 820px); min-height:480px; aspect-ratio:auto; }
.robot-prompt { min-height:0; padding:14px 20px 0; }
.journey-chapters { padding:10px; }
.journey-chapters li span { display:inline; margin-right:7px; font-size:17px; }
.map-expanded .robot-landscape { height:calc(100dvh - 300px); min-height:300px; }
@media(max-width:760px) {
 .robot-landscape { height:65dvh; min-height:390px; }
 .robot-intro > span, .robot-intro p { display:none; }
 .robot-intro { margin:10px 0; }
 .robot-intro h1 { font-size:24px; }
 .map-expanded .robot-landscape { height:calc(100dvh - 365px); min-height:260px; }
}
</style>

<style scoped>
.trail-target { position:absolute;z-index:3;right:22px;top:20px;display:flex;flex-direction:column;align-items:center;gap:4px;min-width:130px;padding:15px 20px;border-radius:20px;background:#fffaf0f2;color:#2d5244;box-shadow:0 8px 30px #183e4422; }
.trail-target > span { font-size:13px; }
.trail-target strong { font:750 76px/1.1 ui-rounded,system-ui,sans-serif; }
.trail-target small { font-size:11px; }
.trail-target button { margin-top:4px;border-radius:50%;background:#e6ecda;font-size:23px;width:42px;height:42px; }
.trail-target.travelling strong { font-size:42px;padding:10px; }
.trail-start { position:absolute;z-index:3;bottom:24px;left:50%;transform:translateX(-50%);box-shadow:0 8px 22px #243b3d44; }
@media(max-width:760px) { .trail-target { top:12px;right:12px;padding:10px;min-width:100px; } .trail-target strong { font-size:56px; } .trail-target small { font-size:10px; } }
</style>

<style scoped>
.celebration-banner { position:absolute;z-index:3;bottom:20px;left:50%;transform:translateX(-50%);display:flex;flex-direction:column;align-items:center;gap:6px;padding:14px 26px;border-radius:20px;background:#fff8e8f0;box-shadow:0 6px 30px #233b4533;color:#355348;text-align:center;max-width:calc(100% - 24px); }
.celebration-banner strong { font-size:26px;color:#a95c35; }
.celebration-banner span { font-size:15px; }
.celebration-banner button { padding:7px 14px;min-height:40px;border-radius:20px;background:#e8ecd7;font-size:12px; }
@media(max-width:760px) { .celebration-banner { padding:10px 16px;bottom:12px;width:max-content; } .celebration-banner strong { font-size:22px; } .celebration-banner span { font-size:13px; } }
</style>

<style scoped>
.robot-achievements { display:flex;align-items:center;flex-wrap:wrap;gap:14px 24px;padding:16px 20px;margin:16px 0;border:1px solid var(--line);border-radius:16px;background:var(--surface); }
.robot-achievements label { display:flex;align-items:center;gap:10px;font-size:13px; }
.robot-achievements input { width:140px;min-height:40px;border:1px solid var(--line);border-radius:9px;padding:6px 10px;color:var(--text);background:var(--bg); }
.my-flower-total { display:flex;align-items:center;gap:8px;color:var(--accent); }.my-flower-total > span:first-child { font-size:26px; }.my-flower-total strong { font-size:26px; }.my-flower-total > span:last-child { font-size:12px; }
.robot-achievements > small { font-size:11px;color:var(--muted); }.flower-storage-note { width:100%;font-size:12px;color:#ae4b3b;margin:0; }
.round-flowers,.flower-win-summary { color:var(--accent);font-weight:650; }
@media(max-width:760px) { .robot-achievements { padding:12px;gap:10px 16px; }.robot-achievements input { width:120px; }.robot-achievements > small { width:100%; } }
</style>

<style scoped>
.round-flowers { display:flex;align-items:center;justify-content:center;gap:3px;flex-wrap:wrap; }
.reward-flower-badge { display:inline-block;transform-origin:50% 80%;animation:flower-badge-pop .85s cubic-bezier(.18,.75,.3,1.3) both; }
.celebration-banner .reward-flower-badge { font-size:24px; }
@keyframes flower-badge-pop { 0% { transform:translateY(14px) scale(0) rotate(-35deg);opacity:0; } 55% { transform:translateY(-6px) scale(1.35) rotate(12deg);opacity:1; } 80% { transform:translateY(2px) scale(.92) rotate(-5deg); } 100% { transform:translateY(0) scale(1) rotate(0);opacity:1; } }
@media(prefers-reduced-motion:reduce) { .reward-flower-badge { animation:none; } }
</style>
