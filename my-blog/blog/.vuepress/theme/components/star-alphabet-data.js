// Fantasy letter worlds. Each level has 14 stops and 13 actual flights.
const COLORS = ['#9b6bdf','#f49b77','#63cbbd','#f2be55','#7389e8','#eb87bf','#73b9e0','#a9ce69','#d98bdb','#e8a264','#68b9ac','#ae99e8','#ea8c98']
export const STAR_STOPS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('').map((letter,index) => ({
  id: letter, letter, zh: letter + ' 星球', en: 'Planet ' + letter,
  color: COLORS[index % COLORS.length], ring: index % 3 === 1,
}))
export const STAR_FLIGHT_MS = 4800

// Sampling without replacement: 13 letter challenges and a distinct landing world.
export function createStarRoute(startId = null, previousRoute = []) {
  const pool = STAR_STOPS.filter(stop => stop.id !== startId)
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[pool[i], pool[j]] = [pool[j], pool[i]]
  }
  const start = STAR_STOPS.find(stop => stop.id === startId)
  let route = start ? [start, ...pool.slice(0, 13)] : pool.slice(0, 14)
  if (route.map(stop => stop.id).join('') === previousRoute.map(stop => stop.id).join('')) {
    route = [route[0], ...route.slice(2), route[1]]
  }
  return route
}
