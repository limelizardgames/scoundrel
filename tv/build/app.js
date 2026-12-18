import { sets } from './sets.js'
import { icon } from './icons.js'
import { play, freePreview } from './game.js'
const $ = (s) => document.querySelector(s),
  main = $('main'),
  dialog = $('dialog')
const key = 'lizard-tv-build-'+(Number(new URLSearchParams(location.search).get('p'))||1)
let db = { favorites: [], progress: {}, sound: true, free: [], hints: false },
  notice,
  tone,
  cleanup,
  featured = 0,
  filter = 'All sets',
  search = '',
  sort = 'Sort by',
  temporary = false
try {
  Object.assign(db, JSON.parse(localStorage.getItem(key)))
} catch {
  temporary = true
}
function save() {
  try {
    localStorage.setItem(key, JSON.stringify(db))
  } catch {
    temporary = true
    toast('Storage unavailable. Progress lasts until you close this tab.')
  }
}
function toast(msg) {
  clearTimeout(notice)
  $('#toast').textContent = msg
  $('#toast').className = 'show'
  notice = setTimeout(() => ($('#toast').className = ''), 2300)
}
function clickSound(win = false) {
  if (!db.sound || !window.AudioContext) return
  tone ??= new AudioContext()
  for (let i = 0; i < (win ? 4 : 2); i++) {
    const osc = tone.createOscillator(),
      gain = tone.createGain(),
      t = tone.currentTime + i * (win ? 0.115 : 0.024)
    osc.frequency.value = win ? [523, 659, 784, 1047][i] : [955, 545][i]
    gain.gain.setValueAtTime(0.08, t)
    gain.gain.exponentialRampToValueAtTime(0.0001, t + (win ? 0.5 : 0.075))
    osc.connect(gain)
    gain.connect(tone.destination)
    osc.start(t)
    osc.stop(t + 0.51)
  }
}
function round(action, symbol, label, more = '') {
  return `<button class="round ${more}" data-action="${action}" aria-label="${label}" title="${label}">${icon(symbol)}</button>`
}
function modal(title, html) {
  dialog.innerHTML = `<div class="row"><h2>${title}</h2>${round('close', 'close', 'Close')}</div>${html}`
  dialog.showModal()
}
function header(page) {
  $('nav').innerHTML = [
    ['library', 'grid', 'Set Library'],
    ['builds', 'cube', 'My Builds'],
    ['free', 'hammer', 'Free Build'],
  ]
    .map(
      ([url, sym, label]) =>
        `<a href="#${url}" ${page === url ? 'class="active" aria-current="page"' : ''}>${icon(sym)}${label}</a>`,
    )
    .join('')
  tools()
}
function tools() {
  $('.tools').innerHTML =
    round('sound', db.sound ? 'sound' : 'mute', db.sound ? 'Mute sounds' : 'Enable sounds') +
    round('settings', 'gear', 'Settings')
}
const find = (id) => sets.find((s) => s.id === id)
const favorite = (s) => db.favorites.includes(s.id)
function heart(s) {
  return round(
    'heart:' + s.id,
    'heart',
    (favorite(s) ? 'Remove from favorites: ' : 'Add to favorites: ') + s.name,
    'heart' + (favorite(s) ? ' on' : ''),
  )
}
const pct = (s) => Math.floor(((db.progress[s.id] || 0) * 100) / s.pieces.length)
const meta = (s, big = false) =>
  `<span class="meta"><span>${icon('brick', big ? 21 : 17)}${s.pieces.length} pieces</span><span>${icon('level', big ? 18 : 15)}${s.level}</span>${big ? `<span>${icon('clock', 18)}${s.minutes} min</span>` : ''}</span>`
const art = (s) => `<img draggable="false" src="art/${s.id}.webp" alt="${s.name}">`
const highlights = ['cabin', 'bonsai', 'van']
function hero() {
  const s = find(highlights[featured])
  $('.hero').className = 'hero' + (featured ? ' alt' : '')
  $('.hero').style.setProperty('--bg', s.color)
  $('.hero').innerHTML = `
 <div class="copy"><div class="tag">${icon('star', 17)}Featured set</div>
 <h1>${s.name}</h1>${meta(s, true)}
 <div class="actions"><button class="primary" data-action="open:${s.id}">${icon('play', 19)}${pct(s) === 100 ? 'View build' : pct(s) ? 'Continue building' : 'Start building'}</button>${heart(s)}</div></div>
 <button class="art" data-action="open:${s.id}">${art(s)}</button>
 <div class="dots">${highlights.map((id, i) => `<button class="${i === featured ? 'active' : ''}" aria-label="Feature ${find(id).name}" data-action="feature:${i}"></button>`).join('')}</div>
 <div class="actions arrows">${round('previous', 'left', 'Previous feature')}${round('next', 'right', 'Next feature')}</div>`
}
const cats = {
  'All sets': 'grid',
  Botanicals: 'flower',
  Buildings: 'house',
  Vehicles: 'car',
  Animals: 'paw',
  Favorites: 'heart',
}
function library() {
  main.innerHTML = `<div class="shell"><section class="hero" aria-label="Featured sets"></section>
 <section><div class="row browse"><h2>Explore sets</h2>
 <div class="actions"><label class="search">${icon('search')}<input type="search" aria-label="Search sets" placeholder="Search sets..."></label>
 <label class="sort">${icon('sort', 18)}<span>${sort}</span>${icon('down', 16)}<select aria-label="Sort sets">${['Sort by', 'Fewest pieces', 'Most pieces', 'Name A–Z'].map((o) => '<option>' + o + '</option>').join('')}</select></label>
 </div></div>
 <div class="filters">${Object.entries(cats)
   .map(([cat, i]) => `<button class="chip" data-action="filter:${cat}">${icon(i, 18)}${cat}</button>`)
   .join('')}</div></section>
 <div class="grid"></div></div>`
  hero()
  $('.search input').value = search
  $('.sort select').value = sort
  $('.search input').oninput = (e) => {
    search = e.target.value
    cards()
  }
  $('.sort select').onchange = (e) => {
    sort = e.target.value
    $('.sort span').textContent = sort
    cards()
  }
  cards()
}
function cards(mine = false) {
  document.querySelectorAll('.chip').forEach((b) => {
    b.classList.toggle('active', b.textContent === filter)
    b.setAttribute('aria-pressed', b.textContent === filter)
  })
  const list = sets.filter((s) =>
    mine
      ? db.progress[s.id]
      : (filter === 'All sets' || filter === s.category || (filter === 'Favorites' && favorite(s))) &&
        (s.name + ' ' + s.category).toLowerCase().includes(search.trim().toLowerCase()),
  )
  if (!mine) {
    if (sort === 'Name A–Z') list.sort((a, b) => a.name.localeCompare(b.name))
    if (sort.includes('pieces'))
      list.sort((a, b) => (a.pieces.length - b.pieces.length) * (sort === 'Most pieces' ? -1 : 1))
  }
  let content = list
    .map(
      (
        s,
      ) => `<article class="card" style="--bg:${s.color}"><button class="open" data-action="open:${s.id}"><span class="art">${art(s)}</span>
 <span class="card-body"><strong>${s.name}</strong>${meta(s)}${pct(s) ? `<span class="status">${pct(s) === 100 ? 'Completed' : pct(s) + '%'}</span><div class="progress"><div style="width:${pct(s)}%"></div></div>` : ''}</span></button>${heart(s)}</article>`,
    )
    .join('')
  if (mine && db.free.length)
    content += `<a class="card" href="#free" style="display:block;--bg:#d7ebff"><span class="art"><canvas aria-label="Saved model"></canvas></span><span class="card-body"><strong>Free Build</strong><span class="meta">${db.free.length} ${db.free.length === 1 ? 'piece' : 'pieces'}</span></span></a>`
  $('.grid').innerHTML =
    content ||
    `<div class="empty">${icon(mine ? 'cube' : filter === 'Favorites' ? 'heart' : 'search', 42)}<h2>${mine ? 'Your shelf is empty' : filter === 'Favorites' && !search ? 'No favorites yet' : 'No matching sets'}</h2><p>${mine ? 'Place your first piece to save a build here.' : filter === 'Favorites' && !search ? 'Tap the heart on a set to save it here.' : 'Try another name or category.'}</p><button class="flat" data-action="clear">Explore all sets</button></div>`
  if (mine && db.free.length) freePreview($('.card canvas'), db.free)
}
function route() {
  cleanup?.()
  cleanup = null
  dialog.close()
  const id = location.hash.slice(1),
    s = find(id)
  header(id || 'library')
  if (id === 'builds') {
    main.innerHTML =
      '<div class="shell page"><h2>My Builds</h2><p class="muted">' +
      (temporary ? 'This browser has blocked local saves.' : 'Your progress is saved on this browser.') +
      '</p><div class="grid"></div></div>'
    cards(true)
  } else if (s || id === 'free') {
    cleanup = play(s, { db, save, toast, clickSound, round, modal, main, dialog, art })
  } else library()
  window.scrollTo(0, 0)
}
document.addEventListener('click', (e) => {
  const btn = e.target.closest('[data-action]')
  if (!btn) return
  const [action, id] = btn.dataset.action.split(':')
  switch (action) {
    case 'open':
      location.hash = id
      break
    case 'heart':
      db.favorites = favorite(find(id)) ? db.favorites.filter((key) => key !== id) : [...db.favorites, id]
      save()
      document
        .querySelectorAll('[data-action="heart:' + id + '"]')
        .forEach((el) => (el.outerHTML = heart(find(id))))
      if (filter === 'Favorites' && $('.hero')) cards()
      break
    case 'clear':
      search = ''
      filter = 'All sets'
      sort = 'Sort by'
      if (!$('.hero')) location.hash = 'library'
      else library()
      break
    case 'filter':
      filter = id
      cards()
      break
    case 'next':
    case 'previous':
    case 'feature':
      featured = id !== undefined ? +id : (featured + (action === 'next' ? 1 : 2)) % 3
      hero()
      break
    case 'sound':
      db.sound = !db.sound
      save()
      tools()
      clickSound()
      break
    case 'close':
      dialog.close()
      break
    case 'settings':
      modal(
        'Settings',
        `<label class="row">Sound effects<input type="checkbox" id="audio" ${db.sound ? 'checked' : ''}></label>
 <label class="row">Highlight matching pieces<input type="checkbox" id="hints" ${db.hints ? 'checked' : ''}></label>
 <p>${temporary ? 'Local saves are unavailable.' : 'Progress and favorites save automatically in this browser.'}</p><button class="primary" data-action="close">Done</button>`,
      )
      $('#audio').onchange = (e) => {
        db.sound = e.target.checked
        save()
        tools()
        clickSound()
      }
      $('#hints').onchange = (e) => {
        db.hints = e.target.checked
        save()
        main.dispatchEvent(new Event('hints'))
      }
  }
})
window.addEventListener('hashchange', route)
route()
