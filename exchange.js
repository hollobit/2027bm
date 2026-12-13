// The six sector returns on each card are fictional game mechanics, in percent.
// A forecast ID identifies the inspiration only. No real-world price feed is used.
export const sectors = [
  { name: 'AI 모델', icon: 'brain', color: '#9958db', rival: '모모' },
  { name: '보안·안전', icon: 'shield', color: '#0c9d84', rival: '단비' },
  { name: '컴퓨팅 인프라', icon: 'chip', color: '#0886a4', rival: '토리' },
  { name: '에이전트', icon: 'bulb', color: '#337cef', rival: '루미' },
  { name: '전력·에너지', icon: 'bolt', color: '#e98700', rival: '해솔' },
  { name: '휴머노이드·피지컬 AI', icon: 'robot', color: '#d75827', rival: '두리' },
]

// A personal response affects life stats only. The market shock remains
// identical for every investor, including the player who chose a response.
const incidents = {
  '06-028': [
    { label: '시연을 취소하고 참가비를 환불한다', delta: { cash: -30, trust: 6 } },
    { label: '참가자들과 실패한 동작을 기록한다', delta: { happiness: -4, skill: 7 } },
  ],
  '06-088': [
    { label: '현장 동선을 다시 설계한다', delta: { cash: -45, skill: 7, trust: 2 } },
    { label: '반복 작업만 로봇에 맡기고 직접 돕는다', delta: { happiness: -6, trust: 8 } },
  ],
  '26-025': [
    { label: '예비 전원이 있는 행사장을 빌린다', delta: { cash: -45, trust: 8 } },
    { label: '동네 사람들과 야외 공연으로 바꾼다', delta: { skill: 5, trust: 3, happiness: -4 } },
  ],
  '04-001': [
    { label: '외부 평가를 다시 의뢰한다', delta: { cash: -45, trust: 8 } },
    { label: '동료와 밤새 비교표를 고친다', delta: { happiness: -6, skill: 8 } },
  ],
  '03-014': [
    { label: '내 카드로 예약금을 먼저 낸다', delta: { cash: -35, trust: 6 } },
    { label: '여행사에 직접 전화해 일정을 바꾼다', delta: { happiness: -4, trust: 3 } },
  ],
  '23-023': [
    { label: '고객에게 배송비를 돌려준다', delta: { cash: -50, trust: 8 } },
    { label: '주문을 한 건씩 다시 받는다', delta: { happiness: -5, skill: 4, trust: 3 } },
  ],
  '21-017': [
    { label: '정정 안내와 작은 선물을 보낸다', delta: { cash: -25, trust: 6 } },
    { label: '발송 이력을 확인하고 직접 사과한다', delta: { happiness: -5, skill: 5, trust: 3 } },
  ],
  '23-015': [
    { label: '예비 발표 장비를 빌린다', delta: { cash: -30, trust: 5 } },
    { label: '화이트보드로 즉석 발표한다', delta: { skill: 8, happiness: -4 } },
  ],
  '11-004': [
    { label: '다른 팀의 서버를 한 달 빌린다', delta: { cash: -55, trust: 9 } },
    { label: '작은 장비로 돌게 코드를 고친다', delta: { happiness: -7, skill: 10 } },
  ],
  '03-013': [
    { label: '초과분을 내고 활동을 계속한다', delta: { cash: -40, happiness: 5, trust: 3 } },
    { label: '모임을 쉬고 사용 내역을 정리한다', delta: { happiness: -4, skill: 6 } },
  ],
  '08-003': [
    { label: '퇴직한 동료와 새 일감을 찾는다', delta: { happiness: -4, trust: 7 } },
    { label: '작업물을 정리해 전시회를 연다', delta: { cash: -45, skill: 6, happiness: 3 } },
  ],
  '09-011': [
    { label: '민간 강좌에 등록한다', delta: { cash: -35, skill: 7 } },
    { label: '대기자들과 주말 공부 모임을 연다', delta: { happiness: -5, skill: 4, trust: 5 } },
  ],
}

const events = [
  [
    '03-002',
    '차세대 모델 공개',
    '새 모델에 기업 주문이 몰렸어요. 기존 비서 앱은 기능을 다시 설계합니다.',
    [12, -3, 7, -2, 4, 4],
  ],
  [
    '03-006',
    '영상을 읽는 AI',
    '영상 편집 회사들이 새 모델을 도입했어요. 편집을 돕는 에이전트도 인기를 얻습니다.',
    [10, 0, 4, 8, 5, 4],
  ],
  [
    '04-001',
    'AI 성적표 정정 소동',
    '훈련용 문항이 평가에 섞여 모델 순위가 뒤집혔어요. 우리 팀의 구매 보고서도 틀렸습니다.',
    [-11, 4, -4, 1, -1, -2],
  ],
  [
    '03-009',
    '한국어 모델의 약진',
    '지역 기업들이 새 한국어 모델을 계약했어요. 일부는 별도 앱 없이 직접 씁니다.',
    [11, -3, 3, -2, 4, 2],
  ],
  [
    '10-003',
    '휴대폰 속 AI',
    '휴대폰이 직접 번역과 요약을 맡자 소형 모델 계약이 늘고 서버 사용은 줄었어요.',
    [8, 2, -7, 6, -7, 3],
  ],

  [
    '03-014',
    'AI 비서의 결제 거절',
    '결제사가 AI 비서의 신원 확인을 강화했어요. 단체 여행의 예약금 납부가 막혔습니다.',
    [-3, 15, -2, -7, -2, -1],
  ],
  [
    '22-005',
    '안전 시험을 통과하라',
    '시청이 AI 구매 조건에 안전 시험을 넣었어요. 평가 기관에 예약이 쏟아집니다.',
    [-2, 12, 1, -2, 1, -1],
  ],
  [
    '21-011',
    '동네 은행의 공동 관제',
    '작은 금융사들이 보안 점검을 함께 맡기며 창구 업무에도 AI 비서를 도입했어요.',
    [-1, 10, 0, 3, 1, 1],
  ],
  [
    '23-023',
    '내 가게가 차단됐어요',
    '자동 보안 서비스가 정상 주문까지 잘못 막았어요. 보안 업체는 고객 보상에 나섭니다.',
    [1, -12, 3, 4, 0, 1],
  ],
  [
    '21-017',
    '승인 없이 움직인 비서',
    '시범 운영 중인 AI가 미완성 초대장을 보냈어요. 외부 점검 수요가 늘었습니다.',
    [-4, 12, -4, -9, -2, -3],
  ],

  [
    '11-011',
    '고성능 메모리 주문 폭주',
    'AI 서버용 메모리 계약이 늘고 반도체 공장이 증설에 나섰어요.',
    [2, -2, 16, 1, 6, 3],
  ],
  [
    '23-015',
    '구름 너머로 사라진 파일',
    '클라우드 장애로 발표 자료를 열 수 없어요. 서버 회사는 복구 작업에 들어갔습니다.',
    [-5, -1, -14, -2, -4, -5],
  ],
  [
    '11-015',
    '클라우드 증설 경쟁',
    '대형 클라우드 회사들이 설비 투자를 늘렸어요. 연산 자원을 기다리던 AI 회사도 숨통이 트입니다.',
    [5, 1, 15, 4, 7, 4],
  ],
  [
    '11-004',
    '메모리 품귀로 납품 지연',
    '메모리 공급이 달리자 부품 가격이 올랐어요. 우리 팀도 새 서버를 제때 못 받습니다.',
    [-2, 1, 10, -2, -2, -6],
  ],
  [
    '03-013',
    'AI 사용료 고지서',
    '사용량 과금으로 바뀐 첫 달, 동아리 예산을 넘겼어요. 서버 회사 매출은 늘었습니다.',
    [-6, -2, 8, -4, 4, -2],
  ],

  [
    '03-016',
    '앱을 넘나드는 비서',
    '여러 앱의 연결 방식이 통일됐어요. 한 번에 기차표와 숙소를 예약하는 비서가 인기입니다.',
    [-3, 1, 1, 15, 2, 3],
  ],
  [
    '08-001',
    '팀원마다 AI 비서 한 명',
    '직원들이 직접 AI 비서를 지휘해 일을 나눴어요. 사무실마다 비서 구독이 늘었습니다.',
    [2, -3, 0, 17, 2, 3],
  ],
  [
    '08-003',
    '시범 사업 구조조정',
    '비용을 못 줄인 시범 사업이 문을 닫았어요. 내 외주 계약도 중간에 끊겼습니다.',
    [-5, -6, -6, -14, -5, -5],
  ],
  [
    '10-004',
    '휴대폰 앱에 열린 기회',
    '휴대폰 안에서 바로 일하는 앱이 늘었어요. 작은 회사도 비서 서비스를 내놓습니다.',
    [3, -3, 0, 14, -1, 1],
  ],
  [
    '09-011',
    '수강 신청 대란',
    'AI 비서의 대리 신청이 폭주했어요. 내 신청은 접수되지 않았고, 시청은 서버를 늘립니다.',
    [2, -1, 3, -5, 2, 0],
  ],

  [
    '11-022',
    '변압기 수출 호황',
    '국내 전력 장비 회사가 해외 주문을 따냈어요. 서버 회사는 장비 납품을 더 기다려야 합니다.',
    [-1, 1, -5, 0, 14, -3],
  ],
  [
    '11-024',
    '발전소의 장기 전력 계약',
    '발전소가 데이터센터에 장기간 전기를 공급하게 됐어요. 안정적인 전력 덕에 모델 훈련도 늘었습니다.',
    [4, 0, 3, 1, 13, 2],
  ],
  [
    '26-025',
    '공연 직전의 정전',
    '대규모 정전으로 동네 공연장이 멈췄어요. 전력 회사와 서버 업체 모두 복구 비용을 부담합니다.',
    [-2, 2, -6, -3, -13, -6],
  ],
  [
    '11-025',
    '전력망 연결 지연',
    '전력망 연결이 늦어져 새 발전소가 전기를 팔지 못해요. 기업들은 소형 모델을 더 찾습니다.',
    [6, -1, -3, 1, -5, -1],
  ],

  [
    '06-035',
    '물류센터의 로봇 100대 계약',
    '시범 운영을 마친 물류센터가 휴머노이드 100대를 상시 투입해요. 충전 설비와 작업 배정 시스템도 주문했어요.',
    [0, 1, 1, 3, 3, 17],
  ],
  [
    '06-038',
    '연구실에 도착한 휴머노이드',
    '정부가 대학과 연구소에 보급할 국산 휴머노이드를 주문했어요. 로봇 훈련용 모델과 서버 주문도 늘었어요.',
    [2, 0, 2, 0, 1, 13],
  ],
  [
    '06-028',
    '낯선 주방에서 멈춘 로봇',
    '우리 동네 가사 로봇 시연에서 찬장 위치가 바뀌자 로봇이 정리를 끝내지 못했어요. 예약 취소가 이어집니다.',
    [-3, 2, 0, -1, 0, -14],
  ],
  [
    '06-088',
    '휴머노이드 현장 배치 연기',
    '매장 진열이 매일 달라져 로봇이 주문을 잘못 집었어요. 우리 팀은 도입을 미루고 작업 방식을 다시 짭니다.',
    [1, 1, -1, 0, -1, -8],
  ],
].map(([code, title, text, changes]) => {
  const id = 'F27-' + code
  return {
    title,
    text,
    id,
    incident: !!incidents[code],
    responses: incidents[code] ?? [],
    url: 'https://hollobit.github.io/AI2027/forecasts/' + id + '.html',
    changes,
  }
})

// The announcement is known before choosing weights. Each modifier is a
// percentage-point adjustment per month, shared by all seven portfolios.
const worldCards = [
  [
    '협력',
    '18-002',
    '한·일 AI 안전 공동 평가',
    '한·일 연구소가 같은 시험으로 AI를 평가해 검증 수요가 늘고 비서 앱의 해외 출시가 빨라져요.',
    [0, 2, 0, 1, 0, 1],
  ],
  [
    '협력',
    '18-006',
    '한·사우디 전력망 협력',
    '한국과 사우디가 AI 단지에 전력 설비와 서버를 함께 공급해요.',
    [0, 0, 1, 0, 2, 0],
  ],
  [
    '협력',
    '18-001',
    '한·미 AI 공동 수출',
    '양국 기업이 한국어 모델과 미국산 서버를 묶어 해외에 수출해요.',
    [2, 0, 1, 0, 0, 1],
  ],
  [
    '협력',
    '18-007',
    '한·싱가포르 인증 협력',
    '서로의 시험 결과를 인정해 에이전트가 두 시장에서 동시에 출시돼요.',
    [0, 1, 0, 2, 0, 1],
  ],
  [
    '경쟁',
    '16-002',
    '미·중 AI 칩 경쟁',
    '칩 공급이 줄어 서버 구축이 늦어져요. 전력 절약형 설비를 찾는 회사가 늘어요.',
    [-1, 0, -2, 0, 1, -1],
  ],
  [
    '경쟁',
    '17-003',
    '미·중 공공 AI 시장 경쟁',
    '공공기관이 해외 모델 도입을 제한해 비서 앱 계약이 줄고 안전 심사가 늘어요.',
    [-1, 1, 0, -2, 0, -1],
  ],
  [
    '경쟁',
    '17-019',
    '중국의 모델 공개 제한',
    '새 모델의 공개가 늦어지자 대체 모델을 찾는 주문이 늘고 앱 출시가 미뤄져요.',
    [1, -1, 0, -2, 0, -1],
  ],
  [
    '경쟁',
    '17-009',
    '동남아 서버 공급 경쟁',
    '미국산 서버 공급이 늦어져 동남아에서 전력 계약이 밀려요. 대신 소형 모델 주문이 늘어요.',
    [1, 0, -1, 0, -2, -1],
  ],
].map(([kind, code, title, text, changes]) => {
  const id = 'F27-' + code
  return {
    kind,
    title,
    text: '가상 시나리오 · ' + text,
    id,
    url: 'https://hollobit.github.io/AI2027/forecasts/' + id + '.html',
    changes,
  }
})

/** Announce the upcoming quarter, or keep Q4 visible in the final report. */
export function quarter(market) {
  // Separate stream from the monthly event deck. Draw two of each kind,
  // then shuffle their order. Only the current announcement is exposed.
  let seed = market.seed ^ 0xa97b8cf1
  function shuffle(cards) {
    for (let i = cards.length - 1; i > 0; --i) {
      seed = (Math.imul(1664525, seed) + 1013904223) >>> 0
      const j = Math.floor((seed / 2 ** 32) * (i + 1))
      ;[cards[i], cards[j]] = [cards[j], cards[i]]
    }
    return cards
  }
  const year = ['협력', '경쟁'].flatMap((kind) =>
    shuffle(worldCards.filter((c) => c.kind === kind)).slice(0, 2),
  )
  const card = shuffle(year)[Math.min(3, Math.floor(market.history.length / 3))]
  return { ...card, changes: [...card.changes] }
}

const round = (n) => Math.round(n * 100) / 100
const equal = (a, b) => Array.isArray(a) && a.length === b.length && b.every((v, i) => v === a[i])
const allocation = (a) =>
  Array.isArray(a) &&
  a.length === sectors.length &&
  Array.from(a).every((n) => Number.isFinite(n) && n >= 0 && n <= 100) &&
  Math.abs(a.reduce((s, n) => s + n, 0) - 100) < 1e-8

// Save a seed so reloading cannot reroll this month's shared market event.
export function openMarket() {
  return {
    seed: Math.floor(Math.random() * 2 ** 32),
    weights: sectors.map(() => 100 / sectors.length),
    history: [],
  }
}

function draw(seed, month) {
  const deck = [...events]
  let count = 0,
    hasRobot = false
  for (let i = 0; i <= month; i++) {
    seed = (Math.imul(1664525, seed) + 1013904223) >>> 0
    // Reserve at least three and at most seven incident slots in a year.
    // Chapter 6 has both incident and non-incident cards. If none have
    // appeared after 11 turns, either quota can still be met in December.
    const eligible = deck
      .slice(i)
      .filter(
        (e) =>
          (e.incident ? count < 7 : i - count < 9) && (i < 11 || hasRobot || e.id.startsWith('F27-06-')),
      )
    const next = eligible[Math.floor((seed / 2 ** 32) * eligible.length)]
    count += Number(next.incident)
    hasRobot ||= next.id.startsWith('F27-06-')
    const j = deck.indexOf(next)
    ;[deck[i], deck[j]] = [deck[j], deck[i]]
  }
  return deck[month]
}

const balancesOf = (market) => market.history.at(-1)?.balances ?? Array(sectors.length + 1).fill(1000)
const weighted = (changes, weights) => changes.reduce((sum, rate, i) => sum + rate * weights[i], 0) / 100

/** Player's current balance minus the same trades without international
 * events, in 만원. Compound and round each month as in the live market. */
export function worldImpact(market) {
  const baseline = market.history.reduce((balance, row) => {
    const baseRates = row.changes.map((rate, i) => rate - row.world.changes[i])
    return round((balance * (100 + weighted(baseRates, row.weights))) / 100)
  }, 1000)
  return round(balancesOf(market)[0] - baseline)
}

function settle(market, weights) {
  const event = draw(market.seed, market.history.length)
  const world = quarter(market)
  const changes = event.changes.map((rate, i) => rate + world.changes[i])
  const mix = weighted(changes, weights)
  const rates = [mix, ...changes]
  const balances = balancesOf(market).map((b, i) => round((b * (100 + rates[i])) / 100))
  const responses = event.responses.map((r) => ({ label: r.label, delta: { ...r.delta } }))
  return { ...event, responses, world, changes, weights: [...weights], balances }
}

export function validMarket(m) {
  if (
    !m ||
    !Number.isInteger(m.seed) ||
    m.seed < 0 ||
    m.seed >= 2 ** 32 ||
    !allocation(m.weights) ||
    !Array.isArray(m.history) ||
    m.history.length > 12
  )
    return false
  const replay = { seed: m.seed, history: [] }
  for (const row of m.history) {
    if (!row || !allocation(row.weights)) return false
    const expected = settle(replay, row.weights)
    if (
      !['id', 'title', 'text', 'url', 'incident'].every((key) => row[key] === expected[key]) ||
      !row.world ||
      !['kind', 'id', 'title', 'text', 'url'].every((key) => row.world[key] === expected.world[key]) ||
      !equal(row.world.changes, expected.world.changes) ||
      JSON.stringify(row.responses) !== JSON.stringify(expected.responses) ||
      !equal(row.changes, expected.changes) ||
      !equal(row.balances, expected.balances)
    )
      return false
    replay.history.push(expected)
  }
  return true
}

export function trade(market, weights = market.weights) {
  if (!validMarket(market)) throw Error('투자 기록이 올바르지 않습니다.')
  if (market.history.length === 12) throw Error('12월 결산이 끝났습니다.')
  if (!allocation(weights)) throw RangeError('여섯 분야의 투자 비중을 합해 100%로 맞춰 주세요.')
  return { ...market, weights: [...weights], history: [...market.history, settle(market, weights)] }
}

export function rank(market) {
  const rows = balancesOf(market)
    .map((balance, index) => {
      const sector = sectors[index - 1]
      return {
        index,
        name: sector?.rival ?? '나',
        strategy: sector?.name ?? '내 포트폴리오',
        color: sector?.color ?? '#e94a78',
        balance,
        gain: round((balance - 1000) / 10),
      }
    })
    .sort((a, b) => b.balance - a.balance)
  let place = 1
  return rows.map((row, i) => {
    if (i && rows[i - 1].balance !== row.balance) place = i + 1
    return { ...row, place }
  })
}
