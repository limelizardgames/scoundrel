const $ = (s) => document.querySelector(s)
const [id, secret] = location.hash.slice(1).split('.')
history.replaceState(null, '', location.pathname)
let peer,
  conn,
  timer,
  repeat,
  ping,
  last,
  ended = false
function end() {
  if (ended) return
  ended = true
  clearTimeout(timer)
  clearInterval(repeat)
  clearInterval(ping)
  document.body.className = ''
  $('#buttons').hidden = true
  $('#state').textContent = 'Disconnected'
  $('#retry').hidden = false
  conn?.close()
  peer?.destroy()
}
function start() {
  if (!/^llg-[a-f0-9]{32}$/.test(id) || !/^([a-f0-9]{32})$/.test(secret)) return end()
  peer = new Peer()
  timer = setTimeout(end, 23000)
  peer.on('error', end)
  peer.on('open', () => {
    conn = peer.connect(id, { reliable: true, serialization: 'json' })
    conn.on('open', () => conn.send(secret))
    conn.on('data', (msg) => {
      last = Date.now()
      if (msg !== 'paired' || ping) return
      clearTimeout(timer)
      document.body.className = 'ready'
      $('#buttons').hidden = false
      $('#state').textContent = 'Connected'
      ping = setInterval(() => {
        if (Date.now() - last > 26000) return end()
        conn.send('ping')
      }, 5500)
    })
    conn.on('error', end)
    conn.on('close', end)
  })
}
$('#end').onclick = end
addEventListener('pagehide', end)
for (let b of document.querySelectorAll('[data-key]')) {
  const k = b.dataset.key
  b.oncontextmenu = (e) => e.preventDefault()
  b.onpointerdown = (e) => {
    e.preventDefault()
    b.setPointerCapture(e.pointerId)
    b.classList.add('pressed')
    navigator.vibrate?.(12)
    conn.send(k)
    clearInterval(repeat)
    if (['up', 'down', 'left', 'right'].includes(k)) repeat = setInterval(() => conn.send(k), 200)
  }
  b.onlostpointercapture = () => {
    b.classList.remove('pressed')
    clearInterval(repeat)
  }
  b.onclick = (e) => {
    if (e.detail === 0) conn.send(k)
  }
}
try {
  start()
} catch {
  end()
}
