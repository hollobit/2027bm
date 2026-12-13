import { foundation } from './foundation.js'
// A district tracks the share of eligible residents each service reaches.
// The values are fictional and independent of account balances or net worth.
export const services = [
  ['AI 접근권', '무료 AI 이용권', 'phone', '형편과 관계없이 학습·업무용 AI를 쓸 수 있는 주민', [0, 2]],
  ['소득 보장', '시민 배당', 'coin', '자동화 수익을 생활비로 돌려받는 주민', [3, 5]],
  ['일자리 전환', '전환 교육', 'book', '직무가 바뀌었을 때 재교육을 받을 수 있는 주민', [3, 5]],
  [
    '안전·권리',
    'AI 이의신청 센터',
    'shield',
    '자동 결정에 이의를 제기하고 사람의 검토를 받을 수 있는 주민',
    [1],
  ],
  ['에너지 복지', '공공 전력망', 'bolt', '정전과 요금 급등에도 필수 전력을 공급받는 주민', [4]],
  ['복원력', '지역 복구센터', 'heart', '사고 후 대체 서비스를 가동해 중단 피해를 줄이는 능력', [1, 2, 4]],
  ['AX 생산성', 'AI 업무 혁신', 'brain', 'AI로 같은 100시간에 재작업 없이 더 처리한 업무의 비율', [0, 3]],
]
export function district() {
  return {
    coverage: [38, 32, 44, 48, 40, 35, 24],
    spent: 0,
    counts: [0, 0, 0, 0, 0, 0, 0],
    policy: -1,
    extra: false,
    outage: [0, 0, 0, 0, 0, 0, 0],
    restored: 0,
    unserved: 0,
    monthsDown: 0,
  }
}
// Each interval has 100 worker-hours and a fixed operating budget.
// Count only completed, correct tasks, relative to 100 without AI.
export function productivity(city) {
  const quality = city.coverage[3],
    training = city.coverage[2],
    access = city.coverage[0]
  const processed = 100 + Math.round(city.coverage[6] * (0.65 + training / 400 + access / 500))
  const rework = Math.round(((processed - 100) * (100 - quality)) / 250)
  const completed = processed - rework
  return { processed, rework, completed, gain: limit(completed - 100) }
}
export function served(city) {
  const result = city.coverage.map((n, i) => Math.max(0, n - city.outage[i]))
  result[6] = productivity(city).gain
  return result
}
export const recoveryRate = (city) =>
  Math.min(100, 15 + Math.floor(city.coverage[5] * 0.7 + productivity(city).gain * 0.15))
export function recoveryMonths(city) {
  let pending = Math.max(...city.outage),
    months = 0
  while (pending > 0) {
    pending -= Math.ceil((pending * recoveryRate(city)) / 100)
    months++
  }
  return months
}
export const penalty = (city) => Math.min(15, city.unserved / 100)
export function recover(city) {
  const rate = recoveryRate(city)
  let restored = 0
  city.outage = city.outage.map((n) => {
    const repair = Math.ceil((n * rate) / 100)
    restored += repair
    return n - repair
  })
  city.restored += restored
  return restored
}
export function incident(s) {
  const month = 1 + ((s.turn - 1) % 12)
  if (month !== 3 && month !== 9) return null
  const hack = ((s.seed + Math.floor((s.turn - 1) / 12)) % 2 === 0) === (month === 3)
  const choices = [
    {
      label: '긴급 복구팀을 투입한다',
      delta: { safety: 6 },
      detail: '서비스 피해 70% 감소 · 안전 +6',
      cost: 90,
      bonus: 0,
      loss: 0.3,
    },
    {
      label: '피해 주민에게 임시 지원금을 지급한다',
      delta: { trust: 9 },
      detail: '서비스 피해 40% 감소 · 신뢰 +9',
      cost: 55,
      bonus: 0,
      loss: 0.6,
    },
    {
      label: '현황을 공개하고 순차 복구한다',
      delta: { trust: 1 },
      detail: '기본 피해 적용 · 신뢰 +1',
      cost: 0,
      bonus: 0,
      loss: 1,
    },
  ]
  return {
    tier: 4,
    sector: hack ? 1 : 0,
    affected: hack ? 1 : 0,
    choices,
    title: hack ? 'AI 해킹 · 시민 배당 중단' : 'AI 안전 사고 · 복지 신청 오판',
    text: hack
      ? '공공 AI 계정이 탈취돼 시민 배당이 중단됐습니다. 주민들이 지원 창구에 모이고 있습니다.'
      : '복지 AI가 정당한 이용권 신청까지 거절했습니다. 재심을 기다리는 가구에 AI 서비스가 끊겼습니다.',
    changes: hack ? [-5, 10, -3, -8, 0, -3] : [-9, 7, 0, -5, 0, -2],
  }
}
export function damage(p, e, ratio = 1) {
  if (e?.affected === undefined) return 0
  const base = Math.max(4, 26 - Math.floor(p.weights[1] / 6) - Math.floor(p.city.coverage[3] / 6))
  return Math.min(served(p.city)[e.affected], Math.round(base * ratio))
}
const limit = (n) => Math.min(100, Math.max(0, n))
const total = (values) => values.reduce((a, b) => a + b, 0)
export function civicScore(p, mode) {
  const c = served(p.city)
  const base = (0.7 * total(c)) / c.length + 0.3 * Math.min(...c)
  const points = limit((mode === 'world' ? base * 0.8 + total(p.relations) / 2 : base) - penalty(p.city))
  return Math.round(points * 10) / 10
}
export function plan(p, profit, w, choice = p.city.policy, extra = p.city.extra) {
  const city = p.city
  const current = served(city)
  const i = choice < 0 ? current.indexOf(Math.min(...current)) : choice
  const grant = Math.min(100, Math.floor(Math.max(0, profit) * 0.3))
  const contribution = extra && p.life?.cash >= 40 ? 40 : 0
  const budget = 60 + grant + contribution
  const alignment = total(services[i][4].map((j) => p.weights[j]))
  const civicSkill = p.life
    ? [
        p.life.skill,
        p.life.trust,
        p.life.skill,
        p.life.trust,
        p.life.happiness,
        p.life.skill,
        p.life.skill,
      ][i]
    : 60
  const models = foundation(p)
  const modelSupport = models ? (i === 0 ? models.access : i === 6 ? models.innovation : 0) : 0
  const boost = Math.floor(alignment / 25) + Math.floor(civicSkill / 35) + modelSupport
  const coverage = city.coverage.map((n, j) => {
    const strain = [w.tech < 35, w.jobs >= 35, w.jobs >= 40, w.safety < 45, w.power >= 50, false, false][
      j
    ]
    const upkeep = n >= 85 ? 2 : n >= 65 ? 1 : 0
    const growth =
      i === j
        ? Math.round(((budget / 6) * (1 + (i === 6 ? 0 : current[6] / 200)) + boost) * (1 - n / 145))
        : 0
    return limit(n + growth - Number(strain) - upkeep)
  })
  return {
    i,
    budget,
    grant,
    contribution,
    coverage,
    modelSupport,
    change: coverage[i] - city.coverage[i],
  }
}
export function fund(p, profit, w) {
  const r = plan(p, profit, w)
  if (r.contribution) p.life.cash -= r.contribution
  // Monthly snapshot, with 1,000 eligible residents per service.
  const down = total(p.city.outage)
  p.city.unserved += down * 10
  if (down) p.city.monthsDown++
  p.city.spent += r.budget
  p.city.coverage = r.coverage
  p.city.counts[r.i]++
  p.city.policy = -1
  p.city.extra = false
  return r
}
export function publicRank(s, finance) {
  const people = [...s.players, ...s.bots]
  const rows = finance
    .map((r) => {
      const p = people[r.index],
        c = served(p.city)
      return {
        ...r,
        score: civicScore(p, s.mode),
        weak: c.indexOf(Math.min(...c)),
        floor: Math.min(...c),
      }
    })
    .sort((a, b) => b.score - a.score || a.index - b.index)
  let place = 1
  return rows.map((r, i) => {
    if (i && r.score !== rows[i - 1].score) place = i + 1
    return { ...r, place }
  })
}
export function civicEnding(p, s) {
  const score = civicScore(p, s.mode)
  const c = served(p.city)
  if (s.lost) return ['멈춰 버린 미래섬', '세계 안전과 신뢰를 회복할 때까지 공동 서비스가 중단됐습니다.']
  const low = c.indexOf(Math.min(...c))
  const strong = c.indexOf(Math.max(...c))
  const title =
    Math.min(...c) >= 75
      ? '누구도 뒤처지지 않는 섬'
      : score >= 60
        ? '함께 성장하는 AI 기본사회'
        : score >= 50
          ? '변화를 시작한 도시'
          : '여전히 남은 격차'
  return [
    title,
    services[strong][0] +
      ' 지표는 ' +
      c[strong] +
      '%입니다. ' +
      (c[low] === 100
        ? '일곱 분야가 모두에게 열렸습니다.'
        : '다음 과제는 ' + services[low][0] + '입니다. 현재 ' + c[low] + '%입니다.'),
  ]
}
