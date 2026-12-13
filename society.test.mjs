import test from 'node:test'
import assert from 'node:assert/strict'
import {
  services,
  productivity,
  served,
  civicScore,
  plan,
  fund,
  damage,
  incident,
  recover,
  recoveryRate,
  recoveryMonths,
  publicRank,
  penalty,
} from './society.js'
import { newRun, active, standings } from './voyage.js'
function citizen() {
  return active(newRun('speed', [0], 1, [2]))
}
test('AX counts good output at fixed hours, subtracts rework and makes the next public budget more effective', () => {
  const p = citizen(),
    c = p.city
  c.coverage = [100, 30, 60, 0, 40, 35, 50]
  const first = productivity(c)
  assert.deepEqual(first, { processed: 150, rework: 20, completed: 130, gain: 30 })
  const ordinary = plan(p, 100, {}, 1)
  c.coverage[3] = 100
  const second = productivity(c)
  assert.equal(second.completed, 150)
  assert.equal(second.gain, 50)
  assert.equal(served(c)[6], 50)
  const improved = plan(p, 100, {}, 1)
  assert.equal(ordinary.budget, improved.budget)
  assert.ok(improved.change > ordinary.change)
})
test('equal initial disruption, shorter downtime and lower cumulative person-month loss', () => {
  const trial = (ability) => {
    const p = citizen(),
      c = p.city
    c.outage[1] = 20
    c.coverage[5] = ability
    const estimate = recoveryMonths(c)
    const queue = []
    while (c.outage[1]) {
      queue.push(c.outage[1])
      assert.ok(queue.length < 20)
      c.policy = 1
      fund(p, 0, {})
      recover(c)
    }
    assert.equal(c.monthsDown, queue.length)
    assert.equal(c.unserved, 10 * queue.reduce((a, b) => a + b))
    assert.equal(c.restored, 20)
    assert.ok(penalty(c) > 0)
    return { estimate, queue, loss: c.unserved }
  }
  const fast = trial(90),
    slow = trial(15)
  assert.equal(fast.queue[0], slow.queue[0])
  assert.ok(
    fast.estimate < slow.estimate && fast.queue.length < slow.queue.length && fast.loss < slow.loss,
  )
  assert.deepEqual([fast.estimate, fast.loss, slow.estimate, slow.loss], [2, 240, 8, 620])
})
test('the same AX plan has higher net output with access and training, raising recovery and civic scores', () => {
  const p = citizen()
  const c = p.city
  const start = civicScore(p, 'speed')
  const rate = recoveryRate(c)
  c.policy = 6
  const projection = plan(p, 0, {})
  fund(p, 0, {})
  assert.deepEqual(c.coverage, projection.coverage)
  assert.ok(civicScore(p, 'speed') > start)
  assert.ok(recoveryRate(c) > rate)
  const initial = productivity(c)
  c.coverage[0] = 95
  const access = productivity(c)
  assert.ok(access.completed > initial.completed)
  c.coverage[2] = 95
  assert.ok(productivity(c).completed > access.completed)
  c.coverage.fill(100)
  assert.equal(productivity(c).gain, 100)
  assert.equal(civicScore(p, 'speed'), 100)
  assert.equal(recoveryRate(c), 100)
})
test('both AI service incidents recur annually and protection reduces their initial disruption', () => {
  const s = newRun('speed', [0], 24)
  const p = active(s)
  for (let year = 0; year < 3; year++) {
    const handled = new Set()
    for (const m of [3, 9]) {
      s.turn = year * 12 + m
      const e = incident(s)
      handled.add(e.affected)
      p.weights = [100, 0, 0, 0, 0, 0]
      const loss = damage(p, e)
      assert.ok(damage(p, e, e.choices[0].loss) < loss)
      p.weights = [0, 100, 0, 0, 0, 0]
      assert.ok(damage(p, e) < loss)
    }
    assert.equal(handled.size, 2)
  }
})
test('a wealthier region can lose to one providing broad access; every project is selectable', () => {
  const s = newRun('multi', [2, 7], 0, [1, 0])
  const [a, b] = s.players
  a.balance = 5000
  b.city.coverage.fill(65)
  assert.equal(standings(s, false)[0].index, 0)
  assert.equal(publicRank(s, standings(s, false))[0].index, 1)
  const before = civicScore(b, s.mode)
  b.city.unserved = 200
  assert.equal(civicScore(b, s.mode), before - 2)
  for (let i = 0; i < services.length; i++) {
    const preview = plan(a, 200, s.world, i, true)
    assert.ok(preview.change > 0)
    assert.equal(preview.budget, 160)
  }
})
