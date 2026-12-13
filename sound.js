// "First ferry" — an original 16-bar island bossa. Each row contains
// bass, a close upper voicing, and eight swung eighth-note melody slots.
const score = [
  [38, [54, 57, 61, 64], [78, 0, 81, 83, 0, 81, 76, 0]], // Dmaj9
  [35, [54, 57, 62, 64], [74, 0, 0, 78, 0, 76, 0, 0]],
  [40, [55, 59, 62, 66], [0, 76, 79, 0, 83, 0, 81, 79]],
  [33, [55, 59, 61, 64], [76, 0, 0, 73, 0, 0, 0, 76]],
  [38, [54, 57, 61, 64], [78, 0, 81, 83, 0, 85, 0, 81]],
  [42, [57, 61, 64, 66], [0, 0, 76, 78, 0, 81, 0, 0]],
  [43, [54, 59, 62, 69], [83, 0, 81, 0, 0, 79, 78, 0]],
  [33, [55, 57, 62, 64], [76, 0, 0, 0, 0, 0, 74, 76]],
  [43, [54, 59, 62, 69], [79, 0, 83, 0, 0, 81, 78, 0]],
  [42, [57, 61, 64, 66], [0, 76, 0, 81, 0, 78, 0, 76]],
  [40, [55, 59, 62, 66], [74, 0, 76, 79, 0, 83, 0, 81]],
  [35, [54, 57, 62, 66], [78, 0, 0, 0, 0, 0, 0, 0]],
  [43, [54, 59, 62, 69], [0, 79, 78, 0, 74, 0, 71, 0]],
  [40, [55, 59, 62, 66], [76, 0, 78, 79, 0, 0, 83, 0]],
  [33, [55, 59, 61, 64], [81, 0, 76, 0, 0, 73, 0, 76]],
  [38, [54, 57, 59, 64], [74, 0, 0, 0, 0, 0, 0, 0]],
]
// Branching arrangements of First ferry. Loss and crisis borrow the
// minor third and flat sixth, while the city and finale return to D major.
const tempos = { intro: 80, normal: 92, success: 116, loss: 72, innovation: 103, crisis: 126, win: 112 }
const minor = [
  [38, [53, 57, 60, 64]],
  [34, [53, 57, 62, 65]],
  [31, [55, 58, 62, 65]],
  [33, [52, 55, 61, 64]],
]
const musicTrim = 1.06
const hz = (midi) => 440 * 2 ** ((midi - 69) / 12)
const clamp = (n) => Math.max(0, Math.min(1, n))

const jingles = {
  click: [0.05, 0.09, [78]],
  land: [0.073, 0.31, [62, 69, 78]],
  invest: [0.074, 0.35, [69, 73, 76, 81]],
  incident: [0.16, 0.38, [67, 61, 59]],
  news: [0.105, 0.35, [74, 78, 81]],
  select: [0.055, 0.21, [76, 81]],
  buy: [0.066, 0.47, [78, 85, 90]],
  quarter: [0.117, 0.52, [69, 74, 78, 83, 81]],
  finish: [0.124, 0.62, [62, 66, 69, 74, 0, 78, 81, 83, 0, 85, 86]],
  card: [0.07, 0.43, [73, 78, 85, 90]],
  success: [0.084, 0.55, [74, 78, 81, 0, 86]],
  deal: [0.118, 0.41, [66, 73, 74]],
  loss: [0.17, 0.64, [69, 65, 64, 62]],
  innovation: [0.08, 0.88, [62, 69, 76, 81, 85, 90, 93]],
  victory: [0.119, 0.76, [62, 69, 74, 0, 74, 78, 81, 0, 81, 85, 86]],
}

export function createSound(onState = () => {}) {
  let ctx, musicBus, stem, fxBus, shaker, timer
  let mood = 'normal'
  let music = 0.35,
    effects = 0.6,
    quarter = 1
  let slot = 0,
    next = 0,
    disposed = false
  const doc = globalThis.document
  doc?.addEventListener('visibilitychange', visibility)

  // All oscillators have finite envelopes. The time constant of the
  // bus gain also smooths slider changes while a note is still sounding.
  function tone(bus, t, freq, length, gain, type = 'sine', attack = 0.005, endFreq, hold = 0) {
    const oscillator = ctx.createOscillator()
    const envelope = ctx.createGain()
    oscillator.type = type
    oscillator.frequency.setValueAtTime(freq, t)
    if (endFreq) oscillator.frequency.exponentialRampToValueAtTime(endFreq, t + length)
    envelope.gain.setValueAtTime(0, t)
    envelope.gain.linearRampToValueAtTime(gain, t + attack)
    if (hold > attack) envelope.gain.linearRampToValueAtTime(gain * 0.72, t + hold)
    envelope.gain.exponentialRampToValueAtTime(0.00005, t + length)
    oscillator.connect(envelope)
    envelope.connect(bus)
    oscillator.start(t)
    oscillator.stop(t + length + 0.01)
  }

  function bell(bus, t, n, duration, level) {
    const freq = hz(n)
    tone(bus, t, freq, duration, level)
    tone(bus, t, freq * 2.012, duration * 0.51, level * 0.25)
    tone(bus, t, freq * 4.03, 0.085, level * 0.11)
  }

  function brush(bus, time, volume, speed) {
    const source = ctx.createBufferSource()
    const gain = ctx.createGain()
    source.buffer = shaker
    source.playbackRate.value = speed
    gain.gain.value = volume
    source.connect(gain)
    gain.connect(bus)
    source.start(time)
  }

  // A fresh stem fades in on each scene change so already scheduled notes
  // can finish without bleeding into a new harmony or overriding the slider.
  function openStem() {
    const now = ctx.currentTime
    if (stem) stem.gain.setTargetAtTime(0, now, 0.046)
    stem = ctx.createGain()
    stem.gain.value = 0.38
    stem.gain.setTargetAtTime(1, now, 0.062)
    stem.connect(musicBus)
    slot = 0
    next = now + 0.025
  }

  function strings(t, notes, span, level) {
    notes.forEach((note, i) => {
      const f = hz(note)
      const onset = t + i * 0.024
      tone(stem, onset, f, span, level, 'triangle', 0.23, undefined, span * 0.68)
      tone(stem, onset, f * 1.004, span, level * 0.6, 'sine', 0.36, undefined, span * 0.75)
    })
  }

  function arrange(index, time, eighth) {
    const bar = Math.floor(index / 8) % score.length
    const [bass, chord, melody] = score[bar]
    const beat = index % 8
    const t = time + (beat % 2 && mood === 'normal' ? 0.029 : 0)
    const phrase = Math.floor(index / (8 * score.length)) % 2
    const lead = melody[beat]
    const voice = chord[(bar + beat + quarter + phrase) % chord.length]

    if (mood === 'loss' || mood === 'crisis') {
      const [low, notes] = minor[bar % minor.length]
      const urgent = mood === 'crisis'
      if (beat === 0) strings(t, notes, eighth * 8, urgent ? 0.023 : 0.032)
      if (beat === 0 || beat === 5 || (urgent && beat % 2 === 0)) {
        tone(stem, t, hz(low), urgent ? 0.45 : 1.9, 0.145, 'triangle', 0.012)
        tone(stem, t, 128, 0.26, 0.1, 'sine', 0.009, 47)
      }
      if (urgent) {
        if (beat % 2) brush(stem, t, 0.065, 0.82)
        const n = notes[[0, 2, 1, 3, 2, 3, 1, 2][beat]]
        tone(stem, t, hz(n), 0.35, 0.072, 'triangle', 0.012)
        if (beat === 0 || beat === 3) bell(stem, t, notes[3] + 12, 0.44, 0.061)
      } else if (beat % 2 === 0) {
        bell(stem, t, notes[3 - beat / 2], 1.7, 0.115)
      }
      return
    }
    if (mood === 'intro' || mood === 'win') {
      const finale = mood === 'win'
      if (beat === 0) {
        strings(t, chord, eighth * 8.4, 0.033)
        tone(stem, t, hz(bass), eighth * 8, 0.087, 'triangle', 0.14, undefined, eighth * 4)
      }
      if (lead) {
        tone(stem, t, hz(lead - 12), eighth * 2.2, 0.08, 'triangle', 0.08, undefined, eighth * 0.76)
        bell(stem, t, lead, 1.6, finale ? 0.084 : 0.056)
      }
      if (finale && beat % 2 === 0) {
        tone(stem, t, 153, 0.3, 0.14, 'sine', 0.007, 63)
        tone(stem, t, hz(voice), 0.44, 0.067, 'triangle', 0.025)
      } else if (!lead) bell(stem, t, voice + 12, 1.05, 0.058)
      return
    }
    if (mood === 'innovation') {
      if (beat === 0) strings(t, chord, eighth * 8, 0.027)
      if (beat % 4 === 0) tone(stem, t, hz(bass), 1.6, 0.137, 'sine', 0.031)
      const n = chord[[0, 1, 2, 3, 1, 2, 3, 2][beat]] + 12
      bell(stem, t, n, 0.97, 0.094)
      bell(stem, t + 1.5 * eighth, n, 0.67, 0.035)
      if (lead) tone(stem, t, hz(lead), 1.1, 0.049, 'sine', 0.15, hz(lead) * 1.005)
      return
    }
    // City groove. Add a syncopated upper octave and double kick on a gain.
    if (mood === 'success') {
      if (beat % 2 === 0) tone(stem, t, 138, 0.21, 0.11, 'sine', 0.005, 58)
      else bell(stem, t, voice + 12, 0.46, 0.086)
    } else if (beat % 2) {
      tone(stem, t, hz(voice), 0.48, 0.055, 'triangle', 0.015)
    }
    if (beat === 0) {
      chord.forEach((note, i) => {
        tone(stem, t + i * 0.023, hz(note), 3.3, 0.048, 'sine', 0.19)
      })
      tone(stem, t, 118, 0.24, 0.09, 'sine', 0.006, 49)
    }
    if (beat === 0 || beat === 5) {
      const n = beat === 0 ? bass : bass + (bar === 15 ? 12 : 7)
      tone(stem, t, hz(n), 1.31, 0.139, 'triangle', 0.021)
    }
    if (beat % 2 && (quarter !== 1 || beat === 3 || beat === 7)) {
      brush(stem, t, beat === 3 ? 0.05 : 0.029, 0.93 + 0.02 * beat)
    }
    if (beat === 3 || (beat === 6 && quarter > 1)) {
      bell(stem, t, voice, 0.54, 0.064)
    }
    if (lead) {
      const level = beat % 2 ? 0.092 : 0.125
      bell(stem, t, lead, 1.12, level)
      if (quarter === 3 || (phrase && beat === 0)) {
        bell(stem, t + eighth * 1.5, lead - 12, 0.9, 0.035)
      }
      if (quarter === 4 && beat % 4 === 0) {
        tone(stem, t, hz(lead + 12), 1.4, 0.035, 'sine', 0.07)
      }
    }
  }

  function schedule() {
    if (!ctx || ctx.state !== 'running' || doc?.hidden || music === 0) return
    const now = ctx.currentTime
    const eighth = 30 / tempos[mood]
    if (next < now) next = now + 0.04
    while (next < now + 0.18) {
      arrange(slot++, next, eighth)
      next += eighth
    }
  }

  function stopTimer() {
    clearInterval(timer)
    timer = undefined
  }

  function update() {
    if (!ctx || disposed) return
    stopTimer()
    const now = ctx.currentTime
    musicBus.gain.setTargetAtTime(music * musicTrim, now, 0.036)
    fxBus.gain.setTargetAtTime(effects * 0.82, now, 0.018)
    const running = ctx.state === 'running' && !doc?.hidden
    if (running && music > 0) {
      schedule()
      timer = setInterval(schedule, 95)
    }
    onState(running ? 'running' : 'paused')
  }

  async function unlock() {
    if (disposed || doc?.hidden) return false
    const Audio = globalThis.AudioContext || globalThis.webkitAudioContext
    if (!Audio) {
      onState('unsupported')
      return false
    }
    try {
      if (!ctx || ctx.state === 'closed') {
        ctx = new Audio()
        musicBus = ctx.createGain()
        fxBus = ctx.createGain()
        musicBus.gain.value = music * musicTrim
        fxBus.gain.value = effects * 0.82
        const limiter = ctx.createDynamicsCompressor()
        limiter.threshold.value = -8
        limiter.ratio.value = 7
        limiter.attack.value = 0.004
        limiter.release.value = 0.14
        musicBus.connect(limiter)
        fxBus.connect(limiter)
        limiter.connect(ctx.destination)
        stem = null
        openStem()
        shaker = ctx.createBuffer(1, Math.floor(ctx.sampleRate * 0.08), ctx.sampleRate)
        const data = shaker.getChannelData(0)
        let last = 0
        for (let i = 0; i < data.length; i++) {
          const r = Math.random() - 0.5
          data[i] = (r - last) * Math.exp((-6 * i) / data.length)
          last = r
        }
        ctx.onstatechange = update
      }
      if (ctx.state !== 'running') {
        // Autoplay can leave resume() pending until a trusted gesture.
        // Expose the prompt now and allow another resume() on that gesture.
        onState('paused')
        await ctx.resume()
      }
      if (disposed || doc?.hidden) return false
      if (timer === undefined) update()
      return ctx.state === 'running'
    } catch {
      if (!disposed && ctx?.state !== 'running') onState('paused')
      return false
    }
  }

  function visibility() {
    if (doc?.hidden) {
      update()
      if (ctx?.state === 'running') ctx.suspend().catch(() => {})
    } else if (music || (ctx && effects)) void unlock()
  }

  function play(name, step = 0) {
    if (!ctx || !fxBus || !shaker || disposed || !effects || doc?.hidden || ctx.state === 'closed') return
    const t = ctx.currentTime + 0.008
    if (name === 'tick') {
      tone(fxBus, t, 1120, 0.08, 0.1, 'sine', 0.002, 735)
    } else if (name === 'crisis') {
      for (const offset of [0, 0.27]) {
        tone(fxBus, t + offset, 415, 0.235, 0.14, 'triangle', 0.012, 615, 0.13)
      }
      tone(fxBus, t, 152, 0.8, 0.18, 'sine', 0.012, 48)
    } else if (name === 'roll') {
      for (const [i, offset] of [0, 0.06, 0.14, 0.235, 0.36, 0.51, 0.68].entries()) {
        brush(fxBus, t + offset, 0.115, 0.6 + (i % 3) * 0.2)
        tone(fxBus, t + offset, 345 + (i % 4) * 52, 0.085, 0.18, 'triangle', 0.002, 193)
      }
    } else if (name === 'step') {
      const note = [62, 66, 69, 71, 74, 78, 81][Math.abs(Math.trunc(step)) % 7] ?? 69
      tone(fxBus, t, hz(note) * 0.83, 0.134, 0.2, 'sine', 0.006, hz(note))
    } else if (Object.hasOwn(jingles, name)) {
      const [interval, length, notes] = jingles[name]
      notes.forEach((n, i) => {
        if (n) bell(fxBus, t + interval * i, n, length, name === 'click' ? 0.115 : 0.195)
      })
      if (name === 'victory') {
        for (const offset of [0.53, 1.24, 1.86]) {
          tone(fxBus, t + offset, 147, 0.52, 0.18, 'sine', 0.01, 39)
          for (let i = 0; i < 6; i++) {
            brush(fxBus, t + offset + i * 0.059, 0.22 / (i + 1), 0.33 + i * 0.24)
          }
        }
      }
      if (name === 'finish' || name === 'victory') {
        for (const n of [50, 57, 66, 73]) tone(fxBus, t + 1.24, hz(n), 2.4, 0.075, 'sine', 0.05)
      }
    }
  }

  return {
    unlock,
    configure(levels = {}) {
      if (Number.isFinite(levels.music)) music = clamp(levels.music)
      if (Number.isFinite(levels.effects)) effects = clamp(levels.effects)
      update()
    },
    setQuarter(number) {
      if (Number.isFinite(number)) quarter = Math.min(4, Math.max(1, Math.trunc(number)))
    },
    setMood(name) {
      if (disposed || !Object.hasOwn(tempos, name) || mood === name) return
      mood = name
      if (ctx && ctx.state !== 'closed' && stem) {
        openStem()
        schedule()
      }
    },
    play,
    dispose() {
      if (disposed) return
      disposed = true
      stopTimer()
      doc?.removeEventListener('visibilitychange', visibility)
      if (ctx) ctx.onstatechange = null
      if (ctx && ctx.state !== 'closed') ctx.close().catch(() => {})
    },
  }
}
