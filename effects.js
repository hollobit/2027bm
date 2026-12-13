import { charm } from './charms.js'
import { cell } from './island.js'
import { paint } from './lagoon.js'
const colors = ['#ff5778', '#52e9df', '#ffd139', '#8462de', '#fff9d5', '#ffc732']

// Draw a small island shuttle with a curved slipstream.
export function flyover(c, w, h, time) {
  const { local, oval, grad, box, line } = paint(c)
  const compact = w < h
  if (h < 610) return
  const s = Math.min(w / 1100, h / 875, 1.15) * (compact ? 1.5 : 1)
  const x = (compact ? 0.68 : 0.716) * w + Math.sin(time * 0.29) * 23 * s
  const y = (compact ? 0.222 : 0.154) * h + Math.sin(time * 0.84) * 5 * s
  local(
    x,
    y,
    s,
    () => {
      c.lineCap = 'round'
      c.setLineDash([8, 9])
      c.lineDashOffset = -time * 8
      c.beginPath()
      c.moveTo(45, 2)
      c.bezierCurveTo(127, 18, 137, -74, 98, -51)
      c.bezierCurveTo(68, -31, 123, 2, 190, -46)
      c.strokeStyle = '#ffffffdc'
      c.lineWidth = 3
      c.stroke()
      c.setLineDash([])
      oval(8, 62, 48, 8, '#0279a027')
      const red = grad(-10, -18, 5, 42, '#ffaf5e', '#ff5538', '#cf2d34')
      box(-11, -35, 22, 44, 8, red)
      box(22, -14, 22, 26, 7, red)
      oval(0, 0, 42, 13, grad(0, -14, 0, 27, 'white', '#faffff', '#90bde8'))
      oval(-10, -8, 14, 9, grad(0, -16, 0, 16, '#74f4ff', '#1577cc', '#12347d'), 0.17, '#fff', 2)
      line('#ff603f', 4, [-29, 4], [31, 4])
      box(-11, 4, 25, 32, 8, red)
      line('#fff5ce', 4, [-9, 25], [12, 25])
      oval(-36, 0, 11, 12, red)
      oval(-46, 0, 4, 19, '#ffffff80')
      oval(-46, 0, 2, 19 * Math.abs(Math.cos(time * 13)) + 0.4, '#fff')
      oval(-48, 0, 4, 4, '#ffc435')
    },
    -0.2,
  )
}
export function burst(c, cam, index, t, item) {
  if (t < 0 || t > 1) return
  const [X, Y] = cam.project(...cell(index), 0.45),
    sz = Math.max(50, cam.unit)
  const { local, box, oval } = paint(c)
  c.save()
  c.globalAlpha = Math.min(1, (1 - t) * 2)
  oval(X, Y, sz * t * 1.22, sz * t * 0.85, null, 0, '#ffffec', Math.max(0.5, (1 - t) * 4))
  for (let i = 0; i < 21; i++) {
    const a = i * 2.4,
      r = sz * (0.75 + (i % 5) / 6) * t
    local(
      X + r * Math.cos(a),
      Y + r * Math.sin(a) - sz * (2.15 * t - 1.87 * t * t),
      1,
      () => {
        if (i % 6 === 0) charm(c, item, 0, 0, sz * 0.26)
        else box(-3, -6, 6, 12, 2, colors[i % 6])
      },
      a + 8 * t,
    )
  }
  c.restore()
}

// The three celebration patterns share a ballistic falloff with distinct colors.
export function spectacle(c, w, h, t, mood) {
  if (t < 0 || t > 3) return
  const { line, oval, radial, grad, box, local } = paint(c)
  if (mood === 'crisis' || mood === 'loss') {
    c.save()
    c.globalAlpha = (1 - t / 3) * (0.67 + 0.22 * Math.cos(t * 5))
    c.fillStyle = grad(0, 0, 0, h, '#ff1c48aa', '#ff004700', '#ff004700', '#ff1c48aa')
    c.fillRect(0, 0, w, h)
    c.restore()
    return
  }
  if (!['win', 'innovation', 'success'].includes(mood)) return
  c.save()
  c.lineCap = 'round'
  const size = Math.min(w, h)
  const gold = mood === 'success'
  for (let j = 0; j < 5; j++) {
    const p = t - j * 0.31
    if (p < 0 || p > 1.6) continue
    const x = w * [0.28, 0.68, 0.43, 0.76, 0.53][j]
    const y = h * [0.31, 0.26, 0.38, 0.55, 0.23][j]
    const color = gold ? '#ffc22f' : mood === 'innovation' ? '#65ffff' : colors[j]
    c.globalAlpha = Math.min(1, 1.6 - p)
    const R = size * 0.2
    oval(x, y, R, R, radial(x, y, R, color + '88', color + '00'))
    for (let i = 0; i < 33; i++) {
      const a = i * 2.4,
        v = (1 - (1 - p * 0.6) ** 2) * R * (0.65 + (i % 4) * 0.16)
      const dx = Math.cos(a) * v,
        dy = Math.sin(a) * v
      const Y = y + dy + size * 0.085 * p * p
      line(i % 3 === 0 ? '#fff' : color, 2.7, [x + dx * 0.83, Y - dy * 0.17 - p * 6], [x + dx, Y])
      oval(x + dx, Y, 2, 2, '#fff9c3')
    }
  }
  c.globalAlpha = Math.min(1, 3 - t)
  for (let i = 0; i < 70; i++) {
    const x = (0.5 + 0.46 * Math.cos(i * 2.4)) * w + 18 * Math.sin(i + t * 4)
    const y = h * ((0.36 + 0.04 * (i % 6)) * t - (i % 7) * 0.079)
    local(
      x,
      y,
      1,
      () => box(-3, -6, 6, 12, 1.8, gold ? '#ffca2f' : colors[i % 6], '#fff5c9', 1),
      t * 4 + i,
    )
  }
  c.restore()
}
