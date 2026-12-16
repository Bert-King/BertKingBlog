<template>
  <section class="hanzi-garden">
    <router-link to="/kids/" class="arcade-back"
      >← {{ t('返回儿童乐园', 'Back to Kids’ Park') }}</router-link
    >
    <header class="hanzi-intro">
      <span class="kids-kicker">LITTLE EXPLORERS / HANZI GARDEN</span>
      <h1>🌱 {{ t('汉字小花园', 'Hanzi Garden') }}</h1>
      <p>
        {{ t('每天认识几个字，让小花慢慢开。', 'A few characters a day. Watch your garden grow.') }}
      </p>
    </header>
    <button
      class="hanzi-audio-toggle"
      :aria-pressed="autoSound.toString()"
      @click="toggleAutoSound"
    >
      {{
        autoSound
          ? t('🔊 自动发音已开启', '🔊 Auto sound on')
          : t('🔇 自动发音已关闭', '🔇 Auto sound off')
      }}
    </button>
    <div class="hanzi-summary">
      <span>📚 {{ characters.length }} {{ t('个参考常用字', 'reference characters') }}</span
      ><span>🌼 {{ mastered }} {{ t('朵小花', 'flowers earned') }}</span
      ><span>🌱 {{ learned }} {{ t('个正在学习', 'in progress') }}</span>
    </div>
    <nav class="hanzi-tabs" :aria-label="t('学习方式', 'Learning modes')">
      <button
        v-for="tab in tabs"
        :key="tab.id"
        :aria-pressed="(view === tab.id).toString()"
        @click="switchView(tab.id)"
      >
        {{ t(tab.zh, tab.en) }}
      </button>
    </nav>
    <p class="hanzi-notice">
      {{
        t(
          '一年级常用字参考练习，分基础篇与进阶篇。请家长对照孩子课本选学。',
          'Grade 1 reference practice, grouped into foundation and extension. Check your child’s textbook to choose characters.'
        )
      }}
      <a href="#hanzi-sources">{{ t('字库说明', 'Sources') }} ↓</a>
    </p>
    <p v-if="storageNotice" class="hanzi-notice" role="status">{{ storageNotice }}</p>
    <p v-if="audioNotice && view === 'library'" class="hanzi-notice" role="status">
      {{ audioNotice }}
    </p>
    <section v-if="view === 'garden'" class="hanzi-personal-garden">
      <h2>{{ t('每一个字，都有自己的小花苗', 'A little plant for every character') }}</h2>
      <p>
        {{
          t(
            '🌱 认识过：看过字卡 · 🌷 花苞：一轮首次答对 · 🌼 开花：两轮首次答对。点击小苗就能练习这个字。',
            '🌱 Seen on a flashcard · 🌷 One first-try correct answer · 🌼 Two first-try correct answers. Tap a plant to practice.'
          )
        }}
      </p>
      <p v-if="!gardenEntries.length">
        {{
          t(
            '花园还空着，先去学几个字，就会种下小苗啦！',
            'Your garden is empty. Explore some flashcards to plant your first sprouts!'
          )
        }}
      </p>
      <div class="hanzi-plant-grid">
        <button v-for="entry in gardenEntries" :key="entry.char" @click="start([entry], 'pinyin')">
          <span>{{ plantIcon(entry) }}</span
          ><strong>{{ entry.char }}</strong
          ><small>{{ plantLabel(entry) }}</small
          ><em v-if="progress(entry.char).missed">{{ t('待复习', 'Review') }}</em>
        </button>
      </div>
    </section>
    <template v-else-if="view === 'library'">
      <div class="hanzi-filters">
        <label
          >{{ t('搜索汉字或拼音', 'Search character or pinyin')
          }}<input
            v-model.trim="search"
            type="search"
            :placeholder="t('如：天、tiān', 'e.g. 天, tiān')" /></label
        ><label
          >{{ t('范围', 'Collection')
          }}<select v-model="part">
            <option value="">{{ t('全部', 'All') }}</option>
            <option>基础篇</option>
            <option>进阶篇</option>
          </select></label
        ><label
          >{{ t('进度', 'Progress')
          }}<select v-model="filter">
            <option value="">{{ t('全部', 'All') }}</option>
            <option value="new">{{ t('还没认识', 'New') }}</option>
            <option value="review">{{ t('需要复习', 'Review') }}</option>
            <option value="mastered">{{ t('已开花', 'Flower earned') }}</option>
          </select></label
        >
      </div>
      <p role="status">
        {{ filtered.length }} {{ t('个字 · 点击字卡听读音', 'characters · Tap a card to hear it') }}
      </p>
      <div class="hanzi-grid">
        <button
          v-for="entry in filtered"
          :key="entry.char"
          @click="inspect(entry)"
          :aria-label="entry.char + ' ' + entry.pinyin"
          :class="{ bloomed: progress(entry.char).wins >= 2 }"
        >
          <small>{{ entry.pinyin }}</small
          ><strong>{{ entry.char }}</strong
          ><span>{{ entry.word || entry.part }}</span
          ><i>{{
            progress(entry.char).wins >= 2 ? '🌼' : progress(entry.char).wins ? '🌱' : '·'
          }}</i>
        </button>
      </div>
      <p v-if="!filtered.length">
        {{ t('没有找到，试试其他字或筛选。', 'No matches. Try another search or filter.') }}
      </p>
      <div v-if="selected" class="hanzi-selected" role="status">
        <strong>{{ selected.char }}</strong
        ><span>{{ selected.pinyin }} {{ selected.word }}</span
        ><button @click="speak(selected)">🔊 {{ t('再听一次', 'Hear again') }}</button
        ><button @click="start([selected], 'learn')">
          {{ t('学这个字', 'Learn this character') }} →
        </button>
      </div>
    </template>
    <template v-else-if="phase === 'ready'">
      <div class="hanzi-lessons">
        <h2>
          {{
            view === 'review'
              ? t('错字本 · 待复习', 'Missed characters · To review')
              : t('选一小关，出发吧', 'Choose a little adventure')
          }}
        </h2>
        <p>
          {{
            t(
              '每关最多 8 个字，不限时，答错可以再试。一个字在不同轮次两次首次答对，就能开花。',
              'Up to 8 characters per round, with no timer. Try again after mistakes. Two first-try correct answers in separate rounds earn a flower.'
            )
          }}
        </p>
        <div v-if="view === 'review'" class="hanzi-review-list">
          <p>
            {{ reviewEntries.length }}
            {{
              t(
                '个待复习的字。答错后自动加入；以后某一轮首次答对，就会移出。当前题答错后重试答对，仍会保留，方便再练一次。',
                'characters to review. Mistakes add a character; a first-try correct answer in a later round removes it. Correcting a mistake within the same question keeps it here for another practice.'
              )
            }}
          </p>
          <div class="hanzi-review-chips">
            <button
              v-for="entry in reviewEntries"
              :key="entry.char"
              @click="start([entry], 'pinyin')"
            >
              {{ entry.char }} <small>{{ entry.pinyin }}</small>
            </button>
          </div>
        </div>
        <p v-if="view === 'review' && !reviewEntries.length">
          {{
            t(
              '暂时没有待复习的字，先去认识新朋友吧！',
              'Nothing to review yet. Meet some new characters first!'
            )
          }}
        </p>
        <template v-else
          ><label class="hanzi-mode"
            >{{ t('玩法', 'Game')
            }}<select v-model="game">
              <option value="learn">{{ t('翻翻字卡 · 先认识', 'Explore flashcards') }}</option>
              <option value="pinyin">{{ t('拼音寻宝 · 找汉字', 'Pinyin treasure hunt') }}</option>
              <option value="listen">{{ t('听音摘花 · 找汉字', 'Listen and pick') }}</option>
            </select></label
          ><button
            v-if="view === 'review'"
            class="kids-primary"
            @click="start(reviewEntries.slice(0, 8), game)"
          >
            {{ t('开始复习', 'Start review') }} →
          </button>
          <div v-else class="hanzi-levels">
            <button v-for="(lesson, i) in lessons" :key="i" @click="start(lesson, game)">
              <b>{{ i < 38 ? '🌱' : '🌳' }} {{ t('第', 'Round ') }}{{ i + 1 }}{{ t('关', '') }}</b
              ><span>{{ lesson.map((e) => e.char).join(' ') }}</span
              ><small
                >{{ lesson.filter((e) => progress(e.char).wins >= 2).length }} /
                {{ lesson.length }} 🌼</small
              >
            </button>
          </div></template
        >
      </div>
    </template>
    <template v-else-if="phase === 'playing'">
      <div class="hanzi-game">
        <div class="hanzi-game-top">
          <span>{{ index + 1 }} / {{ deck.length }}</span
          ><progress
            :value="index"
            :max="deck.length"
            :aria-label="t('本关进度', 'Round progress')"
          ></progress
          ><button @click="leave">{{ t('结束本轮', 'End round') }}</button>
        </div>
        <template v-if="activeGame === 'learn'"
          ><div class="hanzi-big">
            <small>{{ target.pinyin }}</small
            ><strong>{{ target.char }}</strong
            ><span>{{ target.word }}</span>
          </div>
          <p>
            {{
              t(
                '看一看，跟着声音读一读。认识后，再来玩找字游戏。',
                'Look, listen, and say it aloud. Then try a matching game.'
              )
            }}
          </p></template
        >
        <template v-else
          ><h2>
            {{
              activeGame === 'listen'
                ? t('听一听，哪朵花藏着这个字？', 'Listen. Which flower has the character?')
                : t('找到拼音对应的汉字', 'Find the matching character')
            }}
          </h2>
          <div class="hanzi-prompt">
            {{ activeGame === 'listen' && !showHint ? '🎧' : target.pinyin }}
          </div>
          <p v-if="activeGame === 'listen' && showHint">
            {{ t('拼音提示已开启', 'Pinyin hint is on') }}
          </p>
          <button v-if="activeGame === 'listen' && !showHint" @click="showHint = true">
            {{ t('看看拼音提示', 'Show pinyin hint') }}
          </button>
          <div class="hanzi-choices">
            <button
              v-for="choice in choices"
              :key="choice.char"
              :disabled="solved"
              :class="{
                correct: solved && choice.char === target.char,
                incorrect: wrongChoice === choice.char,
              }"
              @click="answer(choice)"
            >
              {{ choice.char }}
            </button>
          </div></template
        >
        <button class="hanzi-speak" @click="speak(target)">
          🔊 {{ t('听读音', 'Hear pronunciation') }}
        </button>
        <p v-if="audioNotice" class="hanzi-notice" role="status">{{ audioNotice }}</p>
        <p class="hanzi-feedback" role="status">{{ feedback }}</p>
        <button v-if="activeGame === 'learn' || solved" class="kids-primary" @click="next">
          {{
            index + 1 === deck.length
              ? t('看看小花园', 'See your garden')
              : t('下一个字', 'Next character')
          }}
          →
        </button>
      </div>
    </template>
    <div v-else class="hanzi-finish">
      <span>{{ newFlowers ? '🌼' : '🌱' }}</span>
      <h2>{{ t('又长大一点点！', 'Your garden is growing!') }}</h2>
      <p>
        {{
          activeGame === 'learn'
            ? t('这轮认识了', 'You explored ')
            : t('这轮首次答对', 'First-try correct: ')
        }}
        {{ activeGame === 'learn' ? deck.length : correct }} / {{ deck.length }}
        {{ t('个字', 'characters') }}
      </p>
      <p>
        {{
          t(
            '答错的字会进入错字本。慢慢来，每一次尝试都很棒。',
            'Missed characters are ready for review. Take your time; every try counts.'
          )
        }}
      </p>
      <p class="hanzi-reward" role="status">
        {{
          activeGame === 'learn'
            ? t(
                '已种下小苗！翻字卡不会直接开花；接着玩找字，两轮首次答对就能开花。',
                'Sprouts planted! Flashcards do not award flowers. Two first-try correct answers in matching games earn a flower.'
              )
            : t('本轮新开花：', 'New flowers this round: ') +
              newFlowers +
              t(
                ' 朵。一次首次答对长花苞，两次首次答对开花。',
                '. One first-try correct answer grows a bud; two earn a flower.'
              )
        }}
      </p>
      <div class="hanzi-plant-grid">
        <div v-for="entry in deck" :key="entry.char">
          <span>{{ plantIcon(entry) }}</span
          ><strong>{{ entry.char }}</strong
          ><small>{{ plantLabel(entry) }}</small
          ><em v-if="progress(entry.char).missed">{{ t('待复习', 'Review') }}</em>
        </div>
      </div>
      <button v-if="activeGame === 'learn'" class="kids-primary" @click="start(deck, 'pinyin')">
        {{ t('用这些字玩找字游戏', 'Practice these characters') }} →
      </button>
      <button @click="switchView('garden')">{{ t('看看我的花园', 'See my garden') }} →</button>
      <button class="kids-primary" @click="phase = 'ready'">
        {{ t('再选一关', 'Choose another round') }}</button
      ><button @click="switchView('review')">{{ t('去复习', 'Review') }} →</button>
    </div>
    <details id="hanzi-sources" class="hanzi-sources">
      <summary>{{ t('给家长：字库范围与学习记录', 'For parents: sources and progress') }}</summary>
      <p>
        参考汉语国学的一年级上、下册识字表，合并去重为 700 字（基础篇 300 字、进阶篇 400
        字），用于常用字启蒙练习。教材版本未确认，因此不标注为新版教材完整字表。新版上册已调整为 280
        字，请以学校课本为准。
      </p>
      <p>
        <a
          href="https://www.hanyuguoxue.com/zidian/yuwen-shizi-yinianji-shang"
          target="_blank"
          rel="noopener noreferrer"
          >上册参考字表 ↗</a
        >
        ·
        <a
          href="https://www.hanyuguoxue.com/zidian/yuwen-shizi-yinianji-xia"
          target="_blank"
          rel="noopener noreferrer"
          >下册参考字表 ↗</a
        >
        ·
        <a
          href="https://www.pep.com.cn/bks/xxyw/jzjd/202505/W020250531415592673618.pdf"
          target="_blank"
          rel="noopener noreferrer"
          >人教社教材修订说明 ↗</a
        >
      </p>
      <p>
        {{
          t(
            '朗读使用设备自带的普通话语音，效果取决于设备；没有中文语音时可用拼音提示继续学习。记录只保存在当前浏览器，开花代表游戏表现，不等于正式识字测评。',
            'Speech uses the device’s Mandarin voice. Use pinyin hints if unavailable. Progress is stored only in this browser; flowers are game feedback, not a literacy assessment.'
          )
        }}
      </p>
    </details>
  </section>
</template>
<script>
import characters from '../data/hanzi.json'
const shuffle = (list) => {
  const a = list.slice()
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}
export default {
  inject: { blogPreferences: { default: null } },
  data: () => ({
    characters,
    view: 'adventure',
    tabs: [
      { id: 'adventure', zh: '🌱 闯关花园', en: '🌱 Adventures' },
      { id: 'library', zh: '📚 全部汉字', en: '📚 Character library' },
      { id: 'garden', zh: '🌼 我的花园', en: '🌼 My garden' },
      { id: 'review', zh: '💧 错字本', en: '💧 Review' },
    ],
    autoSound: true,
    records: {},
    search: '',
    part: '',
    filter: '',
    selected: null,
    game: 'learn',
    activeGame: 'learn',
    phase: 'ready',
    deck: [],
    index: 0,
    choices: [],
    solved: false,
    attempted: false,
    wrongChoice: '',
    showHint: false,
    feedback: '',
    correct: 0,
    roundStartWins: {},
    audioNotice: '',
    storageNotice: '',
  }),
  computed: {
    lessons() {
      const groups = []
      for (const part of ['基础篇', '进阶篇']) {
        const entries = characters.filter((e) => e.part === part)
        for (let i = 0; i < entries.length; i += 8) groups.push(entries.slice(i, i + 8))
      }
      return groups
    },
    target() {
      return this.deck[this.index]
    },
    mastered() {
      return characters.filter((e) => this.progress(e.char).wins >= 2).length
    },
    learned() {
      return characters.filter((e) => this.progress(e.char).seen && this.progress(e.char).wins < 2)
        .length
    },
    gardenEntries() {
      return characters.filter((e) => this.progress(e.char).seen)
    },
    newFlowers() {
      return this.deck.filter(
        (e) => this.progress(e.char).wins >= 2 && (this.roundStartWins[e.char] || 0) < 2
      ).length
    },
    reviewEntries() {
      return characters.filter((e) => this.progress(e.char).missed)
    },
    filtered() {
      const q = this.search.toLowerCase()
      const plain = (s) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '')
      return characters.filter(
        (e) =>
          (!this.part || e.part === this.part) &&
          (!q || e.char === q || e.pinyin.includes(q) || plain(e.pinyin).includes(plain(q))) &&
          (!this.filter ||
            (this.filter === 'review'
              ? this.progress(e.char).missed
              : this.filter === 'mastered'
              ? this.progress(e.char).wins >= 2
              : !this.progress(e.char).seen))
      )
    },
  },
  mounted() {
    try {
      this.autoSound = localStorage.getItem('bertking-kids-auto-sound') !== 'off'
    } catch (_) {}
    try {
      const saved = JSON.parse(localStorage.getItem('bertking-hanzi-v1') || '{}')
      for (const e of characters) {
        const p = saved[e.char]
        if (p && typeof p === 'object')
          this.$set(this.records, e.char, {
            wins: Math.max(0, Math.min(2, Number(p.wins) || 0)),
            seen: p.seen === true,
            missed: p.missed === true,
          })
      }
    } catch (_) {
      this.storageNotice = this.t(
        '学习记录暂时无法读取，本次仍可正常练习。',
        'Progress could not be loaded. You can still practice.'
      )
    }
  },
  beforeDestroy() {
    if (typeof speechSynthesis !== 'undefined') speechSynthesis.cancel()
  },
  methods: {
    plantIcon(e) {
      return this.progress(e.char).wins >= 2 ? '🌼' : this.progress(e.char).wins ? '🌷' : '🌱'
    },
    plantLabel(e) {
      return this.progress(e.char).wins >= 2
        ? this.t('已开花', 'Flower earned')
        : this.progress(e.char).wins
        ? this.t('首次答对 1 / 2', 'First-try correct 1 / 2')
        : this.t('认识过，等你来练习', 'Seen; ready to practice')
    },
    toggleAutoSound() {
      this.autoSound = !this.autoSound
      if (typeof speechSynthesis !== 'undefined') speechSynthesis.cancel()
      try {
        localStorage.setItem('bertking-kids-auto-sound', this.autoSound ? 'on' : 'off')
      } catch (_) {}
      if (this.autoSound && this.phase === 'playing') this.speak(this.target)
    },
    t(zh, en) {
      return this.blogPreferences && this.blogPreferences.lang === 'en' ? en : zh
    },
    progress(c) {
      return this.records[c] || { wins: 0, seen: false, missed: false }
    },
    save(c, changes) {
      this.$set(this.records, c, { ...this.progress(c), ...changes })
      try {
        localStorage.setItem('bertking-hanzi-v1', JSON.stringify(this.records))
      } catch (_) {
        this.storageNotice = this.t(
          '当前浏览器无法保存进度，关闭后记录可能丢失。',
          'This browser cannot save progress.'
        )
      }
    },
    switchView(v) {
      this.leave()
      this.view = v
      if (v === 'review') this.game = 'pinyin'
    },
    leave() {
      this.phase = 'ready'
      if (typeof speechSynthesis !== 'undefined') speechSynthesis.cancel()
    },
    inspect(e) {
      this.selected = e
      this.speak(e)
    },
    start(entries, game) {
      if (['library', 'garden'].includes(this.view)) this.view = 'adventure'
      this.deck = entries.slice()
      if (!this.deck.length) return
      this.roundStartWins = Object.fromEntries(
        this.deck.map((e) => [e.char, this.progress(e.char).wins])
      )
      this.activeGame = game
      this.index = 0
      this.correct = 0
      this.phase = 'playing'
      this.prepare()
    },
    prepare() {
      this.solved = false
      this.attempted = false
      this.wrongChoice = ''
      this.showHint = false
      this.feedback = ''
      this.audioNotice = ''
      this.save(this.target.char, { seen: true })
      const others = shuffle(
        characters.filter((e) => e.char !== this.target.char && e.pinyin !== this.target.pinyin)
      ).slice(0, 3)
      this.choices = shuffle([this.target, ...others])
      if (this.autoSound) this.speak(this.target)
    },
    answer(e) {
      if (this.solved) return
      if (e.char !== this.target.char) {
        this.attempted = true
        this.wrongChoice = e.char
        this.feedback = this.t(
          '再试一次，小花在等你！也可以听读音、看拼音提示。',
          'Try again! Listen or use a pinyin hint.'
        )
        this.save(this.target.char, { missed: true })
        return
      }
      this.solved = true
      this.wrongChoice = ''
      if (!this.attempted) {
        this.correct++
        const wins = Math.min(2, this.progress(e.char).wins + 1)
        this.save(e.char, { wins, missed: false })
      }
      this.feedback =
        this.t('找对啦！', 'You found it!') +
        ' ' +
        e.char +
        ' · ' +
        e.pinyin +
        (e.word ? ' · ' + e.word : '')
      if (this.autoSound) this.speak(e)
    },
    next() {
      if (this.activeGame !== 'learn' && !this.solved) return
      if (this.index + 1 >= this.deck.length) {
        this.phase = 'done'
        if (typeof speechSynthesis !== 'undefined') speechSynthesis.cancel()
      } else {
        this.index++
        this.prepare()
      }
    },
    speak(e) {
      if (!e) return
      if (
        typeof speechSynthesis === 'undefined' ||
        typeof SpeechSynthesisUtterance === 'undefined'
      ) {
        this.audioNotice = this.t(
          '设备暂不支持朗读，请看拼音或请家长带读。',
          'Speech is unavailable. Use pinyin or ask an adult.'
        )
        if (this.activeGame === 'listen') this.showHint = true
        return
      }
      speechSynthesis.cancel()
      const voices = speechSynthesis
        .getVoices()
        .filter((v) => /^zh(-|_)(CN|Hans)/i.test(v.lang) || v.lang === 'zh')
      if (!voices.length) {
        this.audioNotice = this.t(
          '未找到普通话音色，可看拼音提示；也可在设备设置中安装中文语音。',
          'No Mandarin voice found. Use pinyin hints or install a Chinese voice.'
        )
        if (this.activeGame === 'listen') this.showHint = true
        return
      }
      const u = new SpeechSynthesisUtterance(e.char)
      u.lang = 'zh-CN'
      u.voice = voices[0]
      u.rate = 0.75
      u.onerror = (event) => {
        if (['canceled', 'interrupted'].includes(event.error)) return
        this.audioNotice = this.t(
          '朗读暂不可用，点拼音提示继续玩。',
          'Audio unavailable. Use pinyin hints.'
        )
        if (this.activeGame === 'listen') this.showHint = true
      }
      speechSynthesis.speak(u)
    },
  },
}
</script>
