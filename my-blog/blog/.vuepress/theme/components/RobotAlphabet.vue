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
            '从 A 到 Z，陪哆啦美一步一步走到终点。',
            'From A to Z, help Dorami reach the finish!'
          )
        }}
      </p>
    </header>
    <div class="robot-board">
      <div class="robot-score">
        <span
          >{{ t('前进步数', 'Steps') }} <strong>{{ step }} / 26</strong></span
        ><span
          >{{ t('错误次数', 'Mistakes') }} <strong>{{ mistakes }}</strong></span
        ><button @click="restart">{{ t('重新开始', 'Restart') }}</button>
      </div>
      <div class="robot-landscape" aria-hidden="true">
        <span class="robot-cloud cloud-left">☁</span><span class="robot-cloud cloud-right">☁</span
        ><span class="robot-sun">☀</span>
        <div class="robot-hill hill-one"></div>
        <div class="robot-hill hill-two"></div>
        <span class="robot-finish">🏁</span>
        <div class="robot-walker" :style="{ left: 7 + (step / 26) * 83 + '%' }">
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
        <div class="robot-ground"></div>
      </div>
      <div
        class="robot-progress"
        role="progressbar"
        :aria-label="t('字母进度', 'Alphabet progress')"
        :aria-valuenow="step"
        aria-valuemin="0"
        aria-valuemax="26"
      >
        <span :style="{ width: (step / 26) * 100 + '%' }"></span>
      </div>
      <div class="robot-prompt">
        <template v-if="phase === 'ready'"
          ><h2>{{ t('准备好一起出发了吗？', 'Ready for a little adventure?') }}</h2>
          <p>
            {{
              t(
                '按 A、B、C… 的顺序输入。答对前进一步，答错停在原地，再试一次！',
                'Enter A, B, C… in order. Correct answers move forward. A mistake means stay and try again!'
              )
            }}
          </p>
          <button class="robot-primary" @click="start">
            {{ t('开始游戏', 'Start game') }} →
          </button></template
        ><template v-else-if="phase === 'won'"
          ><h2>🎉 {{ t('你带哆啦美到达终点啦！', 'You made it to the finish!') }}</h2>
          <p>{{ t('26 个字母全部完成，真棒！', 'All 26 letters completed. Well done!') }}</p>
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
                '按键盘字母，或点击下方按钮。大小写都可以。',
                'Press a letter key or tap a button below. Uppercase and lowercase both work.'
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
          :disabled="phase !== 'playing'"
          :class="{ completed: i < step, current: i === step && phase === 'playing' }"
          :aria-label="letter"
          :aria-current="i === step && phase === 'playing' ? 'step' : null"
          @click="answer(letter)"
        >
          {{ letter }}<small>{{ letter.toLowerCase() }}</small>
        </button>
      </div>
    </div>
  </section>
</template>
<script>
export default {
  inject: { blogPreferences: { default: null } },
  data: () => ({
    phase: 'ready',
    step: 0,
    mistakes: 0,
    feedback: '',
    lastLetter: '',
    letters: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split(''),
  }),
  computed: {
    nextLetter() {
      return this.letters[this.step] || ''
    },
    feedbackText() {
      if (this.feedback === 'wrong')
        return this.t(
          `不对哦，你按了 ${this.lastLetter}。哆啦美停在原地，请找 ${this.nextLetter}！`,
          `Oops, you pressed ${this.lastLetter}. Stay here and try ${this.nextLetter}!`
        )
      if (this.phase === 'won')
        return this.t('太棒了！A 到 Z，全部通过！', 'Wonderful! A to Z, all done!')
      if (this.feedback === 'correct')
        return this.t(
          `${this.lastLetter} 答对啦！前进一步，接下来是 ${this.nextLetter}。`,
          `${this.lastLetter} is right! One step forward. Next is ${this.nextLetter}.`
        )
      return this.t('慢慢来，每一步都算数。', 'Take your time. Every step counts.')
    },
  },
  mounted() {
    window.addEventListener('keydown', this.onKey)
  },
  beforeDestroy() {
    window.removeEventListener('keydown', this.onKey)
  },
  methods: {
    t(zh, en) {
      return this.blogPreferences && this.blogPreferences.lang === 'en' ? en : zh
    },
    start() {
      this.phase = 'playing'
      this.$refs.game.focus({ preventScroll: true })
    },
    restart() {
      this.step = 0
      this.mistakes = 0
      this.feedback = ''
      this.lastLetter = ''
      this.start()
    },
    answer(letter) {
      if (this.phase !== 'playing') return
      this.lastLetter = letter.toUpperCase()
      if (this.lastLetter !== this.nextLetter) {
        this.mistakes++
        this.feedback = 'wrong'
        return
      }
      this.step++
      this.feedback = 'correct'
      if (this.step === 26) this.phase = 'won'
    },
    onKey(e) {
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
        !this.$el.contains(document.activeElement) ||
        document.activeElement.closest('input,textarea,select,[contenteditable="true"]')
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
