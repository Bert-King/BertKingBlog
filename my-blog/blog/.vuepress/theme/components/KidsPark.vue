<template>
  <section class="kids-park">
    <header class="kids-intro">
      <span class="kids-kicker">✦ LITTLE EXPLORERS CLUB ✦</span>
      <h1>{{ t('儿童乐园', 'Kids’ Park') }}<span>🌈</span></h1>
      <p>{{ t('每一次尝试，都是一点点成长。', 'Every little try is a step forward.') }}</p>
    </header>
    <nav class="kids-game-cards" :aria-label="t('选择学习游戏', 'Choose a learning game')">
      <router-link to="/kids/math/"><span>🪐</span><div><strong>{{ t('数学星球', 'Math Planet') }}</strong><p>{{ t('5 / 10 / 20 以内加减法 · 集星星 · 升段位', 'Addition & subtraction · Stars · Ranks') }}</p></div><b>↗</b></router-link>
      <router-link to="/kids/space/">
        <span>🚀</span><div><strong>{{ t('星际旅行', 'Space Journey') }}</strong><p>{{ t('乘飞船 · 探索 3D 星球 · 收集探索印章', 'Fly a spaceship · Explore 3D worlds · Collect stamps') }}</p></div><b>↗</b>
      </router-link>
      <a href="#alphabet-practice"
        ><span>🔤</span>
        <div>
          <strong>{{ t('字母小探险', 'Alphabet adventure') }}</strong>
          <p>{{ t('大字母 · 慢慢学 · 26 字母闯关', 'Big letters · Learn at your pace') }}</p>
        </div>
        <b>↘</b></a
      >
      <router-link to="/kids/robot/"
        ><span>🐱</span>
        <div>
          <strong>{{ t('哆啦美字母漫步', 'Dorami Alphabet Walk') }}</strong>
          <p>
            {{
              t('随机 13 个字母 · 3D 探险 · 累计小红花', '13 random letters · 3D adventure · Earn flowers')
            }}
          </p>
        </div>
        <b>↗</b></router-link
      >
      <router-link to="/kids/moles/"
        ><span>🐹</span>
        <div>
          <strong>{{ t('字母打地鼠', 'Mole Meadow') }}</strong>
          <p>{{ t('找字母 · 敲按键 · 草地大挑战', 'Spot letters · Tap keys · Play!') }}</p>
        </div>
        <b>↗</b></router-link
      >
      <router-link to="/kids/frog/"
        ><span>🐸</span>
        <div>
          <strong>{{ t('青蛙过河', 'Frog River') }}</strong>
          <p>{{ t('认荷叶 · 跳一跳 · 一起到对岸', 'Find lily pads · Hop across the river') }}</p>
        </div>
        <b>↗</b></router-link
      >
      <router-link to="/kids/hanzi/"
        ><span>🌱</span>
        <div>
          <strong>{{ t('汉字小花园', 'Hanzi Garden') }}</strong>
          <p>
            {{
              t('700 字参考字库 · 听读音 · 识字闯关', '700 reference characters · Listen · Play')
            }}
          </p>
        </div>
        <b>↗</b></router-link
      >
    </nav>
    <div id="alphabet-practice" class="kids-layout">
      <section
        ref="game"
        class="alphabet-game"
        :class="{ 'game-expanded': isExpanded }"
        :aria-label="t('英文字母探险', 'Alphabet adventure')"
      >
        <div class="game-heading">
          <span class="game-icon">Aa</span>
          <div>
            <h2>{{ t('字母小探险', 'Alphabet adventure') }}</h2>
            <p>{{ t('看字母，找到对应的键！', 'See the letter. Find its key!') }}</p>
          </div>
          <span class="game-badge">A–Z</span>
        </div>
        <div class="game-view-controls">
          <button :aria-pressed="soundEnabled.toString()" @click="toggleSound">
            {{
              soundEnabled
                ? t('🔊 自动发音已开启', '🔊 Auto sound on')
                : t('🔇 自动发音已关闭', '🔇 Auto sound off')
            }}
          </button>
          <label
            >{{ t('音色', 'Voice')
            }}<select v-model="voiceStyle" @change="soundEnabled && speak()">
              <option value="child">
                {{ t('美式字母 · 清晰发音', 'Clear American letter names') }}
              </option>
              <option value="device">{{ t('设备美式英语', 'Device American English') }}</option>
            </select></label
          >
          <button :aria-pressed="isExpanded.toString()" @click="toggleFullscreen">
            {{
              isExpanded ? t('退出全屏 ↙', 'Exit fullscreen ↙') : t('全屏放大 ↗', 'Fullscreen ↗')
            }}
          </button>
        </div>
        <p v-if="audioNotice" class="audio-notice" role="status">{{ audioNotice }}</p>
        <template v-if="phase === 'ready'"
          ><div class="game-welcome">
            <span class="welcome-letter">A<span>B</span><i>C</i></span>
            <h3>{{ t('准备好认识 26 位字母朋友了吗？', 'Ready to meet 26 letter friends?') }}</h3>
            <p>
              {{
                t(
                  '按下键盘上对应的字母，或点击下方字母按钮。大小写按键都可以，答错也能继续尝试！',
                  'Press the matching letter on your keyboard, or tap a letter button. Either key case works. Mistakes are chances to try again!'
                )
              }}
            </p>
          </div>
          <label class="player-name"
            >{{ t('你的昵称', 'Your nickname')
            }}<input
              v-model.trim="nickname"
              maxlength="12"
              :placeholder="t('小探险家', 'Explorer')"
              autocomplete="off"
          /></label>
          <fieldset class="game-modes">
            <legend>{{ t('选择挑战', 'Choose a challenge') }}</legend>
            <button
              v-for="option in modes"
              :key="option.id"
              :aria-pressed="(mode === option.id).toString()"
              @click="mode = option.id"
            >
              <strong>{{ option.symbol }}</strong
              >{{ t(option.zh, option.en) }}
            </button>
          </fieldset>
          <button class="kids-primary" @click="start">
            {{ t('开始探险', 'Let’s explore') }} →
          </button>
        </template>
        <template v-else-if="phase === 'playing'">
          <div class="game-stats">
            <div>
              <small>{{ t('得分', 'Score') }}</small
              ><strong>{{ score }}</strong>
            </div>
            <div>
              <small>{{ t('连击', 'Streak') }}</small
              ><strong>🔥 {{ streak }}</strong>
            </div>
            <div>
              <small>{{ t('准确率', 'Accuracy') }}</small
              ><strong>{{ accuracy }}%</strong>
            </div>
            <div>
              <small>{{ t('用时', 'Time') }}</small
              ><strong>{{ elapsed }}s</strong>
            </div>
          </div>
          <div class="game-progress">
            <span>{{ completed }} / 26</span
            ><progress
              :value="completed"
              max="26"
              :aria-label="t('闯关进度', 'Challenge progress')"
            ></progress>
          </div>
          <div
            class="letter-stage"
            :class="{
              'answer-correct': feedbackKind === 'correct',
              'answer-wrong': feedbackKind === 'wrong',
            }"
          >
            <span class="stage-decoration" aria-hidden="true">✧</span
            ><span class="target-letter" :aria-label="t('请找到字母 ', 'Find letter ') + target">{{
              target
            }}</span
            ><button
              class="letter-speak"
              @click="speak"
              :aria-label="t('听字母发音', 'Hear the letter')"
            >
              🔊
            </button>
          </div>
          <p class="game-feedback" role="status" aria-live="polite">
            {{
              feedback || t('按下对应字母，试试看！', 'Press the matching letter. You can do it!')
            }}
          </p>
          <button
            class="keyboard-toggle"
            :aria-expanded="showKeyboard.toString()"
            aria-controls="kids-letter-keyboard"
            @click="showKeyboard = !showKeyboard"
          >
            {{
              showKeyboard
                ? t('隐藏屏幕键盘 ⌃', 'Hide keyboard ⌃')
                : t('显示屏幕键盘 ⌄', 'Show keyboard ⌄')
            }}
          </button>
          <div
            v-if="showKeyboard"
            id="kids-letter-keyboard"
            class="letter-keyboard"
            :aria-label="t('字母键盘', 'Letter keyboard')"
          >
            <button
              v-for="letter in alphabet"
              :key="letter"
              :disabled="locked"
              :aria-label="t('选择 ', 'Choose ') + letter"
              @click="answer(letter)"
            >
              {{ letter }}
            </button>
          </div>
          <button class="game-quiet" @click="quit">
            {{ t('结束本次练习（不计入排行）', 'End this practice (not ranked)') }}
          </button>
        </template>
        <template v-else>
          <div class="game-result">
            <span class="rank-medal">{{ rank }}</span>
            <div class="kids-kicker">
              {{ t('挑战完成 · 你做到了！', 'CHALLENGE COMPLETE · YOU DID IT!') }}
            </div>
            <h3>{{ rankTitle }}</h3>
            <p>{{ t('26 个字母朋友，全部找到啦！', 'You found all 26 letter friends!') }}</p>
            <div class="game-stats">
              <div>
                <small>{{ t('最终得分', 'Final score') }}</small
                ><strong>{{ score }}</strong>
              </div>
              <div>
                <small>{{ t('准确率', 'Accuracy') }}</small
                ><strong>{{ accuracy }}%</strong>
              </div>
              <div>
                <small>{{ t('最高连击', 'Best streak') }}</small
                ><strong>{{ bestStreak }}</strong>
              </div>
              <div>
                <small>{{ t('用时', 'Time') }}</small
                ><strong>{{ elapsed }}s</strong>
              </div>
            </div>
            <p v-if="missed.length" class="practice-note">
              {{ t('下次再和这些字母打个招呼：', 'Say hello again to these letters next time: ')
              }}{{ missed.join(' · ') }}
            </p>
            <p v-else class="practice-note">
              {{
                t(
                  '全对通关，送你一颗闪亮的星星！⭐',
                  'A perfect adventure. Here’s your shining star! ⭐'
                )
              }}
            </p>
            <p class="record-note">
              {{
                storageAvailable
                  ? t('成绩已保存到本机排行榜。', 'Saved to this browser’s leaderboard.')
                  : t(
                      '浏览器无法保存成绩，本次结果仍可查看。',
                      'This browser cannot save scores. Your result is still shown here.'
                    )
              }}
            </p>
            <button class="kids-primary" @click="start">
              {{ t('再挑战一次', 'Play again') }} ↗</button
            ><button class="game-quiet" @click="phase = 'ready'">
              {{ t('选择其他挑战', 'Choose another challenge') }}
            </button>
          </div>
        </template>
      </section>
      <aside class="kids-sidebar">
        <FlowerBoard class="kids-flower-board" />
        <section class="kids-rankboard">
          <div class="kids-kicker">HALL OF LITTLE STARS</div>
          <h2>🏆 {{ t('小小荣誉榜', 'Little stars leaderboard') }}</h2>
          <label class="rank-mode-label"
            >{{ t('排行榜', 'Leaderboard')
            }}<select v-model="boardMode">
              <option v-for="option in modes" :key="option.id" :value="option.id">
                {{ t(option.zh, option.en) }}
              </option>
            </select></label
          >
          <ol v-if="leaderboard.length" class="rank-list">
            <li v-for="(record, i) in leaderboard" :key="record.id">
              <span class="rank-position">{{ i < 3 ? ['🥇', '🥈', '🥉'][i] : i + 1 }}</span>
              <div>
                <strong>{{ record.name }}</strong
                ><small>{{ record.accuracy }}% · {{ record.elapsed }}s · {{ record.rank }}</small>
              </div>
              <b>{{ record.score }}</b>
            </li>
          </ol>
          <p v-else class="rank-empty">
            {{
              t('完成一轮挑战，点亮第一颗星！', 'Complete a challenge to light up the first star!')
            }}
            ✨
          </p>
          <p class="record-note">
            {{
              t(
                '仅记录本浏览器成绩，按得分、准确率、用时排序；各模式独立排名，展示前 10 名。',
                'Local to this browser. Sorted by score, accuracy, then time. Separate boards per mode; top 10 shown.'
              )
            }}
          </p>
        </section>
        <section class="kids-rules">
          <h3>✦ {{ t('星星是怎样获得的？', 'How do you earn stars?') }}</h3>
          <p>
            {{
              t(
                '答对 +100 分；首次答对还有速度奖励（最多 +50）和连击奖励（最多 +100）。答错不扣分，连击重新开始。',
                'Correct answers earn 100 points. First tries earn speed (up to 50) and streak bonuses (up to 100). Mistakes reset the streak but never remove points.'
              )
            }}
          </p>
          <p>
            {{
              t(
                '等级看准确率与最高连击：S ≥95% 且连击≥20；A ≥85% 且连击≥10；B ≥70%；其余为 C。',
                'Ranks use accuracy and best streak: S ≥95% & 20; A ≥85% & 10; B ≥70%; otherwise C.'
              )
            }}
          </p>
          <p>
            {{
              t(
                '不用着急，没有倒计时。先认对，再练快！',
                'No countdown. Learn the letters first; speed comes with practice!'
              )
            }}
          </p>
        </section>
      </aside>
    </div>
  </section>
</template>
<script>
import FlowerBoard from './FlowerBoard.vue'
const LETTERS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('')
const MODES = [
  { id: 'upper', symbol: 'ABC', zh: '大写字母', en: 'Uppercase' },
  { id: 'lower', symbol: 'abc', zh: '小写字母', en: 'Lowercase' },
  { id: 'mixed', symbol: 'Aa', zh: '混合挑战', en: 'Mixed' },
]
export default {
  components: { FlowerBoard },
  inject: { blogPreferences: { default: null } },
  data: () => ({
    showKeyboard: false,
    soundEnabled: true,
    voiceStyle: 'child',
    audioNotice: '',
    isExpanded: false,
    fullscreenFallback: false,
    alphabet: LETTERS,
    modes: MODES,
    phase: 'ready',
    mode: 'upper',
    boardMode: 'upper',
    nickname: '',
    deck: [],
    completed: 0,
    score: 0,
    attempts: 0,
    streak: 0,
    bestStreak: 0,
    elapsed: 0,
    missed: [],
    firstTry: true,
    locked: false,
    feedback: '',
    feedbackKind: '',
    records: [],
    storageAvailable: true,
  }),
  computed: {
    target() {
      return (
        this.deck[this.locked && this.phase === 'playing' ? this.completed - 1 : this.completed] ||
        ''
      )
    },
    accuracy() {
      return this.attempts ? Math.round((this.completed / this.attempts) * 100) : 100
    },
    rank() {
      return this.accuracy >= 95 && this.bestStreak >= 20
        ? 'S'
        : this.accuracy >= 85 && this.bestStreak >= 10
        ? 'A'
        : this.accuracy >= 70
        ? 'B'
        : 'C'
    },
    rankTitle() {
      return {
        S: this.t('闪耀字母大师', 'Shining alphabet master'),
        A: this.t('字母小达人', 'Alphabet superstar'),
        B: this.t('勇敢小探险家', 'Brave little explorer'),
        C: this.t('坚持练习小勇士', 'Keep-going champion'),
      }[this.rank]
    },
    leaderboard() {
      return this.records
        .filter((r) => r.mode === this.boardMode)
        .sort(
          (a, b) =>
            b.score - a.score || b.accuracy - a.accuracy || a.elapsed - b.elapsed || a.date - b.date
        )
        .slice(0, 10)
    },
  },
  mounted() {
    try {
      this.soundEnabled = localStorage.getItem('bertking-kids-auto-sound') !== 'off'
    } catch (_) {}
    try {
      const raw = JSON.parse(localStorage.getItem('bertking-alphabet-scores') || '[]')
      if (Array.isArray(raw))
        this.records = raw
          .filter(
            (r) =>
              r &&
              typeof r.id === 'string' &&
              typeof r.name === 'string' &&
              MODES.some((m) => m.id === r.mode) &&
              ['S', 'A', 'B', 'C'].includes(r.rank) &&
              Number.isFinite(r.score) &&
              r.score >= 0 &&
              r.score <= 6500 &&
              Number.isFinite(r.accuracy) &&
              r.accuracy >= 0 &&
              r.accuracy <= 100 &&
              Number.isFinite(r.elapsed) &&
              r.elapsed >= 0 &&
              Number.isFinite(r.date)
          )
          .slice(0, 150)
    } catch (_) {
      this.storageAvailable = false
    }
    this.letterAudio = new Audio()
    this.letterAudio.preload = 'auto'
    this.fullscreenHandler = () => {
      this.isExpanded = document.fullscreenElement === this.$refs.game || this.fullscreenFallback
    }
    document.addEventListener('fullscreenchange', this.fullscreenHandler)
    this.keyHandler = (e) => {
      if (e.key === 'Escape' && this.fullscreenFallback) {
        this.isExpanded = false
        this.fullscreenFallback = false
        return
      }
      if (
        this.phase !== 'playing' ||
        this.locked ||
        e.repeat ||
        e.ctrlKey ||
        e.metaKey ||
        e.altKey ||
        e.isComposing ||
        /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName) ||
        e.target.isContentEditable
      )
        return
      if (/^[a-z]$/i.test(e.key)) {
        e.preventDefault()
        this.answer(e.key)
      }
    }
    window.addEventListener('keydown', this.keyHandler)
  },
  beforeDestroy() {
    this.cleanup()
    document.removeEventListener('fullscreenchange', this.fullscreenHandler)
    if (document.fullscreenElement === this.$refs.game) document.exitFullscreen().catch(() => {})
    window.removeEventListener('keydown', this.keyHandler)
  },
  methods: {
    t(zh, en) {
      return this.blogPreferences && this.blogPreferences.lang === 'en' ? en : zh
    },
    cleanup() {
      this.stopAudio()
      clearInterval(this.clock)
      clearTimeout(this.nextTimer)
      if (typeof window !== 'undefined' && window.speechSynthesis) window.speechSynthesis.cancel()
    },
    start() {
      this.cleanup()
      const letters = LETTERS.slice()
      for (let i = letters.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1))
        ;[letters[i], letters[j]] = [letters[j], letters[i]]
      }
      this.deck = letters.map((l) =>
        this.mode === 'lower' || (this.mode === 'mixed' && Math.random() < 0.5)
          ? l.toLowerCase()
          : l
      )
      this.completed = 0
      this.score = 0
      this.attempts = 0
      this.streak = 0
      this.bestStreak = 0
      this.elapsed = 0
      this.missed = []
      this.firstTry = true
      this.locked = false
      this.feedback = ''
      this.feedbackKind = ''
      this.phase = 'playing'
      this.showKeyboard = false
      if (this.soundEnabled) this.speak()
      this.started = Date.now()
      this.letterStarted = Date.now()
      this.clock = setInterval(() => {
        this.elapsed = Math.floor((Date.now() - this.started) / 1000)
      }, 1000)
    },
    answer(letter) {
      if (this.phase !== 'playing' || this.locked || !/^[a-z]$/i.test(letter)) return
      this.attempts++
      if (letter.toUpperCase() !== this.target.toUpperCase()) {
        this.firstTry = false
        this.streak = 0
        this.feedbackKind = 'wrong'
        this.feedback = this.t('再试一次，你可以的！', 'Try again. You can do it!')
        if (!this.missed.includes(this.target.toUpperCase()))
          this.missed.push(this.target.toUpperCase())
        return
      }
      this.locked = true
      this.streak = this.firstTry ? this.streak + 1 : 0
      this.bestStreak = Math.max(this.bestStreak, this.streak)
      const bonus = this.firstTry
        ? Math.min(100, this.streak * 10) +
          Math.max(0, 50 - Math.floor((Date.now() - this.letterStarted) / 100))
        : 0
      this.score += 100 + bonus
      this.feedbackKind = 'correct'
      this.feedback = this.t('答对啦！太棒了！', 'Correct! Great job!') + ' +' + (100 + bonus)
      this.completed++
      if (this.completed === 26) {
        this.elapsed = Math.floor((Date.now() - this.started) / 1000)
        this.finish()
        return
      }
      // Keep the answered letter visible during feedback, then advance to the next one.
      this.nextTimer = setTimeout(() => {
        this.firstTry = true
        this.locked = false
        this.feedback = ''
        this.feedbackKind = ''
        this.letterStarted = Date.now()
        if (this.soundEnabled) this.speak()
      }, 600)
    },
    finish() {
      this.cleanup()
      this.phase = 'done'
      this.boardMode = this.mode
      const date = Date.now()
      const record = {
        id: date + '-' + Math.random().toString(36).slice(2),
        name: (this.nickname || this.t('小探险家', 'Explorer')).slice(0, 12),
        mode: this.mode,
        score: this.score,
        accuracy: this.accuracy,
        elapsed: this.elapsed,
        rank: this.rank,
        date,
      }
      this.records.push(record)
      this.records = MODES.reduce(
        (all, m) =>
          all.concat(
            this.records
              .filter((r) => r.mode === m.id)
              .sort(
                (a, b) =>
                  b.score - a.score ||
                  b.accuracy - a.accuracy ||
                  a.elapsed - b.elapsed ||
                  a.date - b.date
              )
              .slice(0, 50)
          ),
        []
      )
      try {
        localStorage.setItem('bertking-alphabet-scores', JSON.stringify(this.records))
        this.storageAvailable = true
      } catch (_) {
        this.storageAvailable = false
      }
    },
    quit() {
      this.cleanup()
      this.phase = 'ready'
      this.locked = false
    },
    stopAudio() {
      this.audioRequest = (this.audioRequest || 0) + 1
      if (this.letterAudio) {
        this.letterAudio.pause()
        this.letterAudio.currentTime = 0
      }
      if (typeof window !== 'undefined' && window.speechSynthesis) window.speechSynthesis.cancel()
    },
    toggleSound() {
      this.soundEnabled = !this.soundEnabled
      try {
        localStorage.setItem('bertking-kids-auto-sound', this.soundEnabled ? 'on' : 'off')
      } catch (_) {}
      this.stopAudio()
      this.audioNotice = ''
      if (this.soundEnabled && this.phase === 'playing') this.speak()
    },
    async toggleFullscreen() {
      if (this.isExpanded) {
        this.fullscreenFallback = false
        this.isExpanded = false
        if (document.fullscreenElement === this.$refs.game)
          await document.exitFullscreen().catch(() => {})
        return
      }
      this.isExpanded = true
      if (this.$refs.game.requestFullscreen) {
        try {
          await this.$refs.game.requestFullscreen()
          return
        } catch (_) {}
      }
      this.fullscreenFallback = true
    },
    deviceSpeak(letter) {
      if (!window.speechSynthesis) {
        this.audioNotice = this.t(
          '当前设备无法播放语音，请尝试美式字母音频。',
          'Speech is unavailable. Try the American letter audio.'
        )
        return
      }
      const voices = window.speechSynthesis.getVoices().filter((v) => /^en[-_]US$/i.test(v.lang))
      voices.sort((a, b) => {
        const score = (v) =>
          (/natural|premium|enhanced|neural/i.test(v.name) ? 100 : 0) +
          (/ana|ava|samantha|jenny|aria|google us english/i.test(v.name) ? 50 : 0)
        return score(b) - score(a)
      })
      if (!voices.length) {
        this.audioNotice = this.t(
          '设备未提供美式英语音色，请选择美式字母音频。',
          'No American English device voice is available. Choose the American letter audio.'
        )
        return
      }
      const utterance = new SpeechSynthesisUtterance(
        {
          A: 'ay',
          B: 'bee',
          C: 'see',
          D: 'dee',
          E: 'ee',
          F: 'eff',
          G: 'gee',
          H: 'aitch',
          I: 'eye',
          J: 'jay',
          K: 'kay',
          L: 'ell',
          M: 'em',
          N: 'en',
          O: 'oh',
          P: 'pee',
          Q: 'cue',
          R: 'are',
          S: 'ess',
          T: 'tee',
          U: 'you',
          V: 'vee',
          W: 'double you',
          X: 'ex',
          Y: 'why',
          Z: 'zee',
        }[letter]
      )
      utterance.voice = voices[0]
      utterance.lang = 'en-US'
      utterance.rate = 0.85
      utterance.pitch = 1.05
      window.speechSynthesis.speak(utterance)
    },
    speak() {
      if (this.phase !== 'playing' || !this.target) return
      this.stopAudio()
      this.audioNotice = ''
      const letter = this.target.toUpperCase()
      if (this.voiceStyle === 'device') {
        this.deviceSpeak(letter)
        return
      }
      const request = this.audioRequest
      this.letterAudio.src = this.$withBase('/audio/alphabet-clear-v3/' + letter + '.mp3')
      this.letterAudio.play().catch((err) => {
        if (request !== this.audioRequest || err.name === 'AbortError') return
        this.audioNotice =
          err.name === 'NotAllowedError'
            ? this.t(
                '请点击字母旁的喇叭，启用声音。',
                'Tap the speaker beside the letter to enable sound.'
              )
            : this.t(
                '字母音频暂时无法播放，可切换设备美式英语。',
                'Letter audio is unavailable. Try the device American English voice.'
              )
      })
    },
  },
}
</script>

<style scoped>
.kids-flower-board { margin: 0 0 24px; padding: 20px; }
@media (max-width: 1050px) { .kids-flower-board { padding: 18px; } }
</style>
