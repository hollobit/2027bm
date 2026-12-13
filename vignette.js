// Panoramic event illustrations. The caller supplies the device-pixel transform.
import { paint } from './lagoon.js'
import { charm } from './charms.js'

const skies = [
  ['#584ddc', '#a091ff', '#fee2ff'],
  ['#058db6', '#4fe9dc', '#e4ffac'],
  ['#2565cf', '#5cc7ff', '#ddffff'],
  ['#3594ef', '#9de9ff', '#fff5e8'],
  ['#2daffb', '#92f1fe', '#fffabc'],
  ['#567bdf', '#a9d8ff', '#ffdfbe'],
]
const tau = Math.PI * 2
export function vignette(c, sector, incident = false, t = 0) {
  c.save()
  c.beginPath()
  c.rect(0, 0, 440, 138)
  c.clip()
  c.lineJoin = 'round'
  c.lineCap = 'round'
  const { grad, radial, box, oval, blob, line, local, path } = paint(c)
  const night = incident,
    pulse = 0.5 + 0.5 * Math.sin(4 * t),
    power = night ? Math.sin(2 * t) > 0.3 : true
  const pale = '#f4fcff',
    ink = '#142b62',
    light = night ? '#ff7658' : '#83ffde'
  const chrome = (x, y, w, h) => grad(x, y, w, h, '#fff', '#e9f5ff', '#94add8')
  const deep = (x, y, w, h) => grad(x, y, w, h, '#4b79b7', '#234789', '#162655')
  const glow = (x, y, r, col) => oval(x, y, r, r, radial(x, y, r, col + 'bb', col + '4d', col + '00'))
  function polygon(points, color, stroke, width) {
    c.beginPath()
    for (const p of points) c.lineTo(...p)
    c.closePath()
    path(color, stroke, width)
  }
  function spark(x, y, r, col) {
    local(x, y, r, () => {
      c.beginPath()
      c.moveTo(0, -1)
      for (const [a, b] of [
        [0.76, 0],
        [0, 1],
        [-0.76, 0],
        [0, -1],
      ])
        c.quadraticCurveTo(0, 0, a, b)
      path(col)
    })
  }
  function cloud(x, y, s) {
    local(x, y, s, () => {
      for (const [X, Y, R] of [
        [-18, -7, 9],
        [-6, -13, 14],
        [10, -9, 10],
        [20, -6, 7],
      ])
        oval(X, Y, R, R, '#ffffffbf')
      box(-29, -9, 60, 10, 6, '#fff')
    })
  }
  function baseSky() {
    box(
      0,
      0,
      440,
      138,
      0,
      grad(0, 0, 0, 105, ...(night ? ['#172056', '#504497', '#fa9182'] : skies[sector])),
    )
    const sun = sector === 4 ? 312 : 356
    glow(sun, 33, 71, night ? '#81c5ff' : '#ffe7a8')
    oval(sun, 33, night ? 12 : 16, night ? 12 : 16, night ? '#b9eaff' : '#fffec4')
    if (night) {
      for (let i = 0; i < 36; i++)
        spark((i * 91) % 436, (i * 41) % 57, 1.4 + Math.sin(i + t * 3), '#f5ffff')
    } else
      for (const [i, y, s] of [
        [25, 31, 0.72],
        [111, 49, 0.48],
        [324, 45, 0.62],
        [419, 26, 0.82],
      ])
        cloud(i + 5 * Math.sin(t * 0.45 + i), y, s)
    for (let i = 0; i < 42; i++) {
      const h = 16 + 20 * Math.sin(i * 3) * Math.sin(i * 3) + 8 * Math.sin(i * 2),
        x = i * 11 - 4
      box(x, 97 - h, 16, h + 2, 2, night ? '#454582' : '#5682cc7a')
    }
  }
  function skyline(base, lit = true) {
    for (let i = 0; i < 18; i++) {
      const x = i * 26 - 7,
        h = 26 + 31 * Math.sin(2 * i + 0.3) ** 2
      const y = base - h
      if (i % 3 === 1) {
        line('#4565a2', 2, [x + 10, y], [x + 10, y - 12])
        oval(x + 10, y - 12, 1.6, 1.6, light)
        box(x + 5, y - 5, 12, 7, 2, '#6089b7')
      }
      box(
        x,
        y,
        25,
        h + 3,
        3,
        night ? deep(x, y, 0, h) : grad(x, y, 0, h, '#d4faff', '#62b9ec', '#4785c7'),
      )
      box(x + 18, y, 7, h, 2, night ? '#252c58' : '#4188c4')
      for (let j = 4; j < h - 5; j += 7) {
        for (let k = 0; k < 2; k++) {
          const lamps = lit && (i + j + k) % 4 !== 0
          box(
            x + 3 + k * 7,
            y + j,
            5,
            3.8,
            1,
            night ? (lamps ? '#ffda87' : '#1a2a54') : lamps ? '#faffff' : '#5399cc',
          )
        }
      }
    }
  }
  function dock(x, y, w) {
    local(x, y, w / 100, () => {
      oval(5, 10, 108, 14, '#16265d40')
      oval(0, 5, 99, 13, ink)
      box(-99, -3, 198, 9, 3, deep(-99, -3, 196, 0))
      oval(0, -2, 99, 14, chrome(-35, -8, 53, 25))
      oval(0, -3, 84, 10, '#3867aa', 0, '#7099ec', 2)
      oval(0, -3, 72, 7, ink, 0, light, 1.5)
      for (const i of [-1, 1])
        for (let j = 0; j < 3; j++) box((24 + j * 18) * i - 5, 10 - j, 10, 2, 1, light)
    })
  }
  function ground() {
    box(
      0,
      97,
      440,
      41,
      0,
      grad(0, 97, 0, 45, night ? '#3b5391' : '#7caad7', night ? '#243363' : '#c9f1ff'),
    )
    for (let x = -80; x <= 520; x += 30) line('#c8f3ff55', 1, [220 + (x - 220) * 0.68, 97], [x, 138])
    for (const y of [101, 109, 123]) line('#cff5ff55', 1, [0, y], [440, y])
  }
  function alert(x, y, s = 1) {
    local(x, y + 1.8 * Math.sin(4 * t), s, () => {
      glow(0, 0, 27, '#ff7445')
      polygon(
        [
          [0, -16],
          [16, 12],
          [-16, 12],
        ],
        '#a32c3c',
        '#ffeac1',
        3.5,
      )
      polygon(
        [
          [0, -15],
          [15, 10],
          [-15, 10],
        ],
        grad(0, -12, 0, 22, '#ffb33e', '#ff392d'),
      )
      line('#fff', 3, [0, -6], [0, 1])
      oval(0, 6, 1.8, 1.8, '#fff')
    })
  }
  function orb(x, y, r, icon) {
    local(x, y, r / 25, () => {
      oval(0, 4, 25, 25, '#28317b69')
      oval(0, 0, 25, 25, chrome(-12, -22, 32, 48), 0, '#fff', 2)
      charm(c, icon, 0, 0, 39)
    })
  }
  function model() {
    skyline(99)
    ground()
    for (const sign of [-1, 1]) {
      local(220, 0, 1, () => {
        c.scale(sign, 1)
        for (const [x, h] of [
          [167, 71],
          [197, 49],
          [132, 34],
        ]) {
          oval(x, 114, 21, 5, '#22286557')
          box(x - 13, 111 - h, 26, h, 8, deep(x - 9, 0, 23, 0))
          box(x - 10, 109 - h, 20, h - 10, 5, grad(x - 10, 0, 20, 0, '#6543cd', '#bea6ff', '#563fb8'))
          box(x - 7, 113 - h, 5, h - 21, 2, '#fff6')
          for (let j = 0; j < 3; j++) box(x - 8, 102 - h * 0.15 - j * 5, 16, 2, 1, light)
          oval(x, 111 - h, 10, 3, '#d6fcff')
        }
      })
    }
    dock(220, 114, 115)
    const Y = 58 + 3 * Math.sin(t * 2)
    glow(220, Y, 97, '#e1a2ff')
    local(220, Y, 1, () => {
      for (let k = 0; k < 2; k++) {
        const a = k * 0.81 - 0.42
        oval(0, 0, 106, 24, null, a, '#d0f8ffb0', 1.7)
        for (let i = 0; i < 6; i++) {
          const p = (i * tau) / 6 + t * 0.6 * (k ? 1 : -1)
          const x = 106 * Math.cos(p),
            y = 24 * Math.sin(p)
          const X = x * Math.cos(a) - y * Math.sin(a),
            Z = y * Math.cos(a) + x * Math.sin(a)
          glow(X, Z, 12, light)
          blob(X, Z, 4.5, pale, light, night ? '#ec4566' : '#368edf')
        }
      }
      oval(0, 0, 46, 46, radial(-8, -15, 59, '#fffaff', '#efcfff', '#9f78ff'), 0, '#fff', 2)
      charm(c, 'brain', 0, 0, 89)
      for (let i = 0; i < 7; i++)
        spark(51 * Math.cos(i * 4), 45 * Math.sin(i * 4), 3 + 1.8 * Math.sin(i + t * 3), '#fff')
    })
    if (night) alert(261, 84, 0.97)
  }
  function safety() {
    skyline(101)
    ground()
    dock(220, 113, 115)
    for (const sign of [-1, 1]) {
      const pts = [
        [220 + sign * 174, 66],
        [220 + sign * 113, 31],
        [220 + sign * 100, 93],
        [220, 75],
      ]
      line('#e4ffff', 2, ...pts)
      line('#e4ffff', 2, pts[0], pts[2])
      for (let i = 0; i < 3; i++) {
        const [x, y] = pts[i]
        orb(x, y, [21, 16, 13][i], (sign < 0 ? ['home', 'cloud', 'coin'] : ['phone', 'chip', 'robot'])[i])
      }
      const progress = t % 1
      glow(pts[2][0] - sign * 99 * progress, 93 - 18 * progress, 10, light)
    }
    glow(220, 63, 80, night ? '#ff9d8b' : '#8affe8')
    for (const r of [49, 56]) {
      c.save()
      c.setLineDash([17, 4, 4, 6])
      c.lineDashOffset = t * (r === 49 ? 14 : -18)
      oval(220, 63, r, r, null, 0, '#e8fffca8', 2)
      c.restore()
    }
    charm(c, 'shield', 220, 62 + 2 * Math.sin(t * 2), 115)
    if (night) alert(252, 85, 1.15)
    else
      for (let i = 0; i < 4; i++)
        spark(177 + i * 25, 33 + Math.sin(i * 3.8) * 21, 5 + Math.sin(t * 4 + i * 3) * 3, pale)
  }
  function compute() {
    ground()
    for (const side of [-1, 1]) {
      local(220, 0, 1, () => {
        c.scale(side, 1)
        for (let i = 0; i < 4; i++) {
          const s = 0.56 + i * 0.17
          local(83 + i * 42, 98 + i * 9, s, () => {
            polygon(
              [
                [-26, -79],
                [-16, -92],
                [29, -92],
                [29, -5],
                [-16, -5],
                [-26, 0],
              ],
              '#3761a4',
            )
            box(-18, -95, 50, 95, 4, chrome(-13, -85, 40, 62))
            box(-13, -90, 41, 83, 4, ink)
            for (let j = 0; j < 6; j++) {
              const Y = -86 + j * 13
              box(-10, Y, 35, 10, 2, deep(-10, Y, 7, 10))
              for (let k = 0; k < 4; k++) line('#152e64', 1.6, [-6 + k * 3, Y + 3], [-6 + k * 3, Y + 7])
              const on = Math.sin(j * 5 + side * i + t * 4) > 0.2
              oval(19, Y + 5, 2, 2, on ? light : '#1e315e')
              if (on) glow(19, Y + 5, 6, light)
            }
            box(-15, -4, 45, 4, 2, '#6586ba')
          })
        }
        for (let i = 0; i < 3; i++)
          line('#a4fcff', 1.5, [0, 111 + i * 5], [34 + i * 5, 111 + i * 5], [51 + i * 11, 138])
      })
    }
    dock(220, 110, 78)
    glow(220, 61, 87, '#4ef8ff')
    for (let i = 0; i < 16; i++) {
      const x = 167 + i * 7,
        y = 110 - ((i * 59 + 30 * t) % 86)
      line('#d8ffff99', 2, [x, y], [x, y - 7])
    }
    charm(c, 'chip', 220, 59 + Math.sin(t * 2) * 4, 99)
    if (night) alert(252, 84)
  }
  function assistant() {
    skyline(112)
    ground()
    for (const sign of [-1, 1]) {
      for (let j = 0; j < 3; j++) {
        const x = 220 + sign * [165, 102, 119][j],
          y = [65, 28, 96][j] + Math.sin(j + sign * 2 + t * 2) * 3
        c.save()
        c.setLineDash([4, 6])
        c.lineDashOffset = -t * 13
        line('#fff', 3, [220, 66], [x, y])
        c.restore()
        orb(
          x,
          y,
          [25, 19, 20][j],
          (sign < 0 ? ['coffee', 'coin', 'phone'] : ['book', 'music', 'globe'])[j],
        )
      }
    }
    oval(220, 121, 57, 8, '#24478044')
    for (let i = 0; i < 3; i++) oval(220, 103 + i * 6, 22 - i * 4, 3, null, 0, '#fff9', 1.6)
    local(
      220,
      58 + Math.sin(t * 2.3) * 5,
      1,
      () => {
        for (const side of [-1, 1])
          for (let i = 0; i < 3; i++)
            oval(
              side * (51 - i * 4),
              i * 9,
              20 - i * 3,
              7,
              chrome(-12, 0, 32, 4),
              -side * (0.68 - i * 0.22 + 0.12 * Math.sin(t * 9)),
              '#e1f6ff',
              1,
            )
        charm(c, 'robot', 0, 0, 110)
      },
      Math.sin(t * 1.8) * 0.06,
    )
    if (night) alert(252, 83, 1.1)
  }
  function energy() {
    skyline(100, power)
    for (let i = 0; i < 6; i++)
      oval(
        i * 95,
        118,
        106,
        33 + (i % 2) * 8,
        grad(0, 80, 0, 65, ...(night ? ['#337a84', '#16445c'] : ['#b6eb55', '#18ad75'])),
      )
    for (const [x, y, s] of [
      [48, 54, 0.85],
      [114, 42, 1.14],
      [390, 48, 0.92],
    ]) {
      local(x, y, s, () => {
        polygon(
          [
            [-4, 60],
            [-1, 0],
            [1, 0],
            [4, 60],
          ],
          chrome(-5, 0, 9, 0),
        )
        for (let i = 0; i < 3; i++)
          local(
            0,
            0,
            1,
            () => {
              polygon(
                [
                  [0, 0],
                  [-3, -24],
                  [0, -36],
                  [3, -15],
                ],
                pale,
                '#a3ccf4',
                0.65,
              )
              line('#ff6e56', 2, [0.2, -31], [0.6, -26])
            },
            (i * tau) / 3 + t * (night ? 0.45 : 1.85) + s,
          )
        blob(0, 0, 5, pale, '#fff', '#669ac8')
      })
    }
    for (let i = 0; i < 3; i++)
      local(283 + 48 * i, 92, 1, () => {
        line(ink, 3, [10, 15], [10, 36])
        line(ink, 3, [32, 15], [32, 36])
        c.transform(1, 0, -0.37, 0.75, 0, 0)
        box(0, 0, 46, 31, 1, grad(0, 0, 41, 31, '#64ceff', '#246df2', '#244097'), '#d1f8ff', 1.8)
        for (let j = 1; j < 5; j++) line('#a6e8ff', 0.8, [9 * j, 0], [9 * j, 31])
        for (let j = 1; j < 3; j++) line('#a6e8ff', 0.8, [0, 10 * j], [46, 10 * j])
      })
    dock(215, 116, 58)
    const y = 60 + 3 * Math.sin(t * 2)
    glow(215, y, power ? 70 : 45, power ? '#ffef41' : '#ff6749')
    for (let i = 0; i < 6; i++) {
      const a = (tau * i) / 6 + t * 0.21
      spark(215 + 47 * Math.cos(a), y + 42 * Math.sin(a), 3 + 3 * Math.cos(t * 4 + i), '#fff')
    }
    local(215, y, 1, () => charm(c, 'bolt', 0, 0, 103), 0.12 * Math.sin(t * 1.7))
    if (night) alert(246, 85)
  }
  function factory() {
    ground()
    for (let i = 0; i < 9; i++) {
      box(i * 58 - 14, 0, 6, 105, 0, '#35578a')
      line('#577ea1', 4, [i * 58 - 10, 4], [i * 58 + 48, 61])
    }
    box(0, 0, 440, 10, 1, deep(0, 0, 0, 10))
    for (let i = 0; i < 5; i++) {
      box(29 + 94 * i, 8, 35, 5, 2, pale)
      glow(46 + 94 * i, 13, 29, '#fffabb')
    }
    function crate(x, y, s) {
      local(x, y, s, () => {
        box(-18, -30, 36, 30, 3, grad(-5, -30, 6, 30, '#ffcc6d', '#e48832'), '#ad5824', 1)
        box(-5, -30, 10, 30, 1, '#fff2af')
        box(-14, -13, 10, 8, 1, '#fff')
        line('#ab5f2e', 1.6, [-12, -10], [-7, -10])
        box(-19, -32, 38, 6, 2, '#ffd789', '#a7602e', 1)
      })
    }
    for (let x = 0; x < 5; x++) {
      for (let j = 0; j < 3; j++) crate(9 + x * 26, 101 - j * 24, 0.72)
    }
    for (let j = 0; j < 4; j++) box(0, 28 + j * 24, 130, 4, 1, deep(0, 24 * j + 28, 0, 4))
    for (let i = 0; i < 3; i++) box(4 + i * 62, 19, 5, 85, 2, '#254778')
    box(0, 111, 440, 25, 7, deep(0, 110, 0, 27))
    box(0, 109, 440, 5, 1, light)
    for (let i = 0; i < 25; i++) blob(9 + i * 18, 124, 6, '#d3f4ff', '#7299c8', '#385887')
    const motion = night ? 2 * Math.sin(t * 4) : 50 * t
    for (let i = 0; i < 4; i++) crate(((310 + i * 69 + motion) % 276) - 26, 110, 1.02)
    const X = 228 + 25 * Math.cos(t * 1.3),
      Y = 65 + 8 * Math.cos(t * 2.6)
    line('#ac5c32', 17, [401, 98], [353, 39], [310, 51])
    line('#ffb236', 12, [401, 98], [353, 39], [310, 51])
    blob(353, 39, 12, '#fff', '#aabddf', '#345188')
    blob(310, 51, 9, '#fff', '#79a1cd', '#203d73')
    line(ink, 4, [310, 55], [310, 65], [300, 70], [300, 78])
    line(ink, 4, [310, 65], [320, 70], [320, 78])
    crate(310, 102, 0.86)
    box(373, 94, 53, 15, 5, deep(374, 94, 0, 15))
    local(X, Y, 1, () => {
      for (const i of [-1, 1]) {
        line(ink, 11, [i * 12, 19], [i * 17, 38])
        box(i * 17 - 11, 32, 23, 11, 5, chrome(-10, 30, 16, 12))
        line('#e5f3ff', 14, [i * 19, 0], [i * 31, 14], [i * 19, 23])
      }
      box(-24, -15, 48, 46, 14, chrome(-10, -22, 12, 52))
      charm(c, 'robot', 0, -19, 78)
      crate(0, 37, 0.98)
      for (const i of [-1, 1]) blob(i * 19, 23, 6, pale, '#69c6ff', '#2a4eca')
    })
    if (night) alert(X + 34, Y - 24)
  }
  baseSky()
  ;[model, safety, compute, assistant, energy, factory][sector]()
  if (night) {
    c.globalAlpha = 0.2 + 0.25 * pulse
    box(0, 0, 440, 138, 0, grad(0, 0, 0, 138, '#ff483244', '#ff343400', '#ff551966'))
  }
  c.restore()
}
