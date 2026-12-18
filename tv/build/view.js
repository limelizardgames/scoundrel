import { studs } from './sets.js'
// Orthographic software renderer. The same depth buffer drives drawing and stud picking.
const { cos, sin, min, max, ceil, floor, abs, PI } = Math
const meshes = new WeakMap()
function mesh(part) {
  if (meshes.has(part)) return meshes.get(part)
  let points = [],
    faces = []
  for (const b of part.shapes) {
    const ca = cos(b.rx),
      sa = sin(b.rx),
      cb = cos(b.ry),
      sb = sin(b.ry),
      cc = cos(b.rz),
      sc = sin(b.rz)
    function transform(x, y, z) {
      const u = ca * y - sa * z,
        v = sa * y + ca * z,
        w = cb * x + sb * v
      return [cc * w - sc * u, sc * w + cc * u, cb * v - sb * x]
    }
    let rgb = [0, 2, 4].map((i) => parseInt(b.c.slice(i, i + 2), 16))
    function solid(x, y, z, w, d, h, k) {
      const N = k || 4,
        r = min(0.042, h * 0.16, w * 0.09, d * 0.09),
        start = points.length
      const add = (a, b, c, t, n, bright = 0) => faces.push([a, b, c, t, transform(...n), rgb, bright])
      for (let l = 0; l < 4; l++) {
        const inset = l === 0 || l === 3 ? r : 0
        const a = w / 2 - inset,
          f = d / 2 - inset
        for (let i = 0; i < N; i++) {
          const u = k ? cos((i * 2 * PI) / N) : [-1, 1, 1, -1][i],
            v = k ? sin((i * 2 * PI) / N) : [-1, -1, 1, 1][i]
          const p = transform(x + a * u, y + f * v, z + [0, r, h - r, h][l])
          points.push([p[0] + b.x, p[1] + b.y, p[2] + b.z])
        }
      }
      for (let i = 0; i < N; i++) {
        let a = start + i,
          v = start + ((i + 1) % N),
          t = ((i + 0.5) * 2 * PI) / N
        const nx = k ? cos(t) : [0, 1, 0, -1][i],
          ny = k ? sin(t) : [-1, 0, 1, 0][i]
        for (let j = 0; j < 3; j++) {
          let u = j === 1 ? 1 : 0.707
          add(a, v, v + N, a + N, [nx * u, ny * u, (j - 1) * u], j === 2 ? 13 : j === 0 ? -12 : 0)
          a += N
          v += N
        }
        if (i > 0 && i < N - 1) {
          add(start, start + i + 1, start + i, null, [0, 0, -1])
          add(start + 3 * N, a, v, null, [0, 0, 1])
        }
      }
    }
    solid(0, 0, -b.h / 2 + 0.009, b.w - 0.018, b.d - 0.018, b.h - 0.018, b.k)
    for (const [x, y, z, w] of studs(b)) solid(x, y, z - 0.012, w, w, 0.21, 12)
  }
  let m = { points, faces }
  meshes.set(part, m)
  return m
}
export function camera(parts, yaw, pitch, W, H, zoom = 1) {
  const a = cos(yaw),
    b = sin(yaw),
    c = cos(pitch),
    d = sin(pitch)
  let lo = Infinity,
    hi = -Infinity,
    top = Infinity,
    bottom = -Infinity
  for (const part of parts)
    for (const [x, y, z] of mesh(part).points) {
      let u = a * x + b * y,
        v = d * (b * x - a * y) - c * z
      lo = min(lo, u)
      hi = max(hi, u)
      top = min(top, v)
      bottom = max(bottom, v)
    }
  const scale = min(W / (hi - lo), H / (bottom - top)) * 0.85 * zoom
  const ox = (W - (lo + hi) * scale) / 2,
    oy = (H - (top + bottom) * scale) / 2
  function project(x, y, z) {
    let s = b * x - a * y
    return [ox + scale * (a * x + b * y), oy + scale * (d * s - c * z), scale * (c * s + d * z)]
  }
  function unproject(x, y, z) {
    let u = (x - ox) / scale,
      v = ((y - oy) * d + z * c) / scale
    return [a * u + b * v, b * u - a * v, (z * d - (y - oy) * c) / scale]
  }
  return { a, b, c, d, scale, project, unproject }
}
export function render(canvas, parts, cam, { ghost = false, lift = 0, picking = false } = {}) {
  const W = canvas.width,
    H = canvas.height,
    ctx = canvas.getContext('2d'),
    im = ctx.createImageData(W, H)
  const pixels = new Uint32Array(im.data.buffer),
    depth = new Float32Array(W * H).fill(-1e8)
  const ids = picking ? new Uint16Array(W * H) : null
  let id = 0
  function triangle([x, y, z], B, C, col) {
    const u = B[0] - x,
      v = B[1] - y,
      w = C[0] - x,
      t = C[1] - y,
      det = u * t - v * w
    if (det >= -0.00001) return
    const xa = max(0, ceil(min(x, B[0], C[0]))),
      xb = min(W - 1, floor(max(x, B[0], C[0])))
    const ya = max(0, ceil(min(y, B[1], C[1]))),
      yb = min(H - 1, floor(max(y, B[1], C[1])))
    const dx = (B[2] - z) / det,
      dy = (C[2] - z) / det
    for (let j = ya; j <= yb; j++) {
      let f = (xa - x) * t - (j - y) * w,
        g = (j - y) * u - (xa - x) * v,
        l = j * W + xa
      for (let i = xa; i <= xb; i++, l++, f += t, g -= v) {
        if (f > 0.0001 || g > 0.0001 || f + g < det - 0.0001) continue
        const value = z + f * dx + g * dy
        if (value <= depth[l]) continue
        depth[l] = value
        pixels[l] = col
        if (ids) ids[l] = id
      }
    }
  }
  const { a, b, c, d } = cam
  for (let p of parts) {
    const { points, faces } = mesh(p)
    const pos = points.map(([x, y, z]) => cam.project(x, y, z + (p === parts.at(-1) ? lift : 0)))
    for (let [i, j, k, t, [x, y, z], rgb, edge] of faces) {
      const front = b * x - a * y,
        normal = front * c + z * d
      if (normal < 0) continue
      const side = a * x + b * y
      const light = max(0, -side * 0.51 + front * 0.46 + z * 0.73)
      const spec = 60 * max(0, normal * 0.89 - side * 0.33 + (z * c - front * d) * 0.31) ** 26
      const mul = 0.625 + 0.48 * light + 0.102 * z
      if (ghost) rgb = [66, 171, 246]
      const col =
        0xff000000 |
        clamp(rgb[0] * mul + spec + edge) |
        (clamp(rgb[1] * mul + spec + edge) << 8) |
        (clamp(rgb[2] * mul + spec + edge) << 16)
      triangle(pos[i], pos[j], pos[k], col)
      if (t != null) triangle(pos[i], pos[k], pos[t], col)
    }
    id++
  }
  // Short-range contact shading at seams and around studs.
  const step = max(1, Math.round(cam.scale * 0.063))
  for (let i = 0; i < pixels.length; i++) {
    if (!pixels[i]) continue
    const z = depth[i],
      w = W * step
    let light = 1
    if (depth[i - step] > z + step) light -= 0.09
    if (depth[i + step] > z + step) light -= 0.09
    if (depth[i - w] > z + step) light -= 0.09
    if (depth[i + w] > z + step) light -= 0.09
    if (light < 1) {
      let j = i * 4
      im.data[j] *= light
      im.data[j + 1] *= light
      im.data[j + 2] *= light
    }
  }
  ctx.putImageData(im, 0, 0)
  return (x, y) => {
    let i = floor(y) * W + floor(x)
    if (x < 0 || y < 0 || x >= W || y >= H || !pixels[i]) return null
    return { id: ids?.[i], point: cam.unproject(x, y, depth[i]) }
  }
}
const clamp = (v) => min(255, max(0, v))
export function thumbnail(el, p) {
  el.width = 200
  el.height = 128
  render(el, [p], camera([p], 0.52, 0.48, 200, 128))
}
