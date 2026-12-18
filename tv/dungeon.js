const $ = (s) => document.querySelector(s)
const paths = {
  book: 'M2 4Q8 2 12 6Q16 2 22 4V20Q16 18 12 21Q8 18 2 20ZM12 6V21',
  reset: 'M3 4V10H9M3 10A9 9 0 1 1 4 17',
  sound: 'M2 9H6L12 4V20L6 15H2ZM16 8Q20 12 16 16M19 5Q26 12 19 19',
  mute: 'M2 9H6L12 4V20L6 15H2ZM16 9L22 15M16 15L22 9',
  heart: 'M12 21L3 12C-3 4 7 -1 12 6C17 -1 27 4 21 12Z',
  blade: 'M7 14L18 3L22 2L21 6L10 17ZM4 12L12 20M8 16L3 21M2 20L4 22',
  skull: 'M8 21V18C-1 15 2 3 12 3S25 15 16 18V21ZM11 19V21M14 19V21M7 11L10 12L8 14ZM17 11L14 12L16 14Z',
  deck: 'M8 5H21V22H8ZM5 18L2 4L15 1M15 10L18 14L15 18L12 14Z',
  lamp: 'M5 8H19L17 20H7ZM5 22H19M4 8L9 4H15L20 8M10 4V2H14V4M12 11Q7 17 12 18Q17 17 12 11Z',
  flask: 'M8 2H16V5H15V9A7 7 0 1 1 9 9V5H8ZM6 14Q9 12 12 14T18 14',
}
const icon = (k) => '<svg aria-hidden="true" viewBox="0 0 24 24"><path d="' + paths[k] + '"/></svg>'
document.querySelectorAll('i').forEach((i) => (i.innerHTML = icon(i.dataset.icon)))
for (let i = 0; i < 46; i++)
  $('#sparks').innerHTML +=
    '<b style="left:' +
    Math.random() * 100 +
    '%;animation-duration:' +
    (5 + Math.random() * 9) +
    's;animation-delay:-' +
    Math.random() * 15 +
    's"></b>'
const names = [
  'Goblin',
  'Frostblade',
  'Revenant',
  'Blood Tonic',
  'Dire Wolf',
  'Wraith',
  'Hellborn',
  'Sun Axe',
  'Hollow Knight',
]
const kinds = ['Monster', 'Weapon', 'Potion'],
  marks = ['skull', 'blade', 'flask']
const key = 'lizard-tv-dungeon-' + (Number(new URLSearchParams(location.search).get('p')) || 1)
let s,
  ctx,
  muted = false
try {
  s = JSON.parse(localStorage.getItem(key))
  muted = localStorage.getItem(key + 'mute') === 'true'
} catch {}
function tone(hz, end = hz) {
  if (muted || !window.AudioContext) return
  ctx ??= new AudioContext()
  const osc = ctx.createOscillator(),
    gain = ctx.createGain(),
    t = ctx.currentTime
  osc.frequency.value = hz
  osc.frequency.exponentialRampToValueAtTime(end, t + 0.23)
  gain.gain.setValueAtTime(0.08, t)
  gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.42)
  osc.connect(gain).connect(ctx.destination)
  osc.start()
  osc.stop(t + 0.43)
}
function sound() {
  $('#audio').innerHTML = icon(muted ? 'mute' : 'sound')
  $('#audio').title = muted ? 'Enable sound' : 'Mute sound'
  $('#audio').ariaLabel = $('#audio').title
}
$('#audio').onclick = () => {
  muted = !muted
  sound()
  tone(540)
  try {
    localStorage.setItem(key + 'mute', muted)
  } catch {}
}
sound()
function fresh() {
  const deck = []
  function add(id, values) {
    for (const n of values) deck.push({ id, n, k: id === 3 ? 2 : id === 1 || id === 7 ? 1 : 0 })
  }
  add(0, [2, 3, 4, 5])
  add(4, [3, 4, 5, 6])
  add(2, [5, 6, 7, 8])
  add(5, [6, 7, 8, 9])
  add(8, [7, 8, 10])
  add(6, [9, 10, 12])
  add(1, [4, 5, 6, 7, 8])
  add(7, [6, 8, 9])
  add(3, [3, 4, 5, 5, 6, 7, 8])
  for (let i = deck.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[deck[i], deck[j]] = [deck[j], deck[i]]
  }
  const cards = deck.splice(0, 4)
  s = { deck, cards, hp: 20, room: 1, fuel: 2, weapon: null, used: false, done: 0 }
  render(true)
}
const modal = $('dialog')
function ask(title, body, options) {
  $('#headline').textContent = title
  $('article').innerHTML = body
  $('#choices').replaceChildren()
  for (const [name, act] of options) {
    const b = document.createElement('button')
    b.textContent = name
    b.onclick = () => {
      modal.close()
      act?.()
    }
    $('#choices').append(b)
  }
  $('#close').hidden = !!s.over
  modal.showModal()
}
modal.oncancel = (e) => {
  if (s.over) e.preventDefault()
}
$('#close').onclick = () => modal.close()
$('#help').onclick = () =>
  ask(
    'How to play',
    `<p>Survive all 12 rooms. Choose three cards in any order. The fourth stays for the next room. Clear all four in the last room.</p>
<p><b>Monsters</b> cost their rank in health. Fight barehanded or use your weapon to block damage equal to its power.</p>
<p><b>Weapons</b> replace your current gear. A blade lasts three strikes and an axe lasts two. Save strikes for stronger enemies.</p>
<p><b>Potions</b> heal up to 20 HP. Only the first potion per room works. Extra potions can be discarded.</p>
<p><b>Flee</b> before playing a card to send the room to the bottom of the deck. You have two lantern charges. The final room is sealed.</p>`,
    [['Return to room']],
  )
$('#reset').onclick = () =>
  ask('New run?', 'Your current run will be lost.', [['Start over', fresh], ['Keep playing']])
const alive = () => s.cards.filter(Boolean).length
function motion(el, frames, duration = 400, delay = 0) {
  if (!matchMedia('(prefers-reduced-motion: reduce)').matches)
    el.animate(frames, { duration, delay, fill: 'backwards', easing: 'ease-out' })
}
function render(deal = false) {
  try {
    localStorage.setItem(key, JSON.stringify(s))
  } catch {}
  $('#room').textContent = 'Room ' + String(s.room).padStart(2, '0')
  const need = alive() - (s.deck.length ? 1 : 0)
  $('#hint').textContent =
    (s.deck.length ? 'Choose ' : 'Final room · Clear ') +
    need +
    ' card' +
    (need === 1 ? '' : 's') +
    (s.deck.length ? ' to advance' : ' to escape')
  $('#hp').innerHTML = s.hp + ' <small>/ 20</small>'
  $('.bar div').style.width = s.hp * 5 + '%'
  const w = s.weapon
  $('#weapon').innerHTML = w
    ? w.n + ' <small>· ' + w.life + ' strike' + (w.life === 1 ? '' : 's') + '</small>'
    : 'Unarmed'
  $('#left').innerHTML = s.deck.length + ' <small>cards left</small>'
  $('#flee span').textContent = s.fuel + ' / 2'
  $('#flee').disabled = !s.fuel || alive() < 4 || !s.deck.length
  const board = $('#cards')
  if (deal) board.replaceChildren()
  s.cards.forEach((c, i) => {
    if (!board.children[i]) {
      const d = document.createElement('div')
      d.className = 'slot'
      board.append(d)
    }
    const slot = board.children[i]
    if (!c) {
      slot.innerHTML = '✧'
      return
    }
    if (slot.firstChild) return
    const b = document.createElement('button')
    b.className = 'card'
    b.style.cssText =
      '--pos:' +
      (c.id % 3) * 50 +
      '% ' +
      Math.floor(c.id / 3) * 50 +
      '%;--shade:' +
      ['#76231d', '#123e63', '#96122e'][c.k] +
      ';--ink:' +
      ['#ffac80', '#8ecfff', '#ff8aa0'][c.k]
    b.innerHTML =
      '<span class="art"></span><span class="rank">' +
      c.n +
      '</span><span class="name">' +
      names[c.id] +
      '</span><span class="kind">' +
      icon(marks[c.k]) +
      kinds[c.k] +
      '</span>'
    b.onclick = () => select(i)
    slot.replaceChildren(b)
    motion(
      b,
      [
        { opacity: 0, transform: 'translateY(-35px) rotateY(85deg)' },
        { opacity: 1, transform: 'none' },
      ],
      430,
      85 * i,
    )
  })
  if (s.over)
    ask(
      s.hp ? 'You escaped' : 'You fell',
      'Room ' + s.room + ' · ' + s.done + ' of 37 cards cleared · ' + s.hp + ' HP',
      [['Play again', fresh]],
    )
}
function select(i) {
  const c = s.cards[i],
    w = s.weapon,
    n = c.n
  const play = (armed) => () => {
    const hp = s.hp
    if (!c.k) {
      s.hp = Math.max(0, hp - Math.max(0, n - (armed ? w.n : 0)))
      if (armed && !--w.life) s.weapon = null
    } else if (c.k === 1) s.weapon = { n, life: c.id === 1 ? 3 : 2, id: c.id }
    else if (!s.used) {
      s.hp = Math.min(20, hp + n)
      s.used = true
    }
    tone(...(c.k === 2 ? [410, 900] : c.k ? [850, 340] : [145, 32]))
    motion($('footer').children[c.k === 1 ? 1 : 0], [
      { filter: 'brightness(3)', transform: 'scale(1.08)' },
      { filter: 'none', transform: 'none' },
    ])
    const card = $('#cards').children[i].firstChild,
      rect = card.getBoundingClientRect(),
      ghost = card.cloneNode(true)
    ghost.style.cssText +=
      ';position:fixed;pointer-events:none;left:' +
      rect.left +
      'px;top:' +
      rect.top +
      'px;width:' +
      rect.width +
      'px;height:' +
      rect.height +
      'px'
    document.body.append(ghost)
    motion(
      ghost,
      [{ opacity: 1 }, { opacity: 0, transform: 'translateY(32px) scale(.72) rotate(7deg)' }],
      250,
    )
    setTimeout(() => ghost.remove(), 245)
    s.cards[i] = null
    s.done++
    s.over = !s.hp || !alive()
    const next = !s.over && alive() === 1 && s.deck.length > 0
    if (next) {
      s.cards = s.cards.map((x) => x || s.deck.shift())
      s.room++
      s.used = false
    }
    render(next)
  }
  const loss = (d) => (d >= s.hp ? 'Fatal' : d ? '−' + d + ' HP' : 'No damage')
  if (!c.k) {
    const options = []
    if (w) options.push([names[w.id] + ' · ' + loss(Math.max(0, n - w.n)), play(true)])
    options.push(['Unarmed · ' + loss(n), play(false)])
    ask(names[c.id], n + ' attack' + (w ? ' · ' + w.n + ' block · ' + w.life + ' strikes left' : ''), options)
  } else if (c.k === 1)
    ask(
      names[c.id],
      'Blocks up to ' +
        n +
        ' damage per strike for ' +
        (c.id === 1 ? 3 : 2) +
        ' strikes.' +
        (w ? '<br>Replaces your ' + names[w.id] + '.' : ''),
      [['Equip weapon', play(false)]],
    )
  else
    ask(
      names[c.id],
      s.used
        ? 'You already drank a potion in this room.'
        : s.hp === 20
          ? 'You are at full health. This potion will be wasted.'
          : 'Restore ' + Math.min(n, 20 - s.hp) + ' HP.',
      [[s.used || s.hp === 20 ? 'Discard potion' : 'Drink potion', play(false)]],
    )
}
$('#flee').onclick = () =>
  ask('Flee room?', 'Spend one lantern charge to move these four cards to the bottom of the dungeon.', [
    [
      'Flee',
      () => {
        s.fuel--
        s.deck.push(...s.cards)
        s.cards = s.deck.splice(0, 4)
        tone(280, 80)
        render(true)
      },
    ],
    ['Stay'],
  ])
if (s) render(true)
else fresh()
