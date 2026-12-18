import { sets } from './build/sets.js'
import { games } from './games.js'
const valid = (v) => {
  if (!v) throw Error('Invalid TV save')
}
const num = (v, min, max) => {
  valid(Number.isInteger(v) && v >= min && v <= max)
  return v
}
function buildState(data) {
  if (data == null) return null
  valid(Array.isArray(data.free) && data.free.length <= 500 && Array.isArray(data.favorites))
  const progress = {}
  for (let s of sets)
    if (data.progress[s.id] != null) progress[s.id] = num(data.progress[s.id], 0, s.pieces.length)
  const free = data.free.map(({ x, y, z, w, d, c }) => {
    num(w, 1, 6)
    num(d, 1, 6)
    num(x, -8, 8 - w)
    num(y, -8, 8 - d)
    num(z, 0, 23)
    valid(typeof c === 'string' && /^[a-f0-9]{6}$/.test(c))
    return { x, y, z, w, d, c }
  })
  return {
    progress,
    free,
    hints: !!data.hints,
    sound: !!data.sound,
    favorites: sets.filter((s) => data.favorites.includes(s.id)).map((s) => s.id),
  }
}
function dungeonState(data) {
  if (!data) return null
  const card = (c) => {
    const id = num(c.id, 0, 8),
      n = num(c.n, 2, 12)
    return { id, n, k: id === 3 ? 2 : id === 1 || id === 7 ? 1 : 0 }
  }
  valid(
    Array.isArray(data.cards) &&
      data.cards.length === 4 &&
      Array.isArray(data.deck) &&
      data.deck.length <= 33,
  )
  const s = {
    hp: num(data.hp, 0, 20),
    room: num(data.room, 1, 12),
    done: num(data.done, 0, 37),
    fuel: num(data.fuel, 0, 2),
    deck: data.deck.map(card),
    cards: data.cards.map((c) => (c === null ? null : card(c))),
    weapon: null,
    used: !!data.used,
    over: !!data.over,
  }
  valid(s.done + s.deck.length + s.cards.filter(Boolean).length === 37)
  if (data.weapon)
    s.weapon = {
      id: num(data.weapon.id, 0, 8),
      n: num(data.weapon.n, 1, 12),
      life: num(data.weapon.life, 1, 3),
    }
  return s
}
export function download(profile, load) {
  const backup = {
    version: 'llg-tv-1',
    build: load('build-' + profile, null),
    dungeon: load('dungeon-' + profile, null),
    favorites: load('favorites-' + profile, []),
  }
  const a = document.createElement('a')
  a.download = 'Lime-Lizard-P' + profile + '.json'
  a.href = URL.createObjectURL(new Blob([JSON.stringify(backup)], { type: 'application/json' }))
  a.click()
  setTimeout(() => URL.revokeObjectURL(a.href), 5000)
}
export async function readBackup(file) {
  valid(file.size <= 120000)
  const raw = JSON.parse(await file.text())
  valid(raw.version === 'llg-tv-1' && Array.isArray(raw.favorites))
  return {
    build: buildState(raw.build),
    dungeon: dungeonState(raw.dungeon),
    favorites: games.filter((g) => raw.favorites.includes(g.id)).map((g) => g.id),
  }
}
