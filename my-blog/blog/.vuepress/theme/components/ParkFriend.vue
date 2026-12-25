<template>
  <svg class="park-friend-art" :class="{ 'friend-is-happy': happy }" viewBox="0 0 200 220" aria-hidden="true">
    <defs><radialGradient :id="paintId"><stop offset="0" :stop-color="light"/><stop offset="1" :stop-color="fur"/></radialGradient></defs>
    <ellipse cx="100" cy="205" rx="58" ry="9" fill="#927b5b" opacity=".11"/>
    <g class="friend-body-group">
      <ellipse cx="100" cy="160" rx="47" ry="46" :fill="fur"/>
      <ellipse cx="100" cy="167" rx="29" ry="32" fill="#fff0d8" opacity=".83"/>
      <ellipse cx="68" cy="196" rx="23" ry="12" :fill="fur"/><ellipse cx="132" cy="196" rx="23" ry="12" :fill="fur"/>
      <g class="friend-left-arm"><ellipse cx="51" cy="157" rx="14" ry="27" :fill="fur" transform="rotate(24 51 157)"/></g>
      <g class="friend-wave-arm"><ellipse cx="149" cy="155" rx="14" ry="27" :fill="fur" transform="rotate(-24 149 155)"/></g>
      <g v-if="kind === 'bunny'"><ellipse cx="67" cy="48" rx="17" ry="45" :fill="fur" transform="rotate(-9 67 48)"/><ellipse cx="132" cy="48" rx="17" ry="45" :fill="fur" transform="rotate(9 132 48)"/><ellipse cx="67" cy="47" rx="8" ry="31" fill="#e8b5af" transform="rotate(-9 67 47)"/><ellipse cx="132" cy="47" rx="8" ry="31" fill="#e8b5af" transform="rotate(9 132 47)"/></g>
      <g v-else-if="kind === 'cat'"><path d="M49 85L40 28Q64 31 82 59M118 59Q141 31 162 28L153 85" :fill="fur"/><path d="M51 64L48 44L68 61M132 61L153 44L150 65" fill="#deb2a1"/></g>
      <g v-else><circle cx="57" cy="64" r="24" :fill="fur"/><circle cx="143" cy="64" r="24" :fill="fur"/><circle cx="57" cy="64" r="13" fill="#c69c83"/><circle cx="143" cy="64" r="13" fill="#c69c83"/></g>
      <ellipse cx="100" cy="105" rx="63" ry="55" :fill="'url(#' + paintId + ')'"/>
      <ellipse cx="100" cy="125" rx="25" ry="20" fill="#fff0db" opacity=".85"/>
      <ellipse cx="62" cy="119" rx="10" ry="6" fill="#e4a99e" opacity=".75"/><ellipse cx="138" cy="119" rx="10" ry="6" fill="#e4a99e" opacity=".75"/>
      <g class="friend-eyes"><ellipse cx="77" cy="101" rx="5" ry="7" fill="#66513d"/><ellipse cx="123" cy="101" rx="5" ry="7" fill="#66513d"/><circle cx="78" cy="99" r="1.6" fill="#fff8e9"/><circle cx="124" cy="99" r="1.6" fill="#fff8e9"/></g>
      <path d="M94 117Q100 113 106 117Q106 123 100 124Q94 123 94 117" fill="#a67a65"/>
      <path d="M89 129Q100 140 111 129" fill="none" stroke="#9c775d" stroke-width="3" stroke-linecap="round"/>
      <g v-if="kind === 'cat'" stroke="#b79568" stroke-width="2" stroke-linecap="round"><path d="M48 110L34 106M49 118L34 120M151 110L165 106M150 118L166 120"/></g>
    </g>
  </svg>
</template>
<script>
export default {
 props:{kind:{type:String,default:'bear'},identity:{type:String,default:'friend'},happy:Boolean},
 computed:{paintId(){return 'park-friend-'+this.identity},fur(){return this.kind==='bunny'?'#e9dac1':this.kind==='cat'?'#e4c28c':'#c8a589'},light(){return this.kind==='bunny'?'#fff5e4':this.kind==='cat'?'#f7dfab':'#e6c8a6'}},
}
</script>
<style>
.park-friend-art{display:block;width:100%;height:auto;overflow:visible}.friend-body-group{transform-origin:100px 195px;animation:park-friend-breathe 3s ease-in-out infinite}.friend-is-happy .friend-body-group{animation:park-friend-bounce .7s ease-in-out infinite alternate}.friend-is-happy .friend-wave-arm{transform-origin:143px 145px;animation:park-friend-wave .55s ease-in-out infinite alternate}.friend-eyes{transform-origin:100px 101px;animation:park-friend-blink 6s infinite}@keyframes park-friend-breathe{50%{transform:translateY(-3px)}}@keyframes park-friend-bounce{to{transform:translateY(-9px) rotate(-3deg)}}@keyframes park-friend-wave{to{transform:rotate(-35deg)}}@keyframes park-friend-blink{0%,45%,49%,100%{scale:1 1}47%{scale:1 .1}}@media(prefers-reduced-motion:reduce){.park-friend-art *{animation:none!important}}
</style>
