// Local, cumulative achievements. Only the Dorami game grants flowers for now.
const KEY = 'bertking-kids-flowers-v1'
const EVENT = 'bertking-flowers-changed'
const empty = () => ({ version: 1, activeName: '', players: [], recentRounds: [] })
let volatileData = empty()
let volatileOnly = false
function nameOf(value) {
  return String(value || '').normalize('NFC').trim().slice(0, 12) || '小探险家'
}
function validCount(value) { return Number.isSafeInteger(value) && value >= 0 }
function loadFlowers() {
  if (typeof window === 'undefined') return { data: empty(), saved: true }
  if (volatileOnly) return { data: volatileData, saved: false }
  try {
    const raw = window.localStorage.getItem(KEY)
    if (!raw) { volatileData = empty(); return { data: volatileData, saved: true } }
    const data = JSON.parse(raw)
    if (data.version !== 1 || !Array.isArray(data.players) || !Array.isArray(data.recentRounds)) throw Error('Invalid flower data')
    if (!data.players.every(p => p && typeof p.name === 'string' && p.name === nameOf(p.name) && ['flowers', 'wins', 'mistakes', 'updatedAt'].every(key => validCount(p[key])))) throw Error('Invalid player')
    if (new Set(data.players.map(p => p.name)).size !== data.players.length || !data.recentRounds.every(id => typeof id === 'string')) throw Error('Invalid records')
    volatileData = { ...data, activeName: typeof data.activeName === 'string' ? data.activeName : '' }
    return { data: volatileData, saved: true }
  } catch (_) { return { data: volatileData, saved: false } }
}
function save(data, readable) {
  volatileData = data
  let saved = false
  if (readable) try { window.localStorage.setItem(KEY, JSON.stringify(data)); saved = true } catch (_) {}
  volatileOnly = !saved
  window.dispatchEvent(new CustomEvent(EVENT))
  return { data, saved }
}
function selectPlayer(name) {
  const loaded = loadFlowers()
  return save({ ...loaded.data, activeName: nameOf(name) }, loaded.saved)
}
function flowerWeight(mistakes) {
  if (!validCount(mistakes)) return 0
  return 1 + (mistakes <= 2 ? 1 : 0) + (mistakes === 0 ? 1 : 0)
}
function awardFlowers({ roundId, name, mistakes, completed }) {
  const loaded = loadFlowers()
  if (!completed || typeof roundId !== 'string' || !roundId || !validCount(mistakes)) return { ...loaded, earned: 0 }
  if (loaded.data.recentRounds.includes(roundId)) return { ...loaded, earned: 0 }
  const earned = flowerWeight(mistakes), playerName = nameOf(name)
  const players = loaded.data.players.map(p => ({ ...p }))
  let player = players.find(p => p.name === playerName)
  if (!player) { player = { name: playerName, flowers: 0, wins: 0, mistakes: 0, updatedAt: 0 }; players.push(player) }
  if (![player.flowers + earned, player.wins + 1, player.mistakes + mistakes].every(validCount)) return { ...loaded, earned: 0 }
  player.flowers += earned; player.wins++; player.mistakes += mistakes; player.updatedAt = Date.now()
  const result = save({ ...loaded.data, players, recentRounds: [...loaded.data.recentRounds, roundId].slice(-2000) }, loaded.saved)
  return { ...result, earned }
}
function rankedPlayers(data) {
  return data.players.slice().sort((a, b) => b.flowers - a.flowers || b.wins - a.wins || a.mistakes - b.mistakes || a.updatedAt - b.updatedAt || a.name.localeCompare(b.name))
}
module.exports = { KEY, EVENT, nameOf, loadFlowers, selectPlayer, flowerWeight, awardFlowers, rankedPlayers }
