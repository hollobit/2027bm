import { start, roll, choices, choose, valid } from './year.js'
import { openMarket, trade, validMarket, sectors } from './exchange.js'
export function begin() {
  return { life: start(), market: openMarket(), step: 'ready', responses: [] }
}
export function check(s) {
  if (!s || !valid(s.life) || !validMarket(s.market) || !Array.isArray(s.responses)) return false
  const { life, market, step, responses } = s
  const n = market.history.length
  if (n !== life.month - Number(life.phase === 'ready')) return false
  if (life.phase === 'choice' ? !['news', 'choice'].includes(step) : step !== life.phase) return false
  if (responses.length !== n - Number(step === 'news')) return false
  return responses.every((r, i) =>
    market.history[i].incident ? Number.isInteger(r) && !!market.history[i].responses[r] : r === null,
  )
}
export function advance(s, die) {
  if (s.step !== 'ready') throw Error('이번 달 선택을 완료하세요.')
  return { ...s, life: roll(s.life, die), market: trade(s.market), step: 'news' }
}
export function options(s) {
  if (s.step === 'choice') return choices(s.life)
  if (s.step !== 'news') return []
  return s.market.history.at(-1).responses.map(({ label, delta }) => {
    const actual = { ...delta }
    for (const k of ['happiness', 'skill', 'trust']) {
      if (k in delta) actual[k] = Math.max(0, Math.min(100, s.life[k] + delta[k])) - s.life[k]
    }
    return { label, delta: actual, disabled: s.life.cash + (actual.cash || 0) < 0 }
  })
}
export function decide(s, index) {
  if (s.step === 'choice') {
    const life = choose(s.life, index)
    return { ...s, life, step: life.phase }
  }
  if (s.step !== 'news') throw Error('선택할 사건이 없습니다.')
  const life = { ...s.life }
  if (s.market.history.at(-1).incident) {
    const opt = options(s)[index]
    if (!Number.isInteger(index) || !opt || opt.disabled) throw Error('유효하지 않은 대응입니다.')
    for (const [k, n] of Object.entries(opt.delta)) life[k] += n
  } else index = null
  return { ...s, life, step: 'choice', responses: [...s.responses, index] }
}

// Preserve the proportions of the other holdings while changing one weight.
export function allocate(current, i, target) {
  const rest = current.reduce((s, n, j) => (i === j ? s : s + n), 0)
  return current.map((w, j) =>
    j === i ? target : (100 - target) * (rest > 1e-9 ? w / rest : 1 / (sectors.length - 1)),
  )
}
