<template>
  <section
    ref="planet"
    class="math-planet"
    :class="{ 'is-playing': phase === 'play', 'is-expanded': expanded }"
  >
    <div class="math-toolbar">
      <router-link to="/kids/"
        >← {{ t("返回儿童乐园", "Back to Kids’ Park") }}</router-link
      >
      <button
        class="fullscreen-toggle"
        :aria-pressed="String(expanded)"
        @click="toggleFullscreen"
      >
        {{
          expanded
            ? t("退出全屏 ↙", "Exit fullscreen ↙")
            : t("全屏放大 ↗", "Fullscreen ↗")
        }}
      </button>
    </div>
    <div class="math-stage">
      <header>
        <small>✦ LITTLE STEPS, BRIGHT STARS ✦</small>
        <h1>🪐 {{ t("数学星球", "Math Planet") }}</h1>
        <p>
          {{
            t(
              "动动小脑袋，让你的星球亮起来！",
              "Little thoughts light up a whole planet!"
            )
          }}
        </p>
      </header>
      <div class="growth">
        🌱 {{ rank }} · {{ xp }} XP
        <progress
          :value="xp % 500"
          max="500"
          :aria-label="t('成长进度', 'Growth progress')"
        />
        <p>
          {{
            t(
              "每 500 XP 升一级，答错不扣分",
              "Level up every 500 XP. Mistakes cost nothing."
            )
          }}
        </p>
      </div>
      <div v-if="phase === 'ready'" class="panel">
        <h2>{{ t("选择你的探险", "Choose your adventure") }}</h2>
        <div class="worlds">
          <button
            v-for="n in [5, 10, 20]"
            :key="n"
            :aria-pressed="String(limit === n)"
            @click="limit = n"
          >
            <span>{{ n === 5 ? "🌱" : n === 10 ? "🌈" : "🚀" }}</span
            ><strong>{{ t(n + " 以内", "Within " + n) }}</strong>
          </button>
        </div>
        <div class="modes">
          <button
            v-for="m in modes"
            :key="m.id"
            :aria-pressed="String(mode === m.id)"
            @click="mode = m.id"
          >
            {{ t(m.zh, m.en) }}
          </button>
        </div>
        <p>
          {{
            t(
              "每轮 10 题，没有倒计时。可以用水果帮忙数一数。",
              "10 questions, no timer. Fruit pictures are here to help."
            )
          }}
        </p>
        <button class="primary" @click="start">
          {{ t("出发，收集星星 →", "Let’s collect stars →") }}
        </button>
      </div>
      <div v-else-if="phase === 'play'" class="panel play-panel">
        <div class="stats">
          <span>{{ index + 1 }} / 10</span><span>⭐ {{ score }}</span
          ><span>🔥 {{ streak }} {{ t("连击", "streak") }}</span
          ><button @click="phase = 'ready'">
            {{ t("结束练习", "Leave round") }}
          </button>
        </div>
        <div class="route" :aria-label="t('闯关进度', 'Round progress')">
          <span
            v-for="n in 10"
            :key="n"
            :class="{ lit: n <= index + (solved ? 1 : 0) }"
            >★</span
          >
        </div>
        <div class="mascot" aria-hidden="true">
          {{ solved ? "🥳" : "🧑‍🚀" }}
        </div>
        <h2
          class="equation"
          :aria-label="
            question.a +
            ' ' +
            question.op +
            ' ' +
            question.b +
            ' = ' +
            (solved ? question.answer : '?')
          "
        >
          <span class="operand"
            ><span class="number">{{ question.a }}</span
            ><span class="fruit-group" aria-hidden="true"
              ><span
                v-for="n in question.a"
                :key="n"
                class="fruit"
                :class="{
                  removed: hint && question.op === '−' && n > question.answer,
                }"
                >{{ fruit }}</span
              ><small v-if="question.a === 0">{{
                t("没有啦", "None")
              }}</small></span
            ></span
          >
          <span class="operator">{{ question.op }}</span>
          <span class="operand"
            ><span class="number">{{ question.b }}</span
            ><span class="fruit-group" aria-hidden="true"
              ><span v-for="n in question.b" :key="n" class="fruit">{{
                fruit
              }}</span
              ><small v-if="question.b === 0">{{
                t("没有啦", "None")
              }}</small></span
            ></span
          >
          <span class="operator">=</span>
          <span class="operand result-number"
            ><span class="number">{{ solved ? question.answer : "?" }}</span
            ><span v-if="solved" class="fruit-group" aria-hidden="true"
              ><span v-for="n in question.answer" :key="n" class="fruit">{{
                fruit
              }}</span
              ><small v-if="question.answer === 0">{{
                t("没有啦", "None")
              }}</small></span
            ></span
          >
        </h2>
        <div class="answers">
          <button
            v-for="n in question.options"
            :key="n"
            :disabled="solved"
            @click="answer(n)"
          >
            {{ n }}
          </button>
        </div>
        <p class="feedback" role="status">
          {{
            feedback ||
            t("慢慢想，你一定可以！", "Take your time. You can do this!")
          }}
        </p>
        <button
          v-if="!solved && !hint"
          :aria-expanded="String(hint)"
          @click="hint = !hint"
        >
          💡 {{ t("数一数水果", "Count the fruit") }}
        </button>
        <div v-if="hint" class="hint">
          <p>
            {{
              t(
                question.op === "+"
                  ? "把两组水果合起来数一数。"
                  : "划掉的拿走了，数数还剩几个。",
                question.op === "+"
                  ? "Count both groups together."
                  : "Crossed fruit are taken away. Count what remains."
              )
            }}
          </p>
        </div>
        <button v-if="solved" ref="next" class="primary" @click="next">
          {{
            t(
              index === 9 ? "领取探险徽章 ✨" : "下一颗星星 →",
              index === 9 ? "Claim your badge ✨" : "Next star →"
            )
          }}
        </button>
      </div>
      <div v-else class="panel result">
        <div class="celebrate" aria-hidden="true">✨ 🏅 ✨</div>
        <h2>{{ t("星球被你点亮啦！", "You lit up the planet!") }}</h2>
        <h3>{{ grade }} · {{ t("探险完成", "Adventure complete") }}</h3>
        <p>
          ⭐ {{ score }} · {{ t("首次答对", "First try") }}
          {{ firstCorrect }}/10 · 🔥 {{ best }}
        </p>
        <p>
          {{
            t(
              firstCorrect === 10
                ? "十道题都一次答对，观察得真仔细！"
                : "你认真完成了十道题，每一次尝试都让你更熟练！",
              firstCorrect === 10
                ? "Ten first-try answers. Wonderful attention!"
                : "You finished all ten. Every try helps you grow!"
            )
          }}
        </p>
        <p v-if="previousLevel !== level">
          🎉 {{ t("升级啦！新段位：", "Level up! New rank: ") }}{{ rank }}
        </p>
        <button class="primary" @click="start">
          {{ t("再探险一次 ↻", "Play again ↻") }}
        </button>
        <button @click="phase = 'ready'">
          {{ t("换个星球", "Choose another world") }}
        </button>
      </div>
    </div>
    <aside class="panel board">
      <h2>
        🏆 {{ t("星光榜", "Star board") }} · {{ limit }} ·
        {{ t(selectedMode.zh, selectedMode.en) }}
      </h2>
      <p>
        {{
          t(
            "只保存本浏览器的完整练习，按星星数、首次答对数排序，不比速度。清理浏览器会丢失记录。",
            "Completed rounds on this browser only, ranked by stars then first-try answers. No speed scoring. Clearing browser data removes records."
          )
        }}
      </p>
      <ol v-if="leaderboard.length">
        <li v-for="(row, i) in leaderboard" :key="i">
          <strong>{{ ["🥇", "🥈", "🥉"][i] || i + 1 }} {{ row.grade }}</strong
          ><span>⭐ {{ row.score }} · {{ row.firstCorrect }}/10</span>
        </li>
      </ol>
      <p v-else>
        {{
          t(
            "完成第一次探险，留下你的星光！",
            "Finish a round to add your first stars!"
          )
        }}
      </p>
      <small>{{
        t(
          "首次答对 +10 星星及 1–5 连击奖励；重试答对 +10。评级 S：10 题首次答对；A：8–9；B：6–7；C：0–5。完成后星星转为 XP。",
          "First try: 10 stars + 1–5 streak bonus; retry: 10. Grades by first-try answers: S 10, A 8–9, B 6–7, C 0–5. Completed stars become XP."
        )
      }}</small>
    </aside>
    <p v-if="notice" role="status">{{ notice }}</p>
  </section>
</template>
<script>
const KEY = "bertking-math-v1";
export default {
  data() {
    return {
      limit: 5,
      mode: "mixed",
      modes: [
        { id: "mixed", zh: "加减混合", en: "Mixed" },
        { id: "add", zh: "只练加法", en: "Addition" },
        { id: "sub", zh: "只练减法", en: "Subtraction" },
      ],
      phase: "ready",
      questions: [],
      index: 0,
      solved: false,
      hint: false,
      missed: false,
      score: 0,
      streak: 0,
      best: 0,
      firstCorrect: 0,
      feedback: "",
      xp: 0,
      records: [],
      previousLevel: 0,
      notice: "",
      expanded: false,
      savedOverflow: null,
    };
  },
  computed: {
    fruit() {
      return ["🍎", "🍌", "🍊"][this.index % 3];
    },
    question() {
      return this.questions[this.index] || {};
    },
    selectedMode() {
      return this.modes.find((m) => m.id === this.mode);
    },
    level() {
      return Math.floor(this.xp / 500);
    },
    rank() {
      return (
        this.t(
          ["星星萌芽", "星光学徒", "星际队长", "银河守护者", "数学探险家"][
            Math.min(4, this.level)
          ],
          [
            "Star Sprout",
            "Star Scout",
            "Star Captain",
            "Star Guardian",
            "Math Explorer",
          ][Math.min(4, this.level)]
        ) +
        " · Lv." +
        (this.level + 1)
      );
    },
    grade() {
      return this.firstCorrect === 10
        ? "S"
        : this.firstCorrect >= 8
        ? "A"
        : this.firstCorrect >= 6
        ? "B"
        : "C";
    },
    leaderboard() {
      return this.records
        .filter((r) => r.limit === this.limit && r.mode === this.mode)
        .sort((a, b) => b.score - a.score || b.firstCorrect - a.firstCorrect)
        .slice(0, 10);
    },
  },
  watch: {
    expanded(value) {
      if (value) {
        this.savedOverflow = document.body.style.overflow;
        document.body.style.overflow = "hidden";
      } else {
        this.restoreOverflow();
      }
    },
  },
  mounted() {
    if (typeof document !== "undefined") {
      document.addEventListener("fullscreenchange", this.syncFullscreen);
      document.addEventListener("keydown", this.onEscape);
    }
    try {
      const d = JSON.parse(localStorage.getItem(KEY) || "null");
      if (
        d &&
        Number.isSafeInteger(d.xp) &&
        d.xp >= 0 &&
        Array.isArray(d.records)
      ) {
        this.xp = d.xp;
        this.records = d.records
          .filter(
            (r) =>
              r &&
              [5, 10, 20].includes(r.limit) &&
              ["mixed", "add", "sub"].includes(r.mode) &&
              Number.isFinite(r.score) &&
              r.score >= 100 &&
              r.score <= 140 &&
              Number.isInteger(r.firstCorrect) &&
              r.firstCorrect >= 0 &&
              r.firstCorrect <= 10 &&
              ["S", "A", "B", "C"].includes(r.grade)
          )
          .slice(0, 450);
      }
    } catch (e) {
      this.notice = this.t(
        "无法读取历史记录，仍可正常练习。",
        "Saved records are unavailable. You can still play."
      );
    }
  },
  beforeDestroy() {
    document.removeEventListener("fullscreenchange", this.syncFullscreen);
    document.removeEventListener("keydown", this.onEscape);
    if (document.fullscreenElement === this.$refs.planet)
      document.exitFullscreen().catch(() => {});
    this.restoreOverflow();
  },
  methods: {
    restoreOverflow() {
      if (this.savedOverflow !== null) {
        document.body.style.overflow = this.savedOverflow;
        this.savedOverflow = null;
      }
    },
    syncFullscreen() {
      this.expanded = document.fullscreenElement === this.$refs.planet;
    },
    onEscape(event) {
      if (
        event.key === "Escape" &&
        this.expanded &&
        !document.fullscreenElement
      )
        this.expanded = false;
    },
    async toggleFullscreen() {
      if (this.expanded) {
        if (document.fullscreenElement === this.$refs.planet) {
          try {
            await document.exitFullscreen();
          } catch (e) {}
        }
        this.expanded = false;
      } else {
        this.expanded = true;
        const el = this.$refs.planet;
        if (el.requestFullscreen) {
          try {
            await el.requestFullscreen();
          } catch (e) {
            /* Keep the window-filling fallback. */
          }
        }
      }
    },
    t(zh, en) {
      return this.$parent.lang === "en" ? en : zh;
    },
    shuffle(items) {
      for (let i = items.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [items[i], items[j]] = [items[j], items[i]];
      }
      return items;
    },
    start() {
      const pool = [];
      for (let a = 0; a <= this.limit; a++)
        for (let b = 0; b <= this.limit; b++) {
          if (this.mode !== "sub" && a + b <= this.limit)
            pool.push({ a, b, op: "+", answer: a + b });
          if (this.mode !== "add" && a >= b)
            pool.push({ a, b, op: "−", answer: a - b });
        }
      this.questions = this.shuffle(pool)
        .slice(0, 10)
        .map((q) => ({
          ...q,
          options: this.shuffle([
            q.answer,
            ...this.shuffle(
              Array.from({ length: this.limit + 1 }, (_, i) => i).filter(
                (n) => n !== q.answer
              )
            ).slice(0, 3),
          ]),
        }));
      this.index = 0;
      this.score = 0;
      this.streak = 0;
      this.best = 0;
      this.firstCorrect = 0;
      this.previousLevel = this.level;
      this.reset();
      this.phase = "play";
      this.$nextTick(() => {
        if (this.$refs.planet && !this.expanded)
          this.$refs.planet.scrollIntoView({ block: "start" });
      });
    },
    reset() {
      this.solved = false;
      this.hint = false;
      this.missed = false;
      this.feedback = "";
    },
    answer(n) {
      if (this.solved || this.phase !== "play") return;
      if (n !== this.question.answer) {
        this.missed = true;
        this.streak = 0;
        this.hint = true;
        this.feedback = this.t(
          "再数一数，我们一起试试！答错不会扣星星。",
          "Let’s count and try again! You keep all your stars."
        );
        return;
      }
      this.solved = true;
      if (!this.missed) {
        this.firstCorrect++;
        this.streak++;
        this.best = Math.max(this.best, this.streak);
      }
      this.score += 10 + (!this.missed ? Math.min(this.streak, 5) : 0);
      this.feedback = this.t(
        this.missed
          ? "🌟 你没有放弃，终于找到答案啦！"
          : this.streak >= 3
          ? "🔥 连续答对 " + this.streak + " 题！你的思路越来越清楚啦！"
          : "✨ 答对啦！这颗星星属于认真思考的你！",
        this.missed
          ? "🌟 You kept trying and found it!"
          : "✨ Great thinking! Another star is yours!"
      );
      this.$nextTick(() => {
        if (this.$refs.next) this.$refs.next.focus();
      });
    },
    next() {
      if (!this.solved || this.phase !== "play") return;
      if (this.index < 9) {
        this.index++;
        this.reset();
        return;
      }
      this.xp += this.score;
      const row = {
        limit: this.limit,
        mode: this.mode,
        score: this.score,
        firstCorrect: this.firstCorrect,
        grade: this.grade,
      };
      const same = this.records.filter(
        (r) => r.limit === this.limit && r.mode === this.mode
      );
      same.push(row);
      same.sort((a, b) => b.score - a.score || b.firstCorrect - a.firstCorrect);
      this.records = [
        ...this.records.filter(
          (r) => r.limit !== this.limit || r.mode !== this.mode
        ),
        ...same.slice(0, 50),
      ];
      this.phase = "done";
      try {
        localStorage.setItem(
          KEY,
          JSON.stringify({ xp: this.xp, records: this.records })
        );
      } catch (e) {
        this.notice = this.t(
          "记录未能保存，离开页面后可能丢失。",
          "Records could not be saved and may be lost after leaving."
        );
      }
    },
  },
};
</script>
<style scoped>
.math-planet {
  max-width: 980px;
  margin: auto;
  padding: 24px 18px 60px;
}
.math-planet header {
  text-align: center;
  padding: 32px 0 20px;
}
.math-planet header small {
  letter-spacing: 3px;
}
.math-planet h1 {
  font-size: clamp(32px, 6vw, 54px);
  margin: 14px 0;
}
.math-planet button {
  font: inherit;
  cursor: pointer;
  border: 2px solid #afb9c9;
  border-radius: 16px;
  padding: 12px 20px;
  background: var(--surface, #fff);
  color: inherit;
  min-height: 48px;
}
.math-planet button:focus-visible {
  outline: 3px solid #6d79ec;
  outline-offset: 4px;
}
.math-planet button[aria-pressed="true"] {
  border-color: #7377d9;
  background: #edeaff;
  color: #343368;
}
.growth {
  text-align: center;
  margin-bottom: 24px;
}
.growth progress {
  accent-color: #7774d8;
  width: 140px;
  vertical-align: middle;
}
.growth p {
  font-size: 14px;
}
.panel {
  border: 1px solid #9b9fba66;
  border-radius: 28px;
  padding: 28px;
  margin: 20px 0;
  text-align: center;
}
.worlds {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 14px;
  margin: 24px 0;
}
.worlds button {
  display: grid;
  gap: 10px;
  padding: 24px 8px;
}
.worlds span {
  font-size: 38px;
}
.worlds strong {
  font-size: 23px;
}
.modes,
.stats {
  display: flex;
  justify-content: center;
  align-items: center;
  flex-wrap: wrap;
  gap: 12px;
}
.math-planet .primary {
  background: #6357bd;
  color: #fff;
  border-color: #6357bd;
  margin-top: 18px;
  font-weight: bold;
}
.route {
  display: flex;
  justify-content: center;
  gap: 8px;
  font-size: 26px;
  color: #9b9ba8;
  margin-top: 20px;
}
.route .lit {
  color: #d99a17;
}
.mascot {
  font-size: 60px;
  margin: 12px;
}
.equation {
  font-size: clamp(38px, 8vw, 68px);
  margin: 14px 0 26px;
}
.equation span {
  color: #8271d8;
}
.answers {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 14px;
  max-width: 560px;
  margin: auto;
}
.answers button {
  font-size: 32px;
  font-weight: bold;
  box-shadow: 0 5px 0 #9b9fba55;
}
.answers button:disabled {
  opacity: 0.65;
  cursor: default;
}
.feedback {
  min-height: 3em;
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: bold;
  margin: 20px 0 0;
}
.hint {
  padding: 12px;
  background: #9b9fba15;
  border-radius: 18px;
  margin-top: 16px;
}
.dot {
  display: inline-flex;
  position: relative;
  font-size: 30px;
  margin: 4px;
  vertical-align: middle;
}
.dot.removed {
  opacity: 0.45;
}
.dot.removed::after {
  content: "✕";
  position: absolute;
  inset: 0;
  color: #b52b3e;
  font-size: 32px;
  font-weight: bold;
  line-height: 1.2;
}
.equation {
  display: grid;
  grid-template-columns: minmax(0, 1fr) auto minmax(0, 1fr) auto minmax(0, 1fr);
  gap: 10px;
  align-items: start;
}
.equation .operand {
  display: flex;
  flex-direction: column;
  align-items: center;
  min-width: 0;
  color: inherit;
}
.equation .result-number {
  color: #8271d8;
}
.equation .operator {
  color: inherit;
}
.fruit-group {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 4px;
  max-width: 176px;
  margin-top: 12px;
  min-height: 34px;
}
.fruit {
  font-size: 28px;
  line-height: 1.2;
}
.fruit-group small {
  font-size: 14px;
  font-weight: normal;
}
@media (max-width: 540px) {
  .equation {
    gap: 5px;
  }
  .fruit-group {
    gap: 2px;
    max-width: 100px;
  }
  .fruit {
    font-size: 22px;
  }
}
.board li {
  display: flex;
  justify-content: space-between;
  gap: 12px;
  padding: 12px;
  border-bottom: 1px solid #9b9fba44;
}
.board ol {
  padding: 0;
  list-style: none;
}
.board p,
.board small {
  font-size: 14px;
}
.celebrate {
  font-size: 56px;
  animation: math-pop 0.5s ease-out;
}
.result h3 {
  font-size: 30px;
  color: #8271d8;
}
@keyframes math-pop {
  from {
    transform: scale(0.6);
  }
  to {
    transform: scale(1);
  }
}
@media (prefers-reduced-motion: reduce) {
  .celebrate {
    animation: none;
  }
}
@media (max-width: 540px) {
  .panel {
    padding: 20px 12px;
  }
  .worlds {
    gap: 7px;
  }
  .worlds strong {
    font-size: 19px;
  }
  .answers {
    gap: 8px;
  }
  .answers button {
    padding: 14px 4px;
  }
  .route {
    gap: 3px;
    font-size: 23px;
  }
}

/* Keep the exercise and its controls together on laptop screens. */
.math-toolbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}
.math-planet.is-playing {
  padding-top: 10px;
  padding-bottom: 12px;
}
.is-playing header,
.is-playing .growth,
.is-playing .board {
  display: none;
}
.is-playing .play-panel {
  margin: 10px 0 0;
  padding: 14px 24px;
}
.is-playing .route {
  margin-top: 6px;
  font-size: 20px;
}
.is-playing .mascot {
  display: none;
}
.is-playing .equation {
  margin: 8px 0 14px;
  font-size: clamp(36px, 5vw, 56px);
  line-height: 1.15;
}
.is-playing .fruit-group {
  margin-top: 8px;
}
.is-playing .feedback {
  margin: 10px 0 0;
  min-height: 2em;
}
.is-playing .hint {
  margin-top: 8px;
  padding: 6px 12px;
}
.is-playing .hint p {
  margin: 4px 0;
}
.is-playing .dot {
  font-size: 24px;
  margin: 2px;
  line-height: 1.2;
}
.is-playing .dot.removed::after {
  font-size: 26px;
}
.is-playing .primary {
  margin-top: 10px;
}
.math-planet.is-expanded {
  position: fixed;
  inset: 0;
  z-index: 10000;
  width: 100%;
  max-width: none;
  height: 100%;
  height: 100dvh;
  box-sizing: border-box;
  margin: 0;
  padding: 12px 16px;
  display: flex;
  flex-direction: column;
  overflow: auto;
  background: var(--bg, #fffefa);
  color: var(--ink, #292b36);
}
.math-stage {
  min-width: 0;
}
.is-expanded .math-stage {
  flex: 1 0 auto;
  display: flex;
  flex-direction: column;
  justify-content: center;
  width: 100%;
  max-width: 1060px;
  margin-inline: auto;
}
.is-expanded .math-stage > .panel {
  flex-shrink: 0;
}
.is-expanded.is-playing .play-panel {
  width: 100%;
  box-sizing: border-box;
  margin: 0;
}
.is-expanded .math-toolbar {
  flex: 0 0 auto;
  width: 100%;
  max-width: 1060px;
  box-sizing: border-box;
  margin-inline: auto;
  position: sticky;
  top: 0;
  z-index: 2;
  background: var(--bg, #fffefa);
  padding-bottom: 6px;
}
.is-expanded header {
  padding: 12px 0;
}
.is-expanded header h1 {
  margin: 8px 0;
}
.is-expanded .growth {
  margin-bottom: 10px;
}
.is-expanded .board {
  display: none;
}
@media (max-height: 740px) and (min-width: 700px) {
  .is-playing .play-panel {
    padding: 10px 20px;
  }
  .is-playing .equation {
    font-size: 42px;
    margin: 6px 0 10px;
  }
  .is-playing .fruit {
    font-size: 24px;
  }
  .is-playing .fruit-group {
    max-width: 196px;
    gap: 3px;
  }
  .is-playing .answers button {
    padding: 8px 16px;
    font-size: 28px;
  }
}
@media (max-width: 540px) {
  .math-toolbar {
    font-size: 14px;
  }
  .math-toolbar button {
    padding: 8px 10px;
  }
  .is-playing .play-panel {
    padding: 12px 10px;
  }
  .is-playing .stats {
    gap: 8px;
    font-size: 14px;
  }
  .is-playing .stats button {
    padding: 8px 10px;
  }
  .is-playing .equation {
    font-size: 36px;
  }
}

.is-playing .route {
  display: none;
}
.is-playing .equation {
  font-size: 42px;
  margin: 8px 0 12px;
}
.is-playing .fruit {
  font-size: 24px;
  position: relative;
}
.is-playing .fruit-group {
  max-width: 196px;
  gap: 3px;
}
.is-playing .answers button {
  min-height: 48px;
  padding: 8px 16px;
  font-size: 28px;
  line-height: 1.2;
}
.is-playing .stats button,
.is-playing .math-toolbar button {
  min-height: 44px;
  padding: 8px 12px;
  line-height: 1.2;
}
.is-playing .feedback {
  min-height: 26px;
  line-height: 1.4;
  font-size: 15px;
}
.fruit.removed {
  opacity: 0.45;
}
.fruit.removed::after {
  content: "✕";
  position: absolute;
  inset: 0;
  color: #b52b3e;
  font-size: 26px;
  font-weight: bold;
  line-height: 1.2;
}
@media (max-width: 540px) {
  .is-playing .equation {
    font-size: 36px;
  }
  .is-playing .fruit {
    font-size: 22px;
  }
  .is-playing .fruit-group {
    max-width: 100px;
    gap: 2px;
  }
}
</style>
