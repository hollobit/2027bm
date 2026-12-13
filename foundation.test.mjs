import { test } from 'node:test'
import assert from 'node:assert/strict'
import { foundation, researchGain, advanceResearch } from './foundation.js'
import { modelCard } from './foundation-view.js'
import { newRun, lock, validRun, useCard } from './voyage.js'
import { plan, civicScore } from './society.js'
import { countries } from './universe.js'
const mix = [20, 20, 15, 20, 10, 15]
test('all eight markets have game conditions and separate public examples', () => {
  assert.equal(countries.length, 8)
  const profiles = countries.map((_, home) => {
    const card = modelCard({ home }, true)
    assert.match(card, /실제 개발 사례/)
    assert.match(card, /href="https:/)
    assert.match(card, /가상 수치/)
    const f = foundation({ home })
    assert.ok(f.firms > 0 && f.firms <= 8 && f.ability > 0 && f.ability <= 100)
    return [f.firms, f.ability].join('/')
  })
  assert.equal(new Set(profiles).size, 8)
})
test('model investments gate research, with compute, energy and one international partner accelerating it', () => {
  const p = newRun('speed', [0], 2027, [2]).players[0]
  assert.equal(researchGain(p, [19, 21, 15, 20, 10, 15]), 0)
  assert.equal(researchGain(p, [100, 0, 0, 0, 0, 0]), 1)
  assert.equal(researchGain(p, [20, 65, 15, 0, 0, 0]), 2)
  assert.equal(researchGain(p, mix), 3)
  p.relations[0] = 2
  p.relations[1] = 3
  p.weights = mix
  assert.equal(researchGain(p), 4)
  advanceResearch(p)
  advanceResearch(p)
  assert.equal(foundation(p).next, 2)
  const r = advanceResearch(p)
  assert.equal(r.entrants, 1)
  assert.equal(r.firms, 5)
  assert.equal(r.ability, 86)
  for (let n = 0; n < 25; n++) advanceResearch(p)
  assert.equal(foundation(p).ability, 100)
  assert.equal(foundation(p).firms, 8)
  assert.equal(researchGain(p), 0)
})
test('market conditions affect the model sector and selected service projects, never grant civic points for nationality', () => {
  const s = newRun('multi', [0, 0], 2027, [0, 6])
  const [a, b] = s.players
  for (const p of s.players) {
    p.weights = mix.slice()
    p.relations.fill(0)
  }
  assert.equal(civicScore(a, s.mode), civicScore(b, s.mode))
  for (const i of [0, 6]) assert.ok(plan(a, 0, {}, i).change > plan(b, 0, {}, i).change)
  assert.deepEqual(plan(a, 0, {}, 3), plan(b, 0, {}, 3))
  lock(s, 2)
  lock(s, 2)
  const row = s.log[0]
  row.reports.forEach((report, i) => {
    const expected = foundation({ home: s.players[i].home }).modelBonus
    assert.equal(report.research.modelBonus, expected)
    assert.ok(Math.abs(report.personal[0] - row.changes[0] - report.homeDelta[0] - expected) < 1e-8)
    assert.ok(Math.abs(report.baseRates[0] - row.changes[0] + row.world.changes[0] - expected) < 1e-8)
  })
  assert.ok(s.bots.some((p) => p.research > 0))
})
test('same-country players grow independently, post-settlement swaps and reloads never re-award research', () => {
  const s = newRun('multi', [0, 1], 2027, [2, 2])
  const [a, b] = s.players
  a.weights = mix.slice()
  a.cards = [8]
  lock(s, 1)
  assert.equal(a.research, 0)
  lock(s, 1)
  assert.equal(a.research, 3)
  assert.equal(b.research, 0)
  assert.equal(useCard(s, 8, [0, 100, 0, 0, 0, 0]), true)
  const restored = JSON.parse(JSON.stringify(s))
  assert.ok(validRun(restored))
  assert.equal(restored.players[0].research, 3)
  assert.equal(restored.log[0].reports[0].research.ability, 77)
})
test('old saves can resume without research, while impossible research is rejected', () => {
  const s = newRun('speed', [0], 2027, [2])
  const p = s.players[0]
  delete p.research
  assert.ok(validRun(s))
  assert.equal(foundation(p).ability, 74)
  p.weights = mix.slice()
  lock(s, 2)
  assert.equal(p.research, 3)
  for (const bad of [-1, 71, 0.1, '5', null]) {
    p.research = bad
    assert.equal(validRun(s), false)
  }
  assert.equal(foundation({}), null)
})
