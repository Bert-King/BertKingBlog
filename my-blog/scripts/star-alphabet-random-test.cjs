const fs = require('node:fs')
const path = require('node:path')
const assert = require('node:assert/strict')
;(async () => {
 const source = fs.readFileSync(path.join(__dirname, '../blog/.vuepress/theme/components/star-alphabet-data.js'), 'utf8')
 const { STAR_STOPS, createStarRoute } = await import('data:text/javascript;base64,' + Buffer.from(source).toString('base64'))
 const seen = new Set(), starts = new Set()
 for (let i = 0; i < 500; i++) {
  const route = createStarRoute()
  assert.equal(route.length, 14)
  assert.equal(new Set(route.map(p => p.id)).size, 14)
  assert.ok(route.every(p => /^[A-Z]$/.test(p.letter)))
  route.slice(0,13).forEach(p => seen.add(p.letter)); starts.add(route[0].id)
  const replay = createStarRoute(null, route)
  assert.notEqual(replay.map(p => p.id).join(''), route.map(p => p.id).join(''))
 }
 assert.equal(seen.size,26); assert.ok(starts.size > 15)
 for (const planet of STAR_STOPS) {
  const route = createStarRoute(planet.id)
  assert.equal(route[0].id,planet.id)
  assert.equal(new Set(route.map(p => p.id)).size,14)
 }
 console.log('PASS: 500 random rounds; 13 unique learning letters plus distinct arrival world; A-Z coverage; varied starts; replay reshuffles; next level continues from current world')
})().catch(e => { console.error(e); process.exit(1) })
