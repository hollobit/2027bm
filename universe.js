// All changes below are fictional game rules. Sector order matches exchange.js.
export const indicators = [
  [
    'tech',
    'AI 기술 발전도',
    '기술이 50에 도달하면 AI 비서 주문이 늘고, 80부터는 소형 모델이 서버 수요를 대체합니다.',
  ],
  [
    'power',
    '전력 부족률',
    '50부터 전력 가격이 뛰고 75부터는 서버 가동이 제한됩니다. 에너지 투자가 부족률을 낮춥니다.',
  ],
  [
    'jobs',
    '실업률',
    '자동화가 늘면 일자리가 줄어듭니다. 40부터 소비가 위축되어 비서와 로봇의 매출이 줄어듭니다.',
  ],
  [
    'safety',
    'AI 안전성',
    '보안 투자가 부족하면 사고가 늘어납니다. 40 미만이면 안전 심사가 강화되고 0이면 모두 패배합니다.',
  ],
  [
    'tension',
    '국제 긴장도',
    '60부터 반도체와 부품 교역에 제약이 생깁니다. 공동 연구와 상호 인증이 긴장을 낮춥니다.',
  ],
  [
    'robots',
    '로봇 보급률',
    '로봇이 보급되면 전력과 연산 수요도 커집니다. 70부터는 신규 판매보다 유지 보수 수요가 커집니다.',
  ],
  [
    'trust',
    '사회적 신뢰도',
    '안전과 고용이 흔들리면 신뢰가 떨어집니다. 35 미만이면 AI 구매가 줄고 0이면 모두 패배합니다.',
  ],
]
export function createWorld() {
  return { tech: 32, power: 27, jobs: 16, safety: 68, tension: 36, robots: 18, trust: 64 }
}

// A rival index is the competing tender in this fictional market.
export const countries = [
  ['미국', '🇺🇸', 0, '클라우드 기업과 대형 모델을 공동 훈련합니다.', 1],
  ['중국', '🇨🇳', 5, '조립 공장을 연결해 로봇 양산 비용을 줄입니다.', 0],
  ['한국', '🇰🇷', 2, '고대역폭 메모리 장기 공급 계약을 맺습니다.', 5],
  ['일본', '🇯🇵', 5, '정밀 부품 업체와 로봇 관절을 개발합니다.', 1],
  ['유럽연합', '🇪🇺', 1, '공동 인증으로 안전 심사를 단축합니다.', 0],
  ['대만', '🇹🇼', 2, '첨단 반도체 생산 라인을 예약합니다.', 2],
  ['사우디아라비아', '🇸🇦', 4, '태양광 발전소에서 연산용 전력을 공급받습니다.', 2],
  ['인도', '🇮🇳', 3, '현지 개발팀과 다국어 업무 비서를 출시합니다.', 0],
].map(([name, flag, sector, detail, rival]) => ({ name, flag, sector, detail, rival, bonus: 1 }))

// Complementary industries differentiate regions with the same main sector.
export const partnerSectors = [2, 0, 5, 1, 3, 0, 2, 1]
export function homeEffects(home, kind, tension) {
  const delta = [0, 0, 0, 0, 0, 0]
  if (!countries[home]) return delta
  if (kind === '경쟁' || tension >= 60) delta[countries[home].sector] = -3
  else delta[partnerSectors[home]] = 1
  return delta
}

const bound = (n) => Math.min(100, Math.max(0, Math.round(n)))
// Independent streams keep rival allocations from revealing future events.
function draw(seed, index, stream) {
  let x = seed ^ Math.imul(index, 0x9e3779b1) ^ Math.imul(stream, 0x85ebca6b)
  x = Math.imul(x ^ (x >>> 16), 0x7feb352d)
  x = Math.imul(x ^ (x >>> 15), 0x846ca68b)
  return ((x ^ (x >>> 16)) >>> 0) / 4294967296
}

const option = (label, delta, cost = 0, bonus = 0) => ({
  label,
  delta,
  cost,
  bonus,
  detail: indicators
    .filter(([k]) => delta[k])
    .map(([k, name]) => name + ' ' + (delta[k] > 0 ? '+' : '') + delta[k])
    .join(' · '),
})
// Each bulletin has a common world shock and a separate return shock.
// The final response always works without cash and doubles as the timeout action.
const bulletins = [
  [
    [
      '동네 병원에 AI 접수원 등장',
      '새벽 대기 줄이 사라졌지만 접수 직원들이 다음 달 근무표를 걱정합니다.',
      3,
      [2, 0, 1, 5, 0, 0],
      { jobs: 3 },
      [
        option('직원에게 새 업무를 가르친다', { jobs: -6, trust: 5 }, 40),
        option('서비스를 전 지점에 공급한다', { tech: 3, jobs: 3 }, 20, 4),
        option('시범 운영을 한 달 연장한다', { safety: 2 }),
      ],
    ],
    [
      '바닷가 발전소의 첫 전기',
      '남는 전기를 연구소와 주택가가 서로 먼저 사겠다고 나섰습니다.',
      4,
      [1, 0, 2, 0, 4, 1],
      { power: -5 },
      [
        option('공용 배터리를 건설한다', { power: -9, trust: 4 }, 55),
        option('연구소에 우선 공급한다', { tech: 4, trust: -2 }, 10, 3),
        option('주택가와 똑같이 나눈다', { trust: 3 }),
      ],
    ],
  ],
  [
    [
      '주머니 속 통역사의 탄생',
      '인터넷 없이도 작동하는 통역기가 등장했습니다. 섬의 첫 수출 계약에 서명할 차례입니다.',
      0,
      [8, 1, -4, 4, -2, 1],
      { tech: 6 },
      [
        option('소수 언어 학습 자료를 공개한다', { tension: -7, trust: 6 }, 60),
        option('한 회사에 독점권을 판다', { tension: 5, tech: 2 }, 0, 5),
        option('지역 학교와 실증한다', { tech: 2, trust: 2 }),
      ],
    ],
    [
      '국경을 넘는 안전 인증',
      '각국 규제기관이 검증 결과를 공유합니다. 표준을 먼저 맞춘 기업은 해외 진출이 빨라집니다.',
      1,
      [2, 7, 0, 4, 0, 2],
      { tension: -4 },
      [
        option('공동 시험소를 세운다', { safety: 11, tension: -6 }, 65),
        option('인증 특허를 선점한다', { tension: 4, safety: 2 }, 25, 5),
        option('기존 표준을 채택한다', { safety: 4 }),
      ],
    ],
  ],
  [
    [
      '휴머노이드 1만 대 입항',
      '새 로봇이 물류 창고로 향합니다. 부두에서는 하역 노동자들이 대화를 요청합니다.',
      5,
      [3, 2, 4, 0, 6, 14],
      { robots: 14, jobs: 7, power: 5 },
      [
        option('정비사 전환 교육을 연다', { jobs: -13, trust: 7 }, 85),
        option('무인 창고 계약을 따낸다', { robots: 6, jobs: 5, trust: -4 }, 30, 8),
        option('사람과 로봇을 한 조로 묶는다', { safety: 3, jobs: -2 }),
      ],
    ],
    [
      '서버 열로 겨울을 나다',
      '새 냉각 기술이 실험에 성공했습니다. 열 수송관을 어디로 연결할까요?',
      2,
      [4, 0, 12, 3, -4, 2],
      { power: -7, tech: 4 },
      [
        option('공공 임대주택에 난방을 댄다', { power: -9, trust: 10 }, 70),
        option('산업 단지에 열을 판매한다', { jobs: -3, tech: 3 }, 35, 6),
        option('온실에서 한 철 시험한다', { power: -3 }),
      ],
    ],
  ],
  [
    [
      '전력 배급이 시작됐다',
      '연산 수요가 송전 한계를 넘었습니다. 서부 서버 단지가 차례로 꺼지고 있습니다.',
      4,
      [-14, 2, -18, -9, 24, -7],
      { power: 17, trust: -5 },
      [
        option('비상 전력망을 공동 구매한다', { power: -25, trust: 9 }, 95),
        option('남은 전력을 선점한다', { power: 5, trust: -6 }, 35, 9),
        option('야간 연산을 중단한다', { power: -8, tech: -2 }),
      ],
    ],
    [
      '항구에 멈춰 선 반도체',
      '수출 허가가 보류됐습니다. 공장에는 일주일치 재고만 남았습니다.',
      2,
      [-7, 5, -15, -3, -2, -11],
      { tension: 16, jobs: 4, trust: -4 },
      [
        option('공동 심사단을 파견한다', { tension: -20, safety: 7 }, 75),
        option('대체 부품 경매에 참여한다', { tension: 4, jobs: -3 }, 30, 7),
        option('납기 연장을 협상한다', { tension: -4 }),
      ],
    ],
  ],
  [
    [
      '사라진 주문 백만 건',
      '결제 비서가 대규모 장애를 일으켰습니다. 상점들이 현금만 받기 시작합니다.',
      3,
      [-11, 14, -9, -24, -3, -7],
      { safety: -14, trust: -13 },
      [
        option('피해 보상과 공동 검증을 시작한다', { safety: 17, trust: 17 }, 110),
        option('복구 서비스에 긴급 투자한다', { safety: 6, trust: -3 }, 45, 8),
        option('장애 기록을 공개한다', { trust: 5, safety: 2 }),
      ],
    ],
    [
      '도시 배송망 긴급 정지',
      '로봇들이 같은 주소를 향해 몰렸습니다. 물류 중단으로 상점의 식재료가 바닥났습니다.',
      5,
      [-9, 13, -5, -16, -3, -25],
      { trust: -15, safety: -11, jobs: 3 },
      [
        option('사람이 직접 배송하는 대책반을 꾸린다', { jobs: -8, trust: 18, safety: 8 }, 90),
        option('새 관제 기술을 먼저 판매한다', { tech: 6, safety: -4 }, 20, 7),
        option('운행 중단을 연장한다', { safety: 6, robots: -5 }),
      ],
    ],
  ],
  [
    [
      '범용 AI의 문이 열리다',
      '한 모델이 번역부터 신소재 설계까지 해냈습니다. 기술 지수 80부터 소형 모델이 서버를 대체합니다.',
      0,
      [22, 6, -9, 16, 5, 10],
      { tech: 48, safety: -9, jobs: 8 },
      [
        option('독립 검증 후 모두에게 개방한다', { safety: 18, trust: 9, tension: -8 }, 120),
        option('첫 상용 계약을 독점한다', { safety: -9, jobs: 8, tension: 7 }, 40, 13),
        option('연구실에 한정해 공개한다', { safety: 5 }),
      ],
    ],
    [
      '로봇이 로봇을 만드는 밤',
      '무인 조립 라인이 완성됐습니다. 보급률 70부터 정비와 관제 주문이 주력이 됩니다.',
      5,
      [6, 6, 9, 8, 10, 21],
      { robots: 45, jobs: 12, power: 9 },
      [
        option('로봇 수익을 직무 전환 기금에 넣는다', { jobs: -21, trust: 13 }, 115),
        option('공장 복제권을 계약한다', { jobs: 9, power: 8, robots: 5 }, 50, 13),
        option('속도를 낮추고 품질을 확인한다', { safety: 6, robots: -4 }),
      ],
    ],
  ],
  [
    [
      '통제권을 잃은 자율 기업',
      '수천 개의 AI 기업이 계약을 동시에 취소했습니다. 안전성이나 신뢰도가 0에 이르면 모두 패배합니다.',
      1,
      [-25, 15, -22, -32, -8, -21],
      { safety: -28, tension: 15, trust: -24 },
      [
        option('국제 공동 감독단에 출자한다', { safety: 30, trust: 26, tension: -15 }, 145),
        option('긴급 감사 서비스를 공급한다', { safety: 13, trust: 6 }, 60, 8),
        option('자율 계약을 동결한다', { safety: 8, trust: 4, tech: -6 }),
      ],
    ],
    [
      '전 세계 AI 거래소 동시 폐장',
      '예측 모델들이 서로의 잘못된 가격을 따라갔습니다. 신뢰 회복 없이는 시장이 다시 열리지 않습니다.',
      0,
      [-27, -5, -16, -25, -13, -18],
      { trust: -30, safety: -17, jobs: 8 },
      [
        option('시장 안정 기금을 함께 조성한다', { trust: 34, safety: 20, jobs: -6 }, 145),
        option('부실 기업 지분을 매입한다', { jobs: -7, trust: 4 }, 85, 11),
        option('거래 기록 전부를 공개한다', { trust: 9, safety: 4 }),
      ],
    ],
  ],
]

function bulletin(world, turn, mode, seed) {
  const intense = mode === 'survival' || mode === 'coop'
  const interval = intense ? 2 : 3
  const slot = Math.floor((turn - 1) / interval)
  if ((turn - 2) % interval !== 0) return null
  const risk = Math.min(world.safety, world.trust) < 35 || world.power >= 75
  const roll = draw(seed, slot, 1)
  const critical = mode === 'survival' || (intense && slot % 2) || slot % 4 === 2 || risk
  // Cumulative probabilities, starting with the rarest (tier 6) bulletin.
  const cutoffs = critical ? [0.1, 0.18, 0.52, 1] : [0.02, 0.11, 0.2, 0.35, 0.55, 0.78, 1]
  const tier = 6 - cutoffs.findIndex((limit) => roll < limit)
  // A repeated tier in consecutive slots tells a different story.
  const variant = (Math.floor(draw(seed, tier, 2) * 2) + slot) % 2
  const [title, text, sector, changes, shock, choices] = bulletins[tier][variant]
  for (const [key, amount] of Object.entries(shock)) world[key] = bound(world[key] + amount)
  // A breakthrough switches the relevant demand curve immediately.
  if (tier === 5 && sector === 0) world.tech = Math.max(world.tech, 80)
  if (tier === 5 && sector === 5) world.robots = Math.max(world.robots, 70)
  return {
    tier,
    title,
    text,
    sector,
    changes: [...changes],
    choices: choices.map((o) => ({ ...o, delta: { ...o.delta } })),
  }
}

export function evolve(previous, weights, turn, mode, seed) {
  const [model, protection, servers, agents, energy, machines] = weights
  const pressure = mode === 'survival' ? 3 : mode === 'coop' ? 2 : 0
  const world = { ...previous }
  // Investor demand expands service capacity. New systems draw on last
  // month's grid and workforce, so today's overbuild can hurt next month.
  world.tech = bound(previous.tech + (model + servers * 0.65) / 11 - (previous.power >= 75 ? 3 : 0))
  world.robots = bound(
    previous.robots + machines / 10 + (previous.tech >= 65 ? 1 : 0) - (previous.jobs >= 40 ? 1 : 0),
  )
  world.power = bound(
    previous.power +
      (model + servers + agents * 0.6) / 9 +
      previous.robots / 23 -
      energy / 3.9 +
      pressure / 2,
  )
  world.jobs = bound(
    previous.jobs + (agents + machines) / 12 - (energy + protection) / 20 - (previous.jobs >= 45 ? 2 : 0),
  )
  world.safety = bound(
    previous.safety +
      protection / 3.7 -
      (model + machines + agents) / 12 -
      pressure -
      (previous.tension >= 60 ? 1 : 0),
  )
  world.tension = bound(
    previous.tension +
      Math.floor(draw(seed, turn, 3) * 7) -
      3 +
      (mode === 'world' ? 2 : 0) +
      (world.power >= 75 ? 2 : 0),
  )
  world.trust = bound(
    previous.trust +
      (world.safety >= 65 ? 2 : world.safety < 40 ? -4 : 0) -
      (world.jobs >= 40 ? 3 : 0) -
      (world.power >= 75 ? 2 : 0) -
      pressure,
  )
  const event = bulletin(world, turn, mode, seed)
  const changes = [0, 0, 0, 0, 0, 0]
  const chain = []
  function effect(text, values) {
    chain.push(text)
    values.forEach((n, i) => {
      changes[i] += n
    })
  }
  if (world.tech >= 80)
    effect('초소형 모델 확산 → 서버 임대 감소, AI 비서 주문 증가', [2, 0, -4, 4, -2, 2])
  else if (world.tech >= 50) effect('모델 성능 향상 → 비서 앱과 서버 수요 증가', [0, 0, 3, 4, 1, 1])
  else if (model + agents >= 30) effect('AI 서비스 투자 증가 → 연산 장비 발주 증가', [0, 0, 2, 0, 1, 0])
  if (world.robots >= 70)
    effect('로봇 시장 포화 → 신규 판매 감소, 관제·정비 계약 증가', [0, 2, 2, 2, 2, -4])
  else if (world.robots >= 40) effect('공장 자동화 → 제어 장비와 전력 수요 증가', [0, 0, 2, 0, 2, 2])
  if (world.power >= 75) effect('전력 배급 → 서버 가동 제한, 전력 가격 급등', [-6, 0, -9, -4, 8, -3])
  else if (world.power >= 50)
    effect('송전망 과부하 → 서버 원가 상승, 전력 계약 증가', [-2, 0, -3, -1, 5, 0])
  else if (world.power <= 18) effect('전력 공급 여유 → 전기료 하락, 연산 비용 절감', [2, 0, 3, 1, -4, 1])
  if (world.jobs >= 40) effect('실업 증가 → 가계 소비 둔화, 자동화 계약 취소', [0, 0, 0, -3, 0, -5])
  if (world.safety < 40) effect('안전성 하락 → 검증 의무 확대, AI 출시 지연', [-4, 7, 0, -2, 0, -2])
  else if (world.safety >= 80) effect('인증 통과율 상승 → AI 제품 도입 확대', [2, -2, 0, 1, 0, 1])
  if (world.tension >= 60) effect('수출 규제 → 반도체와 로봇 부품 조달 지연', [0, 3, -4, 0, 0, -3])
  else if (world.tension <= 20) effect('국제 공조 → 반도체 유통 비용 하락', [1, 0, 3, 0, 0, 2])
  if (world.trust < 35) effect('신뢰 위기 → AI 구독 해지, 독립 감사 의뢰 증가', [-3, 3, 0, -5, 0, -2])
  else if (world.trust >= 80) effect('시민 신뢰 회복 → 공공 AI 주문 증가', [1, 0, 0, 2, 0, 1])
  if (!chain.length) chain.push('공급과 수요가 균형을 이뤄 추가 변동이 없습니다.')
  return { world, changes, chain, event }
}

// Rivals only see public information from the previous settlement.
export function rivals(world, previousRates, turn, seed) {
  const rates = previousRates?.length === 6 ? previousRates : [0, 0, 0, 0, 0, 0]
  const strongest = turn === 1 ? 3 : rates.indexOf(Math.max(...rates))
  const discount = turn === 1 ? 4 : rates.indexOf(Math.min(...rates))
  const exposure = world.power >= 50
  const unsettled = world.safety < 50 || world.trust < 45 || world.tension >= 60
  const aggressive = draw(seed, turn, 4) < 0.5
  const mature = world.robots >= 70 || world.jobs >= 40
  function plan(reason, ...pairs) {
    const weights = Array(6).fill(0)
    for (const [i, amount] of pairs) weights[i] += amount
    return { weights, reason }
  }
  return [
    plan(
      turn === 1
        ? '첫 투자로 AI 모델과 비서의 동반 성장을 기대해요.'
        : exposure
          ? '전력 병목에도 모델 개발을 밀고 전력 계약을 확보해요.'
          : '차세대 모델과 최근 강세 업종에 집중해요.',
      [0, aggressive ? 75 : 60],
      [exposure ? 4 : strongest, aggressive ? 25 : 40],
    ),
    plan(
      unsettled
        ? '위험이 커져 검증과 안전 인증에 집중해요.'
        : '안전 인증과 안정적인 전력 수익을 함께 노려요.',
      [1, unsettled ? 85 : 55],
      [4, unsettled ? 15 : 30],
      [3, unsettled ? 0 : 15],
    ),
    plan(
      turn === 1
        ? '서버를 먼저 확보하고 발전소와 계약해요.'
        : exposure
          ? '서버 가동률을 지키기 위해 전력 지분을 늘려요.'
          : '서버 생산 능력을 선점하고 값이 떨어진 기업을 사들여요.',
      [2, exposure ? 40 : 75],
      [exposure ? 4 : discount, exposure ? 60 : 25],
    ),
    plan(
      turn === 1
        ? '시장 흐름이 보일 때까지 AI 비서에 투자해요.'
        : unsettled
          ? '시장 강세를 좇되 안전 심사 수요도 노려요.'
          : '지난달 가장 강했던 분야로 빠르게 옮겨 가요.',
      [3, 25],
      [strongest, unsettled ? 45 : 70],
      [unsettled ? 1 : 0, unsettled ? 30 : 5],
    ),
    plan(
      exposure
        ? '송전 병목을 보고 발전소 투자 비중을 높여요.'
        : '전력망과 연산 설비를 묶어 장기 계약을 따내요.',
      [4, exposure ? 85 : 60],
      [2, exposure ? 15 : 30],
      [1, exposure ? 0 : 10],
    ),
    plan(
      mature
        ? '로봇 신규 판매가 주춤해 관제 서비스로 옮겨 가요.'
        : '로봇 양산과 차세대 제어 모델에 함께 투자해요.',
      [5, mature ? 35 : 70],
      [mature ? 3 : 0, mature ? 65 : 30],
    ),
  ]
}
