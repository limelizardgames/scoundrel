// Parts are rigid assemblies. Coordinates are measured in stud pitches, Z up.
const pine = '136343',
  leaf = '409544',
  grass = '84bd45',
  lime = 'a2cf47',
  bark = '713622',
  oak = 'ad5629',
  wood = 'd97c38',
  tan = 'f7bd69',
  cream = 'fff1c7',
  white = 'fffdf5',
  blue = '8bdaeb',
  sea = '27b7a7',
  teal = '126067',
  navy = '1c4058',
  black = '252534',
  gray = '909ca5',
  stone = 'c1c5c6',
  red = 'ee3931',
  gold = 'ffb312',
  sun = 'ffdc34',
  pink = 'ff83aa',
  rose = 'e8336a',
  blush = 'ffbcd1',
  purple = '9669df'
let pieces, group
function step(name) {
  group = name
}
function part(name, ...shapes) {
  pieces.push({ name, group, shapes })
}
export function box(c, x, y, z, w, d, h, s = 0, rz = 0, ry = 0, rx = 0, k = 0) {
  return { c, x, y, z: z + h / 2, w, d, h, s, rz, ry, rx, k }
}
const cyl = (c, x, y, z, w, h, s = 0, ry = 0, rx = 0, k = 20) => box(c, x, y, z, w, w, h, s, 0, ry, rx, k)
function brick(c, x, y, z, w, d, h = 1, s = 1, name = 'Brick') {
  part(name, box(c, x, y, z, w, d, h, s))
}
function disk(c, x, y, z, w = 1, h = 0.4, s = 1, name = 'Round plate') {
  part(name, cyl(c, x, y, z, w, h, s))
}
function flower(x, y, z, color, r = 0.38, a = 0) {
  let shapes = [cyl(leaf, x, y, z, 0.24, 0.47), cyl(gold, x, y, z + 0.46, r, 0.31)]
  for (let i = 0; i < 5; i++) {
    let t = i * 1.257 + a
    shapes.push(cyl(color, x + r * 0.76 * Math.cos(t), y + r * 0.76 * Math.sin(t), z + 0.39, r * 1.04, 0.25))
  }
  part('Blossom', ...shapes)
}
function tree(x, y, z, scale = 1) {
  const f = scale
  disk(bark, x, y, z, 0.83 * f, 1.8 * f, 1, 'Trunk')
  for (let i = 0; i < 4; i++) {
    let b = z + (1.2 + 1.24 * i) * f,
      r = (3.35 - i * 0.56) * f,
      c = [pine, '13744a', '1d8652', '48a845'][i]
    let layer = [
      cyl(c, x, y, b, r, 0.39 * f, 0, 0, 0, 8),
      cyl(c, x, y, b + 0.39 * f, r * 0.78, 0.52 * f, 0, 0, 0, 8),
      cyl(c, x, y, b + 0.91 * f, r * 0.56, 0.36 * f, 1, 0, 0, 8),
    ]
    for (let j = 0; j < 8; j++) {
      let t = (j * Math.PI) / 4 + i * 0.34
      layer.push(
        box(
          c,
          x + Math.cos(t) * r * 0.42,
          y + Math.sin(t) * r * 0.42,
          b - 0.06 * f,
          r * 0.48,
          r * 0.29,
          0.42 * f,
          r > 2 ? 1 : 0,
          t,
          -0.32,
        ),
      )
    }
    part('Fir branches', ...layer)
  }
  disk('52ac45', x, y, z + 6.19 * f, 0.68 * f, 0.65 * f, 1, 'Fir tip')
}
function windowPane(x, y, z, w, h, trim = bark, glass = blue, side = false) {
  let shapes = []
  function bar(c, X, Y, Z, W, D, H) {
    shapes.push(side ? box(c, x - Y, y + X, z + Z, D, W, H) : box(c, x + X, y + Y, z + Z, W, D, H))
  }
  bar(glass, 0, 0, 0.1, w - 0.15, 0.25, h - 0.2)
  for (let j of [-1, 0, 1]) {
    bar(trim, ((w - 0.18) * j) / 2, -0.12, 0, j ? 0.19 : 0.12, 0.24, h)
    bar(trim, 0, -0.12, ((h - 0.18) * (j + 1)) / 2, w, 0.24, j ? 0.19 : 0.12)
  }
  bar(cream, 0, -0.14, -0.14, w + 0.35, 0.45, 0.18)
  part('Window', ...shapes)
}
function cabin() {
  step('Forest floor')
  brick('5c8736', 0, 0, 0, 14, 10, 0.44, 1, 'Base')
  brick(grass, 0, 0, 0.44, 14, 10, 0.36)
  for (let j of [-1, 1]) {
    brick(grass, 0, j * 5.5, 0.24, 12, 1, 0.56)
    brick(grass, j * 7.5, 0, 0.24, 1, 8, 0.56)
  }
  for (let x of [-4.5, -1.5, 1.5, 4.5]) brick('889098', x, 0.5, 0.8, 3, 7, 0.52, 1, 'Foundation')
  step('Log walls')
  for (let i = 0; i < 5; i++) {
    let z = 1.32 + i * 0.91,
      c = [oak, wood, 'bd5f28', 'dc813b', 'b05729'][i]
    brick(c, 0, 0.5, z, 8, 7, 0.91, 1, 'Log course')
    for (let j of [-1, 1]) {
      let x = j * 3.54
      part(
        'Corner log',
        box(bark, x, 0.5, z, 0.96, 7.4, 0.91),
        cyl(tan, x, -3.23, z + 0.39, 0.68, 0.12, 0, 0, Math.PI / 2),
        cyl(oak, x, -3.3, z + 0.425, 0.36, 0.05, 0, 0, Math.PI / 2),
      )
    }
  }
  step('Door and windows')
  part(
    'Door frame',
    box(bark, -1.46, -3.18, 1.32, 2.5, 0.38, 3.94),
    box(teal, -1.46, -3.4, 1.32, 2.07, 0.22, 3.65),
  )
  windowPane(-1.46, -3.57, 3.31, 1.58, 1.36, teal, 'ffd052')
  part(
    'Handle',
    cyl(gold, -0.81, -3.62, 2.48, 0.29, 0.18, 0, 0, 1.57),
    box(navy, -1.46, -3.56, 1.51, 1.55, 0.12, 1.33),
  )
  windowPane(1.59, -3.2, 2.6, 2.22, 2.23, bark, 'ffcf4c')
  for (let x of [0.29, 2.89]) brick('226c64', x, -3.24, 2.6, 0.4, 0.3, 2.23, 0, 'Shutter')
  for (let y of [-1.12, 2.11]) windowPane(4.19, y, 2.55, 2.15, 2.33, bark, 'ffd056', true)
  part(
    'Window box',
    box(bark, 1.59, -3.51, 2.02, 2.8, 0.9, 0.53, 1),
    box(leaf, 1.59, -3.51, 2.55, 2.75, 0.84, 0.25, 1),
  )
  for (let i = 0; i < 4; i++) flower(0.55 + i * 0.69, -3.69, 2.7, [red, white, gold, red][i], 0.31)
  part(
    'Porch light',
    box(black, -0.03, -3.61, 4.56, 0.54, 0.71, 0.21),
    cyl(gold, -0.03, -3.63, 3.9, 0.45, 0.66),
    cyl(black, -0.03, -3.63, 3.77, 0.53, 0.15),
  )
  step('Loft')
  brick(bark, 0, 0.5, 5.87, 8, 8, 0.5)
  for (let i = 0; i < 4; i++)
    part(
      'Gable',
      ...[0, 1].map((j) =>
        box(i % 2 ? wood : oak, 0, 0.5, 6.37 + i * 0.82 + j * 0.41, 6.68 - i * 1.66 - j * 0.83, 7, 0.41),
      ),
    )
  windowPane(0, -3.2, 6.64, 2.14, 2.18, bark, 'ffce4a')
  step('Shingled roof')
  for (let j of [-1, 1]) {
    const angle = j * 0.77
    for (let i = 0; i < 5; i++) {
      let x = j * (4.69 - i * 1.02),
        z = 5.42 + i * 0.99
      let pieces = []
      for (let k = 0; k < 6; k++)
        pieces.push(
          box(
            ['164153', '164d60', '20566a', '164456'][(i + k * 3) % 4],
            x,
            -3.35 + k * 1.54,
            z,
            1.51,
            1.54,
            0.49,
            (k + i) % 3 === 0 ? 1 : 0,
            0,
            angle,
          ),
        )
      pieces.push(
        box('113046', x, -4.25, z - 0.06, 1.52, 0.36, 0.64, 0, 0, angle),
        box(tan, x - 0.16 * j, -4.08, z - 0.35, 1.54, 0.28, 0.32, 0, 0, angle),
      )
      part('Roof slope', ...pieces)
    }
  }
  brick('12364a', 0, 0.5, 10.13, 0.98, 10, 0.48, 1, 'Ridge')
  step('Chimney')
  for (let i = 0; i < 4; i++)
    brick(['8e4634', 'bc5940'][i % 2], 2.66, 2.69, 7.15 + 0.88 * i, 1.49, 1.55, 0.88, 1, 'Chimney')
  brick('592d29', 2.66, 2.69, 10.67, 1.91, 1.94, 0.41, 1, 'Chimney cap')
  step('Stepping stones')
  for (let i = 0; i < 3; i++)
    brick(stone, -1.46, -5.5 + i, 0.8, 2 + (i === 2 ? 1 : 0), 1, 0.2 + i * 0.15, 0, 'Step')
  for (let j of [-1, 1]) {
    step(j < 0 ? 'Tall fir' : 'Small fir')
    tree(j < 0 ? -6 : 6, j < 0 ? 0.35 : 2, 0.8, j < 0 ? 1.26 : 0.94)
  }
  step('Garden')
  for (let i = 0; i < 4; i++) brick(wood, 3.5 + i, -4, 0.8, 0.39, 0.44, 1.52, 1, 'Fence post')
  for (let i = 0; i < 2; i++) brick(tan, 5, -4.27, 1.06 + 0.7 * i, 3.63, 0.23, 0.31, 0, 'Fence rail')
  for (let [x, y] of [
    [-6.3, -2.6],
    [-4.5, -3.95],
    [6.5, -1.5],
    [2, -4.96],
    [-3.8, -5.3],
  ]) {
    part(
      'Shrub',
      cyl(leaf, x, y, 0.8, 1.34, 0.6, 1, 0, 0, 8),
      cyl(lime, x + 0.22, y, 0.8 + 0.6, 0.94, 0.41, 1, 0, 0, 8),
    )
    flower(x + 0.22, y, 1.81, x < 0 ? gold : red)
  }
  for (let x of [-5.45, -3, 0.35, 3.46, 5.27]) flower(x, -5.5, 0.8, x < 0 || x > 4 ? red : gold, 0.44)
}
function bonsai() {
  step('Ceramic pot')
  for (let x of [-2.4, 2.4]) brick(bark, x, 0, 0, 1.25, 3, 0.48, 0, 'Foot')
  brick(navy, 0, 0, 0.48, 6, 4, 0.52)
  brick('255579', 0, 0, 1, 7, 4.5, 0.89)
  brick(navy, 0, 0, 1.89, 7.45, 5, 0.42)
  brick('684334', 0, 0, 2.31, 6.52, 4, 0.19, 1, 'Soil')
  for (let x of [-2.4, 2.4]) {
    disk(leaf, x, 0, 2.5, 1.7, 0.33)
    disk(lime, x, 0, 2.83, 1.1, 0.32)
  }
  step('Twisted trunk')
  function branch(x, y, z, w, h, t, a = 0) {
    part('Branch', box('63301e', x, y, z, w, w, h, 1, a, t, 0, 8))
  }
  branch(0, 0, 2.5, 1.67, 1.14, 0)
  branch(-0.53, 0, 3, 1.29, 2.58, -0.46)
  branch(-0.24, 0, 4.66, 1.15, 3.1, 0.76)
  branch(0.48, 0, 6.89, 0.93, 1.8, -0.29)
  branch(-1.95, 0.06, 4.79, 0.86, 2.78, -1.19)
  branch(-3.13, 0, 5.93, 0.75, 1.45, -0.31)
  branch(2.05, 0, 6.21, 0.85, 3.39, 1.07)
  branch(0.14, 1.01, 6.94, 0.85, 2.4, -0.57, -1.57)
  for (let [x, y, z] of [
    [-3.75, 0, 6.45],
    [3.63, 0.3, 7.1],
    [-1, 1.4, 8.4],
    [0.14, -0.6, 8.45],
    [-1.88, -0.25, 7.15],
    [2.1, -0.66, 7.91],
  ]) {
    step('Cherry blossoms')
    part('Bough', cyl(pine, x, y, z, 2.56, 0.27, 1, 0, 0, 8), box(leaf, x, y, z + 0.16, 3, 1, 0.21, 1, 0.42))
    for (let i = 0; i < 7; i++) {
      let a = i * 1.047 + x,
        rx = x + Math.cos(a) * (i === 6 ? 0 : 1.19),
        ry = y + Math.sin(a) * (i === 6 ? 0 : 1.12),
        h = z + 0.23 + (i === 6 ? 0.5 : (i % 3) * 0.1)
      let c = [pink, blush, 'ff6199', 'ffccdd'][i % 4]
      let shapes = [cyl(c, rx, ry, h, 1.13, 0.47, 1, 0, 0, 8)]
      for (let j = 0; j < 5; j++)
        shapes.push(
          cyl(
            c,
            rx + 0.51 * Math.cos(j * 1.257 + a),
            ry + 0.51 * Math.sin(j * 1.257 + a),
            h + 0.24,
            0.73,
            0.36,
            0,
          ),
        )
      shapes.push(cyl(i % 2 ? white : rose, rx, ry, h + 0.55, 0.54, 0.27, 1))
      part('Blossom cluster', ...shapes)
    }
  }
}
function van() {
  step('Chassis')
  brick(black, 0, 0, 0.8, 5, 10, 0.75)
  for (let j of [-1, 1])
    for (let k of [-1, 1]) {
      let x = j * 2.64,
        y = k * 3.12
      part(
        'Wheel',
        cyl(black, x, y, 0.62, 2.21, 0.94, 0, 1.57),
        cyl(cream, j * 3.13, y, 0.97, 1.38, 0.29, 0, 1.57),
        cyl(gray, j * 3.28, y, 1, 0.78, 0.23, 0, 1.57),
      )
    }
  step('Body')
  brick(sea, 0, 0, 1.55, 6, 10, 1.37)
  brick('22c4b2', 0, 0, 2.92, 6, 10, 0.72)
  for (let j of [-1, 1]) {
    brick(cream, 0, j * 5.24, 1.2, 6, 0.6, 0.49, 0, 'Bumper')
    brick(sea, j * 2.72, 0, 1, 1, 3.78, 0.57, 0, 'Skirt')
    for (let k of [-1, 1]) brick(sea, j * 2.72, k * 4.65, 1, 1, 0.79, 0.55, 0, 'Skirt')
  }
  step('Lights and trim')
  for (let i of [-1, 1]) {
    part(
      'Headlamp',
      cyl(navy, 2 * i, -5.12, 1.74, 1.08, 0.3, 0, 0, 1.57),
      cyl('fff4c0', 2 * i, -5.31, 1.87, 0.89, 0.23, 0, 0, 1.57),
    )
    part('Indicator', cyl(gold, 2 * i, -5.16, 2.98, 0.54, 0.22, 0, 0, 1.57))
    part('Front trim', box(cream, i * 1.5, -5.04, 2.67, 3.38, 0.21, 0.39, 0, 0, -0.46 * i))
  }
  part(
    'Badge',
    cyl(cream, 0, -5.27, 2.04, 1.07, 0.3, 0, 0, 1.57),
    cyl(sea, 0, -5.45, 2.22, 0.78, 0.2, 0, 0, 1.57),
  )
  step('Windows')
  brick(cream, 0, 0, 3.64, 6, 10, 0.41)
  brick('264659', 0, 0, 4.05, 5.81, 9.85, 2.23, 0, 'Glass')
  for (let x of [-2.77, 0, 2.77]) brick(cream, x, -4.94, 4.05, 0.39, 0.39, 2.23, 0, 'Pillar')
  for (let j of [-1, 1]) {
    for (let y of [-1.63, 1.62, 4.78]) brick(cream, 2.83 * j, y, 4.05, 0.39, 0.44, 2.23, 0, 'Pillar')
    part(
      'Side mirror',
      box(gray, j * 3.26, -4.5, 4.21, 1, 0.27, 0.24),
      box(cream, j * 3.7, -4.5, 4.07, 0.51, 0.4, 1),
    )
    for (let y of [-2.19, 1.09]) brick(navy, j * 3.08, y, 3.22, 0.18, 0.77, 0.2, 0, 'Door handle')
  }
  step('Surf rack')
  brick(white, 0, 0, 6.28, 6.41, 10.48, 0.47)
  brick(cream, 0, 0, 6.75, 5, 9, 0.36)
  for (let j of [-1, 1]) brick(bark, 0, j * 2.65, 7.11, 5, 1, 0.41, 0, 'Crossbar')
  for (let j of [-1, 1]) {
    let c = j < 0 ? 'ff6235' : gold
    part(
      'Surfboard',
      box(c, j * 1.12, 0, 7.52, 1.86, 7, 0.38),
      ...[1, -1].map((i) => cyl(c, j * 1.12, i * 3.5, 7.53, 1.86, 0.41)),
      box(white, j * 1.12, 0, 7.9, 0.26, 8, 0.08),
    )
  }
}
function panda() {
  step('Paws')
  for (let x of [-1.91, 1.91]) {
    brick(black, x, -0.54, 0, 2, 3, 1.75)
    part('Paw pad', cyl('514659', x, -2.11, 0.37, 1.26, 0.29, 0, 0, 1.57))
  }
  step('Tummy')
  brick(white, 0, 0, 0.09, 3, 3, 1.57)
  brick(white, 0, 0, 1.66, 4, 3, 1.12)
  brick(black, 0, 0, 2.78, 4, 3, 1.09)
  for (let j of [-1, 1]) part('Arm', box(black, j * 2, -1, 1.95, 1.23, 2.7, 1.3, 1, -j * 0.41, 0, 0.39))
  step('Bamboo')
  for (let i = 0; i < 3; i++) disk(leaf, 2.6, -2.52, 1.62 + i * 0.89, 0.52, 0.9, 1, 'Bamboo')
  for (let j of [-1, 1]) part('Leaf', box(lime, 2.6 + j * 0.45, -2.52, 3.96, 0.6, 0.34, 1.46, 1, 0, j * 0.89))
  step('Head')
  brick(white, 0, 0, 3.87, 5, 4, 0.88)
  brick(white, 0, 0, 4.75, 6, 4, 2.24)
  brick(white, 0, 0, 6.99, 5, 4, 0.91)
  brick(white, 0, 0, 7.9, 4, 3, 0.42)
  for (let j of [-1, 1]) part('Ear', cyl(black, j * 2.3, 0, 6.87, 1.96, 1.7, 0, 0, 1.57))
  step('Face')
  for (let j of [-1, 1]) {
    part('Eye patch', box(black, j * 1.57, -2.06, 5.07, 1.56, 0.35, 1.99, 0, 0, -j * 0.49))
    part(
      'Eye',
      cyl('161321', 1.48 * j, -2.33, 5.49, 1, 0.26, 0, 0, 1.57),
      cyl(white, j * 1.48 - 0.13, -2.49, 5.99, 0.32, 0.14, 0, 0, 1.57),
    )
    brick(pink, 2.11 * j, -2.11, 4.85, 0.81, 0.14, 0.32, 0, 'Blush')
  }
  part('Muzzle', box(cream, 0, -2.25, 4.36, 1.93, 0.73, 1.02), box(black, 0, -2.67, 4.96, 0.79, 0.36, 0.48))
}
function mill() {
  step('Island')
  brick(leaf, 0, 0, 0, 10, 8, 0.51)
  brick(grass, 0, 0, 0.51, 10, 8, 0.37)
  for (let j of [-1, 1]) brick(grass, 0, j * 4.5, 0.36, 8, 1, 0.52)
  step('Mill tower')
  for (let i = 0; i < 7; i++) {
    const n = 6 - Math.floor(i / 2) * 0.8
    disk([bark, oak, cream, white, cream, white, cream][i], 0, 0.6, 0.88 + i * 0.99, n, 0.99, 1, 'Tower ring')
  }
  step('Trim')
  part(
    'Door',
    box(teal, 0, -2.38, 0.88, 1.65, 0.41, 2.42),
    cyl(gold, 0.52, -2.64, 1.84, 0.31, 0.16, 0, 0, 1.57),
  )
  for (let j of [-1, 1]) windowPane(j * 2.45, 0.62, 3.47, 1.15, 1.61, bark, blue, true)
  disk(bark, 0, 0.6, 7.81, 4.49, 0.39, 1, 'Eaves')
  for (let i = 0; i < 4; i++) disk([red, 'c72f20'][i % 2], 0, 0.6, 8.2 + i * 0.59, 4.45 - i, 0.59, 1, 'Roof')
  step('Sails')
  part('Axle', cyl(bark, 0, -2.17, 6.57, 1.15, 2.48, 0, 0, 1.57))
  for (let i = 0; i < 4; i++) {
    let a = Math.PI * 0.5 * i + 0.63,
      sw = Math.sin(a),
      cw = Math.cos(a),
      shapes = []
    function beam(c, u, v, w, h) {
      shapes.push(
        box(
          c,
          u * cw + v * sw,
          c === tan ? -3.58 : -3.54,
          7.15 + v * cw - u * sw - h / 2,
          w,
          0.34,
          h,
          0,
          0,
          a,
        ),
      )
    }
    beam(bark, 0, 2.69, 0.32, 5.38)
    beam(wood, 0.72, 3.21, 1.18, 4.24)
    for (let j = 0; j < 5; j++) beam(tan, 0.76, 1.58 + j * 0.8, 1.07, 0.62)
    part('Sail', ...shapes)
  }
  part(
    'Hub',
    cyl(red, 0, -3.84, 6.51, 1.45, 0.55, 0, 0, 1.57),
    cyl(gold, 0, -4.12, 6.84, 0.81, 0.54, 0, 0, 1.57),
  )
  step('Tulips')
  for (let j of [-1, 1]) {
    for (let i = 0; i < 4; i++) {
      let x = j * (1.5 + 0.9 * i),
        y = i === 3 ? -2.5 : -3.5
      disk(leaf, x, y, 0.88, 0.36, 0.92)
      flower(x, y, 1.8, [gold, red, pink, rose][i])
    }
  }
  tree(-3.58, 2, 0.88, 0.75)
}
function flowers() {
  step('Flowerpot')
  for (let i = 0; i < 5; i++)
    disk([teal, sea, '31bdae', sea, teal][i], 0, 0, 0.65 * i, 3.77 + 0.46 * i, 0.65, 1, 'Pot ring')
  disk(bark, 0, 0, 3.25, 5, 0.29, 0, 'Soil')
  for (let [x, y, h, a] of [
    [1.36, 0.18, 6.6, 0.4],
    [-1.36, -0.5, 4.13, -0.12],
  ]) {
    step('Stem and leaves')
    for (let i = 0; i < 3; i++) disk(pine, x, y, 3.54 + (h * i) / 3, 0.49, h / 3, 1, 'Stem')
    for (let j of [-1, 1]) {
      let z = 4.68 + (j > 0 ? 1.26 : 0)
      part(
        'Leaf',
        box(leaf, x + j * 0.93, y, z, 2.39, 1.38, 0.33, 1, 0, -0.46 * j),
        box(lime, x + j * 2.05, y, z + 0.66, 1.12, 1, 0.31, 1, 0, -0.67 * j),
      )
    }
    step('Sunflower')
    let z = h + 3.61
    part('Flower head', cyl(wood, x, y, z - 1.37, 3.35, 0.73, 0, 0, 1.36))
    for (let i = 0; i < 12; i++) {
      let t = (i * Math.PI) / 6 + a,
        r = 2,
        px = x + Math.sin(t) * r,
        pz = z + Math.cos(t) * r
      let c = i % 2 ? gold : sun
      part(
        'Petal',
        box(c, px, y - 0.32, pz - 0.84, 1, 0.55, 1.68, 1, 0, t),
        cyl(c, px + 0.78 * Math.sin(t), y - 0.32, pz + 0.78 * Math.cos(t) - 0.23, 1, 0.52, 0, 0, 1.57),
      )
    }
    let center = [cyl(bark, x, y - 0.72, z - 1, 2.47, 0.69, 0, 0, 1.57)]
    for (let i = 0; i < 8; i++)
      center.push(
        cyl(
          '532719',
          x + 0.78 * Math.sin(i * 0.785),
          y - 1.08,
          z - 0.09 + 0.78 * Math.cos(i * 0.785),
          0.46,
          0.23,
          0,
          0,
          1.57,
        ),
      )
    part('Seeds', ...center)
  }
}
function plane() {
  step('Wheels')
  for (let j of [-1, 1]) {
    part(
      'Wheel',
      cyl(black, j * 1.75, -1.76, 0.33, 1.63, 0.61, 0, 1.57),
      cyl(gray, j * 2.08, -1.76, 0.66, 0.83, 0.24, 0, 1.57),
    )
    part('Strut', box(navy, j * 1.35, -1.76, 0.82, 0.32, 0.55, 1.64, 0, 0, -0.52 * j))
  }
  step('Fuselage')
  brick(red, 0, 0, 2.19, 2, 9, 1.06)
  brick(red, 0, -1.87, 3.25, 3, 5, 1.21)
  brick(cream, 0, 2.66, 3.25, 2, 4, 0.6)
  brick(red, 0, 2.66, 3.85, 2, 4, 0.55)
  brick(bark, 0, -0.03, 4.46, 2, 2, 0.39, 0, 'Cockpit')
  brick(blue, 0, -1.21, 4.46, 2, 0.4, 0.97, 0, 'Windscreen')
  step('Wings')
  for (let j of [-1, 1]) {
    brick(red, j * 4.5, -1.9, 2.21, 7, 3, 0.52)
    brick(white, j * 6.5, -1.9, 2.73, 1, 3, 0.23, 0, 'Stripe')
    brick(red, j * 1.91, 3.7, 3.29, 2, 2, 0.39)
    for (let x of [2.55, 5.9]) brick(black, j * x, -1.9, 2.73, 0.35, 0.49, 3.28, 0, 'Support')
  }
  brick(red, 0, -1.9, 6.01, 16, 3, 0.53)
  for (let j of [-1, 1]) brick(white, j * 6.5, -1.9, 6.54, 1, 3, 0.26)
  brick(red, 0, 3.89, 4.4, 0.63, 2, 1.66)
  step('Propeller')
  part('Engine', cyl(navy, 0, -4.6, 2.61, 2.65, 1.22, 0, 0, 1.57))
  for (let j of [-1, 1])
    part(
      'Blade',
      box(black, j * 0.94, -5.44, 2.03 + j * 1.15, 0.6, 0.37, 3, 0, 0, 0.69),
      box(gold, j * 1.85, -5.44, 3.25 + j * 2.24, 0.6, 0.37, 0.58, 0, 0, 0.69),
    )
  part('Hub', cyl(red, 0, -5.71, 3, 1.48, 1.02, 0, 0, 1.57))
}
function fox() {
  const fur = 'fb7027'
  step('Feet')
  for (let j of [-1, 1]) {
    brick(black, j, 0, 0, 1.5, 2, 0.77)
    brick(fur, j, 0, 0.77, 1.5, 2, 1.21)
  }
  step('Tail')
  part('Tail', box(fur, 2.44, 1.09, 0.98, 4.77, 2, 1.77, 1, 0, -0.3))
  part('Tail tip', box(white, 4.9, 1.12, 2.09, 1.69, 2, 1.78, 1, 0, -0.67))
  step('Body')
  brick(fur, 0, 0, 1.98, 4, 3, 1)
  brick(fur, 0, 0, 2.98, 4, 3, 1)
  brick(white, 0, -1.52, 1.98, 1.94, 0.52, 1.93, 0, 'Chest')
  step('Face')
  brick(white, 0, -0.2, 3.98, 6, 4, 1)
  brick(fur, 0, -0.2, 4.98, 6, 4, 1)
  brick(fur, 0, -0.2, 5.98, 6, 4, 1)
  brick(fur, 0, -2.43, 4.62, 1.76, 0.61, 1.05)
  brick(black, 0, -2.95, 4.35, 1.12, 0.58, 0.66, 0, 'Nose')
  for (let j of [-1, 1]) {
    part(
      'Eye',
      cyl(black, j * 1.64, -2.34, 5.13, 0.9, 0.36, 0, 0, 1.57),
      cyl(white, j * 1.64 - 0.11, -2.57, 5.56, 0.27, 0.1, 0, 0, 1.57),
    )
    part(
      'Ear',
      box(fur, 2 * j, -0.45, 6.98, 2, 2, 1.28, 1),
      box(pink, 2 * j, -1.5, 7.07, 1.19, 0.21, 0.95),
      box(black, 2.5 * j, -0.45, 8.26, 1, 2, 0.7, 1),
    )
  }
}
export function studs(b) {
  const a = []
  if (!b.s) return a
  let n = b.k ? 1 : Math.max(1, Math.floor(b.w + 0.01)),
    m = b.k ? 1 : Math.max(1, Math.floor(b.d + 0.01))
  for (let i = 0; i < n; i++)
    for (let j = 0; j < m; j++)
      a.push([i - (n - 1) / 2, j - (m - 1) / 2, b.h / 2, Math.min(0.59, b.w * 0.73, b.d * 0.73)])
  return a
}
function model(id, name, category, color, fn, yaw = 0.5, pitch = 0.38) {
  pieces = []
  fn()
  return {
    id,
    name,
    category,
    color,
    pieces,
    yaw,
    pitch,
    level: pieces.length > 75 ? 'Advanced' : pieces.length > 40 ? 'Medium' : 'Easy',
    minutes: Math.ceil(pieces.length / 15) * 5,
  }
}
export const sets = [
  model('bonsai', 'Cherry Blossom', 'Botanicals', '#fbe0e7', bonsai, 0.32, 0.34),
  model('van', 'Coastal Camper', 'Vehicles', '#ffe8b4', van, 0.78, 0.36),
  model('panda', 'Bamboo Panda', 'Animals', '#e4ddfc', panda, 0.41, 0.32),
  model('mill', 'Tulip Windmill', 'Buildings', '#d5efda', mill, 0.46, 0.28),
  model('flowers', 'Sunflower Duo', 'Botanicals', '#ffedbd', flowers, 0.25, 0.27),
  model('plane', 'Sky Racer', 'Vehicles', '#d6eafa', plane, 0.74, 0.39),
  model('fox', 'Forest Fox', 'Animals', '#ffe2cd', fox, 0.38, 0.3),
  model('cabin', 'Alpine Cabin', 'Buildings', '#d6edff', cabin, 0.52, 0.385),
]
