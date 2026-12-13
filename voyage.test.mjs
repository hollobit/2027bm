import { test } from 'node:test'
import assert from 'node:assert/strict'
import { begin, advance, decide, options } from './season.js'
import { countries } from './universe.js'
import {
  newRun,
  active,
  validRun,
  upgrade,
  standings,
  epilogues,
  lock,
  respond,
  choicesFor,
  pick,
  forecastMonth,
  useCard,
  offer,
  accept,
  envoy,
  month,
  year,
} from './voyage.js'

const seed = 13456849 // An incident with a loss in robotics and a gain in computing.
const focus = (i) => Array.from({ length: 6 }, (_, j) => (i === j ? 100 : 0))
function reload(s) {
  const saved = JSON.parse(JSON.stringify(s))
  assert.ok(validRun(saved), [s.mode, s.phase, s.turn, s.seat].join('/'))
  return saved
}

function step(s) {
  if (s.phase === 'ready') {
    active(s).weights = [0, 65, 0, 0, 35, 0]
    lock(s, 1 + ((s.turn + s.seat) % 6))
  } else if (s.phase === 'alert') {
    respond(
      s,
      s.pending.event.choices.findIndex((o) => o.cost <= active(s).life.cash),
    )
  } else {
    const id = choicesFor(s).findIndex((o) => !o.disabled)
    if (id === -1) assert.ok(s.phase === 'news' && !s.log.at(-1).incident)
    pick(s, id)
  }
}

// Reload between every decision, including the handoff between local players.
function playThrough(s, months) {
  const seen = new Set()
  for (let i = 0; i < months; i++) {
    const turn = s.turn
    let actions = 0
    assert.equal(s.phase, 'ready')
    assert.equal(year(s), 2027 + Math.floor((turn - 1) / 12))
    assert.equal(month(s), 1 + ((turn - 1) % 12))
    const predicted = forecastMonth(s).id
    do {
      assert.ok(++actions <= 5 * s.players.length, 'every phase must advance')
      seen.add(s.phase)
      step(s)
      s = reload(s)
      for (const p of s.players) {
        assert.ok(p.cards.length <= 3 && new Set(p.cards).size === p.cards.length)
        assert.ok(p.balance >= 0 && Number.isFinite(p.baseline))
        assert.ok(p.levels.every((n) => n >= 0 && n <= 3))
      }
    } while (s.phase !== 'end' && s.turn === turn)
    const row = s.log.at(-1)
    assert.equal(row.id, predicted)
    assert.equal(row.turn, turn)
    assert.deepEqual(
      row.balances,
      [...s.players, ...s.bots].map((p) => p.balance),
    )
    assert.ok(row.reports.every((r) => r.action && (!row.incident || r.answer)))
    if (turn === 6) assert.ok(row.reports.every((r) => r.episode))
    if (turn % 12 === 0 && s.phase === 'ready') {
      assert.equal(s.deck.history.length, 0)
      assert.ok(s.players.every((p) => p.life.month === 1 && p.life.phase === 'ready' && p.levels[1] > 0))
    }
  }
  assert.deepEqual(seen, new Set(['ready', 'alert', 'news', 'choice', 'episode']))
  return s
}

for (const [mode, seats, total] of [
  ['speed', [0], 12],
  ['classic', [1], 36],
  ['world', [5], 24],
  ['survival', [4], 12],
  ['coop', [2, 3], 12],
  ['multi', [0, 1, 2, 3, 6, 7], 12],
  ['endless', [6], 121],
]) {
  test(mode + ' reloads in every phase and respects its time horizon', () => {
    const s = playThrough(newRun(mode, seats, 2027), total)
    assert.equal(s.phase, mode === 'endless' ? 'ready' : 'end')
    assert.equal(s.turn, mode === 'endless' ? total + 1 : total)
    assert.equal(s.lost, false)
    assert.equal(s.log.length, Math.min(total, 120))
    assert.equal(standings(s).length, seats.length + 6)
    assert.equal(epilogues(s).length, seats.length)
    if (mode === 'endless') {
      assert.equal(year(s), 2037)
      assert.equal(s.log[0].turn, 2)
    }
  })
}

test('all humans lock portfolios before a common shock, then each responds once', () => {
  let s = newRun('multi', [6, 7], seed)
  const id = forecastMonth(s).id
  active(s).weights = focus(2)
  lock(s, 1)
  assert.equal(s.seat, 1)
  assert.equal(s.phase, 'ready')
  assert.equal(s.log.length, 0)
  assert.equal(forecastMonth(s).id, id)
  s = reload(s)
  active(s).weights = focus(5)
  lock(s, 3)
  assert.equal(s.log.length, 1)
  assert.equal(s.log[0].id, id)
  assert.deepEqual(
    s.players.map((p) => p.life.pos),
    [1, 3],
  )
  assert.deepEqual(
    s.log[0].reports.map((r) => r.weights),
    [focus(2), focus(5)],
  )
  assert.ok(s.players[0].balance > s.players[1].balance)
  for (let i = 0; i < 4; i++) step(s)
  assert.equal(s.turn, 2)
  lock(s, 1)
  lock(s, 2)
  assert.equal(s.phase, 'alert')
  const before = { ...s.world }
  const event = s.pending.event
  const first = event.choices[0]
  const last = event.choices.at(-1)
  const cash = active(s).life.cash
  s.deadline = 12345
  respond(s, 99)
  assert.equal(s.seat, 0)
  assert.equal(s.deadline, 12345)
  respond(s, 0)
  assert.equal(s.players[0].life.cash, cash - first.cost)
  assert.equal(s.seat, 1)
  assert.equal(s.deadline, undefined)
  assert.deepEqual(s.world, before)
  assert.equal(s.log.length, 1)
  s = reload(s)
  respond(s, event.choices.length - 1)
  assert.equal(s.log.length, 2)
  assert.equal(s.log.at(-1).event, event.title)
  assert.equal(s.phase, 'news')
  assert.equal(s.seat, 0)
  for (const key of Object.keys(before)) {
    const delta = Math.round(((first.delta[key] || 0) + (last.delta[key] || 0)) / 2)
    assert.equal(s.world[key], Math.max(0, Math.min(100, before[key] + delta)))
  }
  const settled = structuredClone(s)
  respond(s, 0)
  lock(s, 2)
  assert.deepEqual(s, settled)
})

function withCard(id) {
  const s = newRun('speed', [6], seed)
  active(s).cards = [id, (id + 1) % 9]
  return s
}

test('die, forecast, diplomacy, tech and funding cards consume one valid action per month', () => {
  const die = withCard(0)
  assert.equal(useCard(die, 0, 7), false)
  assert.equal(useCard(die, 0, 5), true)
  assert.equal(useCard(die, 1), false)
  lock(die, 1)
  assert.equal(active(die).life.pos, 5)
  const prediction = withCard(1)
  assert.equal(useCard(prediction, 1), true)
  const forecast = forecastMonth(prediction)
  assert.equal(prediction.deck.history.length, 0)
  lock(prediction, 1)
  assert.equal(prediction.log[0].id, forecast.id)
  const diplomat = withCard(5)
  const p = active(diplomat)
  const cash = p.life.cash
  p.relations[countries[0].rival] = 3
  diplomat.world.tension = 100
  assert.equal(useCard(diplomat, 5, 0), true)
  assert.equal(p.life.cash, cash)
  assert.equal(p.relations[0], 2)
  assert.equal(p.relations[countries[0].rival], 3)
  const tech = withCard(6)
  assert.equal(useCard(tech, 6, 99), false)
  assert.equal(useCard(tech, 6, 4), true)
  assert.equal(active(tech).levels[4], 1)
  lock(tech, 1)
  assert.equal(active(tech).levels[4], 1)
  const money = withCard(7)
  assert.equal(useCard(money, 7), true)
  assert.equal(active(money).balance, 1150)
  assert.equal(active(money).baseline, 1150)
})

test('insurance covers both losses and incident choices, energy cover is conditional, unicorn doubles gains', () => {
  const run = (id, sector, shortage = false) => {
    const s = withCard(id)
    active(s).weights = focus(sector)
    if (shortage) s.world.power = 90
    assert.ok(useCard(s, id, sector))
    lock(s, 3)
    return s
  }
  const insured = run(2, 5)
  assert.ok(insured.log[0].incident && insured.log[0].changes[5] < 0)
  assert.equal(active(insured).balance, 1000)
  assert.ok(choicesFor(insured).every((o) => Object.values(o.delta).every((n) => n >= 0)))
  assert.ok(active(run(4, 5)).balance < 1000)
  assert.equal(active(run(4, 5, true)).balance, 1000)
  const double = run(3, 2)
  assert.equal(active(double).balance, 1000 + double.log[0].changes[2] * 20)
})

test('one disclosed-market swap updates portfolio, personal report and rank without rerolling', () => {
  const s = withCard(8)
  active(s).weights = focus(5)
  assert.equal(useCard(s, 8, focus(2)), false)
  lock(s, 3)
  const row = s.log[0],
    others = row.balances.slice(1)
  assert.equal(useCard(s, 8, [1]), false)
  assert.ok(useCard(s, 8, focus(2)))
  assert.equal(useCard(s, 8, focus(4)), false)
  assert.deepEqual(row.balances.slice(1), others)
  assert.deepEqual(row.reports[0].weights, focus(2))
  assert.equal(row.reports[0].profit, row.changes[2] * 10)
  assert.equal(standings(s).find((r) => r.mine).balance, row.balances[0])
  assert.ok(validRun(s))
})

test('world ranking prioritizes relations and competition reduces rival ties', () => {
  const s = newRun('world', [5], 1),
    p = active(s)
  s.world.tension = 70
  p.relations[countries[0].rival] = 1
  assert.ok(envoy(s, 0))
  assert.equal(envoy(s, 1), false)
  assert.equal(p.relations[countries[0].rival], 0)
  s.bots[0].balance = 5000
  assert.equal(standings(s)[0].mine, true)
  s.bots[0].relations[0] = 1
  assert.equal(standings(s)[0].mine, false)
})

test('all six deals enforce one signature per turn, fees, and matching alliance returns', () => {
  const seen = new Set()
  for (let i = 0; i < 6; i++) {
    const s = newRun('speed', [6], i)
    const p = active(s),
      { id, bot, terms } = offer(s)
    seen.add(id)
    const before = p.life.cash
    assert.ok(accept(s))
    assert.equal(accept(s), false)
    assert.equal(p.life.cash, before - terms[2] + (id === 2 ? 80 : 0))
    lock(s, 1)
    assert.ok(s.log[0].reports[0].note.includes(terms[0]))
    if (id === 4) assert.equal(p.balance, s.bots[bot].balance)
  }
  assert.equal(seen.size, 6)
})

test('a shared breakdown ends the game early; co-op also needs both indicators at 50', () => {
  for (const [at, trust, safety, loss] of [
    [1, 0, 90, true],
    [1, 90, 0, true],
    [12, 49, 90, true],
    [12, 90, 49, true],
    [12, 50, 50, false],
  ]) {
    const s = newRun('coop', [6, 7], 2027)
    for (let i = 0; !(s.turn === at && s.phase === 'choice' && s.seat === 1); i++) {
      assert.ok(i < 120)
      assert.notEqual(s.phase, 'end')
      step(s)
    }
    Object.assign(s.world, { trust, safety })
    step(s)
    assert.equal(s.phase, 'end')
    assert.equal(s.lost, loss)
    if (loss) assert.ok(epilogues(s).every((e) => e.title === 'AI 디스토피아'))
  }
})

test('legacy news, location choice and finished years migrate with balances and positions intact', () => {
  let old = begin()
  old.market.seed = seed
  const seen = new Set()
  for (let i = 0; i <= 36; i++) {
    const s = reload(upgrade(old))
    seen.add(s.phase)
    assert.equal(s.phase, old.step)
    assert.deepEqual(active(s).life, old.life)
    if (old.market.history.length)
      assert.deepEqual(
        [active(s), ...s.bots].map((p) => p.balance),
        old.market.history.at(-1).balances,
      )
    if (old.step === 'end') break
    if (old.step === 'ready') old = advance(old, 3)
    else {
      step(s)
      old = decide(
        old,
        options(old).findIndex((o) => !o.disabled),
      )
      assert.deepEqual(active(s).life, old.life)
    }
  }
  assert.deepEqual(seen, new Set(['ready', 'news', 'choice', 'end']))
  assert.equal(upgrade(null), null)
  assert.equal(validRun(null), false)
  assert.equal(validRun({ ...newRun(), phase: 'corrupt' }), false)
})

test('a rejected action cannot spend the last money, overwrite a save or award an extra card', () => {
  const s = newRun('multi', [0, 3], 0)
  const p = active(s)
  p.life.cash = 0
  p.levels[0] = 3
  p.xp[0] = 300
  p.cards = [0, 5, 6]
  p.relations[1] = 5
  const original = structuredClone(s)
  assert.equal(accept(s), false)
  assert.equal(envoy(s, 0), false)
  assert.equal(useCard(s, 5, 1), false)
  assert.equal(useCard(s, 6, 0), false)
  assert.equal(useCard(s, 0, 1.5), false)
  assert.deepEqual(s, original)
  assert.equal(validRun({ ...s, seat: 2 }), false)
  p.cards.push(3)
  assert.equal(validRun(s), false)
  p.cards.pop()
  p.weights[0] = 100
  assert.equal(validRun(s), false)
})

test('a home market links each player to its own industry, diplomatic exposure and regional badge', async () => {
  const { homeGoal } = await import('./voyage.js')
  const { partnerSectors, homeEffects } = await import('./universe.js')
  for (let i = 0; i < countries.length; i++) {
    const s = newRun('multi', [0, 1], 2027, [i, i])
    const p = active(s),
      sector = countries[i].sector
    assert.equal(p.relations[i], 2)
    assert.equal(homeEffects(i, '경쟁', 35)[sector], -3)
    assert.equal(homeEffects(i, '협력', 60)[sector], -3)
    assert.equal(homeEffects(i, '협력', 59)[partnerSectors[i]], 1)
    assert.ok(!homeGoal(p))
    assert.ok(envoy(s, i))
    p.levels[sector] = 2
    p.levels[partnerSectors[i]] = 1
    assert.ok(homeGoal(p))
    assert.ok(epilogues(s)[0].badges.includes(countries[i].name + ' 산업 대사'))
    lock(s, 1)
    lock(s, 2)
    const r = s.log[0]
    r.reports.forEach((report, seat) => {
      const model = sector === 0 ? report.research.modelBonus : 0
      const expected = r.changes[sector] + (seat === 0 ? 4 : 2) + report.homeDelta[sector] + model
      assert.ok(Math.abs(report.personal[sector] - expected) < 1e-8)
    })
    assert.ok(validRun(s))
  }
})
test('damaged pending rounds cannot be loaded', () => {
  const s = newRun()
  assert.equal(validRun({ ...s, phase: 'news' }), false)
  assert.equal(validRun({ ...s, phase: 'alert' }), false)
  delete active(s).used
  assert.equal(validRun(s), false)
})
