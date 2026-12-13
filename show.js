import { vignette } from './vignette.js'
import { postcard } from './postcards.js'
import { charm } from './charms.js'
import { paint } from './lagoon.js'
import { sectors } from './exchange.js'
import { tiles } from './year.js'

const stories = [
  ['03-002', '03-006', '04-001', '03-009', '10-003'],
  ['03-014', '22-005', '21-011', '23-023', '21-017'],
  ['11-011', '23-015', '11-015', '11-004', '03-013'],
  ['03-016', '08-001', '08-003', '10-004', '09-011'],
  ['11-022', '11-024', '26-025', '11-025'],
  ['06-035', '06-038', '06-028', '06-088'],
]
export const sectorFor = (id) => stories.findIndex((ids) => ids.includes(id.slice(4)))
export function globe(c, t) {
  const { box, grad, oval, line, local, blob } = paint(c)
  box(0, 0, 440, 138, 0, grad(0, 0, 410, 150, '#19279b', '#1d95ed', '#51ebe1'))
  for (let i = 0; i < 70; i++) {
    oval(
      220 + 220 * Math.sin(i * 13),
      69 + 70 * Math.cos(i * 2.43),
      1 + 0.65 * Math.cos(t * 3 + i),
      1,
      '#ebfffe',
    )
  }
  local(220, 71, 1, () => {
    c.beginPath()
    c.ellipse(0, 0, 151, 42, -0.19, 0, Math.PI * 2)
    c.strokeStyle = '#c5ffff'
    c.setLineDash([4, 6])
    c.lineDashOffset = -t * 12
    c.lineWidth = 1.5
    c.stroke()
    c.setLineDash([])
    charm(c, 'globe', 0, 0, 117)
    for (let j = 0; j < 6; j++) {
      const a = t * 0.3 + (j * Math.PI) / 3,
        x = 168 * Math.cos(a),
        y = 40 * Math.sin(a) - x * 0.11
      if (y < 0 && Math.abs(x) < 68) continue
      blob(x, y, 18, '#fff', '#e5f7ff', '#6dacfe')
      charm(c, sectors[j].icon, x, y, 27)
    }
  })
}
export function panelArt(kind, i = 0, danger = false) {
  const canvas = document.createElement('canvas')
  canvas.className = 'banner'
  const h = kind === 'post' ? 125 : 138
  const ratio = Math.max(2, Math.min(3, window.devicePixelRatio || 1))
  canvas.width = 440 * ratio
  canvas.height = h * ratio
  canvas.setAttribute('role', 'img')
  canvas.setAttribute(
    'aria-label',
    kind === 'post'
      ? tiles[i].name
      : kind === 'market'
        ? sectors[i].name + (danger ? ' 돌발 사고' : ' 시장 소식')
        : '미래섬과 여섯 산업',
  )
  document.querySelector('.lead').after(canvas)
  const g = canvas.getContext('2d')
  const motion = matchMedia('(prefers-reduced-motion: reduce)')
  const started = performance.now()
  let last = -100
  function frame(time) {
    if (!canvas.isConnected || !canvas.closest('dialog').open) return
    if (time - last >= 40) {
      last = time
      const t = motion.matches ? 0 : (time - started) / 1000
      g.setTransform(ratio, 0, 0, ratio, 0, 0)
      g.clearRect(0, 0, 440, h)
      g.save()
      if (kind === 'post') postcard(g, i, t)
      else if (kind === 'market') vignette(g, i, danger, t)
      else globe(g, t)
      g.restore()
    }
    if (!motion.matches) requestAnimationFrame(frame)
  }
  frame(started)
}
