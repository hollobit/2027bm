import test from 'node:test'
import assert from 'node:assert/strict'
import { openMarket, sectors, trade, rank, validMarket, quarter, worldImpact } from './exchange.js'

function fresh(seed = 0x7ca0911e) {
  return { ...openMarket(), seed }
}

test('All seven investors start tied and see identical returns on the same holding', () => {
  const m = fresh()
  assert.deepEqual(m.weights, Array(6).fill(100 / 6))
  assert.deepEqual(
    rank(m).map((r) => r.place),
    [1, 1, 1, 1, 1, 1, 1],
  )
  assert.ok(rank(m).every((r) => r.balance === 1000 && r.gain === 0))
  assert.equal(sectors.length, 6)
  const reference = trade(m).history[0]
  for (let k = 0; k < sectors.length; k++) {
    const weights = sectors.map((_, i) => (k === i ? 100 : 0))
    let s = trade(m, weights)
    assert.deepEqual(s.history[0].changes, reference.changes)
    assert.ok(s.history[0].balances[k + 1] === (100 + reference.changes[k]) * 10)
    for (let j = 1; j <= 12; j++) {
      const board = rank(s)
      const player = board.find((r) => r.index === 0)
      const rival = board.find((r) => r.index === k + 1)
      assert.deepEqual([player.balance, player.place], [rival.balance, rival.place])
      for (const row of board) {
        assert.equal(row.place, 1 + board.filter((r) => r.balance > row.balance).length)
      }
      if (j < 12) s = trade(s)
    }
    assert.throws(() => trade(s))
  }
  assert.deepEqual(m, fresh())
})

test('Rebalancing compounds the whole account, without changing earlier choices or rival returns', () => {
  const weights = [10, 10, 10, 50, 10, 10]
  const jan = trade(fresh(), weights)
  const first = jan.history[0]
  const [a, b, c, d, e, f] = first.changes
  assert.equal(first.balances[0], 1000 + a + b + c + 5 * d + e + f)
  weights[3] = 0
  weights[4] = 60
  assert.equal(first.weights[3], 50)
  assert.equal(jan.weights[3], 50)
  const feb = trade(jan, weights).history[1]
  const [x, y, z, , power, robot] = feb.changes
  assert.equal(
    feb.balances[0],
    Math.round((first.balances[0] * (1000 + x + y + z + 6 * power + robot)) / 10) / 100,
  )
  assert.deepEqual(feb.balances.slice(1), trade(jan).history[1].balances.slice(1))
})

test('Saved markets replay deterministically and reject invalid weights or altered events', () => {
  const m = trade(fresh())
  const restored = JSON.parse(JSON.stringify(m))
  assert.ok(validMarket(restored))
  assert.deepEqual(trade(restored), trade(m))
  for (const weights of [
    [0, 0, 0, 0, 0, 0],
    [-1, 1, 10, 0, 90, 0],
    [0, 100, 0, 0, 0],
    [0, NaN, 0, 0, 100, 0],
    [0, 0, 0, 0, 0, '100'],
  ]) {
    assert.throws(() => trade(m, weights))
  }
  for (const key of [
    'id',
    'title',
    'text',
    'url',
    'changes',
    'balances',
    'responses',
    'incident',
    'weights',
    'world',
  ]) {
    const damaged = structuredClone(m)
    damaged.history[0][key] = null
    assert.equal(validMarket(damaged), false)
  }
  restored.history[0].world.changes[0] += 1
  assert.equal(validMarket(restored), false)
  for (const value of [null, {}, { ...m, seed: -1 }, { ...m, history: Array(13).fill(m.history[0]) }]) {
    assert.equal(validMarket(value), false)
  }
})

test('Announced cooperation and competition each last three months and affect all investors', () => {
  const scenarios = new Set(),
    rates = new Map()
  for (let i = 1; i <= 40; i++) {
    let m = fresh((i * 0xa26a583d) >>> 0)
    const quarters = []
    for (let month = 0; month < 12; month++) {
      const announcement = quarter(m)
      if (month % 3 === 0) quarters.push(announcement)
      scenarios.add(announcement.id)
      assert.deepEqual(announcement, quarters.at(-1))
      const previous = rank(m)
      m = trade(m)
      const row = m.history.at(-1)
      assert.deepEqual(row.world, announcement)
      const base = row.changes.map((rate, k) => rate - announcement.changes[k])
      if (rates.has(row.id)) assert.deepEqual(base, rates.get(row.id))
      rates.set(row.id, base)
      for (const rival of previous.filter((r) => r.index > 0)) {
        const expected = rival.balance * (1 + row.changes[rival.index - 1] / 100)
        assert.ok(Math.abs(expected - row.balances[rival.index]) < 0.00501)
      }
    }
    assert.equal(new Set(quarters.map((q) => q.id)).size, 4)
    assert.equal(quarters.filter((q) => q.kind === '협력').length, 2)
    assert.equal(quarters.filter((q) => q.kind === '경쟁').length, 2)
    assert.deepEqual(quarter(m), quarters[3])
  }
  assert.equal(scenarios.size, 8)
})

test('World impact compares compounded trades with the same changing allocation', () => {
  let m = fresh()
  assert.equal(worldImpact(m), 0)
  let baseline = 1000
  for (let i = 0; i < 12; i++) {
    const weights = sectors.map((_, k) => (k === i % 6 ? 75 : 5))
    m = trade(m, weights)
    const { balances, changes, world } = m.history.at(-1)
    const rates = changes.map((n, k) => n - world.changes[k])
    const rate = 0.7 * rates[i % 6] + 0.05 * rates.reduce((sum, n) => sum + n, 0)
    baseline = Math.round(((baseline * (100 + rate)) / 100) * 100) / 100
    assert.equal(worldImpact(m), Math.round((balances[0] - baseline) * 100) / 100)
  }
  assert.notEqual(worldImpact(m), 0)
})

test('Shuffled years use unique events, bound losses, offer viable personal reactions and vary winners', () => {
  const cards = new Set(),
    winners = new Set()
  for (let i = 1; i <= 100; i++) {
    let m = fresh((i * 0x9e3779b9) >>> 0)
    for (let j = 0; j < 12; j++) m = trade(m)
    assert.ok(validMarket(m))
    const incidents = m.history.filter((e) => e.incident)
    assert.ok(incidents.length >= 3 && incidents.length <= 7)
    assert.equal(new Set(m.history.map((r) => r.id)).size, 12)
    assert.ok(m.history.some((e) => e.id.startsWith('F27-06-')))
    winners.add(rank(m)[0].index)
    for (const event of m.history) {
      cards.add(event.id)
      assert.equal(event.world.changes.length, 6)
      if (event.id === 'F27-06-035') assert.ok(event.changes[5] > 0)
      if (['F27-06-028', 'F27-06-088'].includes(event.id)) {
        assert.ok(event.incident)
        assert.ok(event.changes[5] < 0)
      }
      assert.equal(event.changes.length, 6)
      assert.ok(event.changes.every((n) => Number.isFinite(n) && n >= -25))
      assert.equal(event.responses.length, event.incident ? 2 : 0)
      if (event.incident) assert.ok(event.responses.some((r) => (r.delta.cash ?? 0) >= 0))
    }
  }
  assert.equal(cards.size, 28)
  for (let i = 1; i <= 6; i++) assert.ok(winners.has(i))
})
