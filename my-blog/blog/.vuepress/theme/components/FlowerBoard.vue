<template>
  <section class="flower-board" :class="{ compact }" :aria-label="t('小红花荣誉榜', 'Red flower honors')">
    <div class="flower-board-heading"><span aria-hidden="true">🌺</span><div><h2>{{ t('小红花荣誉榜', 'Red flower honors') }}</h2><p>{{ t('每一次坚持，都值得一朵小红花。', 'Every little effort deserves to bloom.') }}</p></div></div>
    <ol v-if="players.length" class="flower-ranking">
      <li v-for="(player, i) in players.slice(0, compact ? 5 : 10)" :key="player.name">
        <b class="flower-place">{{ i + 1 }}</b><div><strong>{{ player.name }}</strong><small>{{ player.wins }} {{ t('次通关', 'adventures completed') }}</small></div><span class="flower-count">🌺 <b>{{ player.flowers }}</b><small>{{ t('朵', 'flowers') }}</small></span>
      </li>
    </ol>
    <p v-else class="flower-empty">{{ t('第一朵小红花，等你来领取！', 'Your first flower is waiting for you!') }}</p>
    <p v-if="!saved" class="flower-save-warning" role="status">{{ t('当前浏览器无法保存，小红花暂时只在本次打开期间有效。', 'Storage is unavailable. Flowers last for this visit only.') }}</p>
    <p class="flower-local-note">{{ t('本机昵称榜 · 按累计小红花排序', 'This browser’s players · ranked by total flowers') }}</p>
    <details v-if="!compact"><summary>{{ t('小红花怎么算？', 'How do flowers work?') }}</summary><p>{{ t('哆啦美字母漫步：通关得 1 朵；错误不超过 2 次再得 1 朵；零错误再得 1 朵。每局最多 3 朵，未通关不计，已有小红花不会扣除。同花数时依次比较通关数、累计错误次数。', 'Dorami: 1 flower for finishing, +1 for at most 2 mistakes, +1 for no mistakes. Up to 3 per round. Unfinished rounds earn none; existing flowers are never deducted. Ties use completions, then fewer total mistakes.') }}</p><p>{{ t('目前只统计哆啦美游戏。成绩保存在当前浏览器，不会同步到其他设备；清理网站数据会丢失记录。', 'Currently counts Dorami only. Saved in this browser without device sync. Clearing site data removes the records.') }}</p></details>
    <router-link class="flower-play-link" to="/kids/robot/">{{ t('去探险，赢小红花', 'Play and earn flowers') }} ↗</router-link>
  </section>
</template>
<script>
import { EVENT, KEY, loadFlowers, rankedPlayers } from './flower-rewards'
export default {
  props: { compact: Boolean },
  inject: { blogPreferences: { default: null } },
  data: () => ({ players: [], saved: true }),
  mounted() { this.refresh(); window.addEventListener(EVENT, this.refresh); window.addEventListener('storage', this.onStorage) },
  beforeDestroy() { window.removeEventListener(EVENT, this.refresh); window.removeEventListener('storage', this.onStorage) },
  methods: {
    t(zh, en) { return this.blogPreferences && this.blogPreferences.lang === 'en' ? en : zh },
    refresh() { const result = loadFlowers(); this.players = rankedPlayers(result.data); this.saved = result.saved },
    onStorage(e) { if (e.key === KEY || e.key === null) this.refresh() },
  },
}
</script>
<style scoped>
.flower-board { margin:24px 0;padding:24px;border:1px solid var(--line);border-radius:20px;background:var(--surface); }
.flower-board-heading { display:flex;gap:12px;align-items:center; }
.flower-board-heading > span { font-size:34px; }
.flower-board h2 { margin:0;font-size:21px; }
.flower-board-heading p,.flower-local-note,details p { font-size:12px;color:var(--muted);line-height:1.7; }
.flower-board-heading p { margin:6px 0; }
.flower-ranking { list-style:none;padding:0;margin:14px 0; }
.flower-ranking li { display:flex;align-items:center;gap:14px;padding:12px 0;border-bottom:1px solid var(--line); }
.flower-place { color:var(--muted);font:700 14px ui-monospace,monospace; }
.flower-ranking li:first-child .flower-place { color:#b16d24; }
.flower-ranking li > div { flex:1;min-width:0;overflow-wrap:anywhere; }
.flower-ranking strong { font-size:14px; }
.flower-ranking small { display:block;margin-top:4px;font-size:11px;color:var(--muted); }
.flower-count { white-space:nowrap;font-size:17px;color:var(--accent); }
.flower-count small { display:inline;margin-left:5px; }
.flower-empty { padding:14px 0;font-size:14px;color:var(--muted); }
.flower-board details { margin:12px 0; }.flower-board summary { cursor:pointer;font-size:12px; }
.flower-play-link { display:inline-block;margin-top:8px;color:var(--accent);font-size:13px; }
.flower-save-warning { color:#b34c3b;font-size:12px; }
.flower-board.compact { padding:20px;margin:0 0 24px; }.compact h2 { font-size:18px; }.compact .flower-board-heading > span { font-size:27px; }
@media(max-width:760px) { .flower-board { padding:18px; }.flower-board h2 { font-size:18px; } }
</style>
