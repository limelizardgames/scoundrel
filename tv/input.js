const keys = {
  arrowup: 'up',
  arrowdown: 'down',
  arrowleft: 'left',
  arrowright: 'right',
  enter: 'ok',
  ' ': 'ok',
  escape: 'back',
  backspace: 'back',
  browserback: 'back',
  x: 'x',
  y: 'y',
  q: 'lb',
  e: 'rb',
  r: 'turn',
  z: 'undo',
  m: 'menu',
}
export function keyboard(doc, send) {
  doc.addEventListener(
    'keydown',
    (e) => {
      if (e.altKey || e.ctrlKey || e.metaKey || e.target.matches?.('input,textarea,select')) return
      const cmd = keys[e.key.toLowerCase()]
      if (!cmd) return
      e.preventDefault()
      e.stopImmediatePropagation()
      if (!e.repeat || moves.includes(cmd)) send(cmd)
    },
    true,
  )
}
const moves = ['up', 'down', 'left', 'right']
export function gamepad(send, status) {
  const binding = {
    0: 'ok',
    1: 'back',
    2: 'x',
    3: 'y',
    4: 'lb',
    5: 'rb',
    6: 'undo',
    7: 'turn',
    8: 'back',
    9: 'menu',
    12: 'up',
    13: 'down',
    14: 'left',
    15: 'right',
  }
  const pressed = new Map()
  let connected = false
  function tick(time) {
    requestAnimationFrame(tick)
    if (document.hidden) return
    let pads = []
    try {
      pads = Array.from(navigator.getGamepads?.() || []).filter(Boolean)
    } catch {
      return
    }
    if (!!pads.length !== connected) {
      connected = !!pads.length
      status(connected)
    }
    const active = new Set()
    for (const pad of pads) {
      for (const [i, key] of Object.entries(binding)) if (pad.buttons[i]?.pressed) active.add(key)
      let [x, y] = pad.axes
      if (Math.abs(x) > 0.55 || Math.abs(y) > 0.55)
        active.add(Math.abs(x) > Math.abs(y) ? (x > 0 ? 'right' : 'left') : y > 0 ? 'down' : 'up')
    }
    for (const key of pressed.keys()) if (!active.has(key)) pressed.delete(key)
    for (const key of active) {
      if (pressed.has(key) && (!moves.includes(key) || time < pressed.get(key))) continue
      pressed.set(key, time + (pressed.has(key) ? 145 : 405))
      send(key)
    }
  }
  requestAnimationFrame(tick)
}
export function focus(el) {
  if (!el) return
  el.focus({ preventScroll: true })
  el.scrollIntoView({ block: 'nearest', inline: 'nearest' })
}
export function move(doc, cmd, root = doc, initial = null) {
  const list = Array.from(root.querySelectorAll('button:enabled,a[href],[tabindex="0"]')).filter(
    (b) => b.getClientRects().length && b.style.pointerEvents !== 'none' && !b.closest('[hidden]'),
  )
  const current = doc.activeElement
  if (!list.includes(current)) {
    focus(initial || list[0])
    return
  }
  if (cmd === 'ok') {
    current.click()
    return
  }
  if (!moves.includes(cmd)) return
  let best,
    score = Infinity
  const a = current.getBoundingClientRect()
  for (const b of list) {
    if (b === current) continue
    let r = b.getBoundingClientRect(),
      x = r.left + r.width / 2 - a.left - a.width / 2,
      y = r.top + r.height / 2 - a.top - a.height / 2
    let horiz = cmd === 'left' || cmd === 'right'
    let ahead = horiz ? (cmd === 'left' ? -x : x) : cmd === 'up' ? -y : y
    if (ahead < 4) continue
    const gap = horiz
      ? Math.max(0, r.top - a.bottom, a.top - r.bottom)
      : Math.max(0, r.left - a.right, a.left - r.right)
    const delta = ahead + gap * 4 + Math.abs(horiz ? y : x) * 0.55
    if (delta < score) {
      best = b
      score = delta
    }
  }
  focus(best)
}
