import { test } from 'node:test'
import assert from 'node:assert/strict'
import { start } from './year.js'
import { roles, benefit, ending } from './origins.js'

const world = { tech: 45, power: 45, jobs: 25, safety: 55, tension: 30, robots: 35, trust: 58 }
const player = {
  role: 0,
  life: start(),
  balance: 1000,
  lowest: 1000,
  helped: 0,
  deals: 0,
  levels: Array(6).fill(0),
  relations: Array(8).fill(0),
}
const market = {
  life: player.life,
  weights: [30, 0, 25, 0, 20, 25],
  rates: [10, 10, 10, 10, 10, 10],
  world,
  incident: true,
  turn: 6,
  relations: [2, 5, 1, 1, 0, 0, 0, 0],
}
test('eight careers have distinct stories, a midyear decision without a cash requirement and valid stats', () => {
  assert.equal(roles.length, 8)
  assert.equal(new Set(roles.map((r) => r.story)).size, 8)
  assert.equal(new Set(roles.map((r) => r.episode.title)).size, 8)
  for (const r of roles) {
    assert.ok(r.icon && r.goal && r.perk && r.weakness && r.name && r.episode.text)
    assert.ok(r.cash > 0 && [r.skill, r.trust, r.happiness].every((n) => n >= 0 && n <= 100))
    assert.equal(r.episode.choices.length, 3)
    assert.ok((r.episode.choices.at(-1).delta.cash || 0) >= 0)
    for (const { label, delta } of r.episode.choices) {
      assert.ok(label)
      assert.ok(
        Object.entries(delta).every(
          ([k, v]) => ['skill', 'trust', 'happiness', 'cash'].includes(k) && Number.isInteger(v),
        ),
      )
    }
  }
})
test('perks apply to the owner, bound losses and never modify the market for the next player', () => {
  const before = structuredClone(market)
  const perk = (role, overrides = {}) => benefit(role, { ...market, ...overrides })
  const storm = { rates: Array(6).fill(-20) }
  assert.equal(perk(0).bonus, 0.8)
  assert.equal(perk(0, { weights: [29, 1, 25, 0, 20, 25] }).bonus, 0)
  assert.equal(perk(1).bonus, 2)
  assert.equal(perk(1, storm).bonus, -3)
  assert.equal(perk(2).bonus, 1.5)
  assert.equal(perk(2, { life: { ...market.life, cash: 7 } }).delta.cash, -7)
  assert.equal(perk(3).delta.cash, 35)
  assert.equal(perk(3, { world: { ...world, power: 50 } }).delta.cash, 75)
  assert.equal(perk(4).bonus, -0.4)
  assert.equal(perk(4, storm).bonus, 4)
  assert.equal(perk(4, { ...storm, incident: false }).bonus, 0)
  assert.equal(perk(5).bonus, 1)
  assert.equal(perk(5, { world: { ...world, trust: 39 } }).delta.trust, -3)
  assert.equal(perk(6, { life: { ...market.life, skill: 99 } }).delta.skill, 1)
  assert.equal(perk(7, { life: { ...market.life, owned: [2] } }).delta.cash, 55)
  assert.deepEqual(market, before)
})
test('every career can earn its own epilogue and badge independent of investment rank', () => {
  for (const [role, r] of roles.entries()) {
    const plain = ending({ ...player, role }, world, 2, false)
    assert.equal(plain.goalMet, false)
    const success = ending(
      {
        ...player,
        role,
        life: { ...player.life, skill: 85, trust: 85, happiness: 75, owned: [2] },
        levels: Array(6).fill(2),
        relations: market.relations,
        balance: 1300,
        deals: 1,
      },
      world,
      2,
      false,
    )
    assert.ok(success.goalMet, r.name)
    assert.ok(success.badges.includes(r.name + '의 약속'))
    assert.ok(success.text.length > plain.text.length)
  }
})
test('13 different final scenes can be selected, with collective failure first', () => {
  const scene = (p = {}, w = {}, place = 2, lost = false) =>
    ending({ ...player, ...p, life: { ...player.life, ...p.life } }, { ...world, ...w }, place, lost)
  const scenes = [
    scene({ life: { skill: 80 } }, { tech: 90, robots: 65, safety: 60 }),
    scene({ lowest: 620, life: { owned: [2] } }),
    scene({ levels: [0, 2, 0, 0, 0, 0], helped: 2 }, { safety: 60 }),
    scene({ levels: [0, 0, 0, 0, 2, 0], life: { trust: 70 } }, { power: 30 }),
    scene({ levels: [0, 0, 0, 0, 0, 2], life: { skill: 70 } }, { robots: 50 }),
    scene({ relations: [2, 3, 2, 0, 0, 0, 0, 0], life: { trust: 70 } }),
    scene({ helped: 2 }, { trust: 60 }),
    scene({ levels: [2, 2, 0, 0, 0, 0] }, {}, 1),
    scene({}, {}, 1),
    scene({ life: { happiness: 80 } }),
    scene({ life: { trust: 75 } }),
    scene(),
    scene({ levels: [2, 2, 0, 0, 0, 0] }, { safety: 0 }, 1, true),
  ]
  assert.equal(new Set(scenes.map((s) => s.title)).size, 13)
  assert.equal(scenes.at(-1).title, 'AI 디스토피아')
  assert.ok(scenes[7].badges.includes('세계 최고의 투자자'))
})
