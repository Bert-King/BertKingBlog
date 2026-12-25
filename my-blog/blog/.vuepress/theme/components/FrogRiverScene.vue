<template>
  <div class="frog-pond" :class="{ 'frog-pond-preview': !interactive, 'frog-pond-paused': paused }">
    <div ref="host" class="frog-pond-canvas" aria-hidden="true"></div>
    <div v-if="unavailable" class="frog-pond-fallback" aria-hidden="true"><span>🐸</span><i v-for="n in 6" :key="n" :style="{ left: n * 14 + '%', top: (n % 2 ? 48 : 60) + '%' }"></i></div>
    <div class="frog-pond-label"><i></i>{{ t('小青蛙的荷塘冒险', 'LITTLE FROG’S POND') }}<span>{{ t('跳一跳，和字母朋友见个面！', 'Hop over and meet your letter friends!') }}</span></div>
    <div v-if="locked && interactive" :key="correct" class="frog-pond-cheer">{{ t(['跳得真棒！✨','稳稳落地！🌼','你找到啦！⭐','继续探险！🌈'][correct % 4], ['Great hop! ✨','A perfect landing! 🌼','You found it! ⭐','Keep exploring! 🌈'][correct % 4]) }}</div>
    <div class="frog-pad-buttons">
      <button v-for="(letter, i) in letters" v-show="anchors[i] && anchors[i].visible" :key="segment + '-' + i" class="pond-letter-pad" :class="{ 'pond-pad-next': i === currentPad, 'pond-pad-passed': i < currentPad }" :style="padStyle(i)" :disabled="!interactive || locked || paused || !ready" :aria-label="t('荷叶 ', 'Lily pad ') + letter" :aria-current="i === currentPad ? 'step' : null" @click="$emit('answer', letter)"><span>{{ letter }}</span></button>
    </div>
    <span v-if="!ready" class="frog-pond-loading">{{ t('小青蛙正在来到荷塘…', 'Getting the pond ready…') }}</span>
    <small class="frog-pond-note">{{ unavailable ? t('轻量画面模式', 'Lightweight view') : t('点荷叶跳一跳 · 点水面看水花', 'TAP A LILY PAD TO HOP · TAP WATER TO SPLASH') }}</small>
  </div>
</template>
<script>
export default {
  inject: { blogPreferences: { default: null } },
  props: {
    letters: { type: Array, default: () => ['A', 'B', 'C', 'D'] },
    correct: { type: Number, default: 0 }, segment: { type: Number, default: 0 },
    currentPad: { type: Number, default: 0 }, locked: { type: Boolean, default: false },
    paused: { type: Boolean, default: false }, interactive: { type: Boolean, default: true },
  },
  data: () => ({ ready: false, unavailable: false, anchors: [] }),
  watch: {
    correct(value) { if (this.pond) this.pond.hop(value) },
    segment() { if (this.pond) this.pond.setSection(this.segment, this.currentPad) },
    currentPad() { if (this.pond) this.pond.setSection(this.segment, this.currentPad) },
    paused(value) { if (this.pond) this.pond.setPaused(value) },
  },
  async mounted() {
    this.disposed = false
    try {
      const { createFrogPond } = await import(/* webpackChunkName: "frog-pond-3d" */ './frog-pond-scene')
      if (this.disposed) return
      this.pond = createFrogPond(this.$refs.host, positions => {
        if (positions.some((p, i) => !this.anchors[i] || Math.abs(p.x - this.anchors[i].x) > .12 || Math.abs(p.y - this.anchors[i].y) > .12 || p.visible !== this.anchors[i].visible)) this.anchors = positions
      })
      this.pond.setSection(this.segment, this.currentPad); this.pond.seek(this.correct); this.pond.setPaused(this.paused)
    } catch (_) {
      this.unavailable = true
      this.anchors = [0,1,2,3].map(i => ({ x: 21 + i * 21, y: i % 2 ? 59 : 48, visible: true }))
    }
    if (!this.disposed) this.ready = true
  },
  beforeDestroy() { this.disposed = true; if (this.pond) this.pond.dispose() },
  methods: {
    t(zh, en) { return this.blogPreferences && this.blogPreferences.lang === 'en' ? en : zh },
    padStyle(i) { const p = this.anchors[i] || { x: 0, y: 0 }; return { left: p.x + '%', top: p.y + '%' } },
  },
}
</script>
<style>
.frog-pond{position:relative;height:470px;overflow:hidden;border-radius:18px;background:linear-gradient(#e9e4d9,#c3ccd0 50%,#9aaeb4);isolation:isolate}.frog-pond-canvas{position:absolute;inset:0}.frog-pond-canvas canvas{display:block;width:100%;height:100%}.frog-pond:after{content:'';position:absolute;inset:0;pointer-events:none;box-shadow:inset 0 0 55px #e6dfd11a}.frog-pond-label{position:absolute;top:22px;left:24px;right:20px;color:#ffffff;font-size:12px;text-shadow:0 1px 5px #276c7766;letter-spacing:3px;pointer-events:none}.frog-pond-label>i{display:inline-block;width:5px;height:5px;background:#e1efae;border-radius:50%;vertical-align:middle;margin-right:9px}.frog-pond-label>span{display:block;font-size:10px;letter-spacing:1px;margin:9px 0 0 14px;opacity:.75}.pond-letter-pad{position:absolute;transform:translate(-50%,-50%);width:64px;height:54px;display:grid;place-items:center;border:0;border-radius:50%;background:transparent;color:#f6f2c9;font:bold 30px/1 Arial,sans-serif;text-shadow:0 2px 3px #153f2f;cursor:pointer;z-index:2;touch-action:manipulation}.pond-letter-pad>span{transform:scaleY(.85)}.pond-letter-pad.pond-pad-next{color:#fff5b5;background:#fff0a314;outline:1px solid #fff1ac77;box-shadow:0 0 20px #fff6b533}.pond-letter-pad.pond-pad-passed{color:#b9d8a5;opacity:.45}.pond-letter-pad:disabled{cursor:default}.pond-letter-pad:focus-visible{outline:3px solid #fff0ad;outline-offset:4px}.frog-pond-preview .pond-letter-pad{pointer-events:none;opacity:.65}.frog-pond-preview{height:330px;margin-bottom:24px}.frog-pond-note{position:absolute;bottom:18px;left:20px;right:20px;text-align:center;color:#e6f0d1bb;font-size:9px;letter-spacing:1.3px;pointer-events:none;text-shadow:0 1px 8px #123e39}.frog-pond-loading{position:absolute;inset:0;display:grid;place-items:center;color:#eff6df;font-size:13px;background:#285b5770}.frog-pond-fallback{position:absolute;inset:0;background:repeating-radial-gradient(ellipse at 30% 60%,#6ca9a522 0 2px,transparent 3px 20px),linear-gradient(125deg,#7eaa94,#306e68)}.frog-pond-fallback>span{position:absolute;left:4%;top:53%;font-size:40px}.frog-pond-fallback>i{position:absolute;width:55px;height:30px;border-radius:50%;background:#72a34f;box-shadow:2px 5px 0 #153d3533}.arcade-expanded .frog-pond{height:max(470px,60vh)}.arcade-expanded .frog-pond-preview{height:330px}@media(max-width:760px){.frog-pond{height:430px;border-radius:14px}.frog-pond-preview{height:290px;margin-bottom:20px}.frog-pond-label{top:18px;left:18px;font-size:10px;letter-spacing:2px}.frog-pond-label>span{font-size:8px}.pond-letter-pad{width:48px;height:46px;font-size:25px}.frog-pond-note{font-size:7px;letter-spacing:1px;bottom:14px}.arcade-expanded .frog-pond{height:max(430px,60vh)}.arcade-expanded .frog-pond-preview{height:290px}}

.frog-pond-cheer{position:absolute;left:50%;top:22%;transform:translateX(-50%);padding:10px 20px;border:2px solid #fff9;border-radius:30px;background:#fff9deed;color:#408b59;font-size:17px;font-weight:700;box-shadow:0 8px 25px #338b7330;z-index:3;pointer-events:none;animation:pond-cheer .6s ease-out both;white-space:nowrap}@keyframes pond-cheer{0%{opacity:0;translate:0 12px;scale:.75}30%,75%{opacity:1;scale:1.05}100%{opacity:0;translate:0 -20px;scale:1}}@media(max-width:760px){.frog-pond-cheer{font-size:14px;padding:8px 14px}}@media(prefers-reduced-motion:reduce){.frog-pond-cheer{animation:none}}
</style>

<style>
.frog-pond-label{color:#657361;text-shadow:0 1px 3px #fff9}.frog-pond-label>i{background:#97a67e}.frog-pond-note{color:#586b62bf;text-shadow:0 1px 3px #ffffff77}.pond-letter-pad{color:#fff8df;text-shadow:0 2px 3px #4c6249}.pond-letter-pad.pond-pad-next{color:#fff8df;background:#ffefc00e;outline-color:#fff1c099;box-shadow:0 0 15px #fff6d51a}.frog-pond-cheer{background:#fff8e8ed;color:#7b8867;border-color:#fff9;box-shadow:0 6px 18px #8b917520}.frog-pond-fallback{background:repeating-radial-gradient(ellipse at 30% 60%,#c2c9c422 0 2px,transparent 3px 20px),linear-gradient(125deg,#bac6c5,#94a9ad)}.frog-pond-fallback>i{background:#acb58a;box-shadow:2px 5px 0 #66776225}
</style>
