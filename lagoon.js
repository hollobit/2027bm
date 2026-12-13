// Art primitives use local coordinates. All screen sizes are in CSS pixels.
export function paint(c) {
  function path(fill, stroke, width = 1) {
    if (fill) {
      c.fillStyle = fill
      c.fill()
    }
    if (stroke) {
      c.lineWidth = width
      c.strokeStyle = stroke
      c.stroke()
    }
  }
  function gradient(g, colors) {
    colors.forEach((v, i) => g.addColorStop(i / (colors.length - 1), v))
    return g
  }
  const grad = (x, y, w, h, ...colors) => gradient(c.createLinearGradient(x, y, x + w, y + h), colors)
  const radial = (x, y, r, ...colors) => gradient(c.createRadialGradient(x, y, 0, x, y, r), colors)
  function oval(x, y, a, b, fill, angle = 0, stroke, width) {
    c.beginPath()
    c.ellipse(x, y, a, b, angle, 0, 2 * Math.PI)
    path(fill, stroke, width)
  }
  function box(x, y, w, h, r, fill, stroke, width) {
    c.beginPath()
    c.roundRect(x, y, w, h, r)
    path(fill, stroke, width)
  }
  function line(color, width, ...points) {
    c.beginPath()
    c.moveTo(...points[0])
    for (const p of points.slice(1)) c.lineTo(...p)
    path(null, color, width)
  }
  function local(x, y, s, draw, a = 0) {
    c.save()
    c.translate(x, y)
    c.scale(s, s)
    c.rotate(a)
    draw()
    c.restore()
  }
  function blob(x, y, r, l, m, d) {
    oval(x, y, r, r, radial(x - 0.36 * r, y - 0.5 * r, 1.55 * r, l, m, d))
  }
  return { grad, radial, oval, box, line, path, local, blob }
}

function random(seed) {
  return () => ((seed = (Math.imul(1664525, seed) + 1013904223) | 0) >>> 0) / 4294967296
}
export function coast(c, w, h) {
  const { grad, oval, box, line, path, local, blob, radial } = paint(c)
  c.lineCap = 'round'
  c.lineJoin = 'round'
  const rand = random(973),
    u = Math.max(0.6, Math.min(w / 1350, h / 870))
  c.fillStyle = grad(0, 0, w * 0.26, h, '#b8f6f3', '#73deed', '#45c6e4', '#72e0e7')
  c.fillRect(0, 0, w, h)
  for (let i = 0; i < 46; i++) {
    const x = w * rand(),
      y = h * rand(),
      r = 100 + rand() * 300
    oval(
      x,
      y,
      r,
      r * 0.65,
      radial(x, y, r, ...(i % 2 ? ['#effff92e', '#effff900'] : ['#1487dc21', '#1487dc00'])),
    )
  }
  for (let i = 0; i < (w * h) / 1500; i++) {
    const x = rand() * w,
      y = rand() * h,
      sz = rand() ** 3
    oval(x, y, (2 + sz * 24) * u, (0.5 + sz * 1.4) * u, i % 3 ? '#ffffff49' : '#0aaac338', -0.06)
    if (i % 5 === 0) oval(x + 6, y + 5, 7 * u, 0.9 * u, '#fcffff99')
  }
  function palm(x, y, s, lean) {
    local(x, y, s, () => {
      oval(12, 1, 23, 6, '#a67c443c', 0.14)
      for (let i = 0; i < 10; i++)
        oval(
          lean * ((i * i) / 81),
          -i * 4.4,
          4.3 - i * 0.14,
          4,
          grad(-5, 0, 11, 0, '#925737', '#ffbd68', '#a95c35'),
        )
      local(lean, -42, 1, () => {
        for (const [dx, dy, bend] of [
          [-22, -17, 12],
          [14, -23, 13],
          [34, 3, 17],
          [-36, 7, 21],
          [24, 20, 19],
          [-12, 22, 18],
        ]) {
          c.beginPath()
          c.moveTo(0, 0)
          c.quadraticCurveTo(dx * 0.65, dy * 0.5 - bend - 9, dx, dy)
          c.quadraticCurveTo(dx * 0.6, dy * 0.55 - bend + 16, 0, 0)
          path(grad(0, -16, 0, 25, '#b7ee49', '#32c567', '#00856a'))
          c.beginPath()
          c.moveTo(0, 0)
          c.quadraticCurveTo(dx * 0.64, dy * 0.5 - bend, dx, dy)
          path(null, '#08664544', 1.5)
        }
        blob(-3, 1, 4, '#ffd06d', '#c06836', '#79351f')
        blob(4, 2, 3.8, '#ffd06d', '#bf6436', '#79351f')
      })
    })
  }
  function island(x, y, s) {
    local(x, y, s, () => {
      for (const [r, color] of [
        [142, '#6bfad350'],
        [123, '#87fce2b0'],
        [105, '#ceffffb0'],
        [92, '#fffef1'],
        [89, '#f3b860'],
        [84, '#ffdf89'],
      ]) {
        oval(0, 0, r, r * 0.46, color, -0.09)
      }
      oval(-3, -6, 81, 35, grad(0, -36, 4, 72, '#fff4be', '#ffe6a1', '#ffd478'), -0.09)
      for (let i = 0; i < 35; i++)
        oval((rand() - 0.5) * 113, rand() * 39 - 15, rand() * 2 + 0.5, 1, '#eaaa556b')
      for (let i = 0; i < 10; i++)
        blob((rand() - 0.5) * 78, -16 + rand() * 9, 6 + rand() * 10, '#e1f86a', '#6fd33c', '#209657')
      palm(-25, -6, 0.9, -10)
      palm(5, 2, 1.3, 16)
      for (const [a, b, r] of [
        [-52, 1, 9],
        [44, -10, 12],
        [58, -7, 7],
        [36, -4, 6],
        [-43, 5, 5],
      ])
        blob(a, b, r, '#f3faed', '#9bbbbb', '#5e8c9b')
      for (let i = 0; i < 9; i++)
        oval(65 + rand() * 64, 36 - rand() * 12, 6 * rand() + 1, 0.95, '#f7ffff')
    })
  }
  function sail(x, y, s, flip) {
    local(x, y, s, () => {
      c.scale(flip, 1)
      oval(-4, 6, 36, 9, '#068fa45e', -0.09)
      oval(-4, 4, 31, 6, '#ffffffbc', -0.09)
      c.beginPath()
      c.moveTo(-28, -3)
      c.lineTo(29, -6)
      c.quadraticCurveTo(19, 6, -18, 5)
      c.closePath()
      path('#b65337')
      line('#ffffe2', 4, [-27, -4], [28, -7])
      line('#805847', 2, [1, -6], [1, -53])
      for (const [dir, col] of [
        [1, '#ff7254'],
        [-1, '#fffff4'],
      ]) {
        c.beginPath()
        c.moveTo(dir * 3, -50)
        c.lineTo(dir * 3, -10)
        c.lineTo(dir * 24, -11)
        c.quadraticCurveTo(dir * 13, -39, dir * 3, -50)
        path(grad(0, -40, dir * 18, 30, col, dir === 1 ? '#ffb15c' : '#c1e8ff', col))
      }
      line('#fff9ef', 3, [6, -23], [15, -24])
      line('#ffffff99', 2, [-23, 7], [-56, 10])
    })
  }
  island(w - 22 * u, h * 0.285, u * 1.22)
  island(6 * u, h * 0.81, u * 1.5)
  island(w * 0.77, h * 1.048, u * 0.97)
  island(w * 0.28, -24 * u, u * 0.93)
  sail(w * 0.864, h * 0.744, u, 1)
  sail(w * 0.202, h * 0.211, u * 0.72, -1)
  for (const [x, y, r] of [
    [0.75, 0.16, 1],
    [0.78, 0.19, 0.72],
    [0.735, 0.21, 0.48],
    [0.09, 0.62, 0.86],
    [0.12, 0.6, 0.62],
  ]) {
    local(
      w * x,
      h * y,
      r * u,
      () => {
        c.beginPath()
        c.moveTo(-11, -5)
        c.quadraticCurveTo(-4, -5, 0, 1)
        c.quadraticCurveTo(3, -5, 11, -5)
        path(null, '#469ebb82', 4)
        path(null, '#fff', 2.8)
      },
      -0.18,
    )
  }
}
export function glitter(c, w, h, t) {
  const rand = random(628)
  for (let i = 0; i < 55; i++) {
    const x = rand() * w,
      y = rand() * h,
      r = (Math.sin(t * 1.8 + i * 42) + 1) * 3.25
    c.beginPath()
    c.moveTo(x, y - r * 1.45)
    for (const [a, b] of [
      [1, 0],
      [0, 1.45],
      [-1, 0],
      [0, -1.45],
    ])
      c.quadraticCurveTo(x, y, x + a * r, y + b * r)
    c.fillStyle = '#fffdeee6'
    c.fill()
  }
}
