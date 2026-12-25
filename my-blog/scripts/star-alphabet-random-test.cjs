const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
;(async()=>{
 const source=fs.readFileSync(path.join(__dirname,'../blog/.vuepress/theme/components/star-alphabet-data.js'),'utf8')
 const{STAR_STOPS,createStarRoute,createStarLetters,createStarWorlds}=await import('data:text/javascript;base64,'+Buffer.from(source).toString('base64'))
 assert.equal(createStarRoute().map(p=>p.id).join(''),'ABCDEFGHIJKLMN')
 for(let start=0;start<26;start++){
  const route=createStarRoute(STAR_STOPS[start].id);assert.equal(route.length,14);assert.equal(new Set(route.map(p=>p.id)).size,14)
  route.forEach((p,i)=>assert.equal(p.id,STAR_STOPS[(start+i)%26].id))
  assert.deepEqual(createStarRoute(route[0].id),route)
  const next=createStarRoute(route[13].id);assert.equal(next[0].id,route[13].id);assert.equal(next[1].id,STAR_STOPS[(start+14)%26].id)
 }
 const seen=new Set(),firstLetters=new Set()
 for(let i=0;i<500;i++){const letters=createStarLetters();assert.equal(letters.length,13);assert.equal(new Set(letters).size,13);letters.forEach(letter=>seen.add(letter));firstLetters.add(letters[0]);assert.notDeepEqual(createStarLetters(letters),letters);assert.equal(createStarRoute().map(p=>p.id).join(''),'ABCDEFGHIJKLMN')}
 assert.equal(seen.size,26);assert.ok(firstLetters.size>15)
 const worlds=createStarWorlds();assert.equal(worlds.length,26);assert.equal(new Set(worlds.map(w=>w.letter)).size,26)
 for(let start=0;start<26;start++){
  const route=createStarRoute(STAR_STOPS[start].id,worlds)
  route.forEach((world,i)=>{assert.equal(world.id,STAR_STOPS[(start+i)%26].id);assert.strictEqual(world,worlds[(start+i)%26]);assert.equal(world.zh,world.letter+' 星球')})
  const next=createStarRoute(route[13].id,worlds);assert.strictEqual(next[0],route[13]);assert.strictEqual(next[1],worlds[(start+14)%26])
 }
 assert.notDeepEqual(createStarWorlds(worlds).map(w=>w.letter),worlds.map(w=>w.letter))
 const random=Math.random
 try{Math.random=()=>.5;const letters=createStarLetters();assert.notDeepEqual(createStarLetters(letters),letters);assert.equal(createStarRoute('Z').map(p=>p.id).join(''),'ZABCDEFGHIJKLM')}finally{Math.random=random}
 console.log('PASS: ordered A→B→C route from all 26 worlds, adjacent flights, Z→A wrap, next-level continuity, stable replay route, preassigned unique A–Z planet letters shared by questions/labels, stable destination and next-level mapping, replay reroll')
})().catch(e=>{console.error(e);process.exit(1)})
