import { test } from 'node:test'
import assert from 'node:assert/strict'
import { createSound } from './sound.js'

// Simulate the browser clock, collecting the notes submitted to Web Audio.
// No real device, wall-clock delay or optional audio library is required.
function device(t, initialState = 'running') {
  const keys = ['AudioContext', 'document', 'setInterval', 'clearInterval']
  const original = keys.map((key) => Object.getOwnPropertyDescriptor(globalThis, key))
  const timers = new Set()
  const notes = []
  const states = []
  const page = new EventTarget()
  const param = {
    setValueAtTime() {},
    exponentialRampToValueAtTime() {},
    linearRampToValueAtTime() {},
    setTargetAtTime() {},
  }
  let audio
  globalThis.AudioContext = class {
    constructor() {
      audio = this
    }
    currentTime = 0
    state = initialState
    sampleRate = 44100
    createGain() {
      return { gain: { ...param }, connect() {} }
    }
    createBuffer(_, length) {
      return { getChannelData: () => new Float32Array(length) }
    }
    createDynamicsCompressor() {
      return { threshold: {}, ratio: {}, attack: {}, release: {}, connect() {} }
    }
    createOscillator() {
      const note = {}
      return {
        connect() {},
        frequency: { ...param, setValueAtTime: (f) => (note.frequency = f) },
        start(time) {
          note.start = time
        },
        stop(time) {
          assert.ok(time > note.start && note.frequency > 0 && note.frequency < 22050)
          notes.push([note.start, note.frequency, time])
        },
      }
    }
    createBufferSource() {
      return {
        playbackRate: {},
        connect() {},
        start(time) {
          notes.push([time, 'noise'])
        },
      }
    }
    async resume() {
      this.state = 'running'
      this.onstatechange()
    }
    async suspend() {
      this.state = 'suspended'
      this.onstatechange()
    }
    async close() {
      this.state = 'closed'
    }
  }
  globalThis.document = page
  globalThis.setInterval = (cb) => {
    timers.add(cb)
    return cb
  }
  globalThis.clearInterval = (cb) => timers.delete(cb)
  const sound = createSound((s) => states.push(s))
  t.after(() => {
    sound.dispose()
    keys.forEach((key, i) => {
      if (original[i]) Object.defineProperty(globalThis, key, original[i])
      else delete globalThis[key]
    })
  })
  return {
    notes,
    sound,
    states,
    timers,
    tick() {
      audio.currentTime += 0.095
      for (const cb of timers) cb()
    },
    visible(visible) {
      page.hidden = !visible
      page.dispatchEvent(new Event('visibilitychange'))
    },
  }
}

test('all seven scores play distinct phrases on a single clock, including after a tab switch', async (t) => {
  const { sound, notes, timers, states, tick, visible } = device(t, 'suspended')
  sound.setMood('intro')
  assert.ok(await sound.unlock())
  const phrases = new Set()
  for (const mood of ['intro', 'normal', 'success', 'loss', 'innovation', 'crisis', 'win']) {
    sound.setMood(mood)
    const start = notes.length
    sound.setMood(mood)
    sound.setMood('unknown')
    assert.equal(notes.length, start)
    assert.equal(timers.size, 1)
    for (let i = 0; i < 60; ++i) tick()
    assert.ok(notes.length > start)
    phrases.add(
      notes
        .slice(start)
        .map((n) => n[1])
        .join(','),
    )
  }
  assert.equal(phrases.size, 7)
  visible(false)
  assert.equal(states.at(-1), 'paused')
  assert.equal(timers.size, 0)
  const before = notes.length
  sound.setMood('loss')
  sound.play('crisis')
  tick()
  assert.equal(notes.length, before)
  visible(true)
  await Promise.resolve()
  assert.equal(states.at(-1), 'running')
  assert.equal(timers.size, 1)
  sound.dispose()
  assert.equal(timers.size, 0)
  assert.equal(await sound.unlock(), false)
})

test('all new cues play independently from the music slider and respect mute', async (t) => {
  const { sound, notes, timers } = device(t)
  sound.configure({ music: 0 })
  assert.ok(await sound.unlock())
  assert.equal(notes.length, 0)
  const cues = ['card', 'deal', 'tick', 'crisis', 'innovation', 'victory', 'loss', 'success']
  for (const cue of cues) {
    const before = notes.length
    sound.play(cue)
    assert.ok(notes.length > before, cue)
  }
  assert.equal(timers.size, 0)
  const before = notes.length
  sound.configure({ effects: 0 })
  sound.setMood('crisis')
  for (const cue of cues) sound.play(cue)
  assert.equal(notes.length, before)
  sound.configure({ music: 0.35 })
  assert.equal(timers.size, 1)
  assert.ok(notes.length > before)
})
