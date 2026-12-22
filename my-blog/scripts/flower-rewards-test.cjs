const assert = require('node:assert/strict')
const filename = require.resolve('../blog/.vuepress/theme/components/flower-rewards')
let raw = new Map(), blocked = false
const storage = {
  getItem(key) { if (blocked) throw Error('Storage blocked'); return raw.get(key) || null },
  setItem(key, value) { if (blocked) throw Error('Storage blocked'); raw.set(key, value) },
}
global.window = { localStorage: storage, dispatchEvent() {} }
global.CustomEvent = class { constructor(name) { this.type = name } }
const fresh = () => { delete require.cache[filename]; return require(filename) }
let rewards = fresh()
assert.deepEqual([0, 1, 2, 3, 9].map(rewards.flowerWeight), [3, 2, 2, 1, 1])
assert.equal(rewards.awardFlowers({ roundId: 'unfinished', name: '小雨', mistakes: 0, completed: false }).earned, 0)
assert.equal(rewards.loadFlowers().data.players.length, 0)
const finish = (id, name, mistakes) => rewards.awardFlowers({ roundId: id, name, mistakes, completed: true })
assert.equal(finish('a', ' 小雨 ', 0).earned, 3)
assert.equal(finish('a', '小雨', 0).earned, 0)
assert.equal(finish('b', '小雨', 2).earned, 2)
assert.equal(finish('c', '小雨', 10).earned, 1)
assert.equal(rewards.loadFlowers().data.players[0].flowers, 6)
assert.equal(rewards.loadFlowers().data.players[0].wins, 3)
rewards = fresh()
assert.equal(rewards.loadFlowers().data.players[0].flowers, 6, 'survives reload')
finish('d', '小明', 0)
assert.equal(rewards.rankedPlayers(rewards.loadFlowers().data)[0].name, '小雨')
assert.equal(finish('bad', '小雨', -1).earned, 0)
assert.equal(finish('bad2', '小雨', NaN).earned, 0)
raw.clear()
assert.equal(rewards.loadFlowers().data.players.length, 0, 'clearing site data clears totals')
blocked = true
assert.equal(finish('offline', '小雨', 0).saved, false)
assert.equal(rewards.loadFlowers().data.players[0].flowers, 3, 'keeps temporary total on storage failure')
assert.equal(finish('offline', '小雨', 0).earned, 0)
blocked = false; raw.clear(); rewards = fresh()
raw.set(rewards.KEY, '{broken')
assert.equal(rewards.loadFlowers().saved, false)
assert.equal(finish('corrupt', '小雨', 0).saved, false)
assert.equal(raw.get(rewards.KEY), '{broken', 'does not silently overwrite damaged saved data')
console.log('PASS: weights, completion-only, duplicate prevention, cumulative totals, reload, ranking, invalid input, cleared/blocked/damaged storage')
