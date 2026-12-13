import { mkdir, writeFile } from 'node:fs/promises'
import { pathToFileURL } from 'node:url'
import { coast, glitter } from './lagoon.js'
import { camera, pawn, scenery, pilot } from './island.js'
import { flyover } from './effects.js'
import { vignette } from './vignette.js'
import { postcard } from './postcards.js'
import { charm } from './charms.js'
import { tiles } from './year.js'
import { sectors } from './exchange.js'
import { globe } from './show.js'
import { cinematic } from './cinema.js'

const { createCanvas, GlobalFonts } = await import(
  process.env.ISLAND_CANVAS ? pathToFileURL(process.env.ISLAND_CANVAS).href : '@napi-rs/canvas'
)
if (process.platform === 'darwin')
  GlobalFonts.registerFromPath('/System/Library/Fonts/AppleSDGothicNeo.ttc', 'Apple SD Gothic Neo')
const icons = [
  'flag',
  'briefcase',
  'book',
  'heart',
  'robot',
  'bolt',
  'gift',
  'coin',
  'rocket',
  'shield',
  'chip',
  'star',
  'cloud',
  'phone',
  'home',
  'tree',
  'medal',
  'globe',
  'bulb',
  'coffee',
  'music',
  'dice',
  'brain',
  'gem',
]
const root = 'artwork/'
for (const folder of ['icons', 'places', 'markets']) await mkdir(root + folder, { recursive: true })
async function render(file, w, h, scale, fn) {
  const canvas = createCanvas(w * scale, h * scale)
  const g = canvas.getContext('2d')
  g.scale(scale, scale)
  fn(g)
  await writeFile(root + file + '.png', canvas.toBuffer('image/png'))
}
function panorama(c) {
  const w = 1280,
    h = 720
  coast(c, w, h)
  glitter(c, w, h, 1)
  flyover(c, w, h, 1)
  const cam = camera(w, h, 0.54, 1.16)
  scenery(c, cam)
  pawn(c, cam, 0, 1)
}
await render('future-island-4K', 1280, 720, 3, panorama)
await render('preview', 1280, 720, 1, panorama)
await render('specials', 1300, 2250, 1, (c) => {
  // Include the two public service incidents and both endings.
  const image = createCanvas(1300, 500)
  const variants = [[3, 4], [0, 1], [5, 2], [4, 2], [3, 5, 1, 0], [0, 5], [1, 0], [0], [0]]
  let i = 0
  for (const [tier, sectors] of variants.entries()) {
    for (const sector of sectors) {
      cinematic(image, tier, sector, true)()
      c.drawImage(image, (i % 2) * 650, Math.floor(i / 2) * 250, 650, 250)
      i++
    }
  }
})
await render('places', 1320, 1000, 2, (c) => {
  tiles.forEach((_, i) => {
    c.save()
    c.translate((i % 3) * 440, Math.floor(i / 3) * 125)
    postcard(c, i, 1)
    c.restore()
  })
})
await render('markets', 880, 828, 2, (c) => {
  for (let i = 0; i < 12; i++) {
    c.save()
    c.translate((i % 2) * 440, Math.floor(i / 2) * 138)
    vignette(c, Math.floor(i / 2), !!(i % 2), 2.1)
    c.restore()
  }
})
await render('world', 440, 138, 6, (c) => globe(c, 1))
for (let i = 0; i < tiles.length; i++)
  await render('places/' + String(i + 1).padStart(2, '0') + '-' + tiles[i].name, 440, 125, 6, (c) =>
    postcard(c, i, 1),
  )
for (let i = 0; i < sectors.length; i++)
  for (const alarm of [false, true]) {
    await render('markets/' + sectors[i].name + '-' + (alarm ? '사고' : '평시'), 440, 138, 6, (c) =>
      vignette(c, i, alarm, 2.1),
    )
  }
for (const icon of icons) await render('icons/' + icon, 256, 256, 4, (c) => charm(c, icon, 128, 128, 226))
await render('icons/pilot', 256, 256, 4, (c) => pilot(c, 128, 224, 207))
