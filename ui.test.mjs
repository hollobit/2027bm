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
      if (save) w.localStorage.setItem('future-island-2027.v2', save)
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
const state = () => JSON.parse(page.localStorage.getItem('future-island-2027.v2'))
click('#begin')
assert.match(el('#homeModels').textContent, /HyperCLOVA X/)
assert.equal(page.document.querySelectorAll('#homeModels tbody tr').length, 8)
assert.equal(el('#homeModels tr.selected td').textContent, '4곳')
click('[data-role="4"]')
el('#homeRegion').value = '4'
el('#homeRegion').dispatchEvent(new page.Event('change'))
assert.match(el('#homePerk').textContent, /보안/)
assert.match(el('#homeModels').textContent, /Mistral Large 3/)
assert.equal(el('#homeModels tr.selected td:nth-child(3)').textContent, '79점')
click('#depart')
click('#close')
assert.equal(state().players[0].home, 4)
click('#player')
assert.match(el('#body').textContent, /AI Transformation/)
assert.equal(page.document.querySelectorAll('.ax-line').length, 2)
assert.match(el('#body').textContent, /재작업/)
click('#close')
click('#date')
assert.match(el('#body').textContent, /유럽연합 산업 대사/)
click('#close')
click('#world')
click('[data-do="envoy"]')
click('[data-do="send2"]')
assert.equal(state().players[0].relations[2], 1)
click('#close')
click('#desk')
click('[data-do="accept"]')
assert.equal(state().players[0].deals, 1)
click('#close')
click('#invest')
assert.match(el('#modelPreview').textContent, /연구 \+0/)
el('#s0').value = 20
el('#s0').dispatchEvent(new page.Event('input'))
assert.match(el('#modelPreview').textContent, /연구 \+3/)
click('[data-do="equal"]')
el('#s1').value = 65
el('#s1').dispatchEvent(new page.Event('input'))
click('[data-do="apply"]')
assert.equal(state().players[0].weights[1], 65)
for (let i = 1; i <= 12; i++) {
  if (el('dialog').open) click('#close')
  click('#roll')
  await new Promise((r) => setTimeout(r, 10))
  if (i === 1) {
    let save = page.localStorage.getItem('future-island-2027.v2')
    page.close()
    page = load(save)
    click('#roll')
  }
  assert.ok(el('dialog').open)
  if (i === 3 || i === 9) {
    assert.equal(state().phase, 'alert')
    assert.match(el('#title').textContent, /AI 해킹|AI 안전 사고/)
    assert.match(el('#body').textContent, /월 복구율/)
  }
  if (state().phase === 'alert') {
    assert.ok(el('#film'))
    click('[data-do^="respond"]:not([disabled])')
  }
  assert.equal(state().phase, 'news')
  if (i === 1 || i === 3) {
    el('#policy').value = i === 1 ? '6' : '5'
    el('#policy').dispatchEvent(new page.Event('change'))
    assert.match(el('#program').textContent, i === 1 ? /정상 완료/ : /월 복구율/)
  }
  click('[data-do^="pick"]:not([disabled])')
  if (i === 1) {
    const a = state().log[0].reports[0]
    assert.equal(a.program.i, 6)
    assert.equal(a.program.modelSupport, 1)
    assert.equal(a.research.ability, 79)
    assert.equal(a.research.gain, 0)
    assert.equal(a.ax.processed - a.ax.rework, a.ax.completed)
  }
  if (i === 3) assert.ok(state().players[0].city.unserved > 0)
  click('[data-do^="pick"]:not([disabled])')
  if (i === 6) {
    assert.equal(state().phase, 'episode')
    click('[data-do^="pick"]:not([disabled])')
  }
}
assert.ok(el('[data-do="download"]'))
assert.match(el('#body').textContent, /AI Transformation/)
assert.match(el('#body').textContent, /누적 피해/)
click('[data-do="ranks"]')
assert.equal(page.document.querySelectorAll('article .rankrow').length, 7)
click('[data-do="finance"]')
assert.match(el('article .rankrow.mine').textContent, /개발사 4곳 · 개발 역량 79점/)
click('#close')
click('#roll')
click('[data-do="restart"]')
click('[data-do="new"]')
click('[data-mode="multi"]')
click('[data-count="3"]')
click('[data-seat="2"]')
click('[data-role="5"]')
el('#homeRegion').value = '2'
el('#homeRegion').dispatchEvent(new page.Event('change'))
click('#depart')
click('#close')
assert.match(el('#roll').textContent, /주사위/)
assert.equal(state().players[2].role, 5)
assert.deepEqual(
  state().players.map((p) => p.home),
  [2, 0, 2],
)
for (let i = 0; i < 3; i++) {
  click('#roll')
  await new Promise((r) => setTimeout(r, 10))
  assert.equal(state().log.length, Number(i === 2))
  click('[data-do="proceed"]')
}
for (let i = 0; i < 3; i++) {
  assert.equal(state().seat, i)
  click('[data-do^="pick"]:not([disabled])')
  click('[data-do^="pick"]:not([disabled])')
  click('[data-do="proceed"]')
}
assert.equal(state().turn, 2)
assert.equal(state().seat, 0)
assert.equal(errors.length, 0)
console.log('PASS 12 months, reload at first news, rank, ending, restart, canvas and DOM handlers')
page.close()
