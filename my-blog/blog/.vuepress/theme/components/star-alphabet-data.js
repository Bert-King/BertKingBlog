// Fantasy letter worlds. Each level has 14 consecutive stops and 13 flights.
const COLORS = ['#9b6bdf','#f49b77','#63cbbd','#f2be55','#7389e8','#eb87bf','#73b9e0','#a9ce69','#d98bdb','#e8a264','#68b9ac','#ae99e8','#ea8c98']
export const STAR_STOPS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('').map((letter,index) => ({
  id: letter, letter, zh: letter + ' 星球', en: 'Planet ' + letter,
  color: COLORS[index % COLORS.length], ring: index % 3 === 1,
}))
export const STAR_FLIGHT_MS = 4800

// World order never depends on the random letter challenges.
export function createStarRoute(startId = 'A', worlds = STAR_STOPS) {
  const start = Math.max(0, STAR_STOPS.findIndex(stop => stop.id === startId))
  return Array.from({length:14}, (_, i) => worlds.find(world => world.id === STAR_STOPS[(start + i) % STAR_STOPS.length].id))
}

// Sample 13 distinct letter challenges; replay changes the questions, not the route.
export function createStarLetters(previousLetters = [], count = 13) {
  const pool = STAR_STOPS.map(stop => stop.letter)
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[pool[i], pool[j]] = [pool[j], pool[i]]
  }
  const letters = pool.slice(0, count)
  return letters.join('') === previousLetters.join('') ? [...letters.slice(1), letters[0]] : letters
}

// A planet receives its letter before the journey. The renderer and questions
// share these same worlds; arrival never assigns or changes a letter.
export function createStarWorlds(previousWorlds = []) {
  const letters = createStarLetters(previousWorlds.map(world => world.letter), STAR_STOPS.length)
  return STAR_STOPS.map((stop, index) => ({...stop, letter:letters[index], zh:letters[index]+' 星球', en:'Planet '+letters[index]}))
}
