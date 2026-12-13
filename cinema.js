// A 650 × 250 stage drawn at 2x. Depth-sorted horizontal planes for the
// processor, projected meridians for the crystal and lathed metal for the cup.
import { paint } from './lagoon.js'
import { charm } from './charms.js'
import { sectors } from './exchange.js'

const palettes = [
  ['#1451bd', '#2bbff4', '#c7fff1', '#76fff5'],
  ['#071a62', '#146bbe', '#35ffe3', '#79ffe6'],
  ['#3524a1', '#765be3', '#ffd5fb', '#8ff9ff'],
  ['#4e153b', '#dc3f32', '#ffcd58', '#ffee8a'],
  ['#170f3e', '#602150', '#ec4952', '#ff5c51'],
  ['#241678', '#6558e9', '#ef93e4', '#8cffff'],
  ['#060c2a', '#260949', '#bd235f', '#fc5baf'],
  ['#4028b4', '#9d49ed', '#ffbd77', '#fff0a2'],
  ['#111d44', '#404778', '#c06e7d', '#ffad80'],
]
const tau = Math.PI * 2
const { sin, cos } = Math
const white = '#ffffff'
const gold = ['#ae460b', '#ffad19', '#fffcb0', '#ffc123', '#f08c0a', '#fff78b', '#c85a08']
const silver = ['#668bd2', '#fff', '#e2f4ff', '#a7c6fd', '#6587ca']
const dark = ['#081438', '#344e88', '#213567', '#0a1230']

function draw(c, tier, sector, t) {
  const { box, oval, local, line, path, grad, radial, blob } = paint(c)
  const [night, sky, sunset, light] = palettes[tier]
  const danger = [3, 4, 6, 8].includes(tier)
  const bob = 4 * sin(t * 2)
  const icon = sectors[sector]?.icon || 'rocket'
  c.save()
  c.scale(2, 2)
  c.lineCap = c.lineJoin = 'round'
  let seed = 194 + sector
  const rnd = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296
  function poly(points, color, edge, w) {
    c.beginPath()
    for (const p of points) c.lineTo(...p)
    c.closePath()
    path(color, edge, w)
  }
  function glow(x, y, r, color) {
    oval(x, y, r, r, radial(x, y, r, color, color.slice(0, 7) + '00'))
  }
  function shine(x, y, r, color = white) {
    poly(
      [
        [x, y - r],
        [x + r * 0.2, y - r * 0.19],
        [x + r * 0.76, y],
        [x + r * 0.2, y + r * 0.2],
        [x, y + r],
        [x - r * 0.2, y + r * 0.2],
        [x - r * 0.76, y],
        [x - r * 0.2, y - r * 0.2],
      ],
      color,
    )
  }
  function sparkBurst(x, y, k, size, color) {
    const f = (t * 0.52 + k) % 1
    c.save()
    c.globalAlpha = 1 - f ** 2
    for (let j = 0; j < 24; j++) {
      const a = (j * tau) / 24
      const r = size * (1 - (1 - f) ** 3) * (j % 2 ? 0.72 : 1)
      const p = (u) => [x + cos(a) * r * u, y + sin(a) * r * u + f * f * 32 * u]
      line(color, 2 * (1 - f) + 0.25, p(0.76 + f * 0.18), p(1))
      if (j % 4 === 0) shine(...p(1), 3 * (1 - f), white)
    }
    c.restore()
  }
  function arc(x, y, rx, ry, angle, front, color, width = 1.5) {
    c.beginPath()
    const a = front ? 0 : Math.PI
    c.ellipse(x, y, rx, ry, angle, a, a + Math.PI)
    path(null, color, width)
  }
  function bolt(x, y, x2, y2) {
    const ps = Array.from({ length: 12 }, (_, i) => {
      const f = i / 11
      const d = sin(f * Math.PI) * sin(i * 17 + t * 11) * 7
      return [x + (x2 - x) * f + d, y + (y2 - y) * f + d * 0.8]
    })
    line(light + '4c', 9, ...ps)
    line(light, 3, ...ps)
    line('#fff', 1, ...ps)
  }
  // A skyline and its reflection carry the palette through all event tiers.
  box(0, 0, 650, 250, 0, grad(0, 0, 0, 209, night, sky, sunset))
  glow(325, 119, 228, light + '8c')
  for (let j = 0; j < 70; j++) {
    const x = rnd() * 650,
      y = rnd() * 164
    shine(x, y, 0.6 + (1 + sin(t * 2 + j)) * 1.5, white + 'ad')
  }
  if (!danger) {
    for (let i = 0; i < 16; i++) {
      const a = t * 0.05 + (i * tau) / 16
      poly(
        [
          [325, 133],
          [325 + cos(a) * 380, 133 + sin(a) * 380],
          [325 + cos(a + 0.17) * 380, 133 + sin(a + 0.17) * 380],
        ],
        '#ffffff0d',
      )
    }
  }
  if (tier === 7) {
    sparkBurst(113, 70, 0.24, 77, '#fffc93')
    sparkBurst(522, 64, 0.59, 82, '#83fffa')
    sparkBurst(595, 110, 0.98, 53, '#ffd2eb')
    sparkBurst(183, 107, 0.78, 47, '#ffbfe8')
  }
  for (let layer = 0; layer < 2; layer++) {
    for (let x = -23; x < 650;) {
      const w = 14 + rnd() * 28,
        h = (23 + rnd() * 78) * (0.85 + Math.abs(x - 325) / 1000 - 0.18 * layer)
      const y = 208 - h
      box(x, y, w, h, 1, layer ? night + 'd4' : sky + '91')
      box(x, y, w * 0.28, h, 0, night + '57')
      if (rnd() < 0.35) {
        line(night, 1, [x + w * 0.5, y], [x + w * 0.5, y - 15])
        oval(x + w * 0.5, y - 15, 1.5, 1.5, light)
        box(x + w * 0.3, y - 5, w * 0.4, 6, 1, night)
      }
      for (let row = y + 6; row < 204; row += 7)
        for (let i = x + 4; i < x + w - 3; i += 7)
          if (rnd() < (danger ? 0.21 : 0.55)) box(i, row, 4, 2, 0, light + '91')
      x += w + rnd() * 6
    }
  }
  box(0, 208, 650, 42, 0, grad(0, 208, 0, 42, sky, night))
  for (let i = 0; i < 66; i++) {
    const x = rnd() * 650,
      y = 209 + rnd() * 40
    box(x + sin(t * 1.4 + i) * 9, y, rnd() * 24 + 2, 1.2, 0.6, light + '66')
  }
  // A circular system of three luminous rings supports the hero object.
  function disk(x, y, r, h, fill, edge = light) {
    const ry = r * 0.185
    oval(x, y + h, r, ry, night)
    box(x - r, y, 2 * r, h, 0, grad(x - r, y, 2 * r, 0, ...dark))
    arc(x, y + h * 0.6, r, ry, 0, true, edge, 2)
    oval(x, y, r, ry, fill, 0, edge, 1.4)
  }
  disk(325, 209, 139, 12, grad(325, 181, 0, 54, sky, night))
  disk(325, 201, 114, 7, night)
  oval(325, 201, 100, 17, radial(325, 201, 100, light + 'bd', light + '15'), 0, light)
  for (let j = 0; j < 12; j++) {
    const a = (j / 12 + t * 0.035) * tau
    oval(325 + cos(a) * 124, 207 + sin(a) * 23, 4.2, 1.6, light)
  }
  function halo() {
    const radius = 90 + 3 * sin(t * 1.6)
    glow(325, 103, 147, light + 'b3')
    oval(325, 103, radius, radius, null, 0, light + '58', 2)
    c.save()
    c.setLineDash([12, 8, 1, 8])
    c.lineDashOffset = -t * 17
    oval(325, 103, radius + 6, radius + 6, null, 0, light + 'ab', 2)
    c.restore()
  }
  function chip() {
    const a = 0.66 + 0.33 * sin(t * 0.74),
      s = sin(a),
      q = cos(a)
    const project = (x, z, h) => [325 + x * q + z * s, 123 + bob + (z * q - x * s) * 0.51 - h]
    function layer(r, h, d, face, edges, outline) {
      const corners = [
        [r, r],
        [-r, r],
        [-r, -r],
        [r, -r],
      ]
      const top = corners.map(([x, z]) => project(x, z, h))
      const bottom = corners.map(([x, z]) => project(x, z, h - d))
      for (const i of [0, 1]) {
        poly([top[i], top[i + 1], bottom[i + 1], bottom[i]], edges[i])
      }
      poly(top, face, outline, 1.4)
    }
    for (let i = -6; i <= 6; i++) {
      for (const axis of [0, 1]) {
        const pin = (r, h) => (axis ? project(i * 11, r, h) : project(-r, i * 11, h))
        for (const sign of [-1, 1]) {
          line('#754706', 5, pin(sign * 75, 4), pin(sign * 91, 4), pin(sign * 95, -2))
          line('#ffda47', 3, pin(sign * 75, 6), pin(sign * 91, 6), pin(sign * 95, 0))
        }
      }
    }
    layer(80, 15, 15, '#164f85', ['#07184e', '#092e69'], light)
    layer(69, 17, 3, '#163d6b', [light, light], light)
    for (let axis = 0; axis < 4; axis++) {
      c.save()
      c.transform(q, -s * 0.51, s, q * 0.51, ...project(0, 0, 18))
      c.rotate((axis * Math.PI) / 2)
      for (let i = -5; i <= 5; i++) {
        const x = i * 10
        line(light + 'ae', 1.7, [x, 68], [x, 58], [x * 0.72, 50], [x * 0.72, 38])
        oval(x, 62, 2, 2, '#ffdb60')
      }
      c.restore()
    }
    layer(42, 28, 10, grad(293, 70, 60, 65, white, light, sky), ['#2a8fd0', '#2d6ed3'], white)
    layer(35, 30, 2, '#113679', ['#145488', '#52ffee'], light)
    c.save()
    c.transform(q, -s * 0.51, s, q * 0.51, ...project(0, 0, 31))
    for (let i = -2; i <= 2; i++)
      for (let j = -2; j <= 2; j++)
        box(i * 12 - 5, j * 12 - 5, 10, 10, 1, grad(0, -30, 0, 60, '#80ffff', '#1583de'))
    c.restore()
    for (let i = 0; i < 12; i++) {
      const h = (t * 31 + i * 11) % 67
      const [x, y] = project(23 * cos(i * 7), 23 * sin(i * 7), 31 + h)
      line(light + '80', 1, [x, y + 13], [x, y])
      shine(x, y, 3, light)
    }
  }
  function humanoid() {
    local(325, 106 + bob, 1, () => {
      for (const dir of [-1, 1]) {
        box(dir * 17 - 12, 57, 24, 34, 10, grad(dir * 17 - 12, 60, 24, 0, ...silver))
        box(dir * 20 - 16, 78, 32, 16, 8, grad(0, 78, 0, 17, ...dark))
        local(
          dir * 37,
          16,
          1,
          () => {
            box(-10, -4, 20, 56, 10, grad(-10, 0, 20, 0, ...silver))
            blob(0, 23, 11, '#5189ce', '#335da5', '#182867')
            box(-13, 25, 26, 25, 9, grad(-13, 0, 26, 0, ...silver))
            blob(0, 55, 11, '#bfffff', '#2da9ef', '#104191')
            if (dir === 1) for (let i = -1; i <= 1; i++) line('#c1f1fd', 5, [i * 5, 59], [i * 7, 72])
          },
          dir === 1 ? (danger ? -0.46 : -2.28 + 0.18 * sin(t * 4)) : 0.43,
        )
      }
      box(-36, 6, 72, 59, 25, grad(-36, 2, 72, 38, ...silver), '#658ed2', 2)
      blob(0, 36, 18, '#5470c6', '#11235a', '#060942')
      charm(c, icon, 0, 35, 30)
      local(
        0,
        -26,
        1,
        () => {
          line('#e7f4ff', 4, [0, -27], [0, -46])
          blob(0, -49, 7, white, '#ffe239', '#fb731a')
          for (const dir of [-1, 1]) blob(dir * 57, 1, 14, white, '#3cdbf5', '#1349a7')
          box(-59, -37, 118, 77, 34, grad(-30, -37, 11, 80, white, '#f2f9ff', '#7ba2e2'))
          box(-49, -26, 98, 54, 25, grad(0, -26, 0, 54, ...dark), '#62c9ff', 2)
          for (const dir of [-1, 1]) {
            const x = dir * 23 + sin(t * 1.5) * 4
            glow(x, -2, 16, light + 'bb')
            if (danger) {
              line(light, 4, [x - 7, -9], [x + 7, 5])
              line(light, 4, [x + 7, -9], [x - 7, 5])
            } else oval(x, -2, 5, Math.max(1, 10 * Math.min(1, (1 + sin(t * 2)) * 5)), light)
          }
          if (danger) line(light, 3, [-7, 12], [7, 12])
          else {
            c.beginPath()
            c.arc(0, 4, 8, 0.4, Math.PI - 0.4)
            path(null, light, 2.8)
          }
        },
        -0.08 + 0.08 * sin(t * 2),
      )
    })
  }
  function crystal() {
    const a = t * 0.48
    const y = 98 + bob
    // Project two offset octagonal rings and join them with triangular facets.
    const ring = (i, r, h) => [
      325 + r * cos(a + (i * tau) / 8),
      y + h + 0.27 * r * sin(a + (i * tau) / 8),
      r * sin(a + (i * tau) / 8),
    ]
    const faces = []
    const facet = (p, q, r, i) => faces.push({ points: [p, q, r], z: p[2] + q[2] + r[2], i })
    for (let i = 0; i < 8; i++) {
      const p = ring(i, 63, -17),
        q = ring(i + 1, 63, -17),
        r = ring(i + 0.5, 53, 18),
        s = ring(i + 1.5, 53, 18)
      facet(p, q, [325, y - 72, 0], i)
      facet(p, q, r, i + 2)
      facet(q, r, s, i + 3)
      facet(r, s, [325, y + 82, 0], i + 4)
    }
    const tones = ['#772dff', '#3e72ff', '#ff8bfa', '#fff0ff', '#72ffee', '#29dfff', '#3e76fa', '#bb80ff']
    for (const { points, i } of faces.sort((a, b) => a.z - b.z)) {
      const [p, , r] = points
      poly(
        points,
        grad(p[0], p[1], r[0] - p[0], r[1] - p[1], tones[i % 8], tones[(i + 1) % 8]),
        white + 'bf',
        1.25,
      )
    }
    glow(325, y, 49, white + '8a')
    shine(326, y - 2, 24)
  }
  function swan() {
    const g = grad(272, 124, 102, 48, '#201548', '#0d0a26', '#06081f')
    local(325, 111 + bob, 1, () => {
      oval(0, -9, 75, 75, '#100926', 0, light, 2)
      arc(0, -9, 78, 78, -0.56, false, '#ffe4ee', 3)
      glow(-53, -66, 30, '#ff94e2')
      c.beginPath()
      c.moveTo(-91, 3)
      c.bezierCurveTo(-47, 5, -18, 36, 18, 29)
      c.bezierCurveTo(56, 22, 5, -9, 14, -41)
      c.bezierCurveTo(19, -70, 58, -66, 60, -40)
      c.lineTo(45, -37)
      c.bezierCurveTo(24, -44, 44, -12, 56, 6)
      c.bezierCurveTo(86, 64, -40, 104, -91, 3)
      path(g, '#ffb1d7', 2)
      poly(
        [
          [52, -44],
          [62, -44],
          [79, -32],
          [52, -36],
        ],
        '#ff3269',
        '#ffa9c7',
        1.2,
      )
      blob(46, -49, 3.5, white, '#ff3149', '#ff0625')
      for (let i = 0; i < 6; i++) {
        const x = -96 + i * 13,
          y = -50 + i * 19 + 9 * sin(t + i * 0.25)
        c.beginPath()
        c.moveTo(23, 47)
        c.bezierCurveTo(-6, 33 - i * 5, x + 30, y + 37, x, y)
        c.bezierCurveTo(x + 6, y + 38, -42, 72, 23, 47)
        path(grad(x, y, 58, 80, '#090b28', '#433072', '#0c0a29'), '#e27add', 1.2)
      }
      for (let j = 0; j < 3; j++) arc(0, 66 + j * 8, 83 + j * 7, 4, 0.01, true, light, 1.3)
    })
  }
  function trophy() {
    local(325, 101 + bob, 1, () => {
      function band(x1, y1, x2, y2) {
        const w = Math.max(x1, x2)
        poly(
          [
            [-x1, y1],
            [x1, y1],
            [x2, y2],
            [-x2, y2],
          ],
          grad(-w, 0, w * 2, 0, ...gold),
          '#ab3e0d',
          1,
        )
        oval(0, y1, x1, x1 * 0.12, grad(-w, 0, w * 2, 0, ...gold))
      }
      for (const s of [-1, 1]) {
        c.beginPath()
        c.moveTo(s * 49, -39)
        c.bezierCurveTo(s * 99, -66, s * 91, 2, s * 35, 10)
        path(null, '#aa4109', 13)
        path(null, '#ffb720', 10)
        path(null, '#fff497', 4)
      }
      band(12, 31, 11, 74)
      band(12, 61, 37, 76)
      box(-48, 76, 96, 22, 6, grad(-48, 0, 96, 0, ...dark), '#ffc234', 2)
      box(-23, 80, 46, 12, 2, grad(-23, 0, 46, 0, ...gold))
      c.beginPath()
      c.moveTo(-61, -53)
      c.bezierCurveTo(-58, 69, 58, 69, 61, -53)
      path(grad(-60, 0, 120, 0, ...gold), '#ff9b1e', 1.5)
      band(65, -57, 64, -47)
      oval(0, -57, 65, 9, grad(0, -65, 0, 18, '#ffca3b', '#ba4104'), '#fff097', 3)
      blob(0, -8, 30, white, '#ffdd45', '#e27603')
      charm(c, 'star', 0, -8, 53)
      shine(-34, -42, 11 + sin(t * 4) * 4)
      shine(59, -57, 14)
    })
  }
  function servers() {
    for (const i of [-1, 1]) {
      local(
        325 + i * 63,
        117,
        1,
        () => {
          for (let j = 0; j < 5; j++) {
            const y = j * 29 - 68
            box(-40, y, 80, 29, 5, grad(-40, y, 80, 1, ...dark), '#09102c', 2)
            box(-36, y + 4, 72, 19, 3, '#0a1436')
            for (let k = 0; k < 7; k++) box(-30 + k * 6, y + 8, 3, 10, 1, '#42547a')
            oval(26, y + 13, 3, 3, danger && j >= 3 ? '#767083' : light)
          }
          poly(
            [
              [-40, -68],
              [-23, -77],
              [48, -77],
              [40, -68],
            ],
            '#67779f',
          )
        },
        i * 0.055,
      )
    }
  }
  function warning() {
    glow(325, 113, 93, '#ff5537')
    poly(
      [
        [325, 42],
        [394, 160],
        [256, 160],
      ],
      '#ff512c',
      '#891930',
      9,
    )
    poly(
      [
        [325, 42],
        [394, 160],
        [256, 160],
      ],
      grad(0, 48, 0, 110, '#ffb643', '#e41f2d'),
      white,
      4,
    )
    box(318, 84, 14, 40, 6, white)
    oval(325, 140, 8, 8, white)
  }
  function frozenDividends() {
    glow(325, 103, 132, '#ed4599')
    for (const side of [-1, 1]) {
      const x = 325 + side * 106
      for (let j = 0; j < 5; j++) {
        const y = 185 - j * 9
        box(x - 29, y, 58, 9, 2, grad(x - 29, 0, 58, 0, ...gold))
        oval(x, y, 29, 6, '#ffe760', 0, '#d27d18', 1)
      }
      for (let j = 0; j < 2; j++) {
        const a = t * 2.3 + j * 2 + side
        local(
          x + (j ? 15 : -13) * side,
          65 + j * 43 + 7 * sin(a),
          1,
          () => {
            c.scale(0.66 + 0.33 * cos(a), 1)
            charm(c, 'coin', 0, 0, 51)
          },
          side * 0.28,
        )
      }
    }
    charm(c, 'shield', 325, 105 + bob, 202)
    local(325, 101 + bob, 1, () => {
      glow(0, 0, 61, '#fc3455')
      blob(0, 0, 38, '#ff9f65', '#f52447', '#801242')
      oval(0, 0, 36, 36, null, 0, white, 3)
      for (const s of [-1, 1]) box(s * 10 - 5, -17, 10, 34, 3, white)
    })
  }
  function deniedClaim() {
    glow(325, 99, 140, '#fb765d')
    local(
      307,
      112 + bob,
      1,
      () => {
        box(-64, -80, 128, 161, 12, '#4771ae')
        box(-64, -84, 128, 161, 12, grad(0, -80, 0, 160, white, '#c1e8ff'))
        charm(c, 'heart', -32, -52, 43)
        box(-4, -63, 50, 8, 4, '#4378ba')
        box(-4, -48, 37, 6, 3, '#81a4d2')
        for (let i = 0; i < 4; i++) {
          box(-45, -20 + i * 20, 9, 9, 2, null, '#769ac3', 2)
          box(-26, -19 + i * 20, i === 3 ? 38 : 73, 6, 3, '#84a3c8')
        }
        const y = 6 + 32 * sin(t * 2.5)
        box(-68, y - 5, 136, 10, 3, '#ff313d30')
        box(-68, y - 1, 136, 2, 1, '#ff353d')
      },
      -0.13,
    )
    local(388, 132 - bob, 0.76, () => {
      c.translate(-325, -110)
      warning()
    })
  }
  function turbine(x, y, s) {
    local(x, y, s, () => {
      poly(
        [
          [-3, 0],
          [3, 0],
          [8, 113],
          [-8, 113],
        ],
        grad(-8, 0, 16, 0, ...silver),
      )
      for (let j = 0; j < 3; j++)
        local(
          0,
          0,
          1,
          () => {
            poly(
              [
                [0, 0],
                [-5, -23],
                [-1, -62],
                [4, -19],
                [3, 0],
              ],
              grad(-4, 0, 8, 0, ...silver),
            )
            poly(
              [
                [-1, -62],
                [0.6, -51],
                [-2, -51],
              ],
              '#fa694f',
            )
          },
          t * 1.3 + (j * tau) / 3,
        )
      blob(0, 0, 8, white, '#bde1ff', '#3478cc')
    })
  }
  function plummet() {
    line('#901948', 13, [172, 40], [253, 91], [302, 51], [451, 144])
    line('#ff7061', 8, [172, 40], [253, 91], [302, 51], [451, 144])
    poly(
      [
        [457, 151],
        [416, 142],
        [443, 114],
      ],
      '#ff7061',
    )
  }
  function tower(x) {
    const y = 187
    for (const s of [-1, 1]) {
      line('#251136', 5, [x + 26 * s, y], [x + s * 6, y - 121], [x, y - 132])
      for (let j = 0; j < 4; j++) {
        const w = 25 - j * 5
        line('#251136', 2, [x + w * s, y - j * 30], [x - (w - 5) * s, y - (j + 1) * 30])
      }
      for (let j = 0; j < 3; j++) {
        const h = y - 64 - j * 25
        line('#251136', 3, [x, h - 9], [x + s * 39, h], [x, h])
        line('#251136', 2.5, [x + s * 34, h], [x + s * 34, h + 9])
        c.beginPath()
        c.moveTo(x + s * 34, h + 9)
        c.quadraticCurveTo(x + s * 98, h + 64, x + s * 206, h - 14)
        path(null, '#241638', 1.8)
      }
    }
    glow(x, y - 132, 13, '#ff3806')
    oval(x, y - 132, 2, 2, white)
  }
  if (tier < 3 || tier === 5 || tier === 7) halo()
  if (tier === 0 && sector === 4) {
    turbine(252, 115, 0.74)
    turbine(397, 115, 0.74)
    turbine(325, 86, 1)
    glow(325, 155, 45, '#fffcb3')
    charm(c, 'bolt', 325, 150 + bob, 70)
  } else if (tier === 0) {
    for (let i = 0; i < 2; i++) {
      local(325 + (i ? 1 : -1) * 112, 115 + 6 * sin(t * 1.5 + i * 3), 0.8, () => {
        blob(0, 0, 32, '#fff', '#caf2ff', '#2576eb')
        charm(c, i ? 'star' : icon, 0, 0, 52)
      })
    }
    local(325, 101 + bob, 1, () => charm(c, 'rocket', 0, 0, 177), 0.09 * sin(t * 1.8) - 0.27)
  } else if (tier === 1) {
    chip()
    if (sector === 1) charm(c, 'shield', 325, 61 + bob, 95)
  } else if (tier === 2 && sector === 2) {
    servers()
    for (let i = 0; i < 14; i++) {
      const f = (i / 14 + t * 0.36) % 1
      const x = 325 + sin(i * 5) * 53 + 6 * sin(t * 3 + i),
        y = 154 - 149 * f
      c.save()
      c.globalAlpha = 1 - f
      glow(x, y, 21 + 15 * f, '#ff9a5a')
      c.restore()
    }
    charm(c, 'home', 325, 152 + bob, 106)
  } else if (tier === 2) humanoid()
  else if (tier === 3 && sector === 2) {
    chip()
    local(325, 103 + bob, 1, () => {
      box(-22, -49, 44, 55, 22, null, '#411531', 17)
      box(-22, -49, 44, 55, 22, null, grad(-20, 0, 40, 0, ...silver), 10)
      box(-35, -20, 70, 54, 9, grad(-35, 0, 70, 0, ...gold), '#8d3810', 2)
      oval(0, 4, 8, 8, night)
      box(-4, 4, 8, 17, 3, night)
    })
  } else if (tier === 3) {
    tower(155)
    tower(495)
    bolt(189, 97, 309, 85)
    bolt(461, 95, 339, 116)
    glow(325, 103, 94, '#fffaa4')
    charm(c, 'bolt', 325, 103 + bob, 181)
  } else if (tier === 4) {
    if (sector === 1) frozenDividends()
    else if (sector === 0) deniedClaim()
    else if (sector === 5) {
      humanoid()
      for (const s of [-1, 1])
        local(325 + s * 102, 95, 0.46, () => {
          c.translate(-325, -110)
          warning()
        })
    } else {
      servers()
      warning()
    }
  } else if (tier === 5) {
    for (const s of [-1, 1]) arc(325, 105, 145, 33, s * 0.36, false, light)
    crystal()
    if (sector === 5)
      for (const s of [-1, 1])
        local(325 + s * 114, 117, 0.55, () => {
          c.translate(-325, -106)
          humanoid()
        })
    for (const s of [-1, 1]) {
      const a = t * 1.33 + s * 2
      arc(325, 105, 145, 33, s * 0.36, true, light)
      const x = 145 * cos(a),
        y = 33 * sin(a)
      if (y > 0 || Math.abs(x) > 60) {
        const px = 325 + x * cos(0.36) - y * s * sin(0.36),
          py = 105 + y * cos(0.36) + x * s * sin(0.36)
        glow(px, py, 18, light)
        shine(px, py, 9)
      }
    }
  } else if (tier === 6) {
    if (sector === 0)
      local(325, 105, 1.45, () => {
        c.translate(-325, -90)
        plummet()
      })
    swan()
  } else if (tier === 7) trophy()
  else if (tier === 8) {
    local(
      317,
      158,
      1,
      () => {
        blob(0, 0, 56, white, '#ffcb4d', '#aa4a06')
        charm(c, 'star', 0, 0, 101)
        line('#532c40', 6, [-14, -54], [4, -18], [-11, 8], [15, 17], [-3, 55])
      },
      0.32,
    )
    plummet()
  }
  for (let i = 0; i < 53; i++) {
    const x = rnd() * 704 - 20
    const y =
      ((rnd() * 290 + t * (danger || tier === 7 ? 1 : -1) * (32 + rnd() * 47) + 290 * 1000) % 290) - 18
    if (Math.abs(x - 325) < 91) continue
    if (tier === 7)
      local(x, y, 1, () => box(-2, -5, 4, 10, 1, ['#ffff70', '#68fffa', '#ff75c3'][i % 3]), i + t * 3)
    else if (danger) line(white + '65', 1, [x, y], [x - 7, y + 15])
    else shine(x, y, 2 + 2 * sin(t * 3 + i), white)
  }
  box(0, 0, 650, 250, 0, radial(325, 112, 374, '#00002100', '#00002100', '#00002158'))
  c.restore()
}

// A scene can be replaced without leaving its animation callback behind.
export function cinematic(canvas, tier, sector, reduced = false) {
  canvas.width = 1300
  canvas.height = 500
  const c = canvas.getContext('2d')
  const started = performance.now()
  let pending,
    last = -Infinity
  function frame(now) {
    if (now - last >= 40) {
      draw(c, tier, sector, (now - started) / 1000)
      last = now
    }
    if (!reduced) pending = requestAnimationFrame(frame)
  }
  frame(started)
  return () => {
    if (pending !== undefined) cancelAnimationFrame(pending)
  }
}
