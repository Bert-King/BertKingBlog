<template>
  <section class="typing-arcade" :class="{ 'frog-storybook': !mole }">
    <router-link to="/kids/" class="arcade-back"
      >← {{ t('返回儿童乐园', 'Back to Kids’ Park') }}</router-link
    >
    <header class="arcade-title">
      <span v-if="mole">🌻</span><span v-else class="frog-title-friend" aria-hidden="true"><i></i><i></i><b>⌣</b></span>
      <div class="kids-kicker">LITTLE EXPLORERS / {{ mole ? 'MOLE MEADOW' : 'FROG RIVER' }}</div>
      <h1>{{ title }}</h1>
      <p>
        {{
          mole
            ? t('字母地鼠探出头，找到按键，轻轻一敲！', 'Spot a letter mole and tap its key!')
            : t(
                '看准下一片荷叶，按下字母，跳向对岸！',
                'Find the next lily pad. Type its letter and hop!'
              )
        }}
      </p>
    </header>
    <div class="arcade-layout">
      <section
        ref="arena"
        class="arcade-arena"
        :class="{ 'arcade-expanded': expanded }"
        :aria-label="title"
      >
        <div class="arcade-toolbar">
          <span>{{ mole ? '🌼 MOLE MEADOW' : '🪷 FROG RIVER' }}</span
          ><button :aria-pressed="sound.toString()" @click="toggleSound">
            {{
              sound
                ? t('🔊 自动发音已开启', '🔊 Auto sound on')
                : t('🔇 自动发音已关闭', '🔇 Auto sound off')
            }}</button
          ><button @click="fullscreen">
            {{ expanded ? t('退出全屏', 'Exit fullscreen') : t('全屏放大', 'Fullscreen') }} ↗
          </button>
        </div>
        <template v-if="phase === 'ready'">
          <div class="arcade-welcome">
            <div v-if="mole" class="arcade-mascot">🐹</div>
            <FrogRiverScene v-else :interactive="false" />
            <h2>
              {{
                mole
                  ? t('地鼠草地，开张啦！', 'Welcome to Mole Meadow!')
                  : t('小青蛙，出发吧！', 'Let’s go, little frog!')
              }}
            </h2>
            <p>
              {{
                mole
                  ? t(
                      '45 秒内，按地鼠身上的字母，或直接点击地鼠。可以同时出现多只，漏掉会中断连击。',
                      'In 45 seconds, type the letters on the moles or tap them. Several can appear at once. A missed mole resets your streak.'
                    )
                  : t(
                      '按发光荷叶上的字母，或点击它，让青蛙向前跳。每 4 跳进入下一段河流，完成 20 跳就能到达终点，没有倒计时。',
                      'Type the letter on the glowing pad or tap it to hop. Each 4 hops opens a new stretch of river. Reach the finish in 20 hops, with no countdown.'
                    )
              }}
            </p>
          </div>
          <label class="player-name"
            >{{ t('你的昵称', 'Your nickname')
            }}<input
              v-model.trim="name"
              maxlength="12"
              :placeholder="t('小探险家', 'Explorer')"
              autocomplete="off"
          /></label>
          <fieldset v-if="mole" class="game-modes">
            <legend>{{ t('选择难度', 'Choose a difficulty') }}</legend>
            <button
              :aria-pressed="(difficulty === 'gentle').toString()"
              @click="difficulty = 'gentle'"
            >
              <strong>🌱</strong>{{ t('轻松 · 停留 5 秒', 'Gentle · 5 seconds') }}</button
            ><button
              :aria-pressed="(difficulty === 'normal').toString()"
              @click="difficulty = 'normal'"
            >
              <strong>🌻</strong>{{ t('挑战 · 停留 3 秒', 'Challenge · 3 seconds') }}
            </button>
          </fieldset>
          <button class="kids-primary" @click="start">{{ t('开始游戏', 'Start game') }} →</button>
        </template>
        <template v-else-if="phase === 'playing' || phase === 'paused'">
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
              <small>{{ mole ? t('剩余时间', 'Time left') : t('跳跃进度', 'Hops') }}</small
              ><strong>{{ mole ? remaining + 's' : correct + ' / 20' }}</strong>
            </div>
            <div>
              <small>{{ t('准确率', 'Accuracy') }}</small
              ><strong>{{ accuracy }}%</strong>
            </div>
          </div>
          <div class="arcade-playfield" :class="{ 'arcade-is-paused': phase === 'paused' }">
            <template v-if="mole"
              ><div class="mole-weather" aria-hidden="true">☁️ <span>☀️</span> ☁️</div>
              <div class="mole-grid">
                <div v-for="(slot, index) in slots" :key="index" class="mole-hole">
                  <span class="hole-shadow"></span
                  ><button
                    v-if="slot"
                    :key="slot.id"
                    class="letter-mole"
                    :disabled="phase !== 'playing'"
                    :aria-label="t('击中 ', 'Hit ') + slot.letter"
                    @click="hit(index)"
                  >
                    <span class="mole-ears" aria-hidden="true"></span
                    ><span class="mole-face" aria-hidden="true">•ᴥ•</span
                    ><strong>{{ slot.letter }}</strong
                    ><span
                      class="mole-life"
                      :style="{ width: Math.max(0, ((slot.expires - elapsed) / ttl) * 85) + '%' }"
                    ></span>
                  </button>
                </div>
              </div>
              <div class="meadow-grass" aria-hidden="true">🌿 🌼 🌱 🌸 🌿</div></template
            >
            <template v-else
              ><div class="frog-goal">
                {{ t('下一片荷叶', 'Next lily pad') }} <strong>{{ target }}</strong
                ><button @click="speak(target, true)" :aria-label="t('听字母', 'Hear letter')">
                  🔊</button
                ><span
                  >{{ t('第', 'River ') }} {{ Math.min(5, Math.floor(correct / 4) + 1) }}
                  {{ t('段河流', 'of 5') }}</span
                >
              </div>
              <FrogRiverScene :letters="pads" :correct="correct" :segment="segment" :current-pad="position" :locked="locked" :paused="phase === 'paused'" @answer="answer" />
              <div class="frog-progress">
                <progress
                  :value="correct"
                  max="20"
                  :aria-label="t('到达终点的进度', 'Progress to the finish')"
                ></progress
                ><span>🏁 {{ correct }} / 20</span>
              </div></template
            >
            <div v-if="phase === 'paused'" class="arcade-pause">
              <span>☁️</span>
              <h3>{{ t('休息一下，准备好再继续', 'Take a break. Continue when ready.') }}</h3>
              <button class="kids-primary" @click="resume">
                {{ t('继续游戏', 'Resume game') }}
              </button>
            </div>
          </div>
          <p class="game-feedback" role="status" aria-live="polite">
            {{
              feedback ||
              (mole
                ? t('找找地鼠身上的字母！', 'Find the letters on the moles!')
                : t('按发光荷叶上的字母，向前跳！', 'Type the glowing pad’s letter to hop!'))
            }}
          </p>
          <p v-if="audioNotice" class="audio-notice">{{ audioNotice }}</p>
          <div class="arcade-session-actions">
            <button :disabled="phase === 'paused'" @click="pause">{{ t('暂停', 'Pause') }}</button
            ><button @click="quit">
              {{ t('结束练习（不计榜）', 'End practice (not ranked)') }}
            </button>
          </div>
        </template>
        <div v-else class="game-result">
          <span class="rank-medal">{{ rank }}</span>
          <div class="kids-kicker">
            {{ t('你真棒，又进步了一点！', 'GREAT JOB. ANOTHER STEP FORWARD!') }}
          </div>
          <h2>
            {{
              mole
                ? t('草地小卫士！', 'Meadow champion!')
                : t('成功到达对岸！', 'You crossed the river!')
            }}
          </h2>
          <div class="game-stats">
            <div>
              <small>{{ t('得分', 'Score') }}</small
              ><strong>{{ score }}</strong>
            </div>
            <div>
              <small>{{ mole ? t('击中', 'Hits') : t('跳跃', 'Hops') }}</small
              ><strong>{{ correct }}</strong>
            </div>
            <div>
              <small>{{ t('准确率', 'Accuracy') }}</small
              ><strong>{{ accuracy }}%</strong>
            </div>
            <div>
              <small>{{ t('最高连击', 'Best streak') }}</small
              ><strong>{{ best }}</strong>
            </div>
          </div>
          <p v-if="missedLetters.length" class="practice-note">
            {{ t('下次再练练这些字母：', 'Practice these letters next time: ')
            }}{{ missedLetters.join(' · ') }}
          </p>
          <p class="record-note">
            {{
              saved
                ? t('已保存到本浏览器的游戏排行榜。', 'Saved to this browser’s game leaderboard.')
                : t(
                    '本次成绩未能保存，但你依然很棒！',
                    'This score could not be saved. You still did great!'
                  )
            }}
          </p>
          <button class="kids-primary" @click="start">{{ t('再玩一次', 'Play again') }} ↗</button
          ><button class="game-quiet" @click="phase = 'ready'">
            {{ t('返回游戏设置', 'Back to game settings') }}
          </button>
        </div>
      </section>
      <aside class="kids-sidebar">
        <section class="kids-rankboard">
          <div class="kids-kicker">LITTLE STARS / {{ mole ? 'MOLES' : 'FROG' }}</div>
          <h2>🏆 {{ t('游戏荣誉榜', 'Game leaderboard') }}</h2>
          <label v-if="mole" class="rank-mode-label"
            >{{ t('难度', 'Difficulty')
            }}<select v-model="boardDifficulty">
              <option value="gentle">{{ t('轻松', 'Gentle') }}</option>
              <option value="normal">{{ t('挑战', 'Challenge') }}</option>
            </select></label
          >
          <ol v-if="leaders.length" class="rank-list">
            <li v-for="(r, i) in leaders" :key="r.id">
              <span class="rank-position">{{ i < 3 ? ['🥇', '🥈', '🥉'][i] : i + 1 }}</span>
              <div>
                <strong>{{ r.name }}</strong
                ><small>{{ r.accuracy }}% · {{ r.rank }} · {{ r.seconds }}s</small>
              </div>
              <b>{{ r.score }}</b>
            </li>
          </ol>
          <p v-else class="rank-empty">
            {{ t('完成一场游戏，点亮荣誉榜！', 'Finish a game to light up the leaderboard!') }} ✨
          </p>
          <p class="record-note">
            {{
              t(
                '仅保存在本浏览器，各游戏与难度分别排名。按得分、准确率、用时排序，展示前 10 名。',
                'Local to this browser. Separate game and difficulty boards. Top 10 by score, accuracy, then time.'
              )
            }}
          </p>
        </section>
        <section class="kids-rules">
          <h3>✦ {{ t('游戏小贴士', 'How to play') }}</h3>
          <p>
            {{
              t(
                '答对 +100，连击每次额外 +10（最多 +100）。按错不扣分，连击重新开始。大小写按键均可，长按不会重复计分。',
                'Correct: +100, plus 10 per streak (up to 100). Wrong keys reset streaks but never remove points. Either key case works; holding a key won’t repeat hits.'
              )
            }}
          </p>
          <p>
            {{
              mole
                ? t(
                    '地鼠逃走也计入准确率。S：准确率≥95% 且击中≥25；A：≥85% 且击中≥15；B：≥70%；其余为 C。',
                    'Escaped moles count as misses. S: ≥95% accuracy & 25 hits; A: ≥85% & 15 hits; B: ≥70%; otherwise C.'
                  )
                : t(
                    'S：准确率≥95% 且最高连击≥15；A：≥85% 且连击≥10；B：≥70%；其余为 C。',
                    'S: ≥95% accuracy & 15 best streak; A: ≥85% & 10; B: ≥70%; otherwise C.'
                  )
            }}
          </p>
          <p>
            {{
              t(
                '切换到其他标签页会自动暂停；未完成或主动退出的游戏不计榜。',
                'Switching tabs pauses automatically. Unfinished games are not ranked.'
              )
            }}
          </p>
          <router-link :to="mole ? '/kids/frog/' : '/kids/moles/'" class="text-link">{{
            mole
              ? t('去玩青蛙过河 →', 'Try Frog River →')
              : t('去玩字母打地鼠 →', 'Try Mole Meadow →')
          }}</router-link>
        </section>
      </aside>
    </div>
  </section>
</template>
<script>
import FrogRiverScene from './FrogRiverScene.vue'
const ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'
const STORAGE = 'bertking-typing-arcade-v1'
export default {
  components: { FrogRiverScene },
  inject: { blogPreferences: { default: null } },
  props: { game: { type: String, required: true } },
  data: () => ({
    phase: 'ready',
    name: '',
    difficulty: 'gentle',
    boardDifficulty: 'gentle',
    elapsed: 0,
    score: 0,
    correct: 0,
    wrong: 0,
    misses: 0,
    streak: 0,
    best: 0,
    slots: Array(6).fill(null),
    pads: [],
    position: 0,
    segment: 0,
    locked: false,
    resetting: false,
    feedback: '',
    missedLetters: [],
    records: [],
    saved: false,
    sound: true,
    audioNotice: '',
    expanded: false,
    fallback: false,
  }),
  computed: {
    mole() {
      return this.game === 'moles'
    },
    title() {
      return this.mole ? this.t('字母打地鼠', 'Mole Meadow') : this.t('青蛙过河', 'Frog River')
    },
    ttl() {
      return this.difficulty === 'gentle' ? 5000 : 3000
    },
    remaining() {
      return Math.max(0, Math.ceil((45000 - this.elapsed) / 1000))
    },
    accuracy() {
      const total = this.correct + this.wrong + this.misses
      return total ? Math.round((this.correct / total) * 100) : 100
    },
    target() {
      return this.pads[this.position] || (this.locked ? this.pads[3] : '')
    },
    rank() {
      const high = this.mole ? this.correct >= 25 : this.best >= 15
      const medium = this.mole ? this.correct >= 15 : this.best >= 10
      return this.accuracy >= 95 && high
        ? 'S'
        : this.accuracy >= 85 && medium
        ? 'A'
        : this.accuracy >= 70
        ? 'B'
        : 'C'
    },
    leaders() {
      return this.records
        .filter(
          (r) =>
            r.game === this.game && r.difficulty === (this.mole ? this.boardDifficulty : 'river')
        )
        .sort(
          (a, b) =>
            b.score - a.score || b.accuracy - a.accuracy || a.seconds - b.seconds || a.date - b.date
        )
        .slice(0, 10)
    },
  },
  mounted() {
    try {
      this.sound = localStorage.getItem('bertking-kids-auto-sound') !== 'off'
    } catch (_) {}
    try {
      const raw = JSON.parse(localStorage.getItem(STORAGE) || '[]')
      if (Array.isArray(raw))
        this.records = raw
          .filter(
            (r) =>
              r &&
              typeof r.id === 'string' &&
              typeof r.name === 'string' &&
              ['moles', 'frog'].includes(r.game) &&
              ['gentle', 'normal', 'river'].includes(r.difficulty) &&
              ['S', 'A', 'B', 'C'].includes(r.rank) &&
              Number.isFinite(r.score) &&
              r.score >= 0 &&
              r.score < 100000 &&
              Number.isFinite(r.accuracy) &&
              r.accuracy >= 0 &&
              r.accuracy <= 100 &&
              Number.isFinite(r.seconds) &&
              r.seconds >= 0 &&
              Number.isFinite(r.date)
          )
          .slice(0, 150)
    } catch (_) {}
    this.audio = new Audio()
    this.audioToken = 0
    this.keyHandler = (e) => {
      if (e.key === 'Escape' && this.fallback) {
        this.fallback = false
        this.expanded = false
        return
      }
      if (
        this.phase !== 'playing' ||
        e.repeat ||
        e.ctrlKey ||
        e.metaKey ||
        e.altKey ||
        e.isComposing ||
        /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName) ||
        e.target.isContentEditable ||
        !/^[a-z]$/i.test(e.key)
      )
        return
      e.preventDefault()
      this.answer(e.key)
    }
    this.visibility = () => {
      if (document.hidden) this.pause()
    }
    this.fsHandler = () => {
      this.expanded = document.fullscreenElement === this.$refs.arena || this.fallback
    }
    window.addEventListener('keydown', this.keyHandler)
    document.addEventListener('visibilitychange', this.visibility)
    document.addEventListener('fullscreenchange', this.fsHandler)
  },
  beforeDestroy() {
    this.cleanup()
    window.removeEventListener('keydown', this.keyHandler)
    document.removeEventListener('visibilitychange', this.visibility)
    document.removeEventListener('fullscreenchange', this.fsHandler)
    if (document.fullscreenElement === this.$refs.arena) document.exitFullscreen().catch(() => {})
  },
  methods: {
    t(zh, en) {
      return this.blogPreferences && this.blogPreferences.lang === 'en' ? en : zh
    },
    letters(n, excluded = []) {
      const pool = [...ALPHABET].filter((l) => !excluded.includes(l))
      for (let i = pool.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1))
        ;[pool[i], pool[j]] = [pool[j], pool[i]]
      }
      return pool.slice(0, n)
    },
    start() {
      this.cleanup()
      this.phase = 'playing'
      this.elapsed = 0
      this.score = 0
      this.correct = 0
      this.wrong = 0
      this.misses = 0
      this.streak = 0
      this.best = 0
      this.missedLetters = []
      this.slots = Array(6).fill(null)
      this.position = 0
      this.segment = 0
      this.pads = this.letters(4)
      this.locked = false
      this.resetting = false
      this.feedback = ''
      this.audioNotice = ''
      this.saved = false
      this.nextSpawn = 900
      this.lastTick = Date.now()
      if (this.mole) this.spawn()
      else this.speak(this.target)
      this.timer = setInterval(this.tick, 100)
    },
    tick() {
      if (this.phase !== 'playing') return
      const now = Date.now()
      this.elapsed += Math.max(0, now - this.lastTick)
      this.lastTick = now
      if (this.mole) {
        if (this.elapsed >= 45000) {
          this.elapsed = 45000
          this.finish()
          return
        }
        for (let i = 0; i < this.slots.length; i++) {
          const s = this.slots[i]
          if (s && s.expires <= this.elapsed) {
            this.$set(this.slots, i, null)
            this.misses++
            this.streak = 0
            this.remember(s.letter)
            this.feedback = this.t('一只地鼠回家啦，继续加油！', 'A mole went home. Keep going!')
          }
        }
        if (this.elapsed >= this.nextSpawn) {
          this.spawn()
          this.nextSpawn = this.elapsed + 900
        }
      } else if (this.locked && this.elapsed >= this.unlockAt) {
        if (this.correct === 20) {
          this.finish()
          return
        }
        if (this.position === 4) {
          this.resetting = true
          this.position = 0
          this.segment++
          this.pads = this.letters(4, [this.pads[3]])
          this.$nextTick(() => {
            // Settle the new river section before restoring the hop transition.
            if (this.$refs.arena) void this.$refs.arena.offsetWidth
            this.resetting = false
          })
        }
        this.locked = false
        this.feedback = ''
        this.speak(this.target)
      }
    },
    spawn() {
      const active = this.slots.filter(Boolean)
      if (active.length >= 3) return
      const free = this.slots.map((s, i) => (s ? null : i)).filter((i) => i !== null)
      const index = free[Math.floor(Math.random() * free.length)]
      this.$set(this.slots, index, {
        id: Math.random().toString(36).slice(2),
        letter: this.letters(
          1,
          active.map((s) => s.letter)
        )[0],
        expires: this.elapsed + this.ttl,
      })
    },
    remember(l) {
      if (!this.missedLetters.includes(l)) this.missedLetters.push(l)
    },
    answer(key) {
      if (this.phase !== 'playing' || this.locked) return
      const letter = key.toUpperCase()
      if (this.mole) {
        const index = this.slots.findIndex((s) => s && s.letter === letter)
        if (index >= 0) this.hit(index)
        else this.mistake(letter)
      } else {
        if (letter === this.target) {
          this.reward()
          this.position++
          this.locked = true
          this.unlockAt = this.elapsed + 600
        } else this.mistake(letter)
      }
    },
    hit(i) {
      if (this.phase !== 'playing' || !this.slots[i]) return
      const s = this.slots[i]
      if (s.expires <= this.elapsed) return
      this.$set(this.slots, i, null)
      this.reward()
      this.speak(s.letter)
    },
    reward() {
      this.correct++
      this.streak++
      this.best = Math.max(this.best, this.streak)
      const points = 100 + Math.min(100, this.streak * 10)
      this.score += points
      this.feedback = this.t('太棒啦！', 'Great job!') + ' +' + points
    },
    mistake(letter) {
      this.wrong++
      this.streak = 0
      this.remember(this.mole ? letter : this.target)
      this.feedback = this.t(
        '再看一眼目标字母，你可以的！',
        'Look at the target letter. You can do it!'
      )
    },
    pause() {
      if (this.phase !== 'playing') return
      this.tick()
      if (this.phase === 'playing') this.phase = 'paused'
      this.stopAudio()
    },
    resume() {
      if (this.phase !== 'paused') return
      this.lastTick = Date.now()
      this.phase = 'playing'
    },
    quit() {
      this.cleanup()
      this.phase = 'ready'
    },
    finish() {
      if (this.phase !== 'playing') return
      this.cleanup()
      this.phase = 'done'
      this.boardDifficulty = this.difficulty
      const date = Date.now()
      const r = {
        id: date + '-' + Math.random().toString(36).slice(2),
        name: (this.name || this.t('小探险家', 'Explorer')).slice(0, 12),
        game: this.game,
        difficulty: this.mole ? this.difficulty : 'river',
        score: this.score,
        accuracy: this.accuracy,
        rank: this.rank,
        seconds: Math.ceil(this.elapsed / 1000),
        date,
      }
      this.records.push(r)
      this.records = ['moles:gentle', 'moles:normal', 'frog:river'].reduce(
        (all, k) =>
          all.concat(
            this.records
              .filter((x) => x.game + ':' + x.difficulty === k)
              .sort(
                (a, b) =>
                  b.score - a.score ||
                  b.accuracy - a.accuracy ||
                  a.seconds - b.seconds ||
                  a.date - b.date
              )
              .slice(0, 50)
          ),
        []
      )
      try {
        localStorage.setItem(STORAGE, JSON.stringify(this.records))
        this.saved = true
      } catch (_) {
        this.saved = false
      }
    },
    cleanup() {
      clearInterval(this.timer)
      this.stopAudio()
    },
    stopAudio() {
      this.audioToken = (this.audioToken || 0) + 1
      if (this.audio) {
        this.audio.pause()
        this.audio.currentTime = 0
      }
    },
    toggleSound() {
      this.sound = !this.sound
      try {
        localStorage.setItem('bertking-kids-auto-sound', this.sound ? 'on' : 'off')
      } catch (_) {}
      this.stopAudio()
      if (this.sound && !this.mole && this.phase === 'playing') this.speak(this.target)
    },
    speak(letter, manual = false) {
      if ((!manual && !this.sound) || this.phase !== 'playing' || !letter) return
      this.stopAudio()
      const token = this.audioToken
      const upper = letter.toUpperCase()
      const directory = upper === 'A' ? 'alphabet-a-v4' : 'alphabet-clear-v3'
      this.audio.src = this.$withBase('/audio/' + directory + '/' + upper + '.mp3')
      this.audio.play().catch((e) => {
        if (token !== this.audioToken || e.name === 'AbortError') return
        this.audioNotice = this.t(
          '声音暂时无法播放，仍可继续游戏。',
          'Sound is unavailable. You can keep playing.'
        )
      })
    },
    async fullscreen() {
      if (this.expanded) {
        this.expanded = false
        this.fallback = false
        if (document.fullscreenElement === this.$refs.arena)
          await document.exitFullscreen().catch(() => {})
        return
      }
      this.expanded = true
      try {
        if (this.$refs.arena.requestFullscreen) {
          await this.$refs.arena.requestFullscreen()
          return
        }
      } catch (_) {}
      this.fallback = true
    },
  },
}
</script>

<style>
.frog-storybook{font-family:ui-rounded,'Arial Rounded MT Bold','PingFang SC',sans-serif}.frog-storybook .arcade-title{padding-top:6px;margin-bottom:28px}.frog-storybook .arcade-title h1{color:#38694e;font-weight:800;letter-spacing:2px}.frog-storybook .arcade-title .kids-kicker{color:#77a878;letter-spacing:2px}.frog-storybook .arcade-title>p{color:#699477}.frog-storybook .frog-title-friend{position:relative;display:block;margin:0 auto 14px;width:64px;height:42px;border-radius:40% 40% 45% 45%;background:#9bd35c;border:3px solid #79b549;box-shadow:inset 0 -5px #7fbd4a33;line-height:1}.frog-title-friend i{position:absolute;top:-10px;width:22px;height:24px;background:#9bd35c;border:3px solid #79b549;border-radius:50%}.frog-title-friend i:first-child{left:2px}.frog-title-friend i:nth-child(2){right:2px}.frog-title-friend i:after{content:'';position:absolute;top:4px;left:5px;width:6px;height:9px;border-radius:50%;background:#34584b;box-shadow:1px -1px 0 2px #fff7}.frog-title-friend b{font-size:28px;position:absolute;left:19px;top:11px;color:#426849}.frog-storybook .arcade-arena{border:2px solid #dceac8;background:#fffef7;box-shadow:0 12px 30px #72a0740a}.frog-storybook .arcade-toolbar{border-bottom:1px dashed #d7e6c9;color:#699477}.frog-storybook .arcade-toolbar button{background:#f4fae9;border-color:#dfebcf;border-radius:15px;color:#5b865d}.frog-storybook .frog-goal{background:#eef7dc;color:#689155;border-radius:18px 18px 0 0}.frog-storybook .frog-goal strong{color:#53935b}.frog-storybook .game-stats{border-color:#e1ebd3}.frog-storybook .game-stats strong{color:#45734f}.frog-storybook .kids-primary{background:linear-gradient(135deg,#8acb6d,#62ac76);color:white;border-radius:25px;box-shadow:0 5px 0 #4d8c6255;font-weight:700}.frog-storybook .game-feedback{color:#609261}.frog-storybook .kids-rankboard{background:#fffcf0;border:1px solid #eee7c9;border-radius:22px}.frog-storybook .frog-progress{background:#eef7dc}.frog-storybook .arcade-welcome h2{color:#45734f}.frog-storybook .arcade-session-actions button{border-color:#dce8d0;background:#f4f9ea;border-radius:18px;color:#64845d}
</style>

<style>
.frog-storybook .arcade-title h1{color:#596e51}.frog-storybook .arcade-title .kids-kicker,.frog-storybook .arcade-title>p{color:#89917c}.frog-storybook .arcade-arena{background:#fffdf7;border-color:#e5dfce;box-shadow:0 10px 30px #8d826908}.frog-storybook .arcade-toolbar{color:#818875;border-color:#e2dece}.frog-storybook .arcade-toolbar button,.frog-storybook .arcade-session-actions button{background:#f4f1e7;border-color:#e2dfd0;color:#727d64}.frog-storybook .frog-goal,.frog-storybook .frog-progress{background:#f0ecdf;color:#7d856d}.frog-storybook .frog-goal strong,.frog-storybook .game-stats strong{color:#607154}.frog-storybook .game-stats{border-color:#e5e0d3}.frog-storybook .kids-primary{background:linear-gradient(135deg,#a1ae87,#849a73);box-shadow:0 4px 0 #6b805d44}.frog-storybook .game-feedback{color:#788569}.frog-storybook .kids-rankboard{background:#fffcf3;border-color:#e9e1cb}.frog-storybook .arcade-welcome h2{color:#657356}.frog-storybook .frog-title-friend,.frog-title-friend i{background:#afbf89;border-color:#92a36f}.frog-title-friend b{color:#687b51}
</style>
