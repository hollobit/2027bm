import assert from 'node:assert/strict'
import test from 'node:test'
import { start, roll, choose, choices, summary, tiles, valid, bonus } from './year.js'

test('24 unique spaces with distinct forecast records and eight local businesses', () => {
  assert.equal(tiles.length, 24)
  assert.equal(tiles.filter((t) => t.price).length, 8)
  assert.equal(new Set(tiles.map((t) => t.forecast.id)).size, 24)
  assert.equal(new Set(tiles.map((t) => t.name)).size, 24)
  for (const { forecast: f } of tiles) {
    assert.equal(f.url, 'https://hollobit.github.io/AI2027/forecasts/' + f.id + '.html')
    assert.ok(f.p >= 0 && f.p <= 100 && f.unc > 0)
  }
})

test('one decision per month, with no mutation or early income', () => {
  const s = start()
  for (const die of [0, -1, 7, NaN, 1.2, '2']) assert.throws(() => roll(s, die))
  assert.throws(() => choose(s, 0))
  const landed = roll(s, 2)
  assert.throws(() => roll(landed, 4))
  const bought = choose(landed, 0)
  assert.deepEqual(s, start())
  assert.equal(landed.cash, 1100)
  assert.deepEqual(landed.owned, [])
  assert.deepEqual(bought.owned, [2])
  assert.equal(bought.cash, 830)
  assert.equal(summary(bought).score, summary(landed).score)
  assert.equal(roll(bought, 4).cash, 830 + 100 + 46)
  assert.throws(() => choose(bought, 0))
})

test('crossing or landing on start gives one bonus and repeated ownership never doubles income', () => {
  let s = choose(roll(start(), 2), 0)
  for (let i = 0; i < 3; i++) s = choose(roll(s, 6), 1)
  for (const die of [4, 5, 6]) assert.equal(roll(s, die).cash, s.cash + 100 + 46 + 200 + bonus(s))
  assert.equal(roll(s, 3).cash, s.cash + 100 + 46 + bonus(s))
  const revisit = choose(roll(s, 6), 0)
  assert.deepEqual(revisit.owned, [2])
  assert.equal(roll(revisit, 1).cash, revisit.cash + 146 + bonus(revisit))
})

test('monthly bonuses respond independently to the current skill and trust levels', () => {
  for (const [skill, trust, expected] of [
    [64, 64, 0],
    [65, 64, 40],
    [64, 65, 30],
    [65, 65, 70],
    [100, 100, 70],
  ]) {
    const s = { ...start(), skill, trust }
    const landed = roll(s, 1)
    assert.equal(bonus(s), expected)
    assert.equal(landed.cash, 1100 + expected)
    assert.equal(landed.history[0].text.includes('역량 보너스 +40만 원'), skill >= 65)
    assert.equal(landed.history[0].text.includes('신뢰 보너스 +30만 원'), trust >= 65)
  }
})

test('the AI error decision affects next month’s bonus and preserves a mid-turn event', () => {
  const s = roll({ ...start(), skill: 55, trust: 59 }, 2)
  s.history[0].text += ' · 예약 오류 대응'
  s.trust -= 2
  const paid = choose(s, 1)
  const manual = choose(s, 2)
  assert.ok(valid(manual))
  assert.match(manual.history[1].text, /예약 오류 대응/)
  assert.equal(manual.cash, s.cash)
  assert.equal(paid.cash, s.cash - 80)
  assert.ok(manual.happiness < paid.happiness)
  assert.equal(roll(manual, 1).cash, manual.cash + 170)
  assert.equal(roll(paid, 1).cash, paid.cash + 130)
})

test('all 24 spaces have affordable paths, respect stat caps and preview exact gains', () => {
  for (let pos = 0; pos < tiles.length; pos++) {
    for (const cash of [0, 500]) {
      for (const value of [0, 49, 100]) {
        const s = { ...roll(start(), 1), pos, cash, happiness: value, trust: value, skill: value }
        const options = choices(s)
        assert.equal(options.length, 3)
        assert.ok(options.some((o) => !o.disabled))
        options.forEach((o, i) => {
          if (o.disabled) return assert.throws(() => choose(s, i))
          const next = choose(s, i)
          assert.ok(valid(next))
          for (const key of ['cash', 'skill', 'happiness', 'trust']) {
            assert.equal(next[key] - s[key], o.delta[key] ?? 0)
          }
        })
      }
    }
  }
})

test('a full year can be saved after every move, including pending decisions and December', () => {
  for (let offset = 0; offset < 36; offset++) {
    let s = start()
    for (let month = 1; month <= 12; month++) {
      assert.equal(s.month, month)
      assert.equal(s.phase, 'ready')
      assert.ok(valid(s))
      s = roll(s, ((offset * month + month + offset) % 6) + 1)
      const restored = JSON.parse(JSON.stringify(s))
      assert.ok(valid(restored))
      assert.deepEqual(choices(restored), choices(s))
      const preferred = (month + offset) % 3
      s = choose(restored, choices(s)[preferred].disabled ? 1 : preferred)
    }
    assert.ok(valid(s))
    assert.equal(s.month, 12)
    assert.equal(s.phase, 'end')
    assert.equal(s.history.length, 24)
    assert.equal(s.history[0].month, 12)
    assert.throws(() => roll(s, 3))
    assert.throws(() => choose(s, 0))
    assert.equal(choices(s).length, 0)
    assert.ok(summary(s).score > 0)
  }
})

test('invalid and stale saves do not enter a broken turn', () => {
  const s = choose(roll(start(), 2), 0)
  for (const patch of [
    { die: 0 },
    { cash: -1 },
    { owned: [2, 2] },
    { owned: ['2'] },
    { owned: [10] },
    { pos: 24 },
    { trust: NaN },
    { skill: 200 },
    { happiness: 10.4 },
    { phase: 'end' },
    { month: 13 },
    { history: [] },
    { history: [null, {}] },
  ]) {
    assert.equal(valid({ ...s, ...patch }), false)
  }
  for (const input of [undefined, null, [], {}, { phase: 'decision' }]) assert.equal(valid(input), false)
})
