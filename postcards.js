import { charm } from './charms.js'
import { tiles } from './year.js'

// Sky, horizon, and the smaller souvenirs to either side of each destination.
const themes = [
  ['40a0ff', 'a3fff1', 'dice', 'coin'],
  ['ff9773', 'ffeba6', 'coffee', 'medal'],
  ['6443c8', 'd992ff', 'phone', 'coin'],
  ['3ccccb', 'fbffb6', 'coin', 'coffee'],
  ['43b6f9', 'f3ffd3', 'heart', 'globe'],
  ['ffb643', 'fff3b5', 'bulb', 'coin'],
  ['05bded', 'fbffe6', 'music', 'heart'],
  ['e88359', 'ffe09e', 'bulb', 'chip'],
  ['4381f5', '90ffff', 'bolt', 'tree'],
  ['269bd4', 'f4ff9f', 'home', 'bulb'],
  ['401064', 'ee5679', 'rocket', 'medal'],
  ['161d66', 'e470c3', 'briefcase', 'music'],
  ['0b0d53', '6b56da', 'globe', 'star'],
  ['052c79', '04b4ca', 'bolt', 'robot'],
  ['14717e', '5ccea5', 'bulb', 'brain'],
  ['e472a3', 'ffcc7d', 'coffee', 'heart'],
  ['065db2', '2be2da', 'coin', 'gem'],
  ['ed8dff', 'fff1b6', 'heart', 'tree'],
  ['251759', 'b144d9', 'music', 'heart'],
  ['058784', 'a2ffa3', 'chip', 'cloud'],
  ['00aeee', '9effe1', 'flag', 'globe'],
  ['65189e', 'ffa0db', 'book', 'star'],
  ['75c4ff', 'fff2a3', 'tree', 'home'],
  ['ff7489', 'fff0aa', 'robot', 'heart'],
]

export function postcard(c, index, t = 0) {
  if (!Number.isInteger(index) || !themes[index]) index = 0
  if (!Number.isFinite(t)) t = 0
  const [sky, horizon, left, right] = themes[index]
  const { sin, cos, PI } = Math
  const white = '#fff',
    navy = '#182f6c',
    yellow = '#ffe560',
    rose = '#ff5576',
    mint = '#51ffdb'
  const grad = (a, b, y = 0, z = 125) => {
    const g = c.createLinearGradient(0, y, 0, z)
    g.addColorStop(0, a)
    g.addColorStop(1, b)
    return g
  }
  const box = (x, y, w, h, col, r = 0) => {
    c.fillStyle = col
    if (!r) {
      c.fillRect(x, y, w, h)
      return
    }
    c.beginPath()
    c.roundRect(x, y, w, h, r)
    c.fill()
  }
  const dot = (x, y, w, col, h = w, angle = 0) => {
    c.fillStyle = col
    c.beginPath()
    c.ellipse(x, y, w, h, angle, 0, 2 * PI)
    c.fill()
  }
  function path(col, width, ...points) {
    c.beginPath()
    c.moveTo(points[0], points[1])
    for (let i = 2; i < points.length; i += 2) c.lineTo(points[i], points[i + 1])
    if (width) {
      c.lineWidth = width
      c.strokeStyle = col
      c.stroke()
    } else {
      c.fillStyle = col
      c.closePath()
      c.fill()
    }
  }
  function at(x, y, angle, draw) {
    c.save()
    c.translate(x, y)
    c.rotate(angle)
    draw()
    c.restore()
  }
  function twinkle(x, y, r, col) {
    path(
      col,
      0,
      x,
      y - r,
      x + r * 0.25,
      y - r * 0.22,
      x + r * 0.8,
      y,
      x + r * 0.25,
      y + r * 0.22,
      x,
      y + r,
      x - r * 0.25,
      y + r * 0.22,
      x - r * 0.8,
      y,
      x - r * 0.25,
      y - r * 0.22,
    )
  }
  function sun(x = 78, y = 39) {
    dot(x, y, 36, '#fff8cd2e')
    dot(x, y, 28, '#fff8cd55')
    dot(x, y, 20, '#fff8b2')
  }
  function clouds() {
    for (const [x, y, k] of [
      [-8, 51, 1.3],
      [95, 22, 0.58],
      [302, 32, 0.75],
      [410, 54, 1.1],
    ]) {
      at(x + sin(t * 0.33 + x) * 7, y, 0, () => {
        c.scale(k, k)
        for (const [a, b, r] of [
          [-20, 1, 14],
          [1, -6, 21],
          [22, 1, 14],
        ])
          dot(a, b, r, '#fffef3')
        box(-33, 1, 66, 14, '#fffef3', 7)
      })
    }
  }
  function hills() {
    for (let i = 0; i < 5; i++) dot(i * 115, 124 + (i % 2) * 11, 125, '#1fa2a5', 55)
    for (let i = 0; i < 5; i++)
      dot(45 + i * 110, 137 + (i % 2) * 14, 129, grad('#b1fa62', '#27bd75', 75, 127), 58)
  }
  function city(night = false) {
    for (let row = 0; row < 2; row++)
      for (let i = 0; i < 16; i++) {
        const x = i * 31 - 16 * row,
          y = 48 + 19 * sin(i * 8 + index) + row * 24
        const shade = night ? ['#393487', '#1e225f'] : ['#78a8d2aa', '#4c7cc7']
        box(x, y, 28, 92, shade[row], 4)
        box(x + 4, y - 5, 14, 10, shade[row], 2)
        for (let a = 0; a < 3; a++)
          for (let b = 0; b < 5; b++)
            if ((a + b + i) % 4)
              box(
                x + 4 + a * 8,
                y + 6 + b * 10,
                4,
                5,
                night ? ['#ffe36a', '#61faef', '#ff8cb8'][(a + b) % 3] : '#fffaca98',
                1,
              )
      }
    box(0, 100, 440, 25, night ? '#332662' : '#848bd5')
    for (let i = 0; i < 12; i++) box(i * 40 - 20, 115, 20, 3, white, 2)
  }
  function flags() {
    for (const dx of [0, 440]) {
      at(dx, 0, 0, () => {
        if (dx) c.scale(-1, 1)
        path('#fff7de', 2, 0, 20, 65, 28, 130, 18, 167, 0)
        for (let i = 0; i < 9; i++) {
          const x = 4 + i * 18,
            y = x < 65 ? 20 + x * 0.12 : x < 130 ? 28 - (x - 65) * 0.15 : 18 - (x - 130) * 0.5
          path([rose, yellow, mint, white][i % 4], 0, x, y, x + 16, y, x + 7 + 2 * sin(i + t), y + 16)
        }
      })
    }
  }
  function sea() {
    clouds()
    sun(350, 28)
    box(0, 67, 440, 58, grad('#03a6d0', '#5fffe0', 67, 125))
    for (let i = 0; i < 26; i++)
      box(((i * 103) % 440) + 5 * sin(t + i), 71 + ((i * 11) % 44), 9 + (i % 15), 2, '#e6ffffab', 1)
    dot(125, 163, 310, '#fff5c3', 65)
    dot(113, 171, 310, '#ffcc6f', 70)
  }
  function beachTree(x, y, dir) {
    at(x, y, 0, () => {
      c.scale(dir, 1)
      path('#ad572d', 10, 0, 0, 5, -28, 13, -46, 20, -57)
      path('#ffc565', 4, -2, 0, 3, -28, 11, -46, 18, -57)
      for (let i = 0; i < 6; i++) {
        const a = i * 0.91 - 0.6
        dot(19 + cos(a) * 19, -57 + sin(a) * 9, 23, i % 2 ? '#1eb982' : '#58d853', 7, a)
      }
      dot(21, -54, 6, '#a8572b')
      dot(28, -57, 5, '#d67533')
    })
  }
  function samplePhoto(x, y, a) {
    at(x, y, a, () => {
      box(-39, -28, 78, 67, '#11195e30', 5)
      box(-39, -31, 78, 67, white, 5)
      box(-34, -26, 68, 49, grad('#4cc4fa', '#f0f5a0', -26, 22), 3)
      dot(14, -15, 6, yellow)
      path('#24b3a4', 0, -34, 15, -7, -15, 19, 23, -34, 23)
      path('#82d752', 0, -10, 23, 16, -6, 34, 11, 34, 23)
      box(-12, 26, 24, 4, '#ffd4ce', 2)
    })
  }
  function circuit() {
    for (const dx of [0, 440])
      at(dx, 0, 0, () => {
        if (dx) c.scale(-1, 1)
        for (let i = 0; i < 8; i++) {
          const y = i * 17 + 4,
            x = 45 + 40 * sin(i + index)
          path('#abfff277', 2, 0, y, x, y, x + 21, y + 14, 135 + i * 5, y + 14)
          dot(135 + i * 5, y + 14, 3, mint)
          dot((i * 21 + 9 * t) % 100, y, 2, white)
        }
      })
  }
  function vinyl(x, y) {
    at(x, y, t * 0.7, () => {
      dot(0, 0, 42, '#352059')
      for (const r of [38, 33, 28, 23]) {
        dot(0, 0, r, '#614288')
        dot(0, 0, r - 1, '#281d59')
      }
      path('#ffffff38', 0, 0, 0, 18, -36, 33, -23)
      path('#ffffff38', 0, 0, 0, -18, 36, -33, 23)
      dot(0, 0, 16, rose)
      dot(0, 0, 10, '#ffab6b')
      dot(0, 0, 4, navy)
    })
  }
  c.save()
  c.beginPath()
  c.rect(0, 0, 440, 125)
  c.clip()
  c.lineCap = 'round'
  c.lineJoin = 'round'
  box(0, 0, 440, 125, grad('#' + sky, '#' + horizon, 0, 99))
  if ([10, 11, 12, 18, 21].includes(index))
    for (let i = 0; i < 65; i++)
      dot((i * 113) % 440, (i * 73) % 95, 1 + sin(i + t * 0.4) * 0.65, '#fffada9a')
  switch (index) {
    case 0:
      city()
      flags()
      for (let i = 0; i < 17; i++)
        for (let j = 0; j < 2; j++) if ((i + j) % 2) box(i * 27, 99 + j * 13, 27, 13, white)
      break
    case 1:
      sun()
      city()
      for (const x of [18, 373]) {
        box(x, 14, 46, 84, '#fdf4e6', 6)
        box(x + 4, 20, 38, 76, '#5a83b9', 4)
        for (let j = 0; j < 5; j++)
          for (let i = 0; i < 3; i++) box(x + 8 + 11 * i, 24 + j * 14, 7, 9, '#bde5ff', 1)
      }
      break
    case 2:
      circuit()
      for (const x of [64, 376])
        at(x, 65, x < 200 ? -0.12 : 0.12, () => {
          box(-42, -35, 84, 75, '#463597', 8)
          box(-42, -38, 84, 74, white, 8)
          box(-42, -38, 84, 20, rose, 7)
          for (const i of [-24, 24]) box(i - 3, -43, 6, 13, navy, 3)
          for (let i = 0; i < 12; i++)
            box(-32 + (i % 4) * 17, -11 + Math.floor(i / 4) * 15, 12, 10, i % 5 ? '#b1d7ff' : rose, 3)
        })
      break
    case 3:
      clouds()
      hills()
      for (const x of [7, 323]) {
        box(x, 42, 110, 67, '#da8951', 4)
        box(x + 5, 49, 100, 38, '#793e47', 4)
        for (let j = 0; j < 4; j++) {
          dot(x + 17 + 25 * j, 80, 11, '#fff4d1', 9)
          dot(x + 17 + 25 * j, 73, 5, '#f6d2a0', 3)
        }
        box(x - 4, 87, 118, 9, '#ffd684', 3)
        for (let j = 0; j < 8; j++)
          box(x - 5 + j * 15, 29, 15, 27, j % 2 ? white : x === 7 ? rose : '#23d4b0', 5)
      }
      flags()
      break
    case 4:
      clouds()
      hills()
      samplePhoto(61, 67, -0.19)
      samplePhoto(376, 64, 0.14)
      break
    case 5:
      clouds()
      for (let i = 0; i < 6; i++)
        at([26, 89, 129, 311, 360, 419][i], 52 + 24 * sin(i * 7 + t * 0.5), 0.36 * sin(i + 2), () => {
          box(-27, -18, 54, 39, '#cb8a5d', 4)
          box(-27, -20, 54, 38, white, 4)
          path('#b5cced', 0, -26, -18, 0, 7, 26, -18)
          path('#dbedff', 0, -26, -19, 0, 2, 26, -19)
          dot(0, 3, 6, rose)
        })
      break
    case 6:
      sea()
      beachTree(43, 111, 1)
      beachTree(414, 102, -1)
      break
    case 7:
      for (const y of [50, 105]) {
        box(0, y, 440, 9, '#a64d34')
        box(0, y, 440, 3, '#ffe4a6')
        for (const x of [21, 65, 108, 332, 375, 418]) {
          const p = (x + y) % 3
          box(x - 10, y - 37, 20, 20, '#fff3cd', 3)
          dot(x, y - 15, 17 - p * 2, grad('#fff7d7', ['#3684e5', '#ef754e', '#22c7ae'][p], y - 28, y), 16)
          box(x - 11, y - 4, 22, 4, '#fff0c4', 2)
          dot(x, y - 36, 10, '#934430', 3)
        }
      }
      break
    case 8:
      for (let i = 0; i < 5; i++) dot(84, 105, 82 - i * 8, [rose, '#ff972d', yellow, mint, '#78bbfd'][i])
      clouds()
      hills()
      for (let i = 0; i < 16; i++) {
        const y = 12 + ((i * 37 + t * 22) % 73),
          x = 314 + i * 8
        path(white, 2, x, y, x - 4, y + 6)
      }
      break
    case 9:
      sun(330, 35)
      hills()
      for (const x of [37, 99, 353, 413]) {
        const y = x % 3 ? 37 : 56
        path('#daeaff', 6, x, y, x, 93)
        at(x, y, t * 0.77 + x, () => {
          for (let i = 0; i < 3; i++) {
            c.rotate((PI * 2) / 3)
            path(white, 0, -2, 0, -4, -15, 1, -32, 3, 0)
          }
          dot(0, 0, 5, '#3967b6')
        })
      }
      break
    case 10:
      for (const x of [0, 440])
        at(x, 0, 0, () => {
          if (x) c.scale(-1, 1)
          for (let i = 0; i < 5; i++) dot(19 * i, 0, 32, grad('#af163f', '#e5456e', 10, 90), 117 - i * 11)
          for (let i = 0; i < 5; i++) path('#81133b', 3, 16 + i * 20, 0, 15 + i * 17, 80 - i * 10)
          path('#fffaa950', 0, 58, -4, 98, 125, 232, 125)
          dot(62, -4, 13, yellow)
        })
      path('#d8325a', 0, 155, 75, 285, 75, 375, 125, 65, 125)
      break
    case 11:
      city(true)
      for (const x of [10 + 7 * sin(t), 334 - 5 * cos(t)])
        at(x, 80, 0, () => {
          box(18, -13, 54, 35, '#ffb42f', 12)
          box(24, -9, 42, 19, '#4f3aa3', 7)
          box(43, -10, 4, 19, yellow)
          box(0, 4, 93, 23, yellow, 10)
          box(82, 10, 11, 7, white, 3)
          for (const a of [19, 72]) {
            dot(a, 26, 10, navy)
            dot(a, 26, 5, white)
          }
        })
      break
    case 12:
      at(74, 50, -0.31, () => {
        dot(0, 0, 33, grad('#fff787', '#ff7145', -33, 33))
        dot(0, 0, 60, '#ffca76', 6)
        dot(0, -4, 54, '#fffacc', 4)
      })
      dot(370, 63, 31, '#c4b2ff')
      dot(357, 53, 8, '#9987da')
      dot(381, 74, 10, '#9987da')
      for (let i = 0; i < 5; i++) path('#ffffff72', 1.5, 30 + i * 90, 4, 4 + i * 90, 26)
      break
    case 13:
      circuit()
      for (const x of [57, 383]) charm(c, 'chip', x, 62, 76)
      break
    case 14:
      box(0, 104, 440, 21, '#e8a362')
      box(0, 103, 440, 5, '#ffe5b9')
      for (const x of [10, 325]) {
        for (let i = 0; i < 8; i++) {
          const h = 41 + 27 * Math.abs(sin(i * 2 + x))
          box(x + i * 13, 103 - h, 13, h, [rose, yellow, mint, '#84abff'][i % 4], 2)
          box(x + i * 13, 111 - h, 13, 3, white)
          box(x + i * 13, 95, 13, 3, white)
        }
      }
      break
    case 15:
      vinyl(65, 62)
      vinyl(375, 62)
      break
    case 16:
      circuit()
      for (const x of [60, 380]) {
        dot(x, 65, 44, '#5582b4')
        dot(x, 61, 44, '#d2faff')
        dot(x, 61, 38, '#4b7fbb')
        dot(x, 61, 33, '#7cb8df')
        at(x, 61, sin(t * 0.6) * 0.22, () => {
          for (let i = 0; i < 6; i++) {
            c.rotate(PI / 3)
            box(-3, 0, 6, 29, white, 3)
          }
          dot(0, 0, 13, navy)
          dot(0, 0, 8, yellow)
        })
      }
      break
    case 17:
      for (const x of [65, 375]) {
        path('#9b5037', 6, x - 40, 124, x, 11, x + 40, 124)
        samplePhoto(x, 58, 0)
        box(x - 44, 89, 88, 7, '#a04834', 2)
      }
      break
    case 18:
      city(true)
      for (const x of [67, 366])
        at(x, 41, t * 0.05, () => {
          for (let i = 0; i < 14; i++) {
            c.rotate(PI / 7)
            const v = 28 + sin(t * 2 + i) * 9
            path(i % 2 ? yellow : mint, 3, 0, v * 0.4, 0, v)
            dot(0, v + 7, 1.9, white)
          }
        })
      flags()
      break
    case 19:
      for (let j = 0; j < 2; j++)
        for (let i = 0; i < 14; i++) {
          const x = i * 37 - 20 + j * 12,
            h = 85 - 33 * j + 20 * sin(i + index)
          path(j ? '#1c9b69' : '#0c8181', 0, x - 29, 110, x, 110 - h, x + 29, 110)
        }
      dot(220, 152, 300, '#61db6e', 61)
      for (const x of [25, 77, 365, 413]) charm(c, 'tree', x, 83, 64)
      break
    case 20:
      sea()
      for (const x of [69, 372])
        at(x, 74 + sin(t + x) * 2, 0.05 * sin(t), () => {
          path('#ff635c', 0, -31, 0, 31, 0, 20, 13, -22, 13)
          path(white, 0, -3, -49, -3, -4, -29, -4)
          path(yellow, 0, 1, -39, 2, -4, 27, -4)
        })
      break
    case 21:
      for (let i = 0; i < 55; i++) {
        const h = 7 + 32 * Math.abs(sin(i * 0.45 + t)) * Math.abs(cos(i * 0.09 + t))
        box(i * 8, 65 - h, 5, h * 2, '#ffb5d87a', 3)
      }
      for (const x of [65, 375]) {
        box(x - 4, 57, 8, 48, navy)
        box(x - 19, 103, 38, 6, navy, 3)
        box(x - 24, 40, 48, 39, navy, 16)
        box(x - 19, 16, 38, 56, grad('#f9fcff', '#a7a7eb', 17, 72), 18)
        for (let i = 0; i < 5; i++) box(x - 12, 28 + i * 8, 24, 3, navy, 2)
      }
      break
    case 22:
      clouds()
      hills()
      for (const x of [34, 82, 122, 318, 364, 406])
        at(x, 77 + 14 * sin(x), sin(x) * 0.23, () => {
          dot(0, 0, 19, rose, 23)
          path('#ff4869', 0, -18, 6, 18, 6, 0, 27)
          for (let i = 0; i < 3; i++)
            for (let j = 0; j < 2; j++) dot(-6 + 12 * j, i * 10 - 8, 1.5, yellow, 2.5)
          for (const a of [-0.5, 0.5]) dot(a * 12, -20, 13, '#15934e', 5, a)
        })
      break
    case 23:
      sun()
      hills()
      box(0, 86, 440, 9, '#ffedc9')
      for (let i = 0; i < 22; i++) box(4 + i * 20, 77, 13, 36, '#fff8e9', 5)
      for (const x of [49, 391]) charm(c, 'home', x, 60, 69)
      break
  }
  const halo = c.createRadialGradient(220, 60, 11, 220, 60, 127)
  halo.addColorStop(0, '#fffde7dc')
  halo.addColorStop(1, '#fffee600')
  box(80, 0, 280, 125, halo)
  dot(220, 113, 105, '#171a6026', 10)
  dot(220, 110, 90, '#fffef373', 11)
  const bob = sin(t * 1.8)
  charm(c, left, 145, 79 + bob * 3, 55)
  charm(c, right, 295, 73 - bob * 3, 56)
  charm(c, tiles[index].icon, 220, 61 + bob * 2.5, 110)
  for (const [x, y, r] of [
    [112, 24, 7],
    [165, 41, 10],
    [282, 23, 8],
    [339, 88, 6],
    [102, 102, 5],
    [251, 107, 6],
  ])
    twinkle(x, y, r * (0.92 + 0.16 * sin(t * 3 + x)), white)
  c.restore()
}
