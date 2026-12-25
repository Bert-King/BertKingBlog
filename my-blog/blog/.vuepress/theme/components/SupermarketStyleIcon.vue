<template>
 <svg viewBox="0 0 100 92" aria-hidden="true" class="market-style-icon">
  <template v-if="kind==='character'">
   <ellipse cx="50" cy="80" rx="31" ry="6" fill="#76634d" opacity=".08"/>
   <ellipse cx="50" cy="65" rx="21" ry="19" :fill="body"/><ellipse cx="50" cy="67" rx="14" ry="13" fill="#fffaf3"/>
   <template v-if="id==='rabbit'"><ellipse cx="36" cy="20" rx="8" ry="18" fill="#fffaf3" transform="rotate(-9 36 20)"/><ellipse cx="64" cy="20" rx="8" ry="18" fill="#fffaf3" transform="rotate(9 64 20)"/><ellipse cx="36" cy="18" rx="3.5" ry="12" fill="#efa9c1"/><ellipse cx="64" cy="18" rx="3.5" ry="12" fill="#efa9c1"/></template>
   <template v-else-if="id==='fox'"><path d="M25 34L26 8L43 25M57 25L74 8L76 35" :fill="body"/><path d="M30 26L30 16L37 27M63 27L70 16L70 28" fill="#ffe7d4"/></template>
   <template v-else-if="id!=='doraemon'"><circle cx="29" cy="24" r="10" :fill="id==='panda'?'#525368':body"/><circle cx="71" cy="24" r="10" :fill="id==='panda'?'#525368':body"/></template>
   <circle cx="50" cy="40" r="28" :fill="body"/>
   <template v-if="robot"><ellipse cx="50" cy="44" rx="23" ry="21" fill="#fffaf3"/><ellipse cx="43" cy="30" rx="7" ry="9" fill="#fffaf3"/><ellipse cx="57" cy="30" rx="7" ry="9" fill="#fffaf3"/><circle cx="46" cy="32" r="2.4" fill="#424354"/><circle cx="54" cy="32" r="2.4" fill="#424354"/><circle cx="50" cy="41" r="5" :fill="id==='dorami'?'#e99bb4':'#e95661'"/><path d="M50 46V52M37 50Q50 63 63 50" fill="none" stroke="#525368" stroke-width="1.7"/><path v-if="id==='doraemon'" d="M28 39L38 42M27 45L38 45M28 51L38 48M62 42L72 39M62 45L73 45M62 48L72 51" stroke="#525368" stroke-width="1.3"/><path d="M31 64H69" stroke="#e95661" stroke-width="5"/><circle cx="50" cy="66" r="5" fill="#efc04c"/><path v-if="id==='dorami'" d="M49 13Q30 -1 32 16Q34 23 49 16Q68 27 70 14Q70 0 51 13" fill="#e85e77"/><path d="M40 72Q50 85 60 72Z" fill="none" :stroke="id==='dorami'?'#e89aae':'#525368'" stroke-width="1.6"/></template>
   <template v-else><template v-if="id==='panda'"><ellipse cx="39" cy="40" rx="8" ry="10" fill="#525368" transform="rotate(18 39 40)"/><ellipse cx="61" cy="40" rx="8" ry="10" fill="#525368" transform="rotate(-18 61 40)"/></template><ellipse cx="50" cy="52" rx="15" ry="9" fill="#fffaf3"/><circle cx="39" cy="39" r="3" :fill="id==='panda'?'#fffaf3':'#525368'"/><circle cx="61" cy="39" r="3" :fill="id==='panda'?'#fffaf3':'#525368'"/><ellipse cx="50" cy="49" rx="4" ry="3" :fill="id==='rabbit'?'#ed9caf':'#525368'"/><path d="M50 52V55M43 54Q46 59 50 55Q54 59 57 54" fill="none" stroke="#725d50" stroke-width="1.4"/><ellipse cx="30" cy="47" rx="5" ry="3" fill="#efb3bf"/><ellipse cx="70" cy="47" rx="5" ry="3" fill="#efb3bf"/><path v-if="id!=='panda'" d="M31 64H69" stroke="#b4a4da" stroke-width="5"/></template>
   <ellipse cx="36" cy="80" rx="9" ry="5" :fill="robot?'#fffaf3':body"/><ellipse cx="64" cy="80" rx="9" ry="5" :fill="robot?'#fffaf3':body"/>
  </template>
  <template v-else>
   <ellipse cx="50" cy="81" rx="36" ry="5" fill="#76634d" opacity=".08"/>
   <path d="M18 32L25 68H77L84 32Z" :fill="color" stroke="#fffaf3" stroke-width="3"/>
   <path d="M16 30H84M26 39H76M28 48H74M30 57H72M34 33L39 66M50 33V66M66 33L61 66" fill="none" stroke="#fff8eb" stroke-width="2"/>
   <path d="M24 68L19 20H10" fill="none" :stroke="color" stroke-width="5" stroke-linecap="round"/><circle cx="33" cy="77" r="6" fill="#7b7f9b"/><circle cx="71" cy="77" r="6" fill="#7b7f9b"/>
   <path v-if="id==='bunny'" d="M35 32C9 -7 40 -2 44 30M55 30C60 -2 89 -6 68 32" fill="#fffaf3" stroke="#e9a3c1" stroke-width="3"/>
   <path v-if="id==='cat'" d="M31 32L32 13L46 30M55 29L70 13L71 32" :fill="color" stroke="#e7a1b3" stroke-width="3"/>
   <path v-if="id==='dino'" d="M28 31L35 17L42 31L49 16L56 31L64 17L72 31" fill="#efcd6a"/>
   <path v-if="id==='sprout'" d="M51 32V21C29 21 29 3 47 12L51 21C51 5 75 7 66 20Z" fill="#79ac61"/><circle v-if="id==='sprout'" cx="30" cy="48" r="7" fill="#eda8c7"/>
   <path v-if="id==='strawberry'" d="M25 32L41 26L43 16L51 26L64 18L63 28L78 32" fill="#7eae72"/>
   <path v-if="id==='cloud'" d="M28 36C12 32 24 15 36 24C32 8 58 7 60 23C77 9 90 34 74 36Z" fill="#fffaf3"/>
   <path v-if="id==='classic'" d="M33 34C33 5 72 5 72 34" fill="none" stroke="#e9a2b7" stroke-width="6"/><path v-if="id==='classic'" d="M40 34C40 13 65 13 65 34" fill="none" stroke="#b3b0d7" stroke-width="5"/>
   <ellipse cx="51" cy="52" rx="19" ry="11" :fill="color"/><circle cx="43" cy="49" r="2.5" fill="#525368"/><circle cx="60" cy="49" r="2.5" fill="#525368"/><path d="M47 55Q51 60 56 55" fill="none" stroke="#525368" stroke-width="2"/>
  </template>
 </svg>
</template>
<script>
export default{props:{id:String,kind:String,color:{type:String,default:'#e8bc72'}},computed:{robot(){return ['doraemon','dorami'].includes(this.id)},body(){return{bear:'#d6ad75',rabbit:'#fffaf3',doraemon:'#38a9d8',dorami:'#f1cf50',panda:'#fffaf3',fox:'#df9053'}[this.id]||'#e8bc72'}}}
</script>
<style>.market-style-icon{display:block;width:100%;height:90px;filter:drop-shadow(0 2px 1px #8674510b)}</style>
