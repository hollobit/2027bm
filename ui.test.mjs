import { JSDOM, VirtualConsole } from 'jsdom'
import { createCanvas } from '@napi-rs/canvas'
import { readFileSync } from 'node:fs'
import assert from 'node:assert/strict'
const source = readFileSync('play.html', 'utf8')
const log = new VirtualConsole(),
  errors = []
log.on('jsdomError', (e) => {
  errors.push(e)
  console.error(e.message, e.cause?.stack?.slice(-500))
})
function load(save, setup) {
  const d = new JSDOM(source, {
    url: 'https://localhost/',
    virtualConsole: log,
    pretendToBeVisual: true,
    runScripts: 'dangerously',
    beforeParse(w) {
      setup?.(w)
      if (save) w.localStorage.setItem('future-island-2027.v1', save)
      w.matchMedia = () => ({ matches: true })
      w.requestAnimationFrame = () => 1
      w.cancelAnimationFrame = () => {}
      w.ResizeObserver = class {
        observe() {}
      }
      w.HTMLDialogElement.prototype.showModal = function () {
        this.open = true
      }
      w.HTMLDialogElement.prototype.close = function () {
        this.open = false
      }
      const prototype = w.HTMLCanvasElement.prototype
      Object.defineProperty(prototype, 'clientWidth', {
        get() {
          return 1024
        },
      })
      Object.defineProperty(prototype, 'clientHeight', {
        get() {
          return 720
        },
      })
      prototype.getContext = function () {
        if (this.ctx) return this.ctx
        this.native = createCanvas(this.width, this.height)
        this.ctx = this.native.getContext('2d')
        const draw = this.ctx.drawImage.bind(this.ctx)
        this.ctx.drawImage = (el, ...args) => draw(el.native || el, ...args)
        return this.ctx
      }
    },
  })
  return d.window
}
let page,
  el = (s) => page.document.querySelector(s),
  click = (s) => {
    assert.ok(el(s), s)
    el(s).click()
  }
// Test the startup path without a sound device. A blocked resume can stay
// pending indefinitely, so the gesture must make a fresh attempt.
function audioPage(blocked, muted = false) {
  return load(null, (w) => {
    if (muted) w.localStorage.setItem('future-island-sound.v1', '{"music":0,"effects":0.6}')
    w.notes = 0
    const param = {
      setValueAtTime() {},
      linearRampToValueAtTime() {},
      exponentialRampToValueAtTime() {},
      setTargetAtTime() {},
    }
    w.AudioContext = class {
      state = blocked ? 'suspended' : 'running'
      sampleRate = 44100
      currentTime = 0
      createGain() {
        return { gain: param, connect() {} }
      }
      createDynamicsCompressor() {
        return { threshold: {}, ratio: {}, attack: {}, release: {}, connect() {} }
      }
      createBuffer(_, n) {
        return { getChannelData: () => new Float32Array(n) }
      }
      createOscillator() {
        return {
          frequency: param,
          connect() {},
          start() {
            w.notes++
          },
          stop() {},
        }
      }
      async resume() {
        if (blocked) {
          blocked = false
          return new Promise(() => {})
        }
        this.state = 'running'
        this.onstatechange()
      }
    }
  })
}
page = audioPage(false)
assert.ok(page.notes > 0, 'play notes without a click when autoplay is allowed')
assert.ok(el('#startMusic').hidden)
page.close()
page = audioPage(true)
assert.equal(page.notes, 0)
assert.ok(!el('#startMusic').hidden)
click('#startMusic')
await Promise.resolve()
assert.ok(page.notes > 0)
assert.ok(el('#startMusic').hidden)
assert.match(el('#sound').getAttribute('aria-label'), /재생 중/)
page.close()
page = audioPage(false, true)
assert.equal(page.notes, 0)
assert.ok(el('#startMusic').hidden)
click('#sound')
assert.equal(page.notes, 0)
assert.equal(el('#music').value, '0')
page.close()
console.log('PASS autoplay, gesture after pending resume, saved music mute')
page = load()
click('#sound')
click('[data-do="quiet"]')
assert.equal(el('#music').value, '0')
assert.equal(el('#effects').value, '0')
click('[data-do="restore"]')
assert.equal(el('#music').value, '35')
el('#effects').value = 19
el('#effects').dispatchEvent(new page.Event('input'))
assert.equal(el('#music').value, '35')
assert.equal(JSON.parse(page.localStorage.getItem('future-island-sound.v1')).effects, 0.19)
click('#close')
click('#help')
click('#close')
click('#menu')
click('[data-do="story"]')
click('#close')
click('#menu')
click('[data-do="atlas0"]')
for (let i = 0; i < 6; i++) {
  click('[data-do="alarm' + i + '"]')
  click('[data-do="atlas' + ((i + 1) % 6) + '"]')
}
click('#close')
click('#invest')
el('#s5').value = 100
el('#s5').dispatchEvent(new page.Event('input'))
click('[data-do="apply"]')
for (let i = 1; i <= 12; i++) {
  if (el('dialog').open) click('#close')
  click('#roll')
  await new Promise((r) => setTimeout(r, 10))
  if (i === 1) {
    let save = page.localStorage.getItem('future-island-2027.v1')
    page.close()
    page = load(save)
    click('#roll')
  }
  assert.ok(el('dialog').open)
  click('[data-do^="pick"]:not([disabled])')
  click('[data-do^="pick"]:not([disabled])')
}
assert.ok(el('[data-do="download"]'))
click('[data-do="ranks"]')
assert.equal(page.document.querySelectorAll('article .rankrow').length, 7)
click('#close')
click('#roll')
click('[data-do="restart"]')
click('[data-do="new"]')
assert.match(el('#roll').textContent, /주사위/)
assert.equal(errors.length, 0)
console.log('PASS 12 months, reload at first news, rank, ending, restart, canvas and DOM handlers')
page.close()
