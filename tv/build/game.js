import { icon } from './icons.js'
import { box } from './sets.js'
import { camera, render, thumbnail } from './view.js'

const colors = [
  'f04436',
  'ff8e24',
  'ffd334',
  '43ae56',
  '1ea99a',
  '2981ef',
  '8f60d4',
  'ff8db6',
  '884326',
  'ffe2b9',
  'fafaf7',
  '9ea8b9',
  '2a3042',
]
const sizes = [
  [1, 1],
  [2, 1],
  [2, 2],
  [3, 1],
  [4, 1],
  [4, 2],
  [6, 2],
  [4, 4],
]
const plate = { shapes: [box('abc9d9', 0, 0, -0.43, 16, 16, 0.43, 1)] }
function block(x, y, z, w, d, c) {
  return { name: w + ' × ' + d, shapes: [box(c, x + w / 2, y + d / 2, z, w, d, 1, 1)], x, y, z, w, d, c }
}
export function freePreview(canvas, bricks) {
  const parts = [plate, ...bricks.map((b) => block(b.x, b.y, b.z, b.w, b.d, b.c))]
  canvas.width = 560
  canvas.height = 440
  render(canvas, parts, camera(parts, 0.53, 0.68, 560, 440))
}
function overlap(a, b) {
  return a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.d && b.y < a.y + a.d
}
const bound = (v, l, h) => Math.max(l, Math.min(v, h))
function choices(set, n) {
  let correct = set.pieces[n],
    pool = [correct],
    idx = n
  // Keep alternatives distinct even if the required part is a minor variation.
  for (let i = 1; i < set.pieces.length && pool.length < 4; i++) {
    idx = (idx + 1) % set.pieces.length
    let p = set.pieces[idx]
    if (!pool.some((other) => other.name === p.name)) pool.push(p)
  }
  pool.push(...pool.splice(0, (n * 19 + Math.floor(n / 4) * 3 + set.name.length) % pool.length))
  return pool
}
export function play(set, { db, save, toast, clickSound, round, modal, main, dialog, art }) {
  const free = !set,
    total = set?.pieces.length,
    $ = (s) => main.querySelector(s)
  let n = free ? 0 : db.progress[set.id] || 0,
    furthest = n
  let built = free ? db.free.map((b) => block(b.x, b.y, b.z, b.w, b.d, b.c)) : [],
    past = [],
    future = []
  let yaw = set?.yaw ?? 0.53,
    pitch = set?.pitch ?? 0.68,
    zoom = 1,
    cam,
    pick,
    hit,
    frame,
    anim,
    hover
  let slot = free ? 2 : -1,
    color = 0,
    turned = false,
    erase = false,
    pool = [],
    drag,
    start,
    solution = false
  const done = () => !free && n === total
  const button = (cmd, i, t) => round(cmd, i, t).replace('data-action', 'data-cmd')
  main.innerHTML = `<div class="shell studio">
 <div class="row studioTop"><div class="actions"><a class="round" aria-label="Back to sets" href="#library">${icon('left')}</a><h2>${set?.name || 'Free Build'}</h2></div>
 <div class="actions">${button('undo', 'undo', 'Undo')}${button('redo', 'redo', 'Redo')}${button('reset', 'reset', free ? 'Clear board' : 'Restart set')}</div></div>
 <div class="work"><div class="stage">
 <canvas class="model" aria-label="3D building area"></canvas><canvas class="ghost"></canvas>
 <div class="views">${button('in', 'plus', 'Zoom in')}${button('out', 'minus', 'Zoom out')}${button('home', 'expand', 'Reset view')}</div>
 <div class="orientation">${button('left', 'left', 'Rotate left')}<span>Drag to rotate</span>${button('right', 'right', 'Rotate right')}</div>
 <div class="count"></div></div>
 <aside></aside></div></div>`
  const stage = $('.stage'),
    canvas = $('.model'),
    ghost = $('.ghost'),
    aside = $('aside')
  const bc = (k) => $('[data-cmd="' + k + '"]')
  function dims() {
    let [w, d] = sizes[slot]
    return turned ? [d, w] : [w, d]
  }
  function paint(lift = 0) {
    const pieces = free ? [plate, ...built] : set.pieces.slice(0, n)
    let fit = free ? pieces : set.pieces.slice(0, n + 1)
    const W = canvas.width,
      H = canvas.height
    cam = camera(fit, yaw, pitch, W, H, zoom)
    pick = render(canvas, pieces, cam, { lift, picking: free })
    guide()
  }
  function guide() {
    let p = free ? hover : set.pieces[n]
    hit = null
    if (!p) ghost.getContext('2d').clearRect(0, 0, ghost.width, ghost.height)
    else hit = render(ghost, [p], cam, { ghost: !free && slot < 0 })
    ghost.classList.toggle('chosen', free || slot >= 0)
  }
  function schedule() {
    if (!frame)
      frame = requestAnimationFrame(() => {
        frame = 0
        paint()
      })
  }
  function resize() {
    const ratio = Math.min(devicePixelRatio * 1.25, 2, 1150 / stage.clientWidth, 980 / stage.clientHeight)
    canvas.width = ghost.width = Math.round((stage.clientWidth - 10) * ratio)
    canvas.height = ghost.height = Math.round((stage.clientHeight - 90) * ratio)
    paint()
  }
  const observer = new ResizeObserver(resize)
  observer.observe(stage)
  function animate() {
    cancelAnimationFrame(anim)
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return paint()
    let begin = performance.now()
    function run(now) {
      let f = Math.min(1, (now - begin) / 205)
      paint((1 - f) ** 3 * 1.5)
      if (f < 1) anim = requestAnimationFrame(run)
    }
    anim = requestAnimationFrame(run)
  }
  function updateButtons() {
    bc('undo').disabled = free ? !past.length : !n
    bc('redo').disabled = free ? !future.length : n >= furthest
    bc('reset').disabled = free ? !built.length : !n
    $('.count').textContent = free
      ? built.length + (built.length === 1 ? ' piece' : ' pieces')
      : n + ' / ' + total + ' pieces'
  }
  function exportImage() {
    const parts = free ? [plate, ...built] : set.pieces
    const image = document.createElement('canvas')
    image.width = 1600
    image.height = 1400
    render(image, parts, camera(parts, yaw, pitch, image.width, image.height))
    image.toBlob((blob) => {
      if (!blob) return toast('Could not save this image.')
      const a = document.createElement('a')
      a.href = URL.createObjectURL(blob)
      a.download = 'BuildIt-' + (set?.id || 'free') + '.png'
      a.click()
      setTimeout(() => URL.revokeObjectURL(a.href), 30000)
    })
  }
  function panel() {
    updateButtons()
    if (done()) {
      aside.innerHTML = `<div class="victory">${icon('star', 47)}<h2>Set complete!</h2><p>All ${total} pieces are in place. Spin your model to see it from every side.</p><a class="primary" href="#library">Choose another set</a><button class="flat" data-cmd="photo">Save image</button><button class="flat" data-cmd="reset">Build again</button></div>`
      return
    }
    if (free) {
      pool = sizes.map((s, i) => block(0, 0, 0, s[turned ? 1 : 0], s[turned ? 0 : 1], colors[color]))
      aside.innerHTML = `<div class="row"><h3>Brick tray</h3><div class="actions">${button('turn', 'reset', 'Rotate brick (R)')}${button('erase', 'trash', 'Remove a brick')}</div></div>
   <p class="instruction">${erase ? 'Tap a brick to remove it.' : 'Pick a brick and tap a stud to build.'}</p>
   <div class="colors">${colors.map((c, i) => `<button style="background:#${c}" aria-label="Color #${c}" aria-pressed="${i === color}" data-color="${i}">${i === color ? icon('check', 16) : ''}</button>`).join('')}</div>
   <div class="tray free"></div><button class="flat save-photo" data-cmd="photo">Save image</button>`
      bc('erase').classList.toggle('erasing', erase)
    } else {
      let part = set.pieces[n]
      pool = choices(set, n)
      aside.innerHTML = `<div class="row"><span class="step">STEP ${n + 1} OF ${total}</span><button data-cmd="preview" class="preview">${icon('eye', 18)} Preview</button></div>
   <div class="progress"><div style="width:${(100 * n) / total}%"></div></div>
   <h2>${part.group}</h2><p class="instruction" aria-live="polite">Find the <b>${part.name.toLowerCase()}</b> that matches the blue shape.</p>
   <div class="tray"></div><div class="actions"><button class="flat" data-cmd="hint">${icon('hint')} Hint</button><button class="primary" data-cmd="place" disabled>Place piece ${icon('right', 17)}</button></div>`
    }
    $('.tray').innerHTML = pool
      .map((p, i) => `<button data-slot="${i}" aria-label="${p.name}"><canvas></canvas>${p.name}</button>`)
      .join('')
    main.querySelectorAll('[data-slot] canvas').forEach((el, i) => thumbnail(el, pool[i]))
    mark()
  }
  function mark() {
    main.querySelectorAll('[data-slot]').forEach((el, i) => {
      el.classList.toggle('match', !free && (solution || db.hints) && pool[i] === set.pieces[n])
      el.setAttribute('aria-pressed', slot === i && !erase)
    })
    if (free) return
    if (!done()) {
      bc('place').disabled = slot < 0
      if (slot >= 0) $('.instruction').textContent = 'Tap the highlight or press Place piece to snap it in.'
    }
  }
  function persist() {
    if (free) db.free = built.map(({ x, y, z, w, d, c }) => ({ x, y, z, w, d, c }))
    else db.progress[set.id] = n
    save()
  }
  function finish() {
    clickSound(true)
    modal(
      'Set complete!',
      `<div class="art" style="--bg:${set.color}">${art(set)}</div><p>You placed all ${total} pieces of ${set.name}. Find it anytime in My Builds.</p>
   <div class="actions"><button class="flat" data-action="close">View model</button><a class="primary" href="#library">More sets</a></div>`,
    )
  }
  function advance(delta, placed = false) {
    if (n + delta < 0 || n + delta > total) return
    n += delta
    furthest = Math.max(furthest, n)
    slot = -1
    solution = false
    persist()
    panel()
    if (placed) {
      clickSound()
      animate()
      if (done()) finish()
    } else {
      cancelAnimationFrame(anim)
      paint()
    }
  }
  function select(i) {
    if (free) {
      erase = false
      slot = i
      bc('erase').classList.remove('erasing')
      $('.instruction').textContent = 'Tap a stud to place your brick.'
    } else if (done()) return false
    else if (pool[i] !== set.pieces[n]) {
      const el = $('[data-slot="' + i + '"]')
      el.animate(
        [
          { transform: 'translateX(0)' },
          { transform: 'translateX(-5px)', background: '#ffdad7' },
          { transform: 'translateX(5px)' },
          { transform: 'translateX(0)' },
        ],
        220,
      )
      $('.instruction').innerHTML = 'Try again. Look for the <b>' + set.pieces[n].name.toLowerCase() + '</b>.'
      slot = -1
      mark()
      guide()
      return false
    } else slot = i
    mark()
    guide()
    return true
  }
  function coords(e) {
    const r = canvas.getBoundingClientRect()
    return [((e.clientX - r.left) * canvas.width) / r.width, ((e.clientY - r.top) * canvas.height) / r.height]
  }
  function target(e) {
    const [x, y] = coords(e)
    if (!hit) return false
    for (let j = -20; j <= 20; j += 5) for (let i = -20; i <= 20; i += 5) if (hit(x + i, y + j)) return true
    return false
  }
  function candidate(e) {
    const data = pick?.(...coords(e))
    if (!data) return
    let [x, y] = data.point,
      [w, d] = dims()
    x = bound(Math.floor(x) - (w >> 1) + (w % 2 ? 0 : 1), -8, 8 - w)
    y = bound(Math.floor(y) - (d >> 1) + (d % 2 ? 0 : 1), -8, 8 - d)
    const b = block(x, y, 0, w, d, colors[color])
    for (const q of built) if (overlap(b, q)) b.z = Math.max(b.z, q.z + 1)
    b.shapes[0].z = b.z + 0.5
    return b
  }
  function change(next, add = false) {
    past.push(built)
    if (past.length > 100) past.shift()
    future = []
    built = next
    hover = null
    persist()
    updateButtons()
    clickSound()
    paint()
    if (add) animate()
  }
  function placeFree(e) {
    if (erase) {
      let id = pick?.(...coords(e))?.id
      if (!id) return
      let next = built.filter((_, i) => i !== id - 1)
      if (next.some((b) => b.z && !next.some((q) => q.z === b.z - 1 && overlap(b, q))))
        return toast('Remove the bricks above this one first.')
      change(next)
    } else {
      const b = candidate(e)
      if (!b) return
      if (b.z >= 24 || built.length >= 500) return toast('Board limit reached. Remove a brick to make room.')
      change([...built, b], true)
    }
  }
  function tap(e) {
    if (free) return placeFree(e)
    if (done()) return
    if (slot < 0) return toast('Choose a matching piece from the tray first.')
    if (!target(e)) return toast('Tap the highlighted area or use Place piece.')
    advance(1, true)
  }
  function command(cmd) {
    switch (cmd) {
      case 'left':
        yaw -= 0.55
        break
      case 'right':
        yaw += 0.55
        break
      case 'in':
        zoom = Math.min(zoom * 1.18, 2.6)
        break
      case 'out':
        zoom = Math.max(zoom / 1.18, 0.55)
        break
      case 'home':
        yaw = set?.yaw ?? 0.53
        pitch = set?.pitch ?? 0.68
        zoom = 1
        break
      case 'preview':
        return modal(
          set.name,
          `<div class="art" style="--bg:${set.color}">${art(set)}</div><p>${n} of ${total} pieces placed</p><button class="primary" data-action="close">Back to building</button>`,
        )
      case 'hint':
        solution = true
        return mark()
      case 'place':
        if (slot >= 0 && !done()) advance(1, true)
        return
      case 'photo':
        return exportImage()
      case 'turn':
        turned = !turned
        erase = false
        panel()
        return
      case 'erase':
        erase = !erase
        hover = null
        panel()
        guide()
        return
      case 'undo':
      case 'redo': {
        const undo = cmd === 'undo'
        if (!free) {
          if (undo || n < furthest) advance(undo ? -1 : 1)
          return
        }
        let src = undo ? past : future,
          dst = undo ? future : past
        if (src.length) {
          dst.push(built)
          built = src.pop()
          hover = null
          persist()
          updateButtons()
          paint()
        }
        return
      }
      case 'reset':
        modal(
          free ? 'Clear board?' : 'Restart set?',
          `<p>${free ? 'This will remove all bricks from your board.' : 'Your progress on this set will start over.'}</p>
    <div class="actions"><button class="flat" data-action="close">Cancel</button><button class="primary" id="confirm">${free ? 'Clear board' : 'Restart'}</button></div>`,
        )
        dialog.querySelector('#confirm').onclick = () => {
          dialog.close()
          if (free) change([])
          else {
            furthest = 0
            advance(-n)
          }
          command('home')
        }
        return
    }
    hover = null
    schedule()
  }
  const abort = new AbortController(),
    on = (el, event, fn) => el.addEventListener(event, fn, { signal: abort.signal })
  on(main, 'hints', mark)
  on(main, 'click', (e) => {
    let b = e.target.closest('button')
    if (!b) return
    if (b.dataset.cmd) command(b.dataset.cmd)
    if (b.dataset.color) {
      color = +b.dataset.color
      erase = false
      panel()
    }
    if (b.dataset.slot && e.detail === 0) select(+b.dataset.slot)
  })
  on(main, 'pointerdown', (e) => {
    if (e.button !== 0 || start) return
    const item = e.target.closest('[data-slot]')
    if (!item && e.target !== canvas) return
    start = {
      x: e.clientX,
      y: e.clientY,
      yaw,
      pitch,
      id: e.pointerId,
      tray: !!item,
      valid: !item || select(+item.dataset.slot),
    }
    main.setPointerCapture(e.pointerId)
  })
  on(main, 'pointermove', (e) => {
    if (!start) {
      if (free && !erase && e.pointerType === 'mouse' && e.target === canvas) {
        hover = candidate(e)
        guide()
      } else if (hover) {
        hover = null
        guide()
      }
      return
    }
    if (e.pointerId !== start.id) return
    const dx = e.clientX - start.x,
      dy = e.clientY - start.y
    if (!start.moved && Math.hypot(dx, dy) < 6) return
    start.moved = true
    if (start.tray) {
      if (!start.valid) return
      if (!drag) {
        drag = document.createElement('canvas')
        drag.className = 'dragPiece'
        thumbnail(drag, pool[slot])
        document.body.append(drag)
      }
      drag.style.left = e.clientX + 'px'
      drag.style.top = e.clientY + 'px'
      if (free) {
        hover = candidate(e)
        guide()
      }
    } else {
      yaw = start.yaw - dx * 0.011
      pitch = bound(start.pitch + dy * 0.008, 0.07, 1.55)
      hover = null
      schedule()
    }
  })
  function end() {
    start = null
    drag?.remove()
    drag = null
    hover = null
  }
  on(main, 'pointerup', (e) => {
    if (start?.id !== e.pointerId) return
    if (start.tray) {
      if (start.valid && start.moved) {
        if (free) placeFree(e)
        else if (target(e)) advance(1, true)
      }
    } else if (!start.moved) tap(e)
    end()
    guide()
  })
  on(main, 'pointercancel', () => {
    end()
    guide()
  })
  on(canvas, 'wheel', (e) => {
    e.preventDefault()
    command(e.deltaY > 0 ? 'out' : 'in')
  })
  on(document, 'keydown', (e) => {
    if (dialog.open || e.altKey || e.metaKey || e.ctrlKey) return
    if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
      command(e.key === 'ArrowLeft' ? 'left' : 'right')
      e.preventDefault()
    }
    if (free && e.key.toLowerCase() === 'r') command('turn')
    if (!done() && +e.key > 0 && +e.key <= pool.length) select(+e.key - 1)
    if (!free && !done() && e.key === 'Enter' && slot >= 0 && !e.target.closest('button,a')) {
      command('place')
      e.preventDefault()
    }
  })
  // Controller cursor uses stud coordinates, independent of camera zoom.
  let cx=0,cy=0
  function cursor(){
    const [w,d]=dims()
    cx=bound(cx,-8,8-w);cy=bound(cy,-8,8-d)
    const b=block(cx,cy,0,w,d,colors[color])
    for(const q of built)if(overlap(b,q)) b.z=Math.max(b.z,q.z+1)
    b.shapes[0].z=b.z+.5
    hover=b
    guide()
  }
  window.tvMove=action=>{
    if(action==='lb'||action==='rb'){command(action==='lb'?'left':'right'); if(free)cursor();return}
    if(!free){
      if(action==='x')command('hint')
      if(action==='y')command('undo')
      return
    }
    erase=false
    if(action==='up')cy++
    if(action==='down')cy--
    if(action==='left')cx--
    if(action==='right')cx++
    if(action==='x'){color=(color+1)%colors.length;panel()}
    if(action==='y'){slot=(slot+1)%sizes.length;panel()}
    if(action==='turn')command('turn')
    if(action==='undo')command('undo')
    cursor()
    if(action==='ok'){
     if(hover.z>=24||built.length>=500)return toast('Board limit reached')
     change([...built,hover],true)
     cursor()
    }
  }
  panel()
  resize()
  return () => {
    abort.abort()
    observer.disconnect()
    delete window.tvMove
    cancelAnimationFrame(frame)
    cancelAnimationFrame(anim)
    end()
  }
}
