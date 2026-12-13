import { paint } from './lagoon.js'

const tau = Math.PI * 2
const rad = Math.PI / 180

// Each island is a closed coast in longitude / latitude. Interpolate shorelines
// before projection so that silhouettes stay curved at the edge of the sphere.
const shores = [
  [
    [-168, 66],
    [-151, 71],
    [-125, 69],
    [-108, 73],
    [-90, 70],
    [-84, 60],
    [-91, 55],
    [-78, 54],
    [-75, 61],
    [-52, 52],
    [-64, 46],
    [-73, 41],
    [-82, 32],
    [-80, 25],
    [-88, 30],
    [-98, 27],
    [-94, 18],
    [-87, 20],
    [-80, 8],
    [-90, 13],
    [-104, 19],
    [-114, 31],
    [-124, 41],
    [-125, 51],
    [-143, 60],
    [-161, 55],
  ],
  [
    [-80, 9],
    [-71, 12],
    [-52, 5],
    [-48, 0],
    [-35, -6],
    [-42, -21],
    [-49, -29],
    [-57, -32],
    [-66, -54],
    [-74, -50],
    [-74, -27],
    [-81, -8],
  ],
  [
    [-52, 60],
    [-63, 68],
    [-70, 77],
    [-42, 84],
    [-18, 80],
    [-20, 69],
  ],
  [
    [-17, 14],
    [-16, 27],
    [-6, 36],
    [11, 37],
    [13, 32],
    [32, 31],
    [43, 13],
    [51, 11],
    [41, -3],
    [40, -15],
    [32, -25],
    [29, -33],
    [18, -35],
    [10, -17],
    [13, -9],
    [8, 4],
    [-5, 5],
  ],
  [
    [43, -23],
    [49, -12],
    [49, -21],
    [45, -26],
  ],
  [
    [-10, 36],
    [-8, 44],
    [2, 45],
    [0, 51],
    [12, 55],
    [25, 58],
    [22, 65],
    [12, 56],
    [5, 60],
    [18, 70],
    [32, 70],
    [43, 66],
    [64, 71],
    [72, 54],
    [62, 37],
    [52, 29],
    [56, 24],
    [49, 16],
    [42, 14],
    [31, 33],
    [22, 38],
    [27, 42],
    [16, 45],
    [16, 38],
    [10, 43],
    [3, 43],
    [-4, 36],
  ],
  [
    [62, 70],
    [95, 78],
    [114, 72],
    [128, 73],
    [145, 71],
    [167, 68],
    [179, 65],
    [176, 61],
    [161, 59],
    [157, 51],
    [154, 61],
    [137, 54],
    [141, 47],
    [133, 43],
    [127, 35],
    [123, 39],
    [119, 38],
    [122, 30],
    [114, 22],
    [107, 21],
    [109, 11],
    [104, 9],
    [100, 14],
    [102, 3],
    [98, 8],
    [95, 16],
    [88, 22],
    [80, 13],
    [78, 7],
    [72, 19],
    [61, 26],
    [51, 29],
    [61, 38],
    [71, 54],
  ],
  [
    [-8, 50],
    [-4, 55],
    [-6, 59],
    [0, 56],
    [2, 51],
  ],
  [
    [130, 33],
    [138, 36],
    [145, 43],
    [142, 36],
    [135, 32],
  ],
  [
    [95, 4],
    [104, 1],
    [108, -7],
    [117, -8],
    [114, -10],
    [103, -6],
  ],
  [
    [109, 0],
    [117, 7],
    [119, 0],
    [115, -4],
    [110, -3],
  ],
  [
    [132, -3],
    [141, -2],
    [152, -8],
    [143, -9],
  ],
  [
    [114, -22],
    [124, -15],
    [131, -12],
    [139, -17],
    [144, -10],
    [153, -25],
    [150, -34],
    [143, -39],
    [133, -32],
    [115, -35],
  ],
  [
    [166, -46],
    [174, -39],
    [177, -37],
    [174, -43],
    [168, -47],
  ],
].map((polygon) =>
  polygon.flatMap(([lon, lat], i) => {
    const [endLon, endLat] = polygon[(i + 1) % polygon.length]
    const n = Math.ceil(Math.max(Math.abs(endLon - lon), Math.abs(endLat - lat)) / 5)
    return Array.from({ length: n }, (_, j) => {
      const a = rad * (lon + ((endLon - lon) * j) / n)
      const b = rad * (lat + ((endLat - lat) * j) / n)
      return [Math.sin(a) * Math.cos(b), Math.sin(b), Math.cos(a) * Math.cos(b)]
    })
  }),
)

export function globeFrame(cam) {
  const [x, y] = cam.project(0, 0, 1.35)
  return { x, y, radius: cam.unit * 0.735 }
}

export function earth(c, cam, t, focus = false) {
  const { oval, grad, radial, path, local, blob, line } = paint(c)
  const { x, y, radius } = globeFrame(cam)
  local(x, y, radius, () => {
    const angle = 1.58 + 0.23 * t
    const sn = Math.sin(angle),
      cs = Math.cos(angle)
    oval(0, 0, 1.3, 1.3, radial(0, 0, 1.3, '#a8ffff00', '#9cfaff4b', '#86ffff00'))
    oval(
      0,
      0,
      1,
      1,
      grad(0, -1, 0.4, 2, '#38d7ff', '#1ca3f0', '#2752d1'),
      0,
      focus ? '#fff280' : '#f2ffff',
      focus ? 0.116 : 0.066,
    )
    c.save()
    c.clip()
    c.rotate(-0.17)
    for (let a = -2; a <= 2; a++) {
      const h = Math.sin(a * 0.5)
      line('#cefffe55', 0.012, [-1, h], [1, h])
    }
    for (let i = 0; i < 7; i++) {
      oval(0, 0, Math.abs(Math.sin((i * Math.PI) / 7 - angle)), 1, null, 0, '#cefffe44', 0.011)
    }
    const land = grad(-0.6, -0.96, 0.22, 1.9, '#eaff9c', '#79ee72', '#15bb89')
    for (const shore of shores) {
      c.beginPath()
      let front = false
      for (const [x, y, z] of shore) {
        const X = cs * x - sn * z,
          Z = sn * x + cs * z
        // Collapse back-facing vertices onto the horizon; omit invisible land.
        if (Z > 0) front = true
        const r = Z > 0 ? 1 : Math.hypot(X, y)
        c.lineTo(X / r, -y / r)
      }
      c.closePath()
      if (front) path(land, '#e8ffb0', 0.01)
    }
    oval(0, 0, 1, 1, radial(-0.38, -0.53, 1.59, '#d6ffff45', '#504ba000', '#0615749e'))
    oval(0, 0, 1, 1, radial(0, 0, 1, '#95e6ff00', '#95e6ff00', '#95e6ff00', '#95e6ff00', '#b5fbff80'))
    oval(-0.32, -0.72, 0.29, 0.087, '#ffffff60', -0.33)
    c.restore()
    // Bright relay traces orbit in three dimensions, hidden behind the Earth.
    for (const dir of [-1, 1]) {
      local(
        0,
        0,
        1,
        () => {
          c.beginPath()
          c.ellipse(0, 0, 1.29, 0.33, 0, -0.68, Math.PI + 0.68)
          path(null, dir === 1 ? '#d3fffece' : '#ffffffad', 0.021)
          const theta = dir * t * 0.95 + (dir === 1 ? 0.4 : 2.3)
          const x = 1.29 * Math.cos(theta),
            y = 0.33 * Math.sin(theta)
          if (y > 0 || Math.hypot(x, y) > 1) {
            oval(x, y, 0.18, 0.18, radial(x, y, 0.18, '#ffffd1', '#ffce6800'))
            blob(x, y, 0.077, '#fff', '#ffe44d', '#fd8d2e')
          }
        },
        dir === 1 ? -0.32 : 0.22,
      )
    }
  })
}

export function night({ month, mood }) {
  return [4, 8, 12].includes(month) || ['win', 'crisis', 'loss'].includes(mood)
}

// Reflect the changing season in the water without tinting the board labels.
export function sky(c, w, h, scene) {
  const { grad, radial, oval } = paint(c)
  const { month, mood } = scene
  if (night(scene)) {
    c.fillStyle = grad(0, 0, w * 0.2, h, '#0c1858ed', '#173e94bc', '#0d448d99')
    c.fillRect(0, 0, w, h)
    oval(
      w * 0.5,
      h * 0.49,
      w * 0.47,
      h * 0.51,
      radial(w * 0.5, h * 0.49, h * 0.51, '#80fffb77', '#68dcff00'),
    )
  } else if (month === 3 || month === 7 || month === 11) {
    c.fillStyle = grad(0, 0, 0, h, '#ffab9977', '#ffefa334', '#8e59ff44')
    c.fillRect(0, 0, w, h)
  }
  if (mood === 'crisis' || mood === 'loss') {
    c.fillStyle = radial(w / 2, h / 2, Math.hypot(w, h) * 0.53, '#48003e00', '#73023944', '#f11636aa')
    c.fillRect(0, 0, w, h)
  }
}

export function weather(c, w, h, t, scene) {
  const snow = scene.month === 12 || scene.month === 2
  const rain = scene.month === 6 || scene.month === 7 || scene.mood === 'crisis'
  if (!snow && !rain) return
  const { oval, line } = paint(c)
  const count = Math.min(140, Math.round((w * h) / 7000))
  for (let i = 0; i < count; i++) {
    const dx = 0.5 + (i % 6) * 0.11
    const y = ((i * 0.618034 * h + t * dx * (snow ? 42 : 460)) % (h + 30)) - 15
    const x = (((i * 0.41421356 * w + (snow ? Math.sin(t + i) * 12 : -y * 0.28)) % w) + w) % w
    if (snow) oval(x, y, dx * 2.5, dx * 2.5, '#ffffffbf')
    else line('#e4ffff99', 1.4, [x, y], [x + 3.7 * dx, y - 13 * dx])
  }
}

export function drone(c, cam, t) {
  const { line, oval, box, grad, local, blob } = paint(c)
  const a = t * 0.49 + 1.05
  const [x, y] = cam.project(Math.cos(a) * 1.63, Math.sin(a) * 1.63, 1.53 + Math.cos(t * 2) * 0.07)
  // Pass behind the central skyline instead of painting over the globe.
  if (Math.abs(x - cam.ox) < cam.unit * 0.84 && y < cam.oy - cam.unit * cam.v * 1.5) return
  local(
    x,
    y,
    cam.unit * 0.0047,
    () => {
      c.lineCap = 'round'
      for (const i of [-1, 1]) {
        line('#244c94', 6, [i * 10, -1], [i * 33, -10])
        box(i * 33 - 5, -16, 10, 12, 5, '#ffb933', '#fff', 1.4)
        oval(i * 33, -17, 18, 4, '#ffffff99')
        oval(i * 33, -17, Math.abs(Math.sin(t * 25)) * 18, 1.7, 'white')
        line('#294794', 3, [i * 7, 9], [i * 12, 16], [i * 17, 16])
      }
      box(-21, -11, 42, 22, 10, grad(0, -12, 0, 22, '#fff', '#cee3ff', '#9bb8ef'), '#2867c0', 1.2)
      box(-13, -6, 26, 12, 6, '#0c2355')
      for (const i of [-1, 1]) blob(i * 6, 0, 3, '#fff', '#73fdff', '#23c8f8')
    },
    Math.sin(a) * 0.19,
  )
}
