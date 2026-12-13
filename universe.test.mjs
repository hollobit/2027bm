import assert from 'node:assert/strict'
import test from 'node:test'
import { countries, indicators, createWorld, evolve, rivals } from './universe.js'

const equal = Array(6).fill(100 / 6)
const all = (sector) => equal.map((_, i) => (i === sector ? 100 : 0))

test('All six investment choices have distinct consequences for the shared world', () => {
  const initial = createWorld()
  const results = equal.map((_, i) => evolve(initial, all(i), 1, 'speed', 7))
  assert.equal(new Set(results.map((x) => JSON.stringify(x.world))).size, 6)
  assert.ok(results[0].world.tech > results[4].world.tech)
  assert.ok(results[1].world.safety > results[0].world.safety)
  assert.ok(results[2].world.power > results[4].world.power)
  assert.ok(results[3].world.jobs > results[1].world.jobs)
  assert.ok(results[5].world.robots > results[3].world.robots)
  assert.deepEqual(initial, createWorld())
})

test('A grid shortage squeezes server margins until energy investors add supply', () => {
  const start = { ...createWorld(), power: 70 }
  const capacity = evolve(start, all(2), 1, 'speed', 0)
  const repair = evolve(start, all(4), 1, 'speed', 0)
  assert.ok(capacity.changes[2] < repair.changes[2])
  assert.ok(capacity.changes[4] > repair.changes[4])
  assert.ok(capacity.chain.some((s) => s.includes('가동 제한')))
  const safe = evolve({ ...start, safety: 34 }, all(1), 1, 'speed', 0)
  const risky = evolve({ ...start, safety: 34 }, all(5), 1, 'speed', 0)
  assert.ok(safe.changes[1] < risky.changes[1])
  assert.ok(safe.world.trust > risky.world.trust)
})

test('Saved games replay all seven event tiers, with a no-cash timeout option', () => {
  const titles = new Set()
  const tiers = new Set()
  const keys = indicators.map(([k]) => k)
  for (let seed = 0; seed < 160; seed++) {
    let world = createWorld()
    let count = 0,
      timed = 0
    for (let turn = 1; turn <= 12; turn++) {
      const result = evolve(world, equal, turn, 'speed', seed)
      assert.deepEqual(evolve(JSON.parse(JSON.stringify(world)), equal, turn, 'speed', seed), result)
      world = result.world
      assert.deepEqual(Object.keys(world), keys)
      assert.ok(Object.values(world).every((n) => Number.isInteger(n) && n >= 0 && n <= 100))
      assert.equal(result.changes.length, 6)
      assert.ok(result.chain.length)
      const e = result.event
      if (!e) continue
      count++
      if (e.tier >= 3) timed++
      titles.add(e.title)
      tiers.add(e.tier)
      assert.equal(e.changes.length, 6)
      assert.equal(e.choices.length, 3)
      assert.equal(e.choices[2].cost, 0)
      for (const c of e.choices) {
        assert.ok(Object.keys(c.delta).every((k) => keys.includes(k)))
        assert.ok(c.cost >= 0 && Number.isInteger(c.cost) && Number.isFinite(c.bonus))
      }
      if (e.tier === 5) assert.ok(e.sector === 0 ? world.tech >= 80 : world.robots >= 70)
    }
    assert.equal(count, 4)
    assert.ok(timed > 0)
  }
  assert.equal(tiers.size, 7)
  assert.equal(titles.size, 14)
})

test('Survival and cooperation reward joint recovery over short-term gains', () => {
  function survives(mode, seed, choice) {
    let world = createWorld()
    for (let turn = 1; turn <= 12; turn++) {
      const result = evolve(world, equal, turn, mode, seed)
      world = result.world
      if (result.event) {
        for (const [key, n] of Object.entries(result.event.choices[choice].delta))
          world[key] = Math.min(100, Math.max(0, world[key] + n))
      }
      if (!world.trust || !world.safety) return false
    }
    return mode === 'survival' || (world.trust >= 50 && world.safety >= 50)
  }
  for (const mode of ['survival', 'coop']) {
    const seeds = Array.from({ length: 100 }, (_, i) => i)
    const restored = seeds.filter((seed) => survives(mode, seed, 0)).length
    const greedy = seeds.filter((seed) => survives(mode, seed, 1)).length
    assert.ok(restored > greedy + 30)
  }
})

test('Each investor adapts to public conditions and maintains a fully allocated account', () => {
  const calm = rivals(createWorld(), [2, 5, 0, 4, -3, 1], 1, 2)
  const stress = rivals(
    { ...createWorld(), tension: 80, power: 85, robots: 90 },
    [0, 0, 0, 0, 0, 25],
    1,
    2,
  )
  assert.equal(calm.length, 6)
  for (let i = 0; i < 6; i++) {
    assert.notDeepEqual(calm[i].weights, stress[i].weights)
    for (const { weights, reason } of [calm[i], stress[i]]) {
      assert.equal(weights.length, 6)
      assert.equal(
        weights.reduce((a, b) => a + b, 0),
        100,
      )
      assert.ok(weights.every((n) => n >= 0) && reason.length > 0)
    }
  }
  assert.equal(countries.length, 8)
  assert.equal(new Set(countries.map((c) => c.sector)).size, 6)
  assert.ok(countries.every((c, i) => c.rival !== i && countries[c.rival] && c.bonus > 0))
})
