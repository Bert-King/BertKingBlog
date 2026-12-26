<template>
  <div class="site-shell" :class="{ 'site-kids': isKids }">
    <a class="skip-link" href="#main">{{ t("跳至正文", "Skip to content") }}</a>
    <header class="site-header">
      <router-link :to="isKids ? '/kids/' : '/'" class="brand"
        ><span class="brand-icon">{{ isKids ? '✦' : 'B' }}<span v-if="!isKids">↗</span></span
        ><span>{{ isKids ? t('小小探险家', 'Little Explorers') : 'BertKing' }}<span v-if="!isKids" class="brand-dot">.</span></span></router-link
      >
      <nav class="main-nav" :aria-label="t('主导航', 'Main navigation')">
        <template v-if="isKids">
          <router-link to="/kids/" :class="{ active: $route.path === '/kids/' }">{{ t('乐园首页', 'The park') }}</router-link>
          <router-link to="/kids/star-alphabet/" :class="{ active: $route.path === '/kids/star-alphabet/' }">{{ t('开飞船', 'Fly') }}</router-link>
          <router-link to="/kids/frog/" :class="{ active: $route.path === '/kids/frog/' }">{{ t('跳荷叶', 'Hop') }}</router-link>
          <router-link to="/kids/math/" :class="{ active: $route.path === '/kids/math/' }">{{ t('玩数学', 'Count') }}</router-link>
          <router-link class="park-grownup-link" to="/">{{ t('返回工作室', 'Studio') }}</router-link>
        </template>
        <template v-else>
          <router-link to="/interview/map/" :class="{ active: $route.path.startsWith('/interview/map/') }">{{ t('刷题地图', 'Algorithm Map') }}</router-link>
          <router-link to="/" :class="{active:!isArticle&&$route.path==='/'&&!$route.hash}">{{ t('首页','Home') }}</router-link>
          <router-link :to="{path:'/',hash:'#journal'}" :class="{active:isArticle||$route.hash==='#journal'}">{{ t('手记','Journal') }}</router-link>
          <router-link to="/playground/" :class="{active:isPlayground}" :aria-label="t('造物工坊 · Rust 在线编辑器','Workshop · Rust Editor')">{{ t('造物工坊','Workshop') }}</router-link>
          <router-link to="/kids/">{{ t('儿童乐园','Little worlds') }}</router-link>
          <router-link to="/tag/" :class="{active:isTags&&!$route.query.topic}">{{ t('主题','Topics') }}</router-link>
          <router-link :to="{path:'/tag/',query:{topic:'英语'}}">{{ t('英语','English') }}</router-link>
        </template>
      </nav>
      <div class="header-tools">
        <button
          class="tool-button"
          @click="lang = lang === 'zh' ? 'en' : 'zh'"
          :aria-label="t('Switch to English', '切换为中文')"
        >
          {{ lang === "zh" ? "EN" : "中文" }}
        </button>
        <div class="appearance" @keydown.esc="closeAppearance">
          <button
            ref="appearanceButton"
            class="tool-button appearance-button"
            :aria-expanded="settingsOpen.toString()"
            aria-controls="appearance-panel"
            @click="settingsOpen = !settingsOpen"
          >
            ◐ <span>{{ t("外观", "Appearance") }}</span>
          </button>
          <section
            v-if="settingsOpen"
            id="appearance-panel"
            class="appearance-panel"
            :aria-label="t('外观设置', 'Appearance settings')"
          >
            <div class="panel-heading">
              {{ t("让这里更像你", "Make yourself at home")
              }}<button
                class="close-button"
                @click="closeAppearance"
                :aria-label="t('关闭', 'Close')"
              >
                ×
              </button>
            </div>
            <fieldset>
              <legend>{{ t("主题配色", "Color palette") }}</legend>
              <div class="swatches">
                <button
                  v-for="color in themes"
                  :key="color.id"
                  :style="{ '--swatch': color.color }"
                  :aria-pressed="(theme === color.id).toString()"
                  @click="theme = color.id"
                >
                  <span class="swatch">{{ theme === color.id ? "✓" : "" }}</span
                  >{{ t(color.zh, color.en) }}
                </button>
              </div>
            </fieldset>
            <fieldset>
              <legend>{{ t("显示模式", "Display mode") }}</legend>
              <div class="mode-options">
                <button
                  v-for="option in modes"
                  :key="option.id"
                  :aria-pressed="(mode === option.id).toString()"
                  @click="mode = option.id"
                >
                  {{ t(option.zh, option.en) }}
                </button>
              </div>
            </fieldset>
            <p class="settings-note">
              {{
                t(
                  "偏好会自动保存在此浏览器",
                  "Your preferences are saved in this browser"
                )
              }}
            </p>
          </section>
        </div>
      </div>
    </header>
    <main id="main" tabindex="-1">
      <AlgorithmMap v-if="$route.path.startsWith('/interview/map/')" />
      <Supermarket v-else-if="$route.path === '/kids/supermarket/'" />
      <LittleWorlds v-else-if="['/kids/bakery/','/kids/post/','/kids/garden/'].includes($route.path)" :key="$route.path" :game="$route.path.split('/')[2]" />
      <StarAlphabet v-else-if="$route.path === '/kids/star-alphabet/'" />
      <SpaceJourney v-else-if="$route.path === '/kids/space/'" />
      <MathPlanet v-else-if="$route.path === '/kids/math/'" />
      <RobotAlphabet v-else-if="$route.path === '/kids/robot/'" />
      <HanziGarden v-else-if="$route.path === '/kids/hanzi/'" />
      <TypingArcade
        v-else-if="isArcade"
        :key="$route.path"
        :game="$route.path.includes('moles') ? 'moles' : 'frog'"
      />
      <KidsPark v-else-if="isKids" />
      <section v-else-if="isPlayground" class="playground-page">
        <div class="eyebrow">RUST ENGINEERING / PLAYGROUND</div>
        <h1>{{ t("想法，即刻运行。", "An idea. A working program.") }}</h1>
        <p class="playground-intro">
          {{
            t(
              "随时编写、修改和运行 Rust 代码。草稿保存在此浏览器，刷新后继续。",
              "Write, edit, and run Rust whenever inspiration strikes. Drafts stay in this browser."
            )
          }}
        </p>
        <RustRunner storage-key="standalone" />
        <p class="playground-intro">
          {{
            t(
              "支持单文件程序与测试。项目、多文件代码或自定义 Cargo 依赖请使用本地开发环境。",
              "Single-file programs and tests are supported. Use your local environment for multi-file projects or custom Cargo dependencies."
            )
          }}
        </p>
      </section>
      <template v-else-if="isArticle">
        <div class="article-topline">
          <router-link :to="{path:'/',hash:'#journal'}">← {{ t("所有文章", "All articles") }}</router-link
          ><span>{{ categoryName($page.category) }}</span>
        </div>
        <div class="reading-layout">
          <article class="article-paper">
            <div class="eyebrow">
              {{ categoryName($page.category) }}
              <span> / {{ t("学习笔记", "FIELD NOTES") }}</span>
            </div>
            <h1>{{ $page.displayTitle }}</h1>
            <div class="post-meta">
              BertKing <span>·</span> {{ date($page) }} <span>·</span>
              {{ $page.readMinutes }}
              {{ t("分钟阅读", "min read") }}
            </div>
            <p v-if="lang === 'en'" class="original-note">
              This article is available in its original Chinese text.
            </p>
            <Content class="article-content" />
            <div class="article-end">
              ✳
              <span>{{
                t(
                  "记录，是为了更好地理解。",
                  "Write to understand. Keep exploring."
                )
              }}</span>
            </div>
            <ReadingCompanion :key="$page.path" :article="$page" :articles="articles"/>
            <router-link :to="{path:'/',hash:'#journal'}" class="text-link"
              >← {{ t("继续探索文章", "Explore more articles") }}</router-link
            >
          </article>
          <aside class="toc" v-if="$page.headers && $page.headers.length">
            <div class="eyebrow">{{ t("文章目录", "ON THIS PAGE") }}</div>
            <a
              v-for="heading in $page.headers"
              :key="heading.slug"
              :href="'#' + heading.slug"
              :class="{ nested: heading.level > 2 }"
              >{{ heading.title }}</a
            >
          </aside>
        </div>
      </template>
      <template v-else-if="isListing">
        <StudioHome v-if="$route.path==='/'" :articles="articles"/>
        <section v-else class="collection-hero">
          <div><span class="eyebrow">FIELD NOTES / {{ isTags?t('主题索引','TOPIC INDEX'):t('阅读路径','READING PATH') }}</span><h1>{{ isTags?(selectedTag?'# '+selectedTag:t('顺着一个主题，继续探索。','Follow a topic. Find a connection.')):categoryName(activeCategory) }}</h1><p>{{ collectionDescription }}</p><span class="collection-count">{{ filtered.length }} {{ t('篇相关笔记','notes along this thread') }}</span></div>
          <div class="collection-books" aria-hidden="true"><i>NOTES</i><i>{{ isTags?'TOPICS':activeCategory.toUpperCase() }}</i><i>✳</i></div>
        </section>
        <section id="journal" class="journal">
          <div class="section-heading">
            <div>
              <div class="eyebrow">
                {{ t("点滴积累，皆有回响", "THOUGHTS, NOTES & DISCOVERIES") }}
              </div>
              <h2>
                {{
                  isTags
                    ? t("按标签探索", "Explore topics")
                    : activeCategory === "all"
                    ? t("我的文章", "The journal")
                    : categoryName(activeCategory)
                }}<sup>{{ categoryCount(activeCategory) }}</sup>
              </h2>
            </div>
            <label class="search-box"
              ><span aria-hidden="true">⌕</span
              ><input
                v-model="query"
                type="search"
                :placeholder="
                  t('搜索文章、关键词…', 'Search articles, keywords…')
                "
                :aria-label="t('搜索文章', 'Search articles')"
            /></label>
          </div>
          <div class="journal-layout">
            <div class="journal-main">
              <nav
                class="category-tabs"
                :aria-label="t('文章分类', 'Article categories')"
              >
                <router-link
                  v-for="cat in categories"
                  :key="cat.id"
                  :to="cat.path"
                  :class="{ selected: activeCategory === cat.id && !isTags }"
                  >{{ t(cat.zh, cat.en)
                  }}<span>{{ categoryCount(cat.id) }}</span></router-link
                >
              </nav>
              <router-link v-if="activeCategory === 'interview'" to="/interview/map/" class="algorithm-map-entry">打开刷题地图 · 按解题模式学习 145 道经典题</router-link>
              <div v-if="isTags" class="tag-filter">
                <button
                  :class="{ selected: !selectedTag }"
                  @click="selectedTag = ''"
                >
                  {{ t("全部标签", "All topics") }}</button
                ><button
                  v-for="tag in tags"
                  :key="tag"
                  :class="{ selected: selectedTag === tag }"
                  @click="selectedTag = tag"
                >
                  # {{ tag }}
                </button>
              </div>
              <div
                class="results-note"
                aria-live="polite"
                v-if="query || selectedTag"
              >
                {{ filtered.length }} {{ t("篇相关笔记", "matching notes") }}
              </div>
              <div class="article-list">
                <article
                  v-for="(post, i) in visiblePosts"
                  :key="post.key"
                  class="post-row"
                >
                  <span class="post-number">{{
                    String((page - 1) * pageSize + i + 1).padStart(2, "0")
                  }}</span>
                  <div class="post-body">
                    <div class="post-category">
                      {{ categoryName(post.category) }}<span>·</span
                      >{{ date(post) }}
                    </div>
                    <h3>
                      <router-link :to="post.path">{{
                        post.displayTitle
                      }}</router-link>
                    </h3>
                    <p>
                      {{
                        post.summary ||
                        t(
                          "一篇关于学习与探索的笔记。",
                          "A note on learning and discovery."
                        )
                      }}
                    </p>
                    <div class="post-tags">
                      <span v-for="tag in postTags(post).slice(0, 3)" :key="tag"
                        ># {{ tag }}</span
                      ><span class="reading-time"
                        >{{ post.readMinutes }}
                        {{ t("分钟阅读", "min read") }}</span
                      >
                    </div>
                  </div>
                  <router-link
                    class="post-arrow"
                    :to="post.path"
                    :aria-label="t('阅读：', 'Read: ') + post.displayTitle"
                    >↗</router-link
                  >
                </article>
              </div>
              <div v-if="!filtered.length" class="empty-state">
                <span>⌕</span>
                <h3>
                  {{
                    isRustEmpty
                      ? t("Rust 工程实践", "Rust Engineering")
                      : t("暂时没有找到相关笔记", "No notes found")
                  }}
                </h3>
                <p>
                  {{
                    isRustEmpty
                      ? t(
                          "从所有权与并发，到性能优化与项目实践。文章整理中。",
                          "Ownership, concurrency, performance, and real-world projects. Articles are being prepared."
                        )
                      : t(
                          "试试其他关键词，或浏览全部文章。",
                          "Try a different keyword or explore all articles."
                        )
                  }}
                </p>
                <router-link
                  v-if="isRustEmpty"
                  class="text-link"
                  to="/playground/"
                  >{{
                    t("打开 Rust 编辑器 ↗", "Open Rust Editor ↗")
                  }}</router-link
                >
                <button v-else class="text-link" @click="clearFilters">
                  {{ t("重置筛选", "Reset filters") }}
                </button>
              </div>
              <nav
                v-if="pageCount > 1"
                class="pagination"
                :aria-label="t('分页', 'Pagination')"
              >
                <button :disabled="page === 1" @click="changePage(page - 1)">
                  ← {{ t("上一页", "Previous") }}</button
                ><span>{{ page }} / {{ pageCount }}</span
                ><button
                  :disabled="page === pageCount"
                  @click="changePage(page + 1)"
                >
                  {{ t("下一页", "Next") }} →
                </button>
              </nav>
            </div>
            <aside class="journal-sidebar">
              <div class="about-card">
                <div class="avatar">B<span>✳</span></div>
                <h3>Hi, I'm BertKing<span class="brand-dot">.</span></h3>
                <p>
                  {{
                    t(
                      "开发者，终身学习者。相信好的代码来自持续探索，好的想法值得认真记录。",
                      "Developer. Lifelong learner. Exploring how things work, one line of code and one note at a time."
                    )
                  }}
                </p>
                <a
                  href="https://github.com/Bert-King"
                  target="_blank"
                  rel="noopener noreferrer"
                  >{{ t("在 GitHub 找到我", "Find me on GitHub") }} ↗</a
                >
                <div class="about-stats">
                  <div>
                    <strong>{{ articles.length }}</strong
                    ><span>{{ t("篇笔记", "notes") }}</span>
                  </div>
                  <div>
                    <strong>{{ categories.length - 1 }}</strong
                    ><span>{{ t("个领域", "fields") }}</span>
                  </div>
                </div>
              </div>
              <div class="sidebar-note">
                <span>↳</span>
                <p>
                  {{
                    t(
                      "学而不思则罔，思而不学则殆。",
                      "Learning never exhausts the mind."
                    )
                  }}
                </p>
                <small>{{
                  t("写下所学，连接所想。", "Make notes. Connect the dots.")
                }}</small>
              </div>
              <div class="topic-cloud">
                <div class="eyebrow">{{ t("探索标签", "EXPLORE TOPICS") }}</div>
                <router-link
                  v-for="tag in tags.slice(0, 12)"
                  :key="tag"
                  :to="{ path: '/tag/', query: { topic: tag } }"
                  >{{ tag }} ↗</router-link
                >
              </div>
            </aside>
          </div>
        </section>
      </template>
      <section v-else class="not-found">
        <div class="eyebrow">404</div>
        <h1>{{ t("这页笔记走丢了", "This page wandered off") }}</h1>
        <router-link to="/" class="text-link"
          >← {{ t("返回首页", "Back to the journal") }}</router-link
        >
      </section>
    </main>
    <footer class="site-footer">
      <span>© {{ year }} BertKing<span class="brand-dot">.</span></span
      ><span>{{
        t("保持热爱，奔赴山海。", "Made with curiosity. Always in progress.")
      }}</span
      ><a href="#main">{{ t("回到顶部", "Back to top") }} ↑</a>
    </footer>
  </div>
</template>
<script>
import AlgorithmMap from '../components/AlgorithmMap.vue'
import "../styles/index.css";
import StudioHome from "../components/StudioHome.vue";
import ReadingCompanion from "../components/ReadingCompanion.vue";
const categories = [
  { id: "all", path: "/", zh: "全部", en: "All" },
  { id: "mobile", path: "/mobile/", zh: "移动端", en: "Mobile" },
  { id: "rust", path: "/rust/", zh: "Rust 工程实践", en: "Rust Engineering" },
  {
    id: "essays",
    path: "/essays/",
    zh: "阅读与随笔",
    en: "Reading & Reflections",
  },
  { id: "database", path: "/database/", zh: "数据库", en: "Database" },
  { id: "interview", path: "/interview/", zh: "面试与算法", en: "Algorithms" },
];
export default {
  components: { AlgorithmMap, StudioHome, ReadingCompanion },
  provide() {
    return { blogPreferences: this };
  },
  data: () => ({
    lang: "zh",
    theme: "paper",
    mode: "system",
    systemDark: false,
    settingsOpen: false,
    query: "",
    selectedTag: "",
    page: 1,
    pageSize: 8,
    year: new Date().getFullYear(),
    categories,
    themes: [
      { id: "paper", zh: "暖纸", en: "Paper", color: "#ad4f32" },
      { id: "ocean", zh: "海洋", en: "Ocean", color: "#2368ad" },
      { id: "forest", zh: "森林", en: "Forest", color: "#397856" },
      { id: "violet", zh: "鸢尾", en: "Iris", color: "#7958b0" },
      { id: "rose", zh: "玫瑰", en: "Rose", color: "#b14970" },
    ],
    modes: [
      { id: "light", zh: "☀ 浅色", en: "☀ Light" },
      { id: "dark", zh: "☾ 深色", en: "☾ Dark" },
      { id: "system", zh: "◐ 系统", en: "◐ Auto" },
    ],
  }),
  computed: {
    isArcade() {
      return ["/kids/moles/", "/kids/frog/"].includes(this.$route.path);
    },
    isKids() {
      return this.$route.path.startsWith("/kids/");
    },
    isPlayground() {
      return this.$route.path === "/playground/";
    },
    isRustEmpty() {
      return (
        this.activeCategory === "rust" &&
        !this.categoryCount("rust") &&
        !this.query
      );
    },
    isArticle() {
      return !!this.$page.isArticle;
    },
    isTags() {
      return this.$route.path.startsWith("/tag/");
    },
    isListing() {
      return !!this.$page.path && !this.isArticle;
    },
    activeCategory() {
      if (["/webs/", "/servers/"].includes(this.$route.path)) return "essays";
      return (
        categories.find(
          (c) => c.id !== "all" && this.$route.path.startsWith(c.path)
        ) || categories[0]
      ).id;
    },
    collectionDescription(){
      const descriptions={mobile:['从进程、通信与源码开始，看清系统怎样运转。','Processes, communication, and the code that makes a system work.'],interview:['数组、树和动态规划，记录找到答案的过程。','Arrays, trees, and dynamic programming. Keep the route to an answer.'],database:['从数据的组织方式，理解存储与查询。','Understand storage and queries through the way data is organized.'],rust:['从一个能运行的小程序，开始新的工程实践。','Begin a new engineering practice with a little working program.'],essays:['阅读、英语和生活里的思考，为日常留一点空间。','Reading, English, and reflections. Make room for everyday learning.']}
      const copy=descriptions[this.activeCategory]||['让散落的笔记连成一条线，从感兴趣的地方开始。','Connect scattered notes. Start with something that interests you.'];return this.t(...copy)
    },
    articles() {
      return this.$site.pages
        .filter((p) => p.isArticle)
        .sort(
          (a, b) =>
            (Date.parse(b.frontmatter.date) || 0) -
              (Date.parse(a.frontmatter.date) || 0) ||
            a.displayTitle.localeCompare(b.displayTitle, "zh-CN")
        );
    },
    tags() {
      return [
        ...new Set(
          this.articles.reduce((all, p) => all.concat(this.postTags(p)), [])
        ),
      ].sort();
    },
    filtered() {
      const q = this.query.trim().toLowerCase();
      return this.articles.filter(
        (p) =>
          (this.activeCategory === "all" ||
            p.category === this.activeCategory) &&
          (!this.selectedTag || this.postTags(p).includes(this.selectedTag)) &&
          (!q ||
            [p.displayTitle, p.summary, ...this.postTags(p)]
              .join(" ")
              .toLowerCase()
              .includes(q))
      );
    },
    pageCount() {
      return Math.ceil(this.filtered.length / this.pageSize);
    },
    visiblePosts() {
      return this.filtered.slice(
        (this.page - 1) * this.pageSize,
        this.page * this.pageSize
      );
    },
  },
  watch: {
    lang() {
      this.applyPreferences();
    },
    theme() {
      this.applyPreferences();
    },
    mode() {
      this.applyPreferences();
    },
    systemDark() {
      this.applyPreferences();
    },
    query() {
      this.page = 1;
    },
    selectedTag() {
      this.page = 1;
    },
    $route() {
      this.query = "";
      this.page = 1;
      this.settingsOpen = false;
      this.syncTag();
    },
  },
  mounted() {
    this.media = window.matchMedia("(prefers-color-scheme: dark)");
    this.systemDark = this.media.matches;
    this.onSystemChange = (e) => {
      this.systemDark = e.matches;
    };
    this.media.addEventListener("change", this.onSystemChange);
    try {
      const p = JSON.parse(localStorage.getItem("bertking-appearance") || "{}");
      if (["zh", "en"].includes(p.lang)) this.lang = p.lang;
      if (this.themes.some((t) => t.id === p.theme)) this.theme = p.theme;
      if (this.modes.some((m) => m.id === p.mode)) this.mode = p.mode;
    } catch (_) {}
    this.applyPreferences();
    this.syncTag();
    this.onOutsideClick = (e) => {
      if (!e.target.closest(".appearance")) this.settingsOpen = false;
    };
    document.addEventListener("click", this.onOutsideClick);
  },
  beforeDestroy() {
    if (this.media)
      this.media.removeEventListener("change", this.onSystemChange);
    document.removeEventListener("click", this.onOutsideClick);
  },
  methods: {
    t(zh, en) {
      return this.lang === "en" ? en : zh;
    },
    postTags(p) {
      const tags = p.frontmatter.tags;
      return Array.isArray(tags) ? tags : tags ? [tags] : [];
    },
    categoryName(id) {
      const c = categories.find((c) => c.id === id);
      return c ? this.t(c.zh, c.en) : this.t("随笔", "Reflections");
    },
    categoryCount(id) {
      return id === "all"
        ? this.articles.length
        : this.articles.filter((p) => p.category === id).length;
    },
    date(p) {
      const d = new Date(p.frontmatter.date);
      return isNaN(d)
        ? this.t("学习笔记", "Field notes")
        : d.toLocaleDateString(this.lang === "zh" ? "zh-CN" : "en-US", {
            year: "numeric",
            month: "short",
            day: "numeric",
            timeZone: "UTC",
          });
    },
    syncTag() {
      this.selectedTag = this.isTags
        ? this.$route.query.topic ||
          (this.$currentTag && this.$route.meta.id) ||
          ""
        : "";
    },
    closeAppearance() {
      this.settingsOpen = false;
      this.$refs.appearanceButton.focus();
    },
    applyPreferences() {
      if (typeof document === "undefined") return;
      const root = document.documentElement;
      root.dataset.theme = this.theme;
      root.dataset.mode =
        this.mode === "system"
          ? this.systemDark
            ? "dark"
            : "light"
          : this.mode;
      root.lang = this.lang === "zh" ? "zh-CN" : "en";
      try {
        localStorage.setItem(
          "bertking-appearance",
          JSON.stringify({
            theme: this.theme,
            mode: this.mode,
            lang: this.lang,
          })
        );
      } catch (_) {}
    },
    clearFilters() {
      this.query = "";
      this.selectedTag = "";
      if (this.$route.path !== "/") this.$router.push("/");
    },
    changePage(page) {
      this.page = page;
      document.getElementById("journal").scrollIntoView({ behavior: "smooth" });
    },
  },
};
</script>

<style>
.site-kids .site-header{gap:32px;border-bottom-color:#e8dfd0}.site-kids .brand{font-family:ui-rounded,'Arial Rounded MT Bold','PingFang SC',sans-serif;font-size:21px;letter-spacing:1px;color:#857154}.site-kids .brand-icon{background:#e9d7b5;color:#ad8e57;border-radius:13px;font-family:inherit;font-size:24px}.site-kids .main-nav{gap:20px}.site-kids .main-nav a{font-family:ui-rounded,'PingFang SC',sans-serif;font-size:12px;color:#9e907a}.site-kids .main-nav a.active{color:#a58b64}.site-kids .main-nav .park-grownup-link{font-size:10px;color:#b9ac96}.site-kids .header-tools .tool-button{border-color:#e5dccb;color:#a29075;border-radius:20px;font-size:10px}.site-kids .site-footer{border-color:#e8dfd0;color:#b2a38e;font-size:10px}@media(max-width:1050px){.site-kids .site-header{gap:24px}.site-kids .brand{font-size:18px}.site-kids .main-nav{gap:15px}}@media(max-width:760px){.site-kids .site-header{gap:20px 12px}.site-kids .brand{font-size:18px;gap:10px}.site-kids .brand-icon{font-size:22px}.site-kids .main-nav{gap:18px;justify-content:space-between}.site-kids .main-nav a{font-size:11px;white-space:nowrap}.site-kids .main-nav .park-grownup-link{font-size:9px}.site-kids .header-tools .tool-button{font-size:9px}}
</style>
