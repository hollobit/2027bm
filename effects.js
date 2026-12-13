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
