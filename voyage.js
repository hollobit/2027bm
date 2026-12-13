import { start, roll, choose, choices } from './year.js'
import { sectors, trade, openMarket, quarter, validMarket } from './exchange.js'
import { createWorld, evolve, rivals, countries, homeEffects, partnerSectors } from './universe.js'
import { roles, benefit, ending } from './origins.js'
import { check, options } from './season.js'
import { modes } from './embark.js'
import { foundation, advanceResearch, researchLimit } from './foundation.js'
import {
  district,
  fund,
  civicScore,
  services,
  incident,
  damage,
  recover,
  served,
  productivity,
} from './society.js'

export const cards = [
  ['운명의 주사위', 'dice', '이번 달 원하는 칸 수를 골라 이동합니다.'],
  ['미래 예측', 'bulb', '주사위를 굴리기 전 이번 달 시장 사건을 미리 봅니다.'],
  ['AI 보험', 'shield', '이번 달 투자 손실과 사고 대응의 불이익을 모두 막습니다.'],
  ['유니콘 투자', 'gem', '이번 달 선택한 분야의 양수 수익률을 두 배로 계산합니다.'],
  ['전력 확보권', 'bolt', '전력 부족이나 에너지 위기가 발생한 달의 모든 분야 손실을 막습니다.'],
  ['국제 협력권', 'globe', '해당 지역의 우호도를 비용과 경쟁국 불이익 없이 2 올립니다.'],
  ['기술 혁신권', 'chip', '선택한 산업의 시설을 한 단계 즉시 성장시킵니다.'],
  ['긴급 자금 조달', 'coin', '투자 계좌에 150만 원을 유치합니다.'],
  ['포트폴리오 교체', 'briefcase', '시장 소식을 본 뒤 이번 달 투자 비중을 한 번 다시 정합니다.'],
]
export const deals = [
  ['공동 연구', '연구비 70만 원을 내고 역량 +8, 세계 안전 +4, 상대 수익률 +1%p', 70],
  ['지분 인수', '120만 원으로 지분을 사고 이번 달 상대의 양수 수익률 중 30%를 받습니다.', 120],
  ['기술 라이선스', '상대에게 기술을 빌려주고 생활비 80만 원을 받습니다. 상대 수익률 +2%p', 0],
  ['경쟁 입찰', '50만 원을 냅니다. 이번 달 상대보다 수익률이 높으면 +7%p, 동률 이하면 상대 +4%p', 50],
  [
    '전략적 동맹',
    '둘의 수익률을 평균한 뒤 각각 +1%p를 받습니다. 이달 이후에도 유지되며 결별할 수 있어요.',
    0,
  ],
  ['경쟁사 구제', '지원금 100만 원을 냅니다. 상대 수익률 +3%p, 신뢰 +12, 세계 신뢰 +6', 100],
]
const sum = (a) => a.reduce((s, n) => s + n, 0)
const clip = (n, max = 100) => Math.min(max, Math.max(0, n))
const round = (n) => Math.round(n * 100) / 100
const mix = (w, r) => sum(w.map((n, i) => (n * r[i]) / 100))
const array = (n, x = 0) => Array(n).fill(x)
export const active = (s) => s.players[s.seat]
export const month = (s) => 1 + ((s.turn - 1) % 12)
export const year = (s) => 2027 + Math.floor((s.turn - 1) / 12)
export const bulletin = (s) =>
  ['ready', 'alert'].includes(s.phase) ? quarter(s.deck) : (s.log.at(-1)?.world ?? quarter(s.deck))
export const playerName = (s, i) => (s.players.length > 1 ? 'P' + (i + 1) : '나')
function adjust(target, delta) {
  for (const [k, v] of Object.entries(delta))
    target[k] = k === 'cash' ? Math.max(0, target[k] + v) : clip(target[k] + v)
}
function drawCard(s, p) {
  const pool = cards.map((_, i) => i).filter((i) => !p.cards.includes(i))
  if (p.cards.length < 3)
    p.cards.push(pool[(s.seed + s.turn * 13 + p.role * 3 + p.draws++) % pool.length])
}
export function assignHome(p, i) {
  if (!countries[i] || p.home !== undefined) return false
  p.home = i
  p.research = 0
  p.relations[i] = 2
  return true
}
export function homeGoal(p) {
  const c = countries[p.home]
  return (
    !!c && p.levels[c.sector] >= 2 && p.levels[partnerSectors[p.home]] >= 1 && p.relations[p.home] >= 3
  )
}
export function newRun(
  mode = 'speed',
  ids = [Math.floor(Math.random() * roles.length)],
  seed = openMarket().seed,
  homes = [],
) {
  const s = {
    mode,
    seed,
    turn: 1,
    seat: 0,
    phase: 'ready',
    world: createWorld(),
    deck: { ...openMarket(), seed },
    log: [],
    bots: sectors.map((_, i) => ({
      balance: 1000,
      relations: array(8),
      weights: array(6).map((_, j) => (i === j ? 100 : 0)),
      reason: '첫 시장 분석 중',
    })),
    players: [],
  }
  for (const role of ids) {
    const { cash, skill, happiness, trust } = roles[role]
    const p = {
      role,
      life: { ...start(), cash, skill, happiness, trust },
      balance: 1000,
      baseline: 1000,
      lowest: 1000,
      relations: array(8),
      levels: array(6),
      xp: array(6),
      weights: array(6, 100 / 6),
      cards: [],
      draws: 0,
      used: {},
      helped: 0,
      deals: 0,
      alliance: null,
    }
    assignHome(p, homes[s.players.length])
    drawCard(s, p)
    drawCard(s, p)
    s.players.push(p)
  }
  if (homes.length) s.bots.forEach((b, i) => assignHome(b, [0, 4, 2, 7, 6, 3][i]))
  for (const h of [...s.players, ...s.bots]) h.city = district()
  return s
}
// Carry over previously saved months without recalculating their outcomes.
export function upgrade(old) {
  if (!check(old)) return null
  const s = newRun('speed', [0], old.market.seed),
    p = active(s)
  s.deck = old.market
  s.turn = old.life.month
  s.phase = old.step
  p.life = old.life
  p.weights = old.market.weights
  s.log = old.market.history.map((r, i) => {
    const prev = p.balance
    p.balance = r.balances[0]
    p.lowest = Math.min(p.lowest, p.balance)
    p.baseline = round(
      p.baseline *
        (1 +
          mix(
            r.weights,
            r.changes.map((x, j) => x - r.world.changes[j]),
          ) /
            100),
    )
    s.bots.forEach((b, j) => (b.balance = r.balances[j + 1]))
    return {
      ...r,
      turn: i + 1,
      chain: [],
      reports: [
        {
          weights: r.weights,
          profit: round(p.balance - prev),
          note: '이전 대회 기록',
          answer: r.responses[old.responses[i]]?.label,
          action: old.life.history.find((x) => x.month === i + 1 && !x.text.includes('도착 ·'))?.text,
        },
      ],
    }
  })
  return s
}
export function validRun(s) {
  try {
    const weights = (w) =>
      w.length === 6 && w.every((x) => Number.isFinite(x) && x >= 0) && Math.abs(sum(w) - 100) < 1e-6
    const pending = ['ready', 'alert'].includes(s.phase)
    if (!pending && s.phase !== 'end' && s.log.at(-1)?.turn !== s.turn) return false
    if (pending && s.deck.history.length !== month(s) - 1) return false
    if (s.phase === 'end' && !s.log.length) return false
    if (s.phase === 'alert' && (!s.pending?.event || s.pending.event.choices?.length !== 3)) return false
    const validAccount = (p) =>
      p.city.coverage.length === services.length &&
      p.city.outage.length === services.length &&
      p.city.outage.every((n) => Number.isInteger(n) && n >= 0 && n <= 100) &&
      Number.isFinite(p.city.unserved) &&
      p.city.coverage.every((x) => Number.isInteger(x) && x >= 0 && x <= 100) &&
      p.city.counts.length === services.length &&
      Number.isInteger(p.city.policy) &&
      p.city.policy >= -1 &&
      p.city.policy < services.length &&
      (p.home === undefined || (Number.isInteger(p.home) && countries[p.home])) &&
      (p.research === undefined ||
        (Number.isInteger(p.research) && p.research >= 0 && p.research <= researchLimit)) &&
      weights(p.weights) &&
      Number.isFinite(p.balance) &&
      p.relations.length === 8 &&
      p.relations.every((n) => Number.isInteger(n) && n >= 0 && n <= 5)
    return (
      Object.hasOwn(modes, s.mode) &&
      Number.isInteger(s.turn) &&
      s.turn > 0 &&
      Number.isInteger(s.seat) &&
      !!active(s) &&
      ['ready', 'alert', 'news', 'choice', 'episode', 'end'].includes(s.phase) &&
      validMarket(s.deck) &&
      s.players.length <= 6 &&
      s.bots.length === 6 &&
      Object.keys(createWorld()).every((k) => Number.isFinite(s.world[k])) &&
      s.bots.every(validAccount) &&
      s.players.every(
        (p) =>
          roles[p.role] &&
          validAccount(p) &&
          Number.isFinite(p.baseline) &&
          p.used &&
          p.xp.length === 6 &&
          p.levels.length === 6 &&
          p.cards.length <= 3 &&
          p.cards.every((c) => cards[c]) &&
          p.life.pos >= 0 &&
          p.life.pos < 24 &&
          p.life.owned.every((i) => Number.isInteger(i) && i >= 0 && i < 24) &&
          ['cash', 'happiness', 'trust', 'skill'].every((k) => Number.isFinite(p.life[k])) &&
          Array.isArray(p.life.history),
      ) &&
      s.log.every(
        (r) => r.reports.length === s.players.length && r.balances.length === s.players.length + 6,
      )
    )
  } catch {
    return false
  }
}
export function standings(s, world = s.mode === 'world') {
  const people = [...s.players, ...s.bots]
  const rows = people.map((p, i) => {
    const j = i - s.players.length,
      h = j < 0,
      sector = sectors[j]
    return {
      index: i,
      human: h,
      mine: i === s.seat,
      name: h ? playerName(s, i) : sector.rival,
      icon: h ? roles[p.role].icon : sector.icon,
      strategy:
        (p.home === undefined ? '' : countries[p.home].flag + ' ' + countries[p.home].name + ' · ') +
        (h ? roles[p.role].name : p.reason),
      weights: p.weights,
      color: h ? ['#de3566', '#1658cb', '#378936', '#a15342', '#6332ad', '#cd8611'][i] : sector.color,
      balance: p.balance,
      gain: round((p.balance - 1000) / 10),
      influence: sum(p.relations),
    }
  })
  const compare = (a, b) => (world ? b.influence - a.influence : 0) || b.balance - a.balance
  rows.sort(compare)
  let place = 1
  rows.forEach((r, i) => {
    if (i && compare(rows[i - 1], r)) place = i + 1
    r.place = place
  })
  return rows
}
export function offer(s) {
  const p = active(s),
    id = (s.seed + s.turn - 1 + p.role) % 6
  return { id, bot: (s.turn + Math.floor(s.seed / 13) + p.role * 3) % 6, terms: deals[id] }
}
export function accept(s) {
  const p = active(s),
    { id, bot, terms } = offer(s)
  if (s.phase !== 'ready' || p.used.deal || p.life.cash < terms[2]) return false
  p.life.cash -= terms[2]
  p.used.deal = { id, bot }
  p.deals++
  if (id === 0) {
    adjust(p.life, { skill: 8 })
    p.helped++
  }
  if (id === 2) p.life.cash += 80
  if (id === 4) p.alliance = bot
  if (id === 5) {
    adjust(p.life, { trust: 12 })
    p.helped++
  }
  return true
}
export function envoy(s, i, free = false) {
  const p = active(s),
    c = countries[i],
    fee = s.mode === 'world' ? 35 : 60
  if (
    s.phase !== 'ready' ||
    !c ||
    p.relations[i] >= 5 ||
    (!free && (p.used.envoy !== undefined || p.life.cash < fee))
  )
    return false
  p.relations[i] = clip(p.relations[i] + (free ? 2 : 1), 5)
  if (!free) {
    p.life.cash -= fee
    p.used.envoy = i
    if (s.world.tension >= 50 || bulletin(s).kind === '경쟁')
      p.relations[c.rival] = Math.max(0, p.relations[c.rival] - 1)
  }
  return true
}
export function useCard(s, id, arg) {
  const p = active(s)
  if (
    !p.cards.includes(id) ||
    p.used.card !== undefined ||
    (id === 8 ? s.phase !== 'news' : s.phase !== 'ready')
  )
    return false
  if (id === 0 && !(Number.isInteger(arg) && arg >= 1 && arg <= 6)) return false
  if ([3, 6].includes(id) && !sectors[arg]) return false
  if (id === 5 && !envoy(s, arg, true)) return false
  if (id === 6) {
    if (p.levels[arg] >= 3) return false
    p.xp[arg] = [60, 160, 300][p.levels[arg]]
    p.levels[arg]++
  }
  if (id === 7) {
    p.balance += 150
    p.baseline += 150
  }
  if (id === 8) {
    if (
      !Array.isArray(arg) ||
      arg.length !== 6 ||
      !arg.every((x) => Number.isFinite(x) && x >= 0) ||
      Math.abs(sum(arg) - 100) > 1e-6
    )
      return false
    const row = s.log.at(-1),
      r = row.reports[s.seat]
    if (!r.personal) return false
    const change = mix(arg, r.personal) - mix(r.weights, r.personal)
    const baseChange = mix(arg, r.baseRates) - mix(r.weights, r.baseRates)
    p.balance = round(Math.max(0, p.balance + (r.before * change) / 100))
    p.baseline = round(Math.max(0, p.baseline + (r.baseBefore * baseChange) / 100))
    r.profit = round(p.balance - r.before)
    row.balances[s.seat] = p.balance
    r.weights = p.weights = [...arg]
    r.swapped = true
  }
  p.cards.splice(p.cards.indexOf(id), 1)
  p.used.card = id
  p.used.target = arg
  return true
}
export function forecastMonth(s) {
  return trade(s.deck).history.at(-1)
}
export function lock(s, die) {
  if (s.phase !== 'ready') return
  const p = active(s)
  p.life = roll(p.life, p.used.card === 0 ? p.used.target : die)
  s.seat++
  if (s.seat < s.players.length) return
  s.seat = 0
  const ai = rivals(s.world, s.log.at(-1)?.changes ?? array(6), s.turn, s.seed)
  ai.forEach((a, i) => Object.assign(s.bots[i], a))
  const humans = s.players.map((p) => p.weights),
    machines = s.bots.map((b) => b.weights)
  const aggregate = array(6).map(
    (_, i) =>
      (0.65 * sum(humans.map((w) => w[i]))) / humans.length + (0.35 * sum(machines.map((w) => w[i]))) / 6,
  )
  // This month's public services affect next month's conditions.
  const publicEffects = [
    { tech: 2 },
    { trust: 2 },
    { jobs: -3 },
    { safety: 3 },
    { power: -3 },
    { safety: 2, trust: 1 },
    { tech: 2, jobs: -1 },
  ]
  const previous = s.log.at(-1)?.reports ?? []
  const input = { ...s.world }
  for (const key of Object.keys(input)) {
    const pooled = sum(previous.map((r) => publicEffects[r.program?.i]?.[key] ?? 0))
    input[key] = clip(input[key] + Math.round(pooled / s.players.length))
  }
  const turn = evolve(input, aggregate, s.turn, s.mode, s.seed)
  s.world = turn.world
  for (const h of [...s.players, ...s.bots]) h.repaired = recover(h.city)
  const crisis = incident(s)
  if (crisis) {
    turn.event = crisis
    adjust(s.world, { trust: -7, safety: -5 })
    turn.chain.push('서비스 중단 → 시민 신뢰 −7 · AI 안전 −5')
  } else if (turn.event && [3, 4, 6].includes(turn.event.tier)) {
    const e = turn.event
    // An industry crisis interrupts a specific public service until recovery.
    e.affected = [1, 3, 0, 1, 4, 2][e.sector]
    e.choices.forEach((c, j) => {
      c.loss = [0.3, 0.6, 1][j]
    })
  }
  for (const h of s.players) {
    if (h.used.deal?.id === 0) adjust(s.world, { safety: 4 })
    if (h.used.deal?.id === 5) adjust(s.world, { trust: 6 })
  }
  s.pending = turn
  if (turn.event) s.phase = 'alert'
  else settle(s)
}
export function respond(s, index) {
  if (s.phase !== 'alert') return
  const p = active(s),
    c = s.pending.event.choices[index]
  if (!c || p.life.cash < c.cost) return
  p.life.cash -= c.cost
  p.used.response = c
  if (c.delta.safety > 0 || c.delta.trust > 0) p.helped++
  delete s.deadline
  if (++s.seat === s.players.length) {
    s.seat = 0
    for (const k of Object.keys(s.world)) {
      const delta = sum(s.players.map((h) => h.used.response.delta[k] || 0)) / s.players.length
      s.world[k] = clip(s.world[k] + Math.round(delta))
    }
    settle(s)
  }
}
function personalRates(s, p, raw, international = true) {
  const rates = [...raw]
  rates[0] += foundation(p)?.modelBonus ?? 0
  countries.forEach((c, i) => (rates[c.sector] += p.relations[i] * c.bonus))
  if (international)
    homeEffects(p.home, s.deck.history.at(-1).world.kind, s.world.tension).forEach(
      (n, i) => (rates[i] += n),
    )
  if (p.levels) p.levels.forEach((lv, i) => (rates[i] += lv * 0.5))
  if (p.used?.card === 3) {
    const i = p.used.target
    rates[i] += Math.max(0, rates[i])
  }
  if (p.used?.card === 4 && (s.world.power >= 50 || s.pending.event?.sector === 4))
    return rates.map((x) => Math.max(0, x))
  return rates
}
function settle(s) {
  const { event, changes, chain } = s.pending
  s.deck = trade(s.deck)
  const base = s.deck.history.at(-1)
  if (event?.affected !== undefined) {
    for (const h of [...s.players, ...s.bots]) {
      const loss = damage(h, event, h.used?.card === 2 ? 0 : (h.used?.response?.loss ?? 0.6))
      h.city.outage[event.affected] += loss
    }
  }
  const rates = base.changes.map((x, i) => round(x + changes[i] + (event?.changes[i] ?? 0)))
  const ai = s.bots.map((b, i) => {
    const pool = countries
      .map((c, j) => ({ j, n: b.weights[c.sector] + ((s.turn + j + i) % 3) }))
      .filter((c) => b.relations[c.j] < 5)
    if (pool.length && (s.mode === 'world' || s.turn % 3 === 0)) {
      const target = pool.sort((a, b) => b.n - a.n)[0].j
      b.relations[target]++
      if (s.world.tension >= 50 || base.world.kind === '경쟁') {
        const opp = countries[target].rival
        b.relations[opp] = Math.max(0, b.relations[opp] - 1)
      }
    }
    const returns = mix(b.weights, personalRates(s, b, rates))
    advanceResearch(b)
    return returns
  })
  const reports = s.players.map((p) => {
    const { card, deal, response } = p.used
    const before = p.balance,
      baseBefore = p.baseline,
      personal = personalRates(s, p, rates)
    const baseRates = personalRates(
      s,
      p,
      rates.map((x, i) => x - base.world.changes[i]),
      false,
    )
    const perk = benefit(p.role, {
      life: p.life,
      weights: p.weights,
      rates: personal,
      world: s.world,
      incident: base.incident || event?.affected !== undefined,
      turn: s.turn,
      relations: p.relations,
    })
    adjust(p.life, perk.delta)
    let raw = mix(p.weights, personal) + perk.bonus + (response?.bonus || 0)
    if (deal) {
      const j = deal.bot
      if (deal.id === 0) ai[j]++
      if (deal.id === 1) {
        const n = Math.max(0, ai[j]) * 0.3
        ai[j] -= n
        raw += n
      }
      if (deal.id === 2) ai[j] += 2
      if (deal.id === 3) {
        if (raw > ai[j]) raw += 7
        else ai[j] += 4
      }
      if (deal.id === 5) ai[j] += 3
    }
    if (p.alliance !== null) raw = ai[p.alliance] = (raw + ai[p.alliance]) / 2 + 1
    if (card === 2) raw = Math.max(0, raw)
    const extra = raw - mix(p.weights, personal)
    p.balance = round(Math.max(0, before * (1 + raw / 100)))
    p.baseline = round(Math.max(0, baseBefore * (1 + (mix(p.weights, baseRates) + extra) / 100)))
    const growth = []
    p.weights.forEach((w, i) => {
      p.xp[i] += w
      const level = [60, 160, 300].filter((n) => p.xp[i] + 1e-7 >= n).length
      if (level > p.levels[i]) growth.push(sectors[i].name + ' ' + level + '단계')
      p.levels[i] = level
    })
    const homeDelta = homeEffects(p.home, base.world.kind, s.world.tension)
    return {
      repaired: p.repaired,
      down: sum(p.city.outage),
      before,
      baseBefore,
      personal,
      baseRates,
      homeDelta,
      research: advanceResearch(p),
      weights: [...p.weights],
      profit: round(p.balance - before),
      growth,
      note: [
        perk.note,
        perk.bonus ? (perk.bonus > 0 ? '+' : '') + perk.bonus + '%p' : '',
        response?.label,
        deal && deals[deal.id][0],
        card !== undefined && cards[card][0],
      ]
        .filter(Boolean)
        .join(' · '),
    }
  })
  s.bots.forEach((b, i) => {
    const before = b.balance
    b.balance = round(Math.max(0, b.balance * (1 + ai[i] / 100)))
    // Rivals alternate between their specialist service and closing the largest gap.
    if ((s.turn + i) % 3 === 0) b.city.policy = [0, 3, 0, 2, 4, 1][i]
    fund(b, b.balance - before, s.world)
  })
  s.log.push({
    ...base,
    turn: s.turn,
    changes: rates,
    chain,
    event: event?.title,
    reports,
    balances: [...s.players, ...s.bots].map((p) => p.balance),
  })
  if (s.log.length > 120) s.log.shift()
  delete s.pending
  s.phase = 'news'
}
export function choicesFor(s) {
  const p = active(s)
  if (s.phase === 'choice') return choices(p.life)
  if (s.phase === 'episode')
    return roles[p.role].episode.choices.map((o) => ({
      ...o,
      disabled: p.life.cash + (o.delta.cash || 0) < 0,
    }))
  const list = options({ step: s.phase, life: p.life, market: { history: s.log } })
  if (p.used.card === 2)
    for (const opt of list) {
      opt.delta = Object.fromEntries(Object.entries(opt.delta).filter(([, v]) => v > 0))
      opt.disabled = false
    }
  return list
}
export function pick(s, id) {
  const p = active(s),
    row = s.log.at(-1),
    report = row.reports[s.seat]
  const opt = choicesFor(s)[id]
  if (s.phase === 'news' && (!row.incident || (opt && !opt.disabled))) {
    if (opt?.delta.cash < 0 && p.life.cash + opt.delta.cash < 40) p.city.extra = false
    report.program = fund(p, report.profit, s.world)
    report.ax = productivity(p.city)
    report.publicScore = civicScore(p, s.mode)
    report.programName = services[report.program.i][1]
  }
  if (s.phase === 'news' && !row.incident) s.phase = 'choice'
  else if (!opt || opt.disabled) return
  else if (s.phase === 'news') {
    adjust(p.life, opt.delta)
    report.answer = opt.label
    s.phase = 'choice'
  } else if (s.phase === 'choice') {
    p.life = choose(p.life, id)
    report.action = p.life.history[0].text
    if (s.turn === 6) {
      s.phase = 'episode'
      return
    }
  } else if (s.phase === 'episode') {
    adjust(p.life, opt.delta)
    report.episode = opt.label
  } else return
  if (s.phase === 'choice' && !report.action) return
  p.lowest = Math.min(p.lowest, p.balance)
  if (++s.seat < s.players.length) {
    s.phase = 'news'
    return
  }
  s.seat = 0
  const finished = s.mode !== 'endless' && s.turn >= modes[s.mode].months
  s.lost =
    s.world.safety <= 0 ||
    s.world.trust <= 0 ||
    (finished && s.mode === 'coop' && (s.world.safety < 50 || s.world.trust < 50))
  if (finished || s.lost) {
    s.phase = 'end'
    return
  }
  s.turn++
  s.phase = 'ready'
  if (month(s) === 1) s.deck = { ...openMarket(), seed: (s.deck.seed + 0x9e3779b9) >>> 0 }
  for (const h of s.players) {
    if (month(s) === 1) h.life = { ...h.life, history: [], phase: 'ready', month: 1 }
    h.used = {}
    if (s.turn % 2 === 1) drawCard(s, h)
  }
}
export function epilogues(s) {
  const rows = standings(s, false)
  return s.players.map((p, i) => {
    const result = ending(p, s.world, rows.find((r) => r.index === i).place, !!s.lost)
    if (homeGoal(p)) result.badges.push(countries[p.home].name + ' 산업 대사')
    if (Math.min(...served(p.city)) >= 65) result.badges.push('보편적 기본서비스')
    if (p.city.counts.every((n) => n > 0)) result.badges.push('일곱 가지 약속')
    return result
  })
}
