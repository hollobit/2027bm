import { flyover, burst, spectacle } from './effects.js'
import { coast, glitter, paint } from './lagoon.js'
import { camera, scenery, orbit, party } from './island.js'
import { globeFrame, sky, weather } from './scenery.js'
const pi = Math.PI
const reduced = matchMedia('(prefers-reduced-motion: reduce)')
const pipLocations = [[], [4], [0, 8], [0, 4, 8], [0, 2, 6, 8], [0, 2, 4, 6, 8], [0, 2, 3, 5, 6, 8]]

// Rotate a cube in world coordinates, keeping opposite faces paired to seven.
function dice(c, n, p, w, h) {
  const { local, box, oval, grad } = paint(c)
  const air = Math.abs(Math.sin(p * pi * 2)) * (1 - p) * h * 0.32
  const size = Math.min(w * 0.105, h * 0.066)
  const rot = (1 - p) ** 2
  const a = rot * 4 * pi + 0.22,
    b = rot * 5 * pi - 0.24
  const A = Math.cos(a),
    B = Math.sin(a),
    C = Math.cos(b),
    D = Math.sin(b)
  const axes = [
    [C, B * D, -A * D],
    [0, A, B],
    [D, -B * C, A * C],
  ]
  const faces = [n === 1 || n === 6 ? 2 : 1, n === 3 || n === 4 ? 2 : 3, n]
  c.fillStyle = '#13367038'
  c.fillRect(0, 0, w, h)
  local(w / 2, h * 0.49, size, () => {
    oval(0, 1.24, 1.6, 0.46, '#0b215a44')
    c.translate(0, -air / size)
    c.rotate(-0.13 + rot * 2 * pi)
    for (let i = 0; i < 3; i++) {
      const [x, y, z] = axes[i]
      if (Math.abs(z) < 0.0001) continue
      const [ux, uy] = axes[(i + 1) % 3],
        [vx, vy] = axes[(i + 2) % 3]
      const face = z > 0 ? faces[i] : 7 - faces[i]
      c.save()
      c.transform(ux, uy, vx, vy, x * Math.sign(z), y * Math.sign(z))
      box(
        -1,
        -1,
        2,
        2,
        0.07,
        grad(-1, -1, 2, 2, '#fff', Math.abs(z) > 0.72 ? '#f4faff' : '#aac8f5'),
        '#d7eaff',
        0.06,
      )
      for (const k of pipLocations[face])
        oval(
          ((k % 3) - 1) * 0.58,
          (Math.floor(k / 3) - 1) * 0.58,
          0.168,
          0.168,
          face === 1 ? '#ff5642' : '#20366c',
        )
      c.restore()
    }
  })
}

export function stage(canvas, select, onGlobe) {
  const initialAngle = () => (canvas.clientWidth < 540 ? 0.26 : 0.54)
  let w,
    h,
    dpr,
    cam,
    frame,
    angle = initialAngle(),
    zoom = 1,
    top = false,
    pos = 0,
    owned = [],
    hover = -1,
    hop = 0,
    die = null,
    down = null
  let flash,
    effectStart = -Infinity
  let scene = {
    levels: [0, 0, 0, 0, 0, 0],
    month: 1,
    year: 2027,
    mood: 'normal',
    positions: [],
    active: 0,
  }
  function hit(x, y) {
    const globe = globeFrame(cam)
    return onGlobe && Math.hypot(x - globe.x, y - globe.y) <= globe.radius * 1.08 ? -2 : cam.hit(x, y)
  }
  const c = canvas.getContext('2d'),
    sea = document.createElement('canvas'),
    land = document.createElement('canvas')
  const surface = (el) => {
    const ctx = el.getContext('2d')
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    return ctx
  }
  function render(time = performance.now()) {
    const t = reduced.matches ? 0 : time / 1000
    c.drawImage(sea, 0, 0, w, h)
    sky(c, w, h, scene)
    glitter(c, w, h, reduced.matches ? 0 : time / 1000)
    flyover(c, w, h, reduced.matches ? 0 : time / 1000)
    c.drawImage(land, 0, 0, w, h)
    orbit(c, cam, t, hover === -2)
    party(c, cam, scene.positions, scene.active, pos, t, hop)
    weather(c, w, h, t, scene)
    if (!reduced.matches) spectacle(c, w, h, (time - effectStart) / 1000, scene.mood)
    if (flash) burst(c, cam, flash.index, (time - flash.time) / 1050, flash.item)
    if (die) dice(c, die.n, die.p, w, h)
  }
  function refresh() {
    cam = camera(w, h, angle, zoom, top)
    const g = surface(land)
    g.clearRect(0, 0, w, h)
    scenery(g, cam, owned, hover, scene, true)
    render()
  }
  function fit() {
    w = canvas.clientWidth
    h = canvas.clientHeight
    dpr = Math.min(devicePixelRatio, 2)
    for (const el of [canvas, land, sea]) {
      el.width = Math.round(w * dpr)
      el.height = Math.round(h * dpr)
    }
    surface(canvas)
    coast(surface(sea), w, h)
    refresh()
  }
  fit()
  new ResizeObserver(fit).observe(canvas)
  const tick = (t) => {
    if (!document.hidden && !reduced.matches && (!frame || t - frame > 49)) {
      render(t)
      frame = t
    }
    requestAnimationFrame(tick)
  }
  requestAnimationFrame(tick)
  const scale = (d) => {
    zoom = Math.min(1.55, Math.max(0.68, zoom + d))
    refresh()
  }
  canvas.addEventListener(
    'wheel',
    (e) => {
      if (e.ctrlKey) return
      e.preventDefault()
      scale(-Math.sign(e.deltaY) * 0.07)
    },
    { passive: false },
  )
  canvas.onpointerdown = (e) => {
    if (down || e.button !== 0) return
    canvas.setPointerCapture(e.pointerId)
    down = { x: e.clientX, y: e.clientY, a: angle, id: e.pointerId, moved: false }
  }
  canvas.onpointermove = (e) => {
    if (down) {
      if (e.pointerId !== down.id) return
      if (Math.hypot(e.clientX - down.x, e.clientY - down.y) > 6) down.moved = true
      if (down.moved) {
        hover = -1
        angle = down.a + (e.clientX - down.x) * 0.008
        refresh()
      }
    } else if (e.pointerType === 'mouse') {
      const next = hit(e.clientX, e.clientY)
      if (next !== hover) {
        hover = next
        canvas.style.cursor = hover === -1 ? 'grab' : 'pointer'
        refresh()
      }
    }
  }
  canvas.onpointerup = (e) => {
    if (!down || e.pointerId !== down.id) return
    const index = hit(e.clientX, e.clientY),
      click = !down.moved
    down = null
    hover = -1
    refresh()
    if (click && index >= 0) select(index)
    else if (click && index === -2) onGlobe?.()
  }
  canvas.onpointercancel = () => {
    down = null
  }
  canvas.onpointerleave = () => {
    if (hover !== -1) {
      hover = -1
      refresh()
    }
  }
  function animate(duration, fn) {
    if (reduced.matches) {
      fn(1)
      render()
      return Promise.resolve()
    }
    return new Promise((done) => {
      const start = performance.now()
      function step(t) {
        const p = Math.min(1, Math.max(0, (t - start) / duration))
        fn(p)
        render(t)
        if (p === 1) done()
        else requestAnimationFrame(step)
      }
      requestAnimationFrame(step)
    })
  }
  return {
    climate(next) {
      if (next.mood && next.mood !== scene.mood) effectStart = performance.now()
      scene = { ...scene, ...next }
      refresh()
    },
    reward(item) {
      if (!reduced.matches) flash = { item, index: pos, time: performance.now() }
    },
    set(state) {
      pos = state.pos
      owned = state.owned
      refresh()
    },
    view(cmd) {
      if (cmd === 'reset') {
        angle = initialAngle()
        zoom = 1
        top = false
      }
      if (cmd === 'top') {
        top = !top
        angle = top ? 0 : initialAngle()
        zoom = 1
      }
      if (cmd === 'rotate') angle += pi / 2
      scale(cmd === 'in' ? 0.12 : cmd === 'out' ? -0.12 : 0)
      return top
    },
    async move(n, sound) {
      const start = pos
      die = { p: 0, n }
      sound('roll')
      await animate(890, (p) => (die.p = Math.min(1, p * 1.38)))
      die = null
      for (let i = 0; i < n; i++) {
        sound('step', i)
        await animate(165, (p) => {
          pos = start + i + p
          hop = 1.45 * p * (1 - p)
        })
      }
      pos %= 24
      hop = 0
      render()
    },
  }
}
