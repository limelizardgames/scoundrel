import { download, readBackup } from './saves.js'
import { games, icon } from './games.js'
import { focus, move, keyboard, gamepad } from './input.js'
import { sets } from './build/sets.js'
const $ = (s) => document.querySelector(s),
  hub = $('#hub'),
  stage = $('#stage'),
  modal = $('dialog'),
  feature = $('#feature'),
  shelf = $('#tiles')
document.querySelectorAll('[data-icon]').forEach((el) => (el.innerHTML = icon(el.dataset.icon)))
function load(k, alt) {
  try {
    return JSON.parse(localStorage.getItem('lizard-tv-' + k)) ?? alt
  } catch {
    return alt
  }
}
function store(k, val) {
  try {
    localStorage.setItem('lizard-tv-' + k, JSON.stringify(val))
  } catch {
    notice('Storage unavailable on this browser')
  }
}
let player = load('player', 1),
  saved = load('favorites-' + player, []),
  favorites = false,
  game = games[0],
  frame,
  playId,
  mode,
  previous,
  timeout,
  pad = false,
  phone,
  online = false
const currentTile = () => shelf.querySelector('.selected')
function notice(msg) {
  clearTimeout(timeout)
  $('#notice').textContent = msg
  timeout = setTimeout(() => ($('#notice').textContent = ''), 2500)
}
function status() {
  $('#status').textContent =
    [online ? 'Phone paired' : '', pad ? 'Gamepad connected' : ''].filter(Boolean).join('  +  ') || 'Keyboard'
  $('.phone').classList.toggle('online', online)
  $('.phone span').textContent = online ? 'Phone paired' : 'Pair phone'
  const hints =
    pad || online
      ? [
          ['✛', 'Navigate'],
          ['A', 'Select'],
          ['B', 'Back'],
          ['Y', 'Favorite'],
        ]
      : [
          ['← ↑ ↓ →', 'Navigate'],
          ['Enter', 'Select'],
          ['Esc', 'Back'],
          ['Y', 'Favorite'],
        ]
  $('#legend').innerHTML = hints.map(([k, t]) => '<span><kbd>' + k + '</kbd>' + t + '</span>').join('')
}
function featured(g) {
  game = g
  for (let b of shelf.children) b.classList.toggle('selected', b.dataset.id === g.id)
  const liked = saved.includes(g.id),
    s = load('dungeon-' + player, null)
  const resume = g.id === 'scoundrel' && s && !s.over && (s.done || s.fuel !== 2)
  feature.className = g.id
  feature.innerHTML = `<div class="scene"></div><div class="copy">
  <div class="kicker">${g.genre}</div><h1>${g.name}</h1>${g.sub || ''}
  <p>${g.intro}</p><div class="row">
  <button class="primary" data-do="play">${icon(g.url ? 'link' : 'play')}${g.url ? 'Open site' : resume ? 'Resume run' : 'Play now'}</button>
  <button class="icon fav ${liked ? 'on' : ''}" aria-label="${liked ? 'Remove from' : 'Add to'} favorites" aria-pressed="${liked}" data-do="like">${icon('heart')}</button></div></div>
  <div class="visual" aria-hidden="true">${g.art}</div>`
}
function library(selected = game) {
  $('.avatar').textContent = 'P' + player
  $('.avatar').style.background = ['#b1f43b', '#78d6fa', '#ffba74', '#e6abff'][player - 1]
  document
    .querySelectorAll('nav button')
    .forEach((b) => b.classList.toggle('active', b.dataset.do === (favorites ? 'favorites' : 'home')))
  const list = games.filter((g) => !favorites || saved.includes(g.id))
  $('#number').textContent = list.length
  $('#shelf h2').textContent = favorites ? 'Favorites' : 'Game library'
  shelf.innerHTML =
    list
      .map(
        (g) =>
          `<button class="tile ${g.id}" data-do="tile" data-id="${g.id}" aria-label="${g.name}${g.url ? ' (website)' : ''}">${g.cover}${g.url ? '<span class="linkout">' + icon('link') + '</span>' : ''}</button>`,
      )
      .join('') || '<div class="empty">Choose the heart beside a game to save it here.</div>'
  featured(list.includes(selected) ? selected : list[0] || games[0])
}
function favorite() {
  const liked = saved.includes(game.id)
  saved = liked ? saved.filter((id) => id !== game.id) : [...saved, game.id]
  store('favorites-' + player, saved)
  const back = document.activeElement
  if (favorites || !shelf.querySelector('button')) {
    library()
    focus(currentTile() || $('.fav'))
  } else {
    featured(game)
    if (!back.isConnected) focus($('.fav'))
  }
  notice(liked ? 'Removed from favorites' : 'Saved to favorites')
}
shelf.addEventListener('focusin', (e) => {
  const g = games.find((g) => g.id === e.target.dataset.id)
  if (g && game !== g) featured(g)
})
function show(name, title, html) {
  if (!modal.open) previous = document.activeElement
  mode = name
  $('#heading').textContent = title
  $('#body').innerHTML = html
  if (!modal.open) modal.showModal()
  focus($('#body .active') || $('#body button, #body a') || $('[data-do=dismiss]'))
}
function close() {
  if (!modal.open) return
  modal.close()
  if (mode === 'pair' && !online) unpair()
  mode = ''
  if (frame) focusFrame()
  else focus(previous?.isConnected ? previous : currentTile())
}
modal.oncancel = (e) => {
  e.preventDefault()
  close()
}
function chooseSet() {
  let progress = load('build-' + player, {}).progress || {}
  show(
    'set',
    'BuildIt',
    `<button class="item" data-do="start" data-set="free">${icon('pad')}Free Build<i>16 × 16</i></button>` +
      sets
        .map(
          (s) =>
            `<button class="item" data-do="start" data-set="${s.id}"><img src="build/art/${s.id}.webp" width="54" height="42" style="object-fit:contain" alt="">${s.name}<i style="font-size:.85em;font-style:normal">${progress[s.id] ? progress[s.id] + ' / ' : ''}${s.pieces.length} pcs</i></button>`,
        )
        .join(''),
  )
}
function play(g) {
  if (g.url) {
    show(
      'site',
      g.name,
      `<p>This opens the original ${g.name} website. Use a mouse, keyboard or touchscreen there. The TV controller stays in this tab.</p>
   <div class="row"><a class="primary" href="${g.url}" rel="noopener noreferrer" target="_blank">${icon('link')} Open website</a><button class="secondary" data-do="dismiss">Cancel</button></div>`,
    )
  } else if (g.id === 'build') chooseSet()
  else launch('scoundrel')
}
function showControls() {
  const rows =
    playId === 'free'
      ? [
          ['D-pad', 'Move brick'],
          ['A / Enter', 'Place brick'],
          ['X / Y', 'Color / size'],
          ['LT / Z', 'Undo'],
          ['RT / R', 'Turn brick'],
          ['LB / RB or Q / E', 'Rotate view'],
        ]
      : playId === 'scoundrel'
        ? [
            ['D-pad', 'Choose a card or action'],
            ['A / Enter', 'Confirm'],
            ['X / Y', 'Flee / rules'],
          ]
        : playId
          ? [
              ['D-pad', 'Choose a piece'],
              ['A / Enter', 'Select, then place'],
              ['X / Y', 'Hint / undo'],
              ['LB / RB or Q / E', 'Rotate model'],
            ]
          : [
              ['D-pad / arrows', 'Move focus'],
              ['A / Enter', 'Select or play'],
              ['Y', 'Toggle favorite'],
              ['Start / M', 'Controls'],
            ]
  rows.push(['B / Esc', 'Back'])
  show(
    'controls',
    'Controls',
    rows.map(([a, b]) => `<div class="line"><kbd>${a}</kbd><span>${b}</span></div>`).join('') +
      '<p>Connect a gamepad to the device running this page and press a button, or scan a QR code to use your phone. Standard gamepad layouts work in supported browsers.</p><div class="row"><button class="primary" data-do="dismiss">Got it</button><button class="secondary" data-do="pair">' +
      icon('phone') +
      (online ? 'Phone paired' : 'Pair phone') +
      '</button></div>',
  )
}
function profile() {
  show(
    'profile',
    'Who’s playing?',
    [1, 2, 3, 4]
      .map(
        (n) =>
          `<button data-do="player" data-n="${n}" class="item ${n === player ? 'active' : ''}"><span class="avatar" style="background:${['#b1f43b', '#78d6fa', '#ffba74', '#e6abff'][n - 1]}">P${n}</span> Player ${n}<i>${n === player ? icon('check') : ''}</i></button>`,
      )
      .join('') +
      '<p>Each player has separate TV favorites and saves for BuildIt and Scoundrel in this browser. Standalone game saves stay separate.</p><div class="row"><button class="secondary" data-do="backup">Export P' +
      player +
      '</button><button class="secondary" data-do="restore">Import save</button></div>',
  )
}
function importSave() {
  const file = document.createElement('input')
  file.type = 'file'
  file.accept = '.json'
  file.onchange = async () => {
    if (!file.files[0]) return
    try {
      const data = await readBackup(file.files[0])
      show(
        'confirm',
        'Replace Player ' + player + '?',
        '<p>This replaces the current player’s TV saves and favorites with the selected backup. Other profiles stay unchanged.</p><div class="row"><button class="secondary" data-do="dismiss">Cancel</button><button class="primary" id="accept">Replace saves</button></div>',
      )
      $('#accept').onclick = () => {
        const old = []
        try {
          for (const [name, values] of Object.entries(data)) {
            const key = 'lizard-tv-' + name + '-' + player
            old.push([key, localStorage.getItem(key)])
            localStorage.setItem(key, JSON.stringify(values))
          }
          saved = data.favorites
          close()
          library()
          notice('Backup imported')
        } catch {
          for (const [key, value] of old)
            try {
              if (value === null) localStorage.removeItem(key)
              else localStorage.setItem(key, value)
            } catch {}
          $('#body').textContent = 'Storage unavailable. Import failed.'
        }
      }
    } catch {
      show('error', 'Import failed', '<p>Select an exported Lime Lizard TV save file.</p>')
    }
  }
  file.click()
}
function launch(id) {
  close()
  playId = id
  hub.hidden = true
  stage.hidden = false
  const dungeon = id === 'scoundrel'
  frame = document.createElement('iframe')
  frame.title = dungeon ? 'Scoundrel' : 'BuildIt'
  frame.src = dungeon ? 'dungeon.html?p=' + player : 'build/?p=' + player + '#' + id
  $('#bar span').textContent = dungeon
    ? 'D-pad · Choose     A · Select     B · Back'
    : id === 'free'
      ? 'A · Build    X · Color    Y · Brick    RT · Turn    LT · Undo'
      : 'A · Choose / place    X · Hint    Y · Undo'
  frame.onload = () => {
    if (!frame) return
    let d = frame.contentDocument,
      w = frame.contentWindow
    keyboard(d, input)
    const css = d.createElement('style')
    css.textContent =
      'body.keyed :is(button,a):focus{outline:4px solid ' +
      (dungeon ? '#b5ff46' : '#2160f6') +
      '!important;outline-offset:3px!important;box-shadow:0 0 0 3px #08120f70!important}body.keyed .slot:has(:focus){transform:translateY(-5px)}'
    d.head.append(css)
    d.addEventListener('pointerdown', () => d.body.classList.remove('keyed'))
    w.addEventListener('hashchange', () => {
      if (frame && w.location.hash === '#library') {
        exit()
        chooseSet()
      }
    })
    if (id === 'free') w.tvMove?.('init')
    focusFrame()
  }
  $('#screen').replaceChildren(frame)
}
function exit() {
  if (modal.open) close()
  if (!frame) return
  frame.remove()
  frame = null
  playId = null
  hub.hidden = false
  stage.hidden = true
  library()
  focus(currentTile() || $('[data-do=play]'))
}
function focusFrame() {
  if (!frame || modal.open) return
  let d = frame.contentDocument
  if (!d?.body) return
  d.body.classList.add('keyed')
  const dialog = d.querySelector('dialog[open]')
  if (dialog) {
    focus(dialog.querySelector('#choices button,.primary,button:not([hidden])'))
    return
  }
  if (playId === 'free') {
    frame.focus()
    return
  }
  const prev = d.activeElement
  if (prev?.matches('button:enabled,a') && prev.getClientRects().length) return
  focus(d.querySelector('.card:not([style*="position:fixed"]),[data-slot],.victory a'))
}
function inGame(cmd) {
  const d = frame.contentDocument,
    w = frame.contentWindow
  if (!d?.body) return
  d.body.classList.add('keyed')
  const dialog = d.querySelector('dialog[open]')
  if (dialog) {
    if (cmd === 'back') {
      let b = dialog.querySelector('#close:not([hidden]),[data-action="close"]')
      if (b) b.click()
      else exit()
    } else move(d, cmd, dialog)
    focusFrameAfter(false)
    return
  }
  if (cmd === 'back') {
    exit()
    return
  }
  if (cmd === 'menu') {
    showControls()
    return
  }
  if (playId === 'scoundrel') {
    if (cmd === 'x' || cmd === 'y') d.querySelector(cmd === 'x' ? '#flee' : '#help')?.click()
    else move(d, cmd)
  } else if (playId === 'free' || ['lb', 'rb', 'x', 'y'].includes(cmd)) {
    w.tvMove?.(cmd)
  } else {
    const slot = d.activeElement?.dataset.slot
    if (cmd === 'ok' && slot != null && d.activeElement.getAttribute('aria-pressed') === 'true')
      d.querySelector('[data-cmd=place]')?.click()
    else move(d, cmd)
  }
  focusFrameAfter()
}
function focusFrameAfter(opening = true) {
  if (!frame) return
  let d = frame.contentDocument
  let dialog = d.querySelector('dialog[open]')
  if (dialog) {
    if (opening || !dialog.contains(d.activeElement))
      focus(
        dialog.querySelector('#choices button') ||
          dialog.querySelector('.primary') ||
          dialog.querySelector('button'),
      )
  } else focusFrame()
}
function input(cmd) {
  document.body.classList.add('keyed')
  if (modal.open) {
    if (cmd === 'back') {
      close()
      return
    }
    const row = $('#body .item:focus')
    if (row && ['down', 'up'].includes(cmd)) {
      const el = cmd === 'up' ? row.previousElementSibling : row.nextElementSibling
      if (el?.matches('button')) focus(el)
      else if (cmd === 'up') focus($('[data-do=dismiss]'))
      else focus($('#body .row button'))
      return
    }
    move(document, cmd, modal)
    return
  }
  if (frame) {
    inGame(cmd)
    return
  }
  if (cmd === 'menu') {
    showControls()
    return
  }
  if (cmd === 'y') {
    favorite()
    return
  }
  if (cmd === 'back') {
    if (favorites) {
      favorites = false
      library()
    }
    focus(currentTile() || $('[data-do=play]'))
    return
  }
  const b = document.activeElement
  if (
    b?.matches('.tile') &&
    cmd === 'up' &&
    (b === shelf.firstElementChild || b.offsetTop === shelf.firstElementChild.offsetTop)
  ) {
    focus($('[data-do=play]'))
    return
  }
  if (b?.closest('#feature') && cmd === 'down') {
    focus(currentTile() || $('[data-do=home]'))
    return
  }
  if (b?.closest('header') && cmd === 'down') {
    focus($('[data-do=play]'))
    return
  }
  move(document, cmd, hub, currentTile() || $('[data-do=play]'))
  const target = games.find((g) => g.id === document.activeElement?.dataset.id)
  if (target && target !== game) featured(target)
}
document.addEventListener('pointerdown', () => document.body.classList.remove('keyed'))
document.addEventListener('click', (e) => {
  const b = e.target.closest('[data-do]')
  if (!b) return
  switch (b.dataset.do) {
    case 'home':
    case 'favorites':
      favorites = b.dataset.do === 'favorites'
      library()
      focus(currentTile() || $('.fav'))
      break
    case 'controls':
      showControls()
      break
    case 'profile':
      profile()
      break
    case 'backup':
      download(player, load)
      break
    case 'restore':
      importSave()
      break
    case 'player':
      player = +b.dataset.n
      store('player', player)
      saved = load('favorites-' + player, [])
      close()
      favorites = false
      library()
      break
    case 'tile': {
      const g = games.find((g) => g.id === b.dataset.id)
      if (game !== g) featured(g)
      play(g)
      break
    }
    case 'play':
      play(game)
      break
    case 'like':
      favorite()
      break
    case 'dismiss':
      close()
      break
    case 'exit':
      exit()
      break
    case 'start':
      launch(b.dataset.set)
      break
    case 'pair':
      pair()
      break
    case 'end':
      unpair()
      close()
      break
    case 'full':
      if (document.fullscreenElement) document.exitFullscreen()
      else if (document.documentElement.requestFullscreen)
        document.documentElement
          .requestFullscreen()
          .catch(() => notice('Use your browser’s full screen control'))
      else notice('Use your browser’s full screen control')
      break
  }
})
function unpair() {
  phone?.close()
  phone = null
  online = false
  status()
}
async function pair() {
  if (online) {
    show(
      'connected',
      'Phone paired',
      '<p>Your phone can control the hub until you disconnect or close this page.</p><button class="primary" data-do="end">Disconnect phone</button>',
    )
    return
  }
  show(
    'pair',
    'Pair phone · Beta',
    '<p id="pairText">Preparing a one-time QR code…</p><canvas hidden></canvas><button class="secondary" data-do="dismiss">Cancel</button>',
  )
  try {
    const { host } = await import('./pair.js')
    if (!modal.open || mode !== 'pair') return
    phone = host($('#body canvas'), input, (state, message) => {
      if (state === 'online') {
        online = true
        status()
        close()
        if (!frame) focus(currentTile())
        notice('Phone paired')
      }
      if (state === 'ended') {
        unpair()
        if (mode === 'pair' && modal.open) {
          $('#pairText').textContent = message
          $('#body canvas').hidden = true
        } else notice(message)
      }
      if (state === 'ready' && $('#pairText'))
        $('#pairText').textContent =
          'Scan within two minutes. Use the same Wi-Fi and keep both tabs open. PeerJS Cloud helps connect the devices.'
    })
  } catch {
    $('#pairText') && ($('#pairText').textContent = 'Pairing is unavailable. Use your keyboard or gamepad.')
  }
}
keyboard(document, input)
gamepad(input, (v) => {
  pad = v
  status()
})
library()
status()
focus(currentTile())
