<template>
 <svg class="park-play-icon" viewBox="0 0 100 100" aria-hidden="true">
  <g v-if="kind==='strawberry'"><path d="M19 43Q21 25 50 30Q79 25 81 43Q78 67 54 88Q50 92 46 88Q22 67 19 43" fill="#d9938e"/><path d="M50 33L28 22L35 39L18 38L36 49L50 39L64 49L82 38L64 39L72 22Z" fill="#9aaf7d"/><path d="M51 34Q48 20 57 13" fill="none" stroke="#91a26f" stroke-width="6" stroke-linecap="round"/><g fill="#f5dcba"><ellipse v-for="(p,i) in [[31,51],[49,53],[68,51],[40,66],[59,66],[50,79]]" :key="i" :cx="p[0]" :cy="p[1]" rx="2" ry="3"/></g></g>
  <g v-else-if="kind==='blueberry'"><circle cx="50" cy="53" r="33" fill="#9cabc4"/><circle cx="39" cy="43" r="20" fill="#afbbcf" opacity=".5"/><path d="M50 27L55 35L65 34L60 43L66 50L54 48L50 56L45 48L34 50L40 43L35 34L45 35Z" fill="#7588a7"/></g>
  <g v-else-if="kind==='banana'"><path d="M22 22Q20 65 62 72Q79 74 88 54Q78 91 48 88Q8 80 12 42Q13 30 22 22" fill="#e8ce8c"/><path d="M22 26Q23 64 60 73" fill="none" stroke="#f3e1ad" stroke-width="8" stroke-linecap="round"/><path d="M20 24L23 13M86 55L88 48" stroke="#a99468" stroke-width="6" stroke-linecap="round"/></g>
  <g v-else-if="kind==='water'"><path d="M28 37L65 34L77 77Q57 88 35 80Z" fill="#a5bdc6"/><path d="M66 38Q91 29 88 51Q87 65 73 65" fill="none" stroke="#a5bdc6" stroke-width="8"/><path d="M32 49L11 31L8 39L34 65" fill="#8eaab5"/><path d="M37 33Q35 12 58 14Q71 17 68 32" fill="none" stroke="#8eaab5" stroke-width="6"/><path d="M7 47Q2 55 5 58Q11 60 12 55Z" fill="#b5d1d6"/></g>
  <g v-else-if="kind==='sun'"><g stroke="#d6b275" stroke-width="5" stroke-linecap="round"><path d="M50 8V17M50 83V92M8 50H17M83 50H92M20 20L27 27M73 73L80 80M20 80L27 73M73 27L80 20"/></g><circle cx="50" cy="50" r="25" fill="#efd59c"/><circle cx="42" cy="48" r="2.5" fill="#9f8158"/><circle cx="58" cy="48" r="2.5" fill="#9f8158"/><path d="M43 58Q50 65 57 58" stroke="#b18e60" stroke-width="3" fill="none" stroke-linecap="round"/></g>
  <g v-else-if="kind==='seed'"><path d="M50 83V43" fill="none" stroke="#96ad7d" stroke-width="6" stroke-linecap="round"/><path d="M49 61Q13 63 19 29Q48 28 49 61" fill="#b0bf91"/><path d="M52 48Q52 16 83 19Q87 48 52 48" fill="#a0b486"/><ellipse cx="50" cy="87" rx="23" ry="7" fill="#d9c9a6"/></g>
  <g v-else-if="kind==='flower'"><path d="M50 91V52" stroke="#a4b88a" stroke-width="6"/><path d="M49 77Q26 80 25 62Q47 59 49 77" fill="#afbf94"/><g :fill="color"><ellipse v-for="n in 8" :key="n" cx="50" cy="27" rx="11" ry="22" :transform="'rotate('+(n*45)+' 50 44)'"/></g><circle cx="50" cy="44" r="13" fill="#e8ca8a"/></g>
  <g v-else-if="kind==='cake'"><ellipse cx="50" cy="83" rx="40" ry="7" fill="#e4d1b3"/><path d="M16 40V70Q20 84 50 84Q80 84 84 70V40Z" fill="#d9b492"/><path d="M16 53Q50 68 84 53V63Q50 78 16 63Z" fill="#f3d9c5"/><ellipse cx="50" cy="40" rx="34" ry="17" fill="#fff0d6"/><path d="M39 34Q32 22 40 15Q50 10 57 18Q63 26 54 37Q47 44 39 34" fill="#d79991"/><path d="M38 21L37 12L45 16L49 9L53 16L61 13L58 23L49 19Z" fill="#a6b88b"/><circle cx="40" cy="65" r="2" fill="#ab8560"/><circle cx="60" cy="65" r="2" fill="#ab8560"/><path d="M44 72Q50 78 56 72" stroke="#b18d68" stroke-width="2" fill="none" stroke-linecap="round"/></g>
  <g v-else-if="kind==='parcel'"><rect x="13" y="24" width="74" height="62" rx="10" fill="#d6bc98"/><path d="M13 41H87M46 25V86" stroke="#e9d6b9" stroke-width="8"/><rect x="54" y="49" width="25" height="24" rx="5" fill="#fff3de"/></g>
  <g v-else-if="kind==='circle'"><circle cx="50" cy="50" r="31" :fill="color"/></g>
  <g v-else-if="kind==='triangle'"><path d="M50 13L89 82Q90 88 83 88H17Q10 88 13 80L45 17Q49 10 50 13" :fill="color"/></g>
  <g v-else-if="kind==='square'"><rect x="18" y="18" width="64" height="64" rx="12" :fill="color"/></g>
 </svg>
</template>
<script>
export default{props:{kind:{type:String,default:'seed'},color:{type:String,default:'#dfb4bd'}}}
</script>
<style>.park-play-icon{width:100%;height:100%;display:block;overflow:visible}</style>
