import { test } from 'node:test'
import assert from 'node:assert/strict'
import { begin, advance, allocate, check, options, decide } from './season.js'
import { rank } from './exchange.js'
import { camera, cell } from './island.js'
const reload = (g) => {
  const next = JSON.parse(JSON.stringify(g))
  assert.ok(check(next), next.step + ' month ' + next.life.month)
  return next
}
test('12 months survive saves before and after each accident and life decision', () => {
  for (let seed = 1; seed <= 12; seed++) {
    let game = begin()
    game.market.seed = seed * 104321
    for (let i = 0; i < 12; i++) {
      game.market.weights = allocate(game.market.weights, i % 6, i % 2 ? 100 : 31)
      game = reload(advance(game, (i % 6) + 1))
      assert.throws(() => advance(game, 1))
      const row = game.market.history.at(-1),
        cash = game.life.cash
      if (row.incident) {
        assert.throws(() => decide(game, null))
        const j = options(game).findIndex((o) => !o.disabled)
        const response = decide(game, j)
        assert.equal(response.life.cash, cash + (row.responses[j].delta.cash || 0))
        assert.deepEqual(rank(game.market), rank(response.market))
        game = reload(response)
      } else game = reload(decide(game, null))
      game = reload(
        decide(
          game,
          options(game).findIndex((o) => !o.disabled),
        ),
      )
    }
    assert.equal(game.step, 'end')
    assert.equal(game.responses.length, 12)
    assert.equal(game.market.history.length, 12)
    assert.throws(() => advance(game, 3))
    assert.equal(check({ ...game, responses: [] }), false)
  }
})
test('each competitor strategy can be matched and rebalanced', () => {
  let s = begin()
  for (let i = 0; i < 6; i++) {
    const weights = allocate(s.market.weights, i, 100)
    const solo = advance({ ...s, market: { ...s.market, weights } }, 2)
    assert.equal(solo.market.history[0].balances[0], solo.market.history[0].balances[i + 1])
    const back = allocate(weights, i, 0)
    assert.equal(back[i], 0)
    assert.ok(back.every((x) => Number.isFinite(x)))
    assert.equal(
      back.reduce((a, b) => a + b),
      100,
    )
  }
})
test('all tile centers project within board and select their correct index from all quadrants', () => {
  for (const [w, h] of [
    [390, 844],
    [1440, 900],
    [820, 390],
    [1024, 768],
  ]) {
    for (const a of [0, 0.54, 1.4, 2.1, 3.7, 4.8]) {
      const cam = camera(w, h, a)
      for (let i = 0; i < 24; i++) {
        const [x, y] = cam.project(...cell(i), 0.18)
        assert.ok(x >= 0 && x < w && y >= 0 && y < h)
        assert.equal(cam.hit(x, y), i)
      }
    }
  }
})
