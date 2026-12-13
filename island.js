import { paint } from './lagoon.js'
import { charm } from './charms.js'
import { tiles } from './year.js'
import { earth, night, drone } from './scenery.js'
import { sectors } from './exchange.js'

const colors = {
  blue: ['#edfaff', '#a4ddff', '#4099eb'],
  green: ['#effff1', '#a2f4ce', '#35bf99'],
  pink: ['#fff3fa', '#ffb8d4', '#fa6696'],
  purple: ['#faf4ff', '#d7c4ff', '#9072ec'],
  orange: ['#fff9e0', '#ffcf96', '#ef873c'],
  yellow: ['#fffddd', '#ffe785', '#f8a528'],
}
const pi = Math.PI
export function cell(i) {
  i = (i + 24) % 24
  return i < 6 ? [i - 3, 3] : i < 12 ? [3, 9 - i] : i < 18 ? [15 - i, -3] : [-3, i - 21]
}
export function camera(w, h, yaw = 0.54, zoom = 1, overhead = false) {
  const compact = w <= 900 || h <= 620
  const tilt = overhead ? 1.39 : compact ? 0.76 : 0.658
  const a = Math.cos(yaw),
    b = Math.sin(yaw),
    k = Math.sin(tilt),
    v = Math.cos(tilt)
  const width = Math.abs(a) + Math.abs(b)
  const top = h <= 620 ? 62 : compact ? 123 : 88,
    bottom = h <= 620 ? 80 : compact ? 158 : 112
  const unit =
    Math.max(
      15,
      Math.min(
        (compact ? w * 0.963 : w - 2 * (Math.max(169, Math.min(250, w * 0.158)) + w * 0.02 + 7)) /
          (7.32 * width),
        (h - top - bottom) / (7.32 * width * k + 0.54 * v),
      ),
    ) * zoom
  const ox = w * 0.5,
    oy = (h + top - bottom) / 2 - 0.18 * unit * v
  const project = (x, z, y = 0) => [
    ox + unit * (a * x + b * z),
    oy + unit * ((a * z - b * x) * k - y * v),
  ]
  function hit(x, y) {
    const p = (x - ox) / unit,
      q = ((y - oy) / unit + 0.17 * v) / k
    const X = p * a - q * b,
      Z = p * b + q * a
    return tiles.findIndex((_, i) => {
      const [tx, tz] = cell(i)
      return Math.max(Math.abs(tx - X), Math.abs(tz - Z)) < 0.5
    })
  }
  return { unit, ox, oy, a, b, k, v, project, hit }
}

// Orthographic solids. Construct a horizontal rounded face in world space,
// then join its visible silhouette to the lower face for the shaded sides.
export function scenery(c, cam, owned = [], active = -1, scene = {}, cached = false) {
  const levels = scene.levels || [0, 0, 0, 0, 0, 0]
  const dark = night(scene)
  const { unit: u, ox, oy, a, b, k, v } = cam
  const { grad, oval, line, path, local, box, blob, radial } = paint(c)
  c.save()
  c.translate(ox, oy)
  c.scale(u, u)
  c.lineCap = 'round'
  c.lineJoin = 'round'
  const P = (x, z, y = 0) => [a * x + b * z, (a * z - b * x) * k - y * v]
  function plane(x, z, y, draw) {
    c.save()
    c.transform(a, -b * k, b, a * k, ...P(x, z, y))
    draw()
    c.restore()
  }
  function slab(x, z, y, w, d, height, r, top, side, edge) {
    const points = [],
      dy = height * v
    for (let i = 0; i < 4; i++) {
      const X = i === 0 || i === 3 ? w / 2 - r : r - w / 2,
        Z = i < 2 ? d / 2 - r : r - d / 2
      for (let j = 0; j <= 9; j++) {
        const t = ((i + j / 9) * pi) / 2
        points.push(P(x + X + r * Math.cos(t), z + Z + r * Math.sin(t), y))
      }
    }
    let L = 0,
      R = 0
    points.forEach(([px], i) => {
      if (px < points[L][0]) L = i
      if (px > points[R][0]) R = i
    })
    const [sx] = points[L],
      span = points[R][0] - sx
    // Back and front contours share endpoints. Fill the extrusion from its bottom cap.
    c.beginPath()
    for (const [px, py] of points) c.lineTo(px, py + dy)
    c.closePath()
    const wall = typeof side === 'string' ? side : grad(sx, 0, span, 0, ...side)
    path(wall)
    c.beginPath()
    for (let i = R; i <= (L < R ? L + points.length : L); i++) c.lineTo(...points[i % points.length])
    for (let i = L < R ? L + points.length : L; i >= R; i--) {
      const [px, py] = points[i % points.length]
      c.lineTo(px, py + dy)
    }
    c.closePath()
    path(wall, wall, 0.004)
    c.beginPath()
    for (const p of points) c.lineTo(...p)
    c.closePath()
    path(top, edge, edge ? 0.013 : 0)
  }
  plane(0, 0, -0.64, () => {
    for (let i = 12; i >= 0; i--)
      box(
        -3.64 - i * 0.027,
        -3.64 - i * 0.027,
        7.28 + i * 0.054,
        7.28 + i * 0.054,
        0.38 + i * 0.016,
        '#0074980e',
      )
    box(-3.7, -3.7, 7.4, 7.4, 0.41, null, '#f6ffffb5', 0.05)
  })
  slab(0, 0, -0.35, 7.18, 7.18, 0.26, 0.34, '#1566af', ['#186cb3', '#2480d6', '#2451ab', '#144481'])
  slab(0, 0, -0.26, 7.24, 7.24, 0.135, 0.32, '#fff4ae', ['#ffbd39', '#ffe780', '#ffb02b'])
  slab(0, 0, -0.02, 7.27, 7.27, 0.27, 0.33, '#f2fbff', ['#6eacf0', '#c8f1ff', '#85bafb', '#4f7ace'])
  slab(0, 0, 0.01, 7.14, 7.14, 0.055, 0.26, '#456ec1', '#99cbfb', '#fff')
  slab(0, 0, 0.04, 4.98, 4.98, 0.14, 0.15, '#77dedf', '#5ccce5')
  plane(0, 0, 0.06, () => {
    for (let i = 0; i < 110; i++)
      oval(2.35 * Math.sin(i * 354), 2.32 * Math.cos(i * 23), 0.02 + (i % 6) * 0.012, 0.015, '#d7ffff88')
  })
  const queue = []
  function add(x, z, draw, offset = 0) {
    queue.push({ depth: a * z - b * x + offset, draw })
  }
  function label(text, x, y, size, color, max) {
    c.save()
    c.translate(x, y)
    c.scale(0.01, 0.01)
    c.textAlign = 'center'
    c.textBaseline = 'middle'
    c.font = '900 ' + size * 100 + 'px "Apple SD Gothic Neo", "Malgun Gothic", sans-serif'
    c.fillStyle = color
    c.fillText(text, 0, 0, max * 100)
    c.restore()
  }
  tiles.forEach((t, i) => {
    const [x, z] = cell(i),
      [sx, sy] = P(x, z, 0.18)
    const [l, m, d] = colors[t.color],
      chosen = active === i
    const H = chosen ? 0.26 : 0.18
    const [px, py] = P(x, z, H)
    add(x, z, () => {
      slab(
        x,
        z,
        H,
        0.963,
        0.963,
        H - 0.014,
        0.103,
        grad(px, py - 0.36, 0, 0.8, l, m),
        [d, m, d],
        chosen ? '#fff591' : '#fff',
      )
      plane(x, z, H + 0.006, () => box(-0.438, -0.438, 0.876, 0.876, 0.085, null, '#ffffffb0', 0.014))
      if (i === 0) {
        label('START', px, py + 0.16, 0.16, '#bf4b19', 0.66)
        plane(x, z, H + 0.012, () => {
          line('#fff', 0.085, [-0.26, -0.2], [0.23, -0.2])
          line('#fff', 0.085, [0.08, -0.33], [0.25, -0.2], [0.08, -0.07])
        })
      } else {
        local(px, py - 0.113, 0.01, () => charm(c, t.icon, 0, 0, i % 6 ? 44 : 55))
        label(t.name, px, py + 0.183, u < 68 ? 0.166 : 0.138, '#163c64', 0.81)
      }
      if (owned.includes(i)) {
        line('#42659d', 0.028, [px - 0.27, py - 0.18], [px - 0.27, py - 0.56])
        box(px - 0.275, py - 0.56, 0.245, 0.15, 0.03, '#ff455d', '#fff', 0.015)
      }
    })
  })
  // Waterfront, island lawns and sunken central plaza
  slab(0, 0, 0.13, 4.49, 4.49, 0.13, 0.76, '#fff8de', ['#be9864', '#f9ca88', '#db944d'])
  slab(0, 0, 0.21, 4.36, 4.36, 0.1, 0.73, '#90df69', ['#45af78', '#5abd62', '#23995a'], '#e0fb90')
  plane(0, 0, 0.224, () => {
    oval(0, 0, 1.98, 1.98, null, 0, '#eef7ed', 0.36)
    oval(0, 0, 1.98, 1.98, null, 0, '#729aca', 0.27)
    c.setLineDash([0.13, 0.1])
    oval(0, 0, 1.98, 1.98, null, 0, '#faffff', 0.023)
    c.setLineDash([])
    for (let i = 0; i < 100; i++)
      oval(Math.sin(i * 1.7) * 1.4, Math.cos(i * 4.2) * 1.43, 0.03, 0.03, i % 3 ? '#b6ea66' : '#fcffc3')
  })
  function cyl(x, z, Y, r, h, colors, top) {
    const [X, B] = P(x, z, Y),
      T = B - h * v
    const wall = grad(X - r, T, r * 2, 0, ...colors)
    oval(X, B, r, r * k, wall)
    c.fillStyle = wall
    c.fillRect(X - r, T, 2 * r, B - T)
    oval(X, T, r, r * k, top)
  }
  const pearl = ['#b6dbff', '#fff', '#f0f8ff', '#79a6dc']
  const glass = [
    ['#634ddc', '#c594ff', '#7c5cf1', '#4d3997'],
    ['#00877f', '#49e2ca', '#25b99c', '#006973'],
    ['#097aba', '#5ee2f4', '#258de3', '#1957b9'],
    ['#2043aa', '#48aff9', '#336bda', '#14389a'],
    ['#dd671e', '#ffe962', '#ffa923', '#ca6219'],
    ['#e04650', '#ff9b83', '#ff6352', '#b62855'],
  ]
  function tower(x, z, W, H, sector) {
    const level = levels[sector]
    W += level * 0.028
    H += level * 0.175
    const [X, Y] = P(x, z, 0.22)
    // Keep the back road and its labels readable as the skyline grows.
    // Shorten a tower only when it would cross a label in this projection.
    const roofRadius = (W + 0.06) * 0.64
    for (let i = 0; i < 24; i++) {
      const [tx, ty] = P(...cell(i), 0.18)
      if (Math.abs(X - tx) > roofRadius + 0.353 || ty > Y) continue
      const cap = (P(x, z, 0.375)[1] - ty - 0.268 - k * roofRadius) / v
      H = Math.max(0.35 + level * 0.085, Math.min(H, cap))
    }
    const sea = glass[sector]
    add(x, z, () => {
      oval(X + 0.09, Y + 0.04, W * 0.93, W * 0.44, '#23694438')
      const count = Math.round(H / 0.2)

      for (let j = 0; j < count; j++) {
        const h = 0.3 + (j * H) / count
        const width = sector === 0 ? W * (1 - (0.26 * j) / count) : W
        const bend = sector === 3 ? Math.sin(j * 1.2) * 0.059 : 0
        if (sector === 1) {
          cyl(x, z, h - 0.065, W * 0.57, 0.066, pearl, '#e2f6ff')
          cyl(x, z, h, W * 0.53, H / count - 0.046, sea, '#94fff5')
        } else {
          slab(x + bend, z, h, width + 0.03, width + 0.03, 0.065, 0.1, '#e2f6ff', pearl)
          slab(x + bend, z, h + H / count - 0.051, width, width, H / count - 0.045, 0.095, '#82e2f5', sea)
        }
        if (dark || level >= 2) {
          const [L, T] = P(x, z, h + H / count - 0.085)
          for (let i = -2; i <= 2; i++) {
            const y = T + 0.48 * k * W + 0.04 * Math.cos(i)
            box(L + i * W * 0.16 - 0.023, y, 0.049, 0.04, 0.006, dark ? '#fff7a1' : '#d7ffffcc')
          }
        }
      }
      if (sector === 1 || sector === 0) {
        const r = W * (sector === 1 ? 0.59 : 0.49)
        cyl(x, z, H + 0.26, r, 0.115, pearl, 'white')
        cyl(x, z, H + 0.375, r * 0.76, 0.02, sea, sea[1])
      } else {
        slab(x, z, H + 0.37, W + 0.065, W + 0.065, 0.11, 0.11, '#ffffff', pearl)
        slab(x, z, H + 0.385, W * 0.73, W * 0.73, 0.027, 0.063, '#92d4ed', '#5aaaf9')
      }
      if (sector === 2) {
        plane(x, z, H + 0.389, () => {
          for (let j = -1; j <= 1; j++)
            box(-W * 0.33, j * W * 0.22 - W * 0.06, W * 0.66, W * 0.12, 0.022, '#317cb1')
        })
      }
      if (sector === 5) {
        for (const dx of [-0.18, 0.18]) {
          cyl(x + dx, z - 0.17, H + 0.35, 0.068, 0.14, pearl, '#f2f8ff')
          cyl(x + dx, z - 0.17, H + 0.49, 0.068, 0.038, sea, '#ad3555')
        }
      }
      if (level >= 1) {
        const [lx, ly] = P(x, z, H + 0.5)
        if (level === 3) oval(lx, ly, 0.42, 0.42, radial(lx, ly, 0.42, '#fffe94', '#fffbc100'))
        oval(lx, ly, 0.18, 0.18, '#fcffff', 0, sectors[sector].color, 0.021)
        local(lx, ly, 0.01, () => charm(c, sectors[sector].icon, 0, 0, 28))
        for (let j = 0; j < level; j++)
          oval(lx + 0.075 * (j - (level - 1) / 2), ly + 0.17, 0.032, 0.032, '#ffcf32', 0, '#fff', 0.012)
      } else if (H > 0.82) {
        slab(x, z, H + 0.45, W * 0.47, W * 0.47, 0.075, 0.05, '#fff', pearl)
        line('#598ace', 0.026, P(x, z, H + 0.45), P(x, z, H + 0.66))
        blob(...P(x, z, H + 0.66), 0.048, '#fff9aa', '#ff7a61', '#e53726')
      }
    })
  }
  ;[
    [0.64, -1.46, 0.48, 0.48, 2],
    [1.32, -0.8, 0.52, 0.73, 3],
    [1.5, -0.04, 0.53, 0.71, 1],
    [-0.24, -1.52, 0.55, 0.9, 0],
    [-1.0, -1.23, 0.47, 0.71, 2],
    [1.36, 0.82, 0.51, 0.34, 5],
    [-1.52, -0.69, 0.53, 0.38, 4],
  ].forEach((args) => tower(...args))
  if (levels[4] > 0) {
    for (let i = 0; i < levels[4]; i++) {
      const x = -1.09 + 0.33 * i,
        z = 1.36
      add(x, z, () => {
        slab(x, z, 0.36, 0.29, 0.39, 0.105, 0.03, '#274884', pearl, '#e8ffff')
        plane(x, z, 0.37, () => {
          for (let x = -1; x <= 1; x++)
            for (let z = -1; z <= 1; z++)
              box(x * 0.082 - 0.034, z * 0.11 - 0.048, 0.069, 0.096, 0.012, '#3ca8f8')
        })
      })
    }
  }
  if (levels[1] === 3)
    plane(0, 0, 0.24, () => {
      oval(0, 0, 2.16, 2.16, null, 0, '#aafff8', 0.08)
      oval(0, 0, 2.23, 2.23, null, 0, '#ffffff', 0.02)
    })
  function tree(x, z, r, pink) {
    const [X, Y] = P(x, z, 0.22)
    add(x, z, () => {
      oval(X + 0.04, Y, r * 1.2, r * 0.49, '#22794047')
      line('#946129', 0.055, [X, Y], [X, Y - r * 1.45])
      blob(
        X,
        Y - r * 1.8,
        r,
        ...(scene.month === 12
          ? ['#fff', '#c4faff', '#3d9d9b']
          : [10, 11].includes(scene.month)
            ? ['#fff1aa', '#ff9756', '#b93526']
            : pink
              ? ['#fff3ea', '#ff8eac', '#cb4075']
              : ['#eaff87', '#66cf39', '#008664']),
      )
      blob(
        X + r * 0.51,
        Y - r * 1.31,
        r * 0.55,
        ...(scene.month === 12
          ? ['#fff', '#c4faff', '#3d9d9b']
          : [10, 11].includes(scene.month)
            ? ['#ffdd88', '#e98242', '#be431b']
            : pink
              ? ['#ffdbeb', '#fa76a1', '#c84c7b']
              : ['#bfef55', '#41c75b', '#0e795a']),
      )
    })
  }
  for (let i = 0; i < 32; i++) {
    const t = i * 2.4,
      r = i % 2 ? 1.61 : 2.25
    const x = r * Math.cos(t),
      z = r * Math.sin(t)
    if (Math.max(Math.abs(x), Math.abs(z)) < 2.04)
      tree(x, z, 0.108 + (i % 4) * 0.031, i % ([3, 4].includes(scene.month) ? 2 : 5) === 0)
  }
  for (const [x, z, r] of [
    [-1.45, 0.75, 0.4],
    [-1.66, 0.1, 0.31],
  ]) {
    add(x, z, () => {
      const [X, Y] = P(x, z, 0.27),
        h = r * 2.35 * v
      line('#78a7c9', 0.086, [X, Y], [X, Y - h])
      line('white', 0.058, [X - 0.012, Y], [X - 0.012, Y - h])
      for (let j = 0; j < 3; j++)
        local(
          X,
          Y - h,
          r,
          () => {
            c.beginPath()
            c.moveTo(0, 0)
            c.lineTo(-0.04, -1)
            c.quadraticCurveTo(0.36, -0.25, 0, 0)
            path('white', '#a6cfe1', 0.025)
          },
          (2 * pi * j) / 3 + 0.35,
        )
      blob(X, Y - h, 0.066, '#fff4af', '#ff924c', '#ff5735')
    })
  }
  add(
    0,
    0,
    () => {
      cyl(0, 0, 0.22, 1.19, 0.16, pearl, '#f2feff')
      cyl(0, 0, 0.39, 1.07, 0.09, ['#427de9', '#72ddfc', '#3654bc'], '#47c8f8')
      cyl(0, 0, 0.48, 0.95, 0.09, pearl, '#f7fbff')
      const [X, Y] = P(0, 0, 0.58)
      oval(X + 0.04, Y, 0.7, 0.27, '#99bbda77')
      oval(X, Y, 0.79, 0.79 * k, '#d5f6ff', 0, '#8cd8ff', 0.033)
      oval(X, Y, 0.65, 0.65 * k, '#77c4ff', 0, '#fbfeff', 0.038)
    },
    0.43,
  )
  queue.sort((x, y) => x.depth - y.depth).forEach((o) => o.draw())
  if (levels[1] === 3) {
    const cy = -0.21 * v,
      r = 2.17
    c.beginPath()
    c.ellipse(0, cy, r, r * k, 0, 0, pi)
    c.ellipse(0, cy, r, r, 0, pi, 2 * pi)
    path(radial(0, cy, r, '#b8ffff00', '#85ffff00', '#85ffff00', '#8efffb47'), '#aaffffae', 0.022)
    c.setLineDash([0.035, 0.102])
    c.beginPath()
    c.ellipse(0, cy, r - 0.067, r - 0.067, 0, pi, 2 * pi)
    path(null, '#fcffffad', 0.021)
  }
  c.restore()
  if (!cached) orbit(c, cam, 0)
}

export function orbit(c, cam, t, focus = false) {
  earth(c, cam, t, focus)
  const { local, oval } = paint(c)
  const x = cam.ox + cam.unit * 0.7,
    y = cam.oy + cam.unit * (cam.k * 0.75 - 0.46 * cam.v)
  oval(x, y, cam.unit * 0.295, cam.unit * 0.11, '#224d9b40')
  local(x, y - cam.unit * 0.019 * (1 + Math.sin(t * 3)), cam.unit * 0.0059, () => bot(c, t))
  drone(c, cam, t)
}

// Central guide robot, a camera-facing articulated figurine.
function bot(c, t) {
  const { grad, oval, box, blob, line, local } = paint(c)
  const shell = () => grad(-30, -90, 66, 66, '#fff', '#f2faff', '#a6c7f4')
  const blue = grad(-16, -110, 28, 83, '#69f5ff', '#258bfd', '#1643c4')
  for (const x of [-1, 1]) {
    oval(x * 23, -8, 18, 11, blue)
    oval(x * 23, -13, 17, 11, shell())
    local(
      x * 42,
      -42,
      1,
      () => {
        box(-12, -17, 24, 48, 12, shell(), '#608ed7', 1.3)
        oval(0, 18, 12, 9, blue)
      },
      x === 1 ? -2.4 + Math.sin(t * 3.6) * 0.25 : 0.48,
    )
  }
  box(-37, -66, 74, 61, 25, shell(), '#649ae0', 2)
  box(-23, -43, 46, 25, 9, '#1c6fec')
  line('white', 3.7, [-12, -23], [-6, -37], [0, -23])
  line('white', 3, [-9, -28], [-3, -28])
  line('white', 4, [8, -37], [8, -23])
  local(
    0,
    -100,
    1,
    () => {
      line('#1865b8', 6, [0, -48], [0, -65])
      blob(0, -68, 11, '#fff9a3', '#ffad18', '#ed641c')
      box(-75, -14, 150, 42, 21, blue, '#0e53c1', 2)
      box(-64, -51, 128, 101, 46, grad(-18, -50, 36, 108, '#fff', '#f0faff', '#94c2f5'), '#4994e5', 2)
      box(-55, -32, 110, 70, 32, '#6fabe4')
      box(-54, -30, 108, 65, 29, grad(-30, -35, 43, 71, '#345c96', '#0c254b', '#152753'), '#fff', 2.8)
      oval(-22, -18, 18, 5, '#ffffff20', -0.21)
      for (const sign of [-1, 1]) {
        box(sign * 24 - 5, -12, 10, 23, 5, '#76fcff')
        oval(sign * 34, 14, 7, 3.4, '#ff90a6')
      }
      c.beginPath()
      c.arc(0, 8, 8, 0.2, pi - 0.2)
      c.lineWidth = 4
      c.strokeStyle = '#7cffff'
      c.stroke()
    },
    -0.09 + Math.sin(t * 2.1) * 0.072,
  )
}
export function pilot(c, x, y, s) {
  const { grad, oval, box, blob, local, line } = paint(c)
  local(x, y, s / 100, () => {
    c.lineCap = 'round'
    const white = grad(-25, -80, 53, 56, 'white', '#fff9ec', '#f7cc95')
    const orange = grad(-24, -79, 50, 18, '#ffb33c', '#ff6a2c', '#d73a24')
    oval(0, 0, 32, 13, '#3f448d50')
    oval(0, -4, 34, 13, '#d33a1b')
    oval(0, -8, 34, 13, '#ffa036', 0, '#fff5c5', 2.6)
    for (let i of [-1, 1]) {
      oval(i * 12, -16, 10, 6, '#293d67')
      oval(i * 21, -31, 7, 13, orange, i * -0.54)
    }
    box(-18, -49, 36, 33, 12, orange, '#d44921', 1.2)
    box(-10, -36, 20, 12, 2, '#fffbf6')
    line('#4d7cca', 3, [-5, -30], [4, -30])
    oval(0, -66, 36, 34, orange, 0, '#fff5d3', 2.5)
    oval(0, -64, 31, 27, white)
    oval(0, -63, 27, 21, grad(-8, -85, 12, 41, '#3977af', '#102653', '#10395e'))
    oval(-12, -75, 10, 3, '#90e8ff88', -0.3)
    for (let i of [-1, 1]) {
      oval(i * 11, -61, 3, 6, '#bcffff')
      blob(i * 34, -64, 6, '#fffac2', '#ffc349', '#d75414')
    }
    line('#fff', 2.5, [-3, -55], [0, -53], [3, -55])
  })
}
export function pawn(c, cam, index, t, hop = 0) {
  const [x, z] = cell(Math.floor(index)),
    [X, Z] = cell(Math.floor(index) + 1),
    f = index % 1
  const [sx, sy] = cam.project(x + (X - x) * f, z + (Z - z) * f, 0.19)
  const n = cam.unit
  c.save()
  const { oval, local, path } = paint(c)
  oval(sx, sy, n * 0.42, n * 0.42 * cam.k, '#ffeb4c55', 0, 'white', 0.025 * n)
  const Y = sy - n * (hop + 0.04 + 0.018 * Math.sin(t * 2.9))
  pilot(c, sx, Y, n * 0.9)
  local(sx, Y - n * (1.02 + 0.035 * Math.sin(t * 4)), n * 0.01, () => {
    c.beginPath()
    c.moveTo(-12, -14)
    c.lineTo(12, -14)
    c.lineTo(0, 2)
    c.closePath()
    path('#ff5139', 'white', 3.5)
  })
  c.restore()
}

const tokenColors = ['#ed4d37', '#165be2', '#00866c', '#8737c2', '#df477b', '#895027']
export function party(c, cam, positions, active, pos, t, hop) {
  if (positions.length < 2) return pawn(c, cam, pos, t, hop)
  const { oval, local } = paint(c)
  const grouped = new Map()
  positions.forEach((tile, i) => {
    if (i === active) return
    if (!grouped.has(tile)) grouped.set(tile, [])
    grouped.get(tile).push(i)
  })
  function badge(i, x, y, r) {
    local(x, y, r / 12, () => {
      oval(0, 0, 12, 12, tokenColors[i], 0, 'white', 2)
      c.font = 'bold 16px sans-serif'
      c.fillStyle = '#fff'
      c.textAlign = 'center'
      c.textBaseline = 'middle'
      c.fillText(String(i + 1), 0, 0)
    })
  }
  const u = cam.unit
  pawn(c, cam, pos, t, hop)
  for (const [tile, group] of grouped) {
    const [x, y] = cam.project(...cell(tile), 0.23)
    group.forEach((i, j) => {
      const n = Math.min(3, group.length - Math.floor(j / 3) * 3)
      const here = tile === pos % 24
      const dx = (group.length === 1 ? -0.27 : ((j % 3) - (n - 1) / 2) * 0.32) * u
      const dy = (here ? 0.23 + Math.floor(j / 3) * 0.33 : -0.145 + Math.floor(j / 3) * 0.29) * u
      oval(x + dx, y + dy + 0.061 * u, 0.15 * u, 0.085 * u, '#29529677')
      badge(i, x + dx, y + dy, Math.max(6.1, u * 0.146))
    })
  }
  const tile = Math.floor(pos)
  const [x, y] = cam.project(...cell(tile), 0.23),
    [X, Y] = cam.project(...cell(tile + 1), 0.23)
  badge(
    active,
    x + (X - x) * (pos - tile) + 0.28 * u,
    y + (Y - y) * (pos - tile) - u * (hop + 0.74),
    Math.max(7, u * 0.15),
  )
}
