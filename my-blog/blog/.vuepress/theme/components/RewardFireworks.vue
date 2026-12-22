<template>
  <div class="reward-fireworks" aria-hidden="true">
    <div v-for="(burst, i) in bursts" :key="i" class="firework-burst" :style="{ left: burst.x + '%', top: burst.y + '%' }">
      <span class="firework-rocket" :style="{ '--launch-delay': Math.max(0, burst.delay - .5) + 's', '--rocket-color': burst.colors[0] }"></span>
      <span class="firework-ring" :style="{ '--delay': burst.delay + 's', '--spark-color': burst.colors[0] }"></span>
      <span v-for="spark in burst.sparks" :key="spark.id" class="firework-spark" :style="spark.style"><i></i></span>
    </div>
    <div class="flower-shower">
      <span v-for="n in flowers" :key="n" class="earned-flower" :style="flowerStyle(n)">🌺</span>
    </div>
    <span class="still-celebration">✦ 🌺 ✧ 🌺 ✦</span>
  </div>
</template>
<script>
export default {
  props: { flowers: { type: Number, default: 1 } },
  data() {
    const definitions = [
      { x: 18, y: 23, delay: .35, colors: ['#ffad29', '#ed6b45', '#eb4e73'] },
      { x: 81, y: 21, delay: .85, colors: ['#eb4b83', '#e46baf', '#ffb429'] },
      { x: 48, y: 13, delay: 1.4, colors: ['#ffb52a', '#ee6b43', '#f18a3d'] },
      { x: 13, y: 45, delay: 2.25, colors: ['#43a7dd', '#5d9ee7', '#ac7cdb'] },
      { x: 87, y: 43, delay: 2.8, colors: ['#ffad29', '#f28638', '#ef5b68'] },
      { x: 65, y: 17, delay: 3.35, colors: ['#f05a9a', '#de5c8a', '#ffba35'] },
    ]
    return {
      bursts: definitions.map((burst, group) => ({
        ...burst,
        sparks: Array.from({ length: 30 }, (_, id) => {
          const angle = id / 30 * Math.PI * 2
          const distance = 80 + (id % 3) * 30
          return { id, style: {
            '--dx': Math.cos(angle) * distance + 'px',
            '--dy': Math.sin(angle) * distance + 28 + 'px',
            '--angle': angle + 'rad',
            '--delay': burst.delay + (id % 2) * .035 + 's',
            '--duration': 1.45 + ((id + group) % 4) * .1 + 's',
            '--spark-color': burst.colors[id % burst.colors.length],
          } }
        }),
      })),
    }
  },
  methods: {
    flowerStyle(n) {
      return { '--flower-x': ((n - (this.flowers + 1) / 2) * 76) + 'px', '--flower-turn': (n % 2 ? -18 : 18) + 'deg', '--flower-delay': (1.15 + n * .2) + 's' }
    },
  },
}
</script>
<style scoped>
.reward-fireworks { position:absolute;inset:0;z-index:2;pointer-events:none;overflow:hidden;contain:layout paint; }
.firework-burst { position:absolute;width:0;height:0; }
.firework-spark { position:absolute;left:0;top:0;display:block;opacity:0;animation:reward-spark var(--duration) cubic-bezier(.14,.5,.3,1) var(--delay) both; }
.firework-spark i { display:block;width:20px;height:5px;border-radius:50%;background:var(--spark-color);box-shadow:0 0 8px var(--spark-color);transform:rotate(var(--angle)); }
.firework-ring { position:absolute;left:-12px;top:-12px;width:24px;height:24px;border:1px solid var(--spark-color);border-radius:50%;opacity:0;animation:reward-ring 1s ease-out var(--delay) both; }
.firework-rocket { position:absolute;left:-1px;top:0;width:3px;height:25px;border-radius:50%;background:linear-gradient(transparent,var(--rocket-color));opacity:0;animation:reward-launch .5s ease-in var(--launch-delay) both; }
.flower-shower { position:absolute;left:50%;top:60%; }
.earned-flower { position:absolute;font-size:52px;opacity:0;filter:drop-shadow(0 5px 12px #533f2533);animation:reward-flower 2.2s cubic-bezier(.25,.65,.3,1) var(--flower-delay) both; }
.still-celebration { display:none; }
@keyframes reward-launch { 0% { transform:translateY(180px) scaleY(1);opacity:0; } 25% { opacity:.85; } 90% { opacity:.9; } 100% { transform:translateY(0) scaleY(.3);opacity:0; } }
@keyframes reward-spark { 0% { transform:translate(0,0) scale(.15);opacity:0; } 12% { opacity:1; } 70% { opacity:1; } 100% { transform:translate(var(--dx),var(--dy)) scale(.7);opacity:0; } }
@keyframes reward-ring { 0% { transform:scale(.3);opacity:0; } 15% { opacity:.8; } 100% { transform:scale(5);opacity:0; } }
@keyframes reward-flower { 0% { transform:translate(-50%,40px) scale(.2) rotate(0);opacity:0; } 20% { opacity:1; } 40% { transform:translate(calc(-50% + var(--flower-x)),-85px) scale(1.2) rotate(var(--flower-turn));opacity:1; } 75% { opacity:1; } 100% { transform:translate(calc(-50% + var(--flower-x)),25px) scale(.55) rotate(0);opacity:0; } }
@media(max-width:760px) { .firework-burst { scale:.65; }.earned-flower { font-size:42px; } }
@media(prefers-reduced-motion:reduce) { .firework-burst,.flower-shower { display:none; }.still-celebration { display:block;position:absolute;top:12%;width:100%;text-align:center;font-size:30px;color:#efab4b; } }
</style>
