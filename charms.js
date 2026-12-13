// Art is drawn in a 100-unit local box so board pieces and HUD icons share one silhouette.
const colors = {
  gold: ['#fff9a6', '#ffcf28', '#f18b0d', '#be5400'],
  amber: ['#ffdc7b', '#ff8a29', '#f24b15', '#af362b'],
  rose: ['#ffb6a7', '#ff5269', '#df1b56', '#a80f49'],
  green: ['#deff88', '#82df54', '#15a26c', '#087865'],
  mint: ['#aeffec', '#31e2c2', '#019cb5', '#02618d'],
  blue: ['#b8f2ff', '#45bcff', '#2264e6', '#2544a6'],
  purple: ['#e7cbff', '#ac83ff', '#7447e7', '#5227af'],
  navy: ['#7197c0', '#314978', '#182b56', '#0a1a40'],
  cream: ['#ffffff', '#fffced', '#f4dcad', '#ba7445'],
  ice: ['#ffffff', '#e8f6ff', '#abc4ed', '#678bc0'],
  brown: ['#ffc378', '#cf7537', '#803928', '#572537'],
}
export function charm(ctx, name, x, y, size) {
  ctx.save()
  ctx.translate(x, y)
  ctx.scale(size / 100, size / 100)
  ctx.translate(-50, -50)
  ctx.lineJoin = 'round'
  ctx.lineCap = 'round'
  const { gold, amber, rose, green, mint, blue, purple, navy, cream, ice, brown } = colors
  const white = '#fff',
    glow = 'rgba(255,255,255,.8)'
  function shade(p, top = 8, bottom = 92) {
    const g = ctx.createLinearGradient(38, top, 62, bottom)
    g.addColorStop(0, p[0])
    g.addColorStop(0.4, p[1])
    g.addColorStop(1, p[2])
    return g
  }
  function orb(p, cx, cy, r) {
    const g = ctx.createRadialGradient(cx - r * 0.36, cy - r * 0.54, 0, cx, cy, r * 1.07)
    g.addColorStop(0, p[0])
    g.addColorStop(0.5, p[1])
    g.addColorStop(0.87, p[2])
    g.addColorStop(1, p[3])
    return g
  }
  function paint(fill, edge, width) {
    if (fill) {
      ctx.fillStyle = fill
      ctx.fill()
    }
    if (edge) {
      ctx.strokeStyle = edge
      ctx.lineWidth = width
      ctx.stroke()
    }
  }
  function oval(cx, cy, rx, ry, fill, edge, width = 2, a = 0) {
    ctx.beginPath()
    ctx.ellipse(cx, cy, rx, ry, a, 0, Math.PI * 2)
    paint(fill, edge, width)
  }
  function ball(cx, cy, r, p) {
    oval(cx, cy, r, r, orb(p, cx, cy, r))
  }
  function gleam(cx, cy, r = 7) {
    oval(cx, cy, r, r * 0.45, glow, null, 0, -0.55)
  }
  function rect(x, y, w, h, r, fill, edge, width = 2) {
    ctx.beginPath()
    ctx.roundRect(x, y, w, h, r)
    paint(fill, edge, width)
  }
  function box(x, y, w, h, r, p, depth = 5) {
    rect(x, y + depth, w, h, r, p[3])
    rect(x, y, w, h, r, shade(p, y, y + h), p[2], 1.25)
  }
  // A nested array is a quadratic (4 coordinates) or cubic (6) curve.
  function path(points, fill, edge, width = 2) {
    ctx.beginPath()
    ctx.moveTo(points[0], points[1])
    for (let i = 2; i < points.length;) {
      const pt = points[i++]
      if (!Array.isArray(pt)) ctx.lineTo(pt, points[i++])
      else if (pt.length === 4) ctx.quadraticCurveTo(...pt)
      else ctx.bezierCurveTo(...pt)
    }
    if (fill) ctx.closePath()
    paint(fill, edge, width)
  }
  const line = (pts, color, w) => path(pts, null, color, w)
  function relief(pts, p, depth = 5, width = 3) {
    ctx.save()
    ctx.translate(0, depth)
    path(pts, p[3], p[3], width)
    ctx.restore()
    path(pts, shade(p), p[2], width)
  }
  const tilt = (a) => {
    ctx.translate(50, 50)
    ctx.rotate(a)
    ctx.translate(-50, -50)
  }
  const star = [50, 7, 64, 32, 92, 37, 72, 58, 76, 84, 50, 72, 24, 84, 28, 57, 8, 37, 37, 32]
  const heart = [
    50,
    85,
    [43, 80, 7, 56, 7, 34],
    [7, 9, 37, 4, 50, 23],
    [65, 4, 93, 10, 93, 34],
    [93, 56, 59, 79, 50, 85],
  ]
  oval(50, 91, 34, 6, 'rgba(29,39,85,.1)')
  oval(50, 91, 22, 3.8, 'rgba(36,41,84,.14)')
  switch (name) {
    case 'flag':
      oval(33, 86, 24, 7, navy[3])
      oval(33, 82, 24, 7, shade(blue, 77, 90))
      box(27, 12, 10, 69, 5, navy, 3)
      relief([36, 15, [58, 0, 67, 31, 92, 16], 85, 39, 93, 56, [68, 68, 56, 40, 36, 55]], rose, 4)
      line([42, 20, [55, 13, 62, 26, 73, 25]], glow, 4)
      ball(32, 12, 9, gold)
      break
    case 'briefcase':
      tilt(-0.08)
      rect(31, 11, 38, 31, 10, null, navy[3], 9)
      line([34, 17, [34, 10, 42, 10], 59, 10], navy[0], 3)
      box(7, 27, 86, 56, 12, brown, 6)
      box(6, 24, 88, 30, 11, amber, 5)
      for (const a of [21, 67]) {
        box(a, 44, 12, 18, 4, gold, 3)
        rect(a + 3, 47, 6, 4, 2, white)
      }
      line([14, 36, [14, 29, 23, 29], 43, 29], glow, 4)
      break
    case 'book':
      tilt(-0.08)
      relief([6, 21, 50, 26, 94, 21, 94, 80, [70, 77, 50, 86], [30, 77, 6, 80]], blue, 5)
      for (const dx of [1, -1]) {
        ctx.save()
        ctx.translate(50, 0)
        ctx.scale(dx, 1)
        path([0, 25, [11, 13, 38, 13], 38, 69, [17, 68, 0, 78]], shade(cream, 19, 73), '#ccab87', 2)
        for (const h of [34, 47, 59]) line([9, h, [18, h - 5, 29, h - 5]], '#94afdb', 4)
        ctx.restore()
      }
      path([64, 16, 75, 13, 75, 44, 69, 39, 64, 46], shade(rose, 15, 48))
      break
    case 'heart':
      relief(heart, rose, 6, 3)
      path(heart, orb(rose, 48, 47, 45))
      gleam(25, 25, 10)
      oval(16, 38, 2.5, 3, glow)
      line([62, 68, [84, 53, 85, 38]], '#ffa2a880', 3)
      break
    case 'robot':
      box(46, 11, 8, 19, 4, navy)
      ball(50, 12, 9, rose)
      gleam(47, 9, 4)
      box(3, 43, 94, 24, 9, blue)
      box(11, 24, 78, 58, 19, ice, 7)
      rect(20, 35, 60, 36, 14, navy[3], ice[3], 2)
      for (const a of [36, 64]) rect(a - 4, 43, 8, 17, 4, '#6cfff5')
      line([45, 60, [50, 66, 55, 60]], '#f5fcff', 3)
      line([22, 32, [25, 28, 37, 28]], white, 4)
      break
    case 'bolt':
      tilt(0.08)
      relief([45, 6, 79, 6, 57, 39, 85, 39, 31, 92, 41, 54, 15, 54], gold, 4, 5)
      line([26, 48, 49, 12, 67, 12], glow, 5)
      break
    case 'gift':
      tilt(0.07)
      box(12, 36, 76, 48, 7, rose)
      box(7, 28, 86, 20, 6, rose, 4)
      box(41, 31, 18, 53, 2, gold, 5)
      rect(40, 28, 20, 21, 2, shade(gold, 28, 49))
      for (const a of [-1, 1]) {
        ctx.save()
        ctx.translate(50, 0)
        ctx.scale(a, 1)
        line([0, 29, [22, -11, 44, 24, 20, 26], 2, 29], gold[3], 10)
        line([0, 26, [22, -14, 44, 21, 20, 23], 2, 26], shade(gold, 7, 30), 9)
        ctx.restore()
      }
      ball(50, 25, 10, gold)
      line([13, 34, 31, 34], glow, 3)
      break
    case 'coin':
      tilt(0.13)
      oval(53, 52, 41, 43, gold[3])
      oval(53, 49, 41, 42, shade(amber))
      oval(47, 48, 40, 42, shade(gold), gold[2], 2)
      oval(47, 48, 31, 33, shade(gold, 21, 91), gold[3], 3)
      line([14, 46, [14, 23, 36, 16]], '#fffada', 4)
      ctx.translate(21, 22)
      ctx.scale(0.52, 0.52)
      relief(star, gold, 4, 5)
      break
    case 'rocket':
      tilt(0.65)
      path([37, 66, [34, 80, 50, 103], [65, 80, 63, 66]], shade(amber, 68, 95))
      path([44, 68, 50, 88, 56, 68], gold[0])
      relief([36, 39, [16, 48, 17, 80], 35, 68, 65, 68, 83, 80, [83, 51, 64, 39]], rose, 2)
      rect(35, 62, 30, 13, 5, navy[2])
      const hull = [50, 2, [28, 16, 25, 38, 34, 66], 66, 66, [75, 38, 72, 16, 50, 2]]
      path(hull, shade(ice), ice[3], 2)
      path([50, 2, [39, 9, 35, 19], 65, 19, [62, 10, 50, 2]], shade(rose, 1, 20))
      oval(50, 39, 12, 12, orb(blue, 50, 39, 12), navy[1], 4)
      gleam(47, 35, 5)
      break
    case 'shield':
      relief(
        [50, 6, [67, 17, 88, 20], 85, 51, [83, 70, 50, 89], [17, 70, 15, 51], 12, 20, [33, 17, 50, 6]],
        blue,
        4,
      )
      path([50, 15, [65, 23, 79, 26], 77, 50, [73, 65, 50, 79]], '#214acc85')
      line([31, 46, 45, 60, 69, 34], navy[2], 11)
      line([31, 43, 45, 57, 69, 31], white, 10)
      break
    case 'chip':
      tilt(-0.16)
      for (const n of [23, 39, 55, 71]) {
        box(n, 7, 7, 83, 3, gold, 3)
        box(8, n, 84, 7, 3, gold, 3)
      }
      box(15, 15, 70, 66, 11, navy)
      box(25, 25, 50, 45, 7, mint)
      rect(33, 32, 34, 30, 4, shade(blue, 28, 64))
      line([38, 44, 38, 37, 49, 37], glow, 4)
      ball(74, 23, 3, cream)
      break
    case 'star':
      relief(star, gold, 5, 6)
      path([50, 47, 64, 32, 92, 37, 72, 58, 76, 84, 50, 72, 24, 84], shade(gold, 19, 85))
      line([16, 41, 38, 37, 48, 16], glow, 5)
      break
    case 'cloud':
      relief(
        [25, 76, [0, 74, -1, 43, 22, 40], [24, 10, 66, 7, 73, 37], [99, 36, 102, 74, 76, 76]],
        ice,
        5,
      )
      line([32, 37, [39, 20, 56, 26]], white, 6)
      oval(20, 51, 4, 4, white)
      break
    case 'phone':
      tilt(0.22)
      box(23, 5, 54, 85, 11, navy, 5)
      rect(28, 10, 44, 74, 7, shade(blue))
      path([29, 64, [45, 27, 71, 35], 71, 60, [47, 57, 29, 76]], shade(mint, 30, 73))
      rect(40, 11, 20, 6, 4, navy[2])
      rect(42, 77, 16, 3, 2, white)
      ball(67, 27, 14, rose)
      gleam(63, 22, 6)
      break
    case 'home':
      box(62, 14, 14, 27, 2, amber)
      box(16, 36, 68, 47, 7, cream, 6)
      box(30, 52, 22, 32, 6, blue, 4)
      ball(46, 68, 3, gold)
      box(58, 50, 16, 16, 4, mint, 3)
      relief([7, 41, 50, 6, 93, 41, 84, 50, 50, 23, 16, 50], rose, 3, 5)
      line([15, 39, 50, 11, 65, 23], glow, 4)
      break
    case 'tree':
      oval(50, 86, 33, 8, green[3])
      oval(50, 83, 33, 7, shade(green, 77, 90))
      box(42, 47, 16, 34, 5, brown, 4)
      ball(28, 48, 23, green)
      ball(69, 46, 25, green)
      ball(48, 31, 27, green)
      gleam(37, 17, 8)
      ball(28, 50, 6, rose)
      ball(63, 34, 6, rose)
      ball(74, 55, 5, gold)
      break
    case 'medal':
      relief([16, 6, 39, 6, 51, 25, 62, 6, 84, 6, 60, 46, 40, 46], blue, 3)
      line([30, 9, 47, 40], ice[1], 5)
      line([70, 9, 53, 40], ice[1], 5)
      box(39, 25, 22, 12, 4, gold)
      oval(50, 63, 32, 32, gold[3])
      oval(50, 59, 32, 32, shade(gold, 25, 92), gold[2], 2)
      oval(50, 59, 25, 25, shade(amber, 20, 86), gold[0], 2)
      ctx.translate(26, 36)
      ctx.scale(0.48, 0.48)
      relief(star, gold, 5, 4)
      break
    case 'globe':
      ball(50, 49, 43, blue)
      path(
        [
          12, 36, 22, 21, 37, 11, 46, 15, 44, 24, 31, 34, 36, 43, 48, 43, 53, 51, 42, 62, 36, 77, 29, 70,
          27, 55, 16, 50,
        ],
        shade(green),
      )
      path(
        [59, 24, 70, 15, 83, 27, 90, 40, 82, 49, 77, 46, 73, 61, 65, 75, 55, 61, 57, 49, 66, 43, 57, 37],
        shade(green),
      )
      oval(77, 72, 7, 4, green[1], null, 0, -0.6)
      gleam(31, 21, 10)
      break
    case 'bulb':
      box(37, 64, 26, 25, 8, navy, 4)
      for (const h of [71, 80]) line([37, h, 63, h - 3], ice[2], 5)
      const bulb = [36, 68, [35, 55, 18, 52, 18, 34], [18, -6, 82, -6, 82, 34], [82, 51, 66, 55, 64, 68]]
      path(bulb, orb(gold, 50, 36, 34), gold[2], 2)
      line([46, 64, 39, 38, 50, 46, 61, 38, 54, 64], white, 5)
      gleam(34, 20, 9)
      break
    case 'coffee':
      oval(50, 83, 43, 10, blue[3])
      oval(50, 79, 43, 10, shade(blue, 69, 92))
      oval(75, 48, 16, 15, null, ice[2], 10)
      path([10, 32, [10, 62, 27, 76], [43, 82, 63, 76], [79, 65, 79, 32]], shade(ice, 29, 78), ice[3], 2)
      oval(44, 32, 34, 10, brown[3], ice[1], 5)
      line([32, 20, [24, 11, 33, 5]], white, 5)
      line([51, 18, [43, 12, 51, 6]], white, 5)
      ctx.translate(30, 41)
      ctx.scale(0.31, 0.31)
      relief(heart, rose, 3, 2)
      break
    case 'music':
      relief([22, 75, 22, 21, 82, 6, 82, 60, 72, 60, 72, 28, 32, 38, 32, 75], purple, 3)
      line([29, 26, 75, 14], glow, 4)
      for (const [u, v] of [
        [20, 76],
        [70, 62],
      ]) {
        oval(u, v + 4, 17, 13, purple[3], null, 0, -0.38)
        oval(u, v, 17, 13, orb(purple, u, v, 16), null, 0, -0.38)
        gleam(u - 5, v - 5, 6)
      }
      break
    case 'brain':
      for (const sign of [-1, 1]) {
        ctx.save()
        ctx.translate(50, 0)
        ctx.scale(sign, 1)
        relief(
          [
            2,
            19,
            [3, 0, 30, 4, 30, 23],
            [49, 25, 47, 46, 41, 48],
            [52, 62, 36, 75, 30, 73],
            [25, 89, 2, 90, 2, 75],
          ],
          purple,
          4,
        )
        line([26, 21, [26, 34, 15, 34]], purple[2], 5)
        line([36, 49, [12, 41, 15, 65]], purple[2], 5)
        line([26, 72, [21, 60, 29, 57]], purple[2], 4)
        gleam(13, 17, 6)
        ctx.restore()
      }
      break
    case 'gem':
    default:
      relief([6, 39, 26, 13, 74, 13, 94, 39, 50, 87], mint, 4, 4)
      path([6, 39, 30, 39, 50, 87], mint[1])
      path([94, 39, 70, 39, 50, 87], mint[3])
      path([6, 39, 26, 13, 30, 39], mint[0])
      path([30, 39, 50, 13, 70, 39], '#e4fff9')
      path([70, 39, 74, 13, 94, 39], mint[2])
      line([14, 39, 86, 39], '#a4fff3', 3)
      break
    case 'dice':
      tilt(-0.23)
      box(13, 11, 74, 71, 15, ice, 9)
      for (const [u, v] of [
        [31, 29],
        [69, 29],
        [31, 65],
        [69, 65],
        [50, 47],
      ]) {
        oval(u, v + 2, 7.5, 7.5, white)
        ball(u, v, 7.5, navy)
      }
      break
  }
  ctx.restore()
}
