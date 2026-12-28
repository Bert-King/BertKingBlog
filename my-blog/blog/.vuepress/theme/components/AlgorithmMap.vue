<template>
  <section class="algorithm-page">
    <header class="algorithm-header">
      <div class="eyebrow">ALGORITHMS / LEARNING ATLAS</div>
      <h1 ref="heading" tabindex="-1">{{ selected ? selected.title : '刷题地图' }}</h1>
      <p>{{ selected ? selected.signal : '从一道母题出发，走通一类问题。沿着路线探索，把零散题目连接成解题方法。' }}</p>
      <div class="atlas-stats"><span><strong>19</strong> 种解题模式</span><span><strong>{{ allProblems.length }}</strong> 道经典题</span><span><strong>{{ done.length }}</strong> 道已完成</span></div>
      <p class="atlas-small">⭐ 表示建议优先掌握的母题；学习优先级参考官方面试题单，不代表实时公司考频。</p>
    </header>

    <template v-if="!selected">
      <div class="atlas-controls">
        <label class="atlas-search"><span>搜索方法或题目</span><input v-model="query" type="search" placeholder="例如：BFS、滑动窗口、102" /></label>
        <div class="atlas-switch" aria-label="地图显示方式"><button :aria-pressed="String(view === 'map')" @click="view = 'map'">路线地图</button><button :aria-pressed="String(view === 'list')" @click="view = 'list'">分类列表</button></div>
      </div>
      <p class="atlas-small" aria-live="polite">{{ query ? '找到 ' + matched.length + ' 个相关模式。' : '从 BFS 起步，按基础、数据结构、树与图、综合决策逐步练习。连线表示建议的迁移路线，可自由跳转。' }} {{ view === 'map' ? '小屏幕可横向滚动地图，也可切换分类列表。' : '' }}</p>
      <div v-if="view === 'map'" class="atlas-scroll" role="region" aria-label="可横向滚动的刷题路线地图" tabindex="0">
        <div class="atlas-canvas">
          <svg class="atlas-lines" width="1140" height="660" aria-hidden="true"><path v-for="(edge, i) in edges" :key="i" :d="edgePath(edge)" /></svg>
          <div v-for="(stage, i) in stages" :key="stage" class="atlas-stage" :style="{ left: (20 + i * 226) + 'px' }"><span>{{ ['起步', '基础', '进阶', '结构', '综合'][i] }}</span><h2>{{ stage }}</h2></div>
          <router-link v-for="g in groups" :key="g.id" :to="path(g)" class="atlas-node" :class="{ dimmed: !matches(g) }" :style="nodeStyle(g)" :aria-label="g.title + '，' + g.problems.length + ' 道题，已完成 ' + completed(g)">
            <span class="node-top"><span>{{ completed(g) === g.problems.length ? '✓ 已完成' : '学习节点' }}</span><span>{{ completed(g) }} / {{ g.problems.length }}</span></span>
            <strong>{{ g.title }}</strong><span class="node-bottom">母题 {{ mothers(g) }} <span>进入分类</span></span>
            <span class="node-progress"><span :style="{ width: completed(g) / g.problems.length * 100 + '%' }"></span></span>
          </router-link>
        </div>
      </div>
      <div v-else class="atlas-list">
        <section v-for="(stage, index) in stages" :key="stage"><h2>{{ stage }}</h2><div class="atlas-card-grid"><router-link v-for="g in matched.filter(g => g.stage === index)" :key="g.id" :to="path(g)" class="atlas-list-card"><h3>{{ g.title }}</h3><p>{{ g.signal }}</p><span>母题 {{ mothers(g) }} · {{ completed(g) }}/{{ g.problems.length }} 已完成</span></router-link></div></section>
      </div>
      <p v-if="!matched.length" class="atlas-empty">没有找到相关模式，试试题号、题名或方法名称。</p>
      <section class="atlas-guide"><h2>怎样走通一个节点</h2><ol><li><strong>先做母题。</strong> 明确状态含义，以及为什么这样处理。</li><li><strong>连做两道变式。</strong> 记录相对母题只改变了什么。</li><li><strong>隔几天混合复习。</strong> 隐藏分类，独立判断方法。</li><li><strong>检查适用边界。</strong> 说出哪个条件变化后，原来的方法会失效。</li></ol></section>
    </template>

    <template v-else>
      <nav class="atlas-breadcrumb" aria-label="地图导航"><router-link to="/interview/map/">全部地图</router-link><span>/</span><span>{{ stages[selected.stage] }}</span><span>/</span><span>{{ selected.title }}</span></nav>
      <div class="atlas-method"><section><span class="eyebrow">共享框架</span><h2>这一组怎么解</h2><p>{{ selected.framework }}</p></section><section><span class="eyebrow">适用边界</span><h2>别忽略这些条件</h2><p>{{ selected.pitfall }}</p></section></div>
      <section class="atlas-solutions"><h2>母题 Java 参考解答</h2><p>参考解答是可复用的常见写法，不是唯一解法。展开查看思路和代码，也可以载入下方编辑区修改。</p><details v-for="p in selected.problems.filter(p => p.star)" :key="p.id"><summary>{{ p.id }}. {{ p.title }}</summary><p>{{ solutions[p.id].idea }}</p><p>时间：{{ solutions[p.id].time }} · 空间：{{ solutions[p.id].space }}</p><pre><code>{{ solutions[p.id].code }}</code></pre><button @click="$refs.codeEditor.selectProblem(p.id)">编辑这道题</button></details></section>
      <AlgorithmCodeEditor ref="codeEditor" :key="selected.id" :node="selected.id" :problems="selected.problems" language="java" extension="java" :references="referenceCodes" />
      <div class="atlas-controls"><label class="atlas-search"><span>搜索本组题目</span><input v-model="query" type="search" placeholder="输入题号或题名" /></label><label class="atlas-check"><input type="checkbox" v-model="onlyStars" /> 只看母题</label><label class="atlas-check"><input type="checkbox" v-model="onlyTodo" /> 只看未完成</label></div>
      <div class="atlas-detail-heading"><h2>母题与变式</h2><span aria-live="polite">{{ filteredProblems.length }} 道题 · 本组已完成 {{ completed(selected) }}/{{ selected.problems.length }}</span></div>
      <p class="atlas-small">同组题沿用核心思路，但边界、状态或答案更新时机可能不同。点击题名进入 LeetCode。</p>
      <ul class="atlas-problems"><li v-for="p in filteredProblems" :key="p.id" :class="{ solved: done.includes(p.id) }"><label class="problem-done"><input type="checkbox" :checked="done.includes(p.id)" @change="toggle(p.id, $event.target.checked)" :aria-label="'标记 ' + p.id + ' ' + p.title + ' 已完成'" /></label><div><div class="problem-title"><span v-if="p.star" class="mother-badge">⭐ 母题</span><a :href="'https://leetcode.cn/problems/' + p.slug + '/'" target="_blank" rel="noopener noreferrer">{{ p.id }}. {{ p.title }}</a></div><p>{{ p.change }}</p></div></li></ul>
      <p v-if="!filteredProblems.length" class="atlas-empty">当前筛选下没有题目。可以清空搜索或取消筛选。</p>
      <details class="atlas-review"><summary>做完一题，留下五句话复盘</summary><ol><li>识别信号：题目哪句话提示了这个模式？</li><li>核心状态：队列、窗口、栈或 DP 中保存什么？</li><li>正确性依据：为什么可以这样移动、弹栈或转移？</li><li>相对母题的变化：改了统计方式，还是增加了状态？</li><li>适用边界：哪个条件变化后，这个方法就失效？</li></ol></details>
      <nav class="atlas-next" aria-label="相邻学习节点"><router-link v-if="previous" :to="path(previous)">上一节点：{{ previous.title }}</router-link><router-link v-if="next" :to="path(next)">下一节点：{{ next.title }}</router-link></nav>
      <router-link v-if="selected.id === 'level-bfs'" class="atlas-note-link" :to="'/2022/01/14/二叉树层次遍历题目/'">阅读已有笔记：二叉树层次遍历相关题目</router-link>
    </template>
    <footer class="atlas-footnote"><p>{{ storageError ? '当前浏览器无法保存进度，本次勾选仅在当前页面会话有效。' : '勾选进度保存在当前浏览器；同一道题在不同分类中共享状态，不跨设备同步。' }}</p><p>选题参考：<a href="https://leetcode.cn/studyplan/top-interview-150/" target="_blank" rel="noopener noreferrer">面试经典 150 题</a> · <a href="https://leetcode.cn/studyplan/leetcode-75/" target="_blank" rel="noopener noreferrer">LeetCode 75</a></p></footer>
  </section>
</template>
<script>
import groups from '../data/algorithm-map.json'
import solutions from '../data/algorithm-java-solutions.json'
import AlgorithmCodeEditor from './AlgorithmCodeEditor.vue'
export default {
  components: { AlgorithmCodeEditor },
  data: () => ({ groups, solutions, query: '', view: 'map', onlyStars: false, onlyTodo: false, done: [], storageError: false,
    stages: ['广度优先搜索', '数组与字符串', '查找与数据结构', '树与图', '搜索与决策'],
    edges: [['level-bfs','shortest-bfs'],['shortest-bfs','multi-bfs'],['multi-bfs','hash'],['hash','opposite'],['opposite','same-direction'],['same-direction','window'],['window','prefix'],['prefix','binary'],['binary','linked'],['linked','stack'],['stack','monotonic'],['monotonic','heap'],['heap','tree'],['tree','grid'],['grid','graph'],['graph','backtrack'],['backtrack','greedy'],['greedy','dp']] }),
  computed: {
    referenceCodes() { return Object.fromEntries(Object.entries(solutions).map(([id, solution]) => [id, solution.code])) },
    selected() { return groups.find(g => this.$route.path === this.path(g)) },
    matched() { return groups.filter(g => this.matches(g)) },
    allProblems() { return [...new Set(groups.reduce((a, g) => a.concat(g.problems.map(p => p.id)), []))] },
    filteredProblems() { return this.selected ? this.selected.problems.filter(p => (!this.onlyStars || p.star) && (!this.onlyTodo || !this.done.includes(p.id)) && `${p.id} ${p.title} ${p.change}`.toLowerCase().includes(this.query.trim().toLowerCase())) : [] },
    previous() { return this.selected && groups[groups.indexOf(this.selected) - 1] },
    next() { return this.selected && groups[groups.indexOf(this.selected) + 1] }
  },
  mounted() {
    try { const saved = JSON.parse(localStorage.getItem('bertking-algorithm-progress-v1') || '[]'); if (Array.isArray(saved)) this.done = [...new Set(saved.filter(id => this.allProblems.includes(id)))] } catch (_) { this.storageError = true }
    this.onStorage = e => { if (e.key !== 'bertking-algorithm-progress-v1') return; try { const value = JSON.parse(e.newValue || '[]'); if (Array.isArray(value)) this.done = [...new Set(value.filter(id => this.allProblems.includes(id)))] } catch (_) {} }
    window.addEventListener('storage', this.onStorage)
  },
  beforeDestroy() { window.removeEventListener('storage', this.onStorage) },
  watch: { '$route.path'() { this.query = ''; this.onlyStars = false; this.onlyTodo = false; this.$nextTick(() => { if (this.$refs.heading) this.$refs.heading.focus() }) } },
  methods: {
    path(g) { return '/interview/map/' + g.id + '/' },
    matches(g) { const q = this.query.trim().toLowerCase(); return `${g.title} ${g.signal} ${g.problems.map(p => `${p.id} ${p.title}`).join(' ')}`.toLowerCase().includes(q) },
    completed(g) { return g.problems.filter(p => this.done.includes(p.id)).length },
    mothers(g) { return g.problems.filter(p => p.star).slice(0, 2).map(p => p.id).join(' / ') },
    position(g) { return { x: 20 + g.stage * 226, y: 100 + groups.filter(n => n.stage === g.stage).indexOf(g) * 110 } },
    nodeStyle(g) { const p = this.position(g); return { left: p.x + 'px', top: p.y + 'px' } },
    edgePath(edge) { const a = this.position(groups.find(g => g.id === edge[0])); const b = this.position(groups.find(g => g.id === edge[1])); if (a.x === b.x) return `M ${a.x + 98} ${a.y + 92} L ${b.x + 98} ${b.y}`; return `M ${a.x + 196} ${a.y + 46} H ${a.x + 211} V ${b.y + 46} H ${b.x}` },
    toggle(id, checked) { this.done = this.done.filter(n => n !== id); if (checked) this.done.push(id); try { localStorage.setItem('bertking-algorithm-progress-v1', JSON.stringify(this.done)); this.storageError = false } catch (_) { this.storageError = true } }
  }
}
</script>
<style scoped>
.atlas-solutions{margin-top:36px}.atlas-solutions>p,.atlas-solutions details>p{line-height:1.8;color:var(--muted);font-size:16px}.atlas-solutions details{border:1px solid var(--line);border-radius:10px;padding:18px;margin:14px 0;background:var(--surface)}.atlas-solutions summary{font-size:17px;font-weight:600;cursor:pointer;line-height:1.8}.atlas-solutions pre{overflow:auto;background:var(--bg);padding:20px;font-size:15px;line-height:1.7;border-radius:8px}.atlas-solutions button{padding:12px 18px;border:1px solid var(--line);border-radius:8px;background:var(--soft);color:var(--ink);font:inherit;cursor:pointer}

.algorithm-page{max-width:1200px;margin:0 auto;padding:64px 28px;color:var(--ink)}.algorithm-header{max-width:800px}.algorithm-header h1{font-size:clamp(2.5rem,5vw,4rem);letter-spacing:-.05em;margin:18px 0}.algorithm-header>p{font-size:1.125rem;line-height:1.8;color:var(--muted)}.atlas-stats{display:flex;gap:30px;flex-wrap:wrap;margin:26px 0}.atlas-stats strong{font-size:1.6rem;color:var(--accent);margin-right:6px}.algorithm-page .atlas-small{font-size:.875rem;color:var(--muted);line-height:1.8}.atlas-controls{display:flex;align-items:end;gap:24px;flex-wrap:wrap;margin:32px 0 14px}.atlas-search{display:grid;gap:8px;flex:1;min-width:220px;font-size:.875rem}.atlas-search input{font:inherit;font-size:1rem;padding:13px 16px;background:var(--surface);color:var(--ink);border:1px solid var(--line);border-radius:8px;width:100%;box-sizing:border-box}.atlas-switch{display:flex;border:1px solid var(--line);border-radius:8px;overflow:hidden}.atlas-switch button{background:var(--surface);color:var(--ink);font:inherit;font-size:.875rem;border:0;padding:14px 18px;cursor:pointer}.atlas-switch button[aria-pressed=true]{background:var(--accent);color:var(--bg)}.atlas-scroll{overflow:auto;border:1px solid var(--line);border-radius:16px;background:var(--surface);margin-top:20px;background-image:radial-gradient(var(--line) 1px,transparent 1px);background-size:20px 20px}.atlas-canvas{position:relative;min-width:1140px;height:660px}.atlas-lines{position:absolute;inset:0;pointer-events:none}.atlas-lines path{fill:none;stroke:var(--accent);stroke-width:1.5;opacity:.45}.atlas-stage{position:absolute;top:26px;width:196px}.atlas-stage>span{font-size:.875rem;color:var(--accent)}.atlas-stage h2{font-size:1.125rem;margin:8px 0}.atlas-node{box-sizing:border-box;position:absolute;width:196px;height:92px;display:flex;flex-direction:column;padding:12px 14px;background:var(--bg);border:1px solid var(--line);border-radius:10px;color:var(--ink);text-decoration:none;transition:transform .15s,border-color .15s}.atlas-node:hover,.atlas-node:focus-visible{border-color:var(--accent);transform:translateY(-3px)}.atlas-node.dimmed{opacity:.3}.node-top,.node-bottom{display:flex;justify-content:space-between;font-size:.75rem;color:var(--muted);gap:4px}.atlas-node strong{font-size:1rem;margin:6px 0}.node-bottom{font-size:.75rem}.node-bottom>span{color:var(--accent);flex-shrink:0}.node-progress{position:absolute;bottom:0;left:9px;right:9px;height:3px;overflow:hidden}.node-progress>span{display:block;height:100%;background:var(--accent)}.atlas-guide{margin:44px 0;padding:28px;background:var(--surface);border:1px solid var(--line);border-radius:12px}.algorithm-page h2{font-size:1.4rem}.algorithm-page ol{padding-left:24px;line-height:2}.atlas-card-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:16px}.atlas-list-card{padding:22px;border:1px solid var(--line);border-radius:12px;background:var(--surface);color:var(--ink);text-decoration:none}.atlas-list-card:hover{border-color:var(--accent)}.atlas-list-card h3{margin:0 0 10px}.atlas-list-card p{font-size:1rem;line-height:1.7;color:var(--muted)}.atlas-list-card>span{font-size:.875rem;color:var(--accent)}.atlas-list>section{margin:32px 0}.atlas-breadcrumb{display:flex;gap:12px;flex-wrap:wrap;margin:30px 0;font-size:.875rem}.algorithm-page a{color:var(--accent)}.atlas-method{display:grid;grid-template-columns:1fr 1fr;gap:20px}.atlas-method>section{border:1px solid var(--line);background:var(--surface);padding:24px;border-radius:12px}.atlas-method h2{margin:12px 0}.atlas-method p{line-height:1.9;margin-bottom:0}.atlas-check{display:flex;gap:8px;align-items:center;padding-bottom:14px;font-size:.875rem}.atlas-check input,.problem-done input{width:20px;height:20px;accent-color:var(--accent)}.atlas-detail-heading{display:flex;gap:20px;align-items:center;justify-content:space-between;margin-top:38px}.atlas-detail-heading>span{color:var(--muted);font-size:.875rem}.atlas-problems{list-style:none;padding:0;border-top:1px solid var(--line)}.atlas-problems>li{display:flex;align-items:start;gap:16px;padding:22px 4px;border-bottom:1px solid var(--line)}.problem-done{padding-top:2px;cursor:pointer}.problem-title{display:flex;align-items:center;gap:12px;flex-wrap:wrap;font-size:1.0625rem;font-weight:600}.problem-title a{text-decoration:none}.problem-title a:hover{text-decoration:underline}.atlas-problems p{margin:9px 0 0;color:var(--muted);font-size:.9375rem;line-height:1.7}.mother-badge{font-size:.8125rem;padding:4px 8px;border-radius:5px;background:var(--soft);white-space:nowrap}.solved .problem-title a{color:var(--muted)}.atlas-review{padding:22px;border:1px solid var(--line);border-radius:10px;margin:32px 0}.atlas-review summary{cursor:pointer;font-weight:600;line-height:1.8}.atlas-next{display:flex;gap:20px;justify-content:space-between;flex-wrap:wrap;margin:30px 0}.atlas-note-link{display:inline-block;margin-bottom:20px}.atlas-footnote{margin-top:40px;border-top:1px solid var(--line);padding-top:18px;color:var(--muted);font-size:.875rem;line-height:1.8}.atlas-empty{padding:28px;text-align:center;color:var(--muted)}.algorithm-page :focus-visible{outline:3px solid var(--accent);outline-offset:4px}.algorithm-page h1:focus{outline:none}@media(max-width:650px){.algorithm-page{padding:32px 18px}.atlas-method{grid-template-columns:1fr}.atlas-controls{gap:14px}.atlas-stats{gap:18px}.atlas-detail-heading{align-items:start;flex-direction:column;gap:0}.atlas-problems>li{gap:10px}.atlas-guide{padding:20px}.atlas-switch{width:100%}.atlas-switch button{flex:1}.atlas-check{padding-bottom:0}}@media(prefers-reduced-motion:reduce){.atlas-node{transition:none}}
</style>
