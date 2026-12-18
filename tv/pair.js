// Signaling is only started on demand. The secret stays in the URL fragment
// and is checked over the WebRTC data channel, never sent as peer metadata.
import './lib/peer.js'
import QR from './lib/qr.js'
function random() {
  return Array.from(crypto.getRandomValues(new Uint8Array(16)), (n) => n.toString(16).padStart(2, '0')).join(
    '',
  )
}
const allowed = new Set([
  'left',
  'right',
  'up',
  'down',
  'ok',
  'back',
  'x',
  'y',
  'lb',
  'rb',
  'turn',
  'undo',
  'menu',
])
export function host(canvas, send, report) {
  const secret = random(),
    peer = new Peer('llg-' + random())
  let active = null,
    stopped = false,
    last = 0,
    alive = Date.now()
  const expiry = setTimeout(() => finish('Pairing expired. Try again for a fresh code.'), 120000)
  const health = setInterval(() => {
    if (active && Date.now() - alive > 35000) finish('Phone disconnected')
  }, 5000)
  function finish(message) {
    if (stopped) return
    stopped = true
    clearTimeout(expiry)
    clearInterval(health)
    active?.close()
    peer.destroy()
    if (message) report('ended', message)
  }
  peer.on('open', (id) => {
    const url = new URL('remote.html', location.href)
    url.hash = id + '.' + secret
    QR.toCanvas(canvas, url.href, { width: 500, margin: 4, errorCorrectionLevel: 'M' }, (err) => {
      if (err) {
        finish('Could not draw the QR code.')
        return
      }
      canvas.hidden = false
      report('ready')
    })
  })
  peer.on('error', () => {
    if (!active) finish('Could not reach the pairing service. Check the connection and try again.')
  })
  peer.on('connection', (conn) => {
    if (active || stopped) {
      conn.close()
      return
    }
    const limit = setTimeout(() => conn.close(), 8000)
    conn.on('data', (msg) => {
      if (stopped || typeof msg !== 'string' || msg.length > 64) return
      if (!active) {
        if (msg !== secret) {
          conn.close()
          return
        }
        active = conn
        alive = Date.now()
        clearTimeout(expiry)
        clearTimeout(limit)
        conn.send('paired')
        report('online')
        return
      }
      if (conn !== active) return
      alive = Date.now()
      if (msg === 'ping') {
        conn.send('pong')
        return
      }
      if (allowed.has(msg) && Date.now() - last > 38) {
        last = Date.now()
        send(msg)
      }
    })
    const gone = () => {
      clearTimeout(limit)
      if (active === conn) finish('Phone disconnected')
    }
    conn.on('close', gone)
    conn.on('error', gone)
  })
  return { close: () => finish() }
}
