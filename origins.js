// Career effects are personal. Market rates and international ties are read-only
// so players who settle later in a local game see exactly the same market.
const choice = (label, delta) => ({ label, delta })
const ties = (relations) => relations.filter((n) => n >= 2).length
const careers = [
  {
    name: 'AI 개발자',
    icon: 'brain',
    cash: 730,
    skill: 65,
    happiness: 54,
    trust: 43,
    story:
      '배가 안개에 갇힌 밤, 당신이 만든 통역기가 처음으로 섬 사투리를 알아들었어요. 부두에서 내린 첫 주문은 할머니가 남긴 녹음 테이프 한 상자입니다.',
    perk: 'AI 모델 비중 30% 이상이면 매달 역량 +2, 수익률 +0.8%p',
    weakness: '연산 장비를 사느라 생활비가 빠듯합니다.',
    goal: '역량 85 이상, AI 모델 건물 2단계 이상',
    achieved: (p) => p.life.skill >= 85 && p.levels[0] >= 2,
    epilogue: '할머니의 목소리로 섬의 지명을 읽어 주는 첫 지도가 완성됐어요.',
    episode: {
      title: '지도에서 사라진 이름',
      text: '통역기가 두 포구를 자꾸 같은 이름으로 불러요. 내일 출항 전까지 지도를 고칠 방법을 찾으세요.',
      choices: [
        choice('어민들과 새 발음 사전을 녹음한다', { cash: -70, skill: 12, trust: 8 }),
        choice('선사에 임시판을 납품한다', { cash: 170, trust: -5 }),
        choice('두 포구를 직접 걸으며 표시한다', { skill: 7, happiness: 6 }),
      ],
    },
  },
  {
    name: '벤처투자자',
    icon: 'coin',
    cash: 1280,
    skill: 44,
    happiness: 52,
    trust: 34,
    story:
      '작은 펀드를 정리한 날, 여섯 통의 투자 제안서가 도착했어요. 맨 아래 봉투에는 계획서 대신 부두 창고 열쇠가 들었습니다.',
    perk: '시장 수익률이 양수면 그 수익의 20% 추가, 최대 +3%p',
    weakness: '손실도 20% 더 커집니다. 추가 손실은 최대 3%p입니다.',
    goal: '투자 잔액 1,300만 원 이상, 거래 1회 이상',
    achieved: (p) => p.balance >= 1300 && p.deals >= 1,
    epilogue: '처음 열쇠를 건넨 팀이 이제 다음 창업자에게 창고를 내줍니다.',
    episode: {
      title: '창고에서 온 마지막 전화',
      text: '부두의 작은 팀이 첫 주문을 받았지만 생산비가 모자라요. 오늘 밤 계약서에 누구의 이름을 올릴까요?',
      choices: [
        choice('팀의 지분을 사서 생산비를 댄다', { cash: -100, trust: 16, skill: 6 }),
        choice('다른 펀드와 연결하고 수수료를 받는다', { cash: 140, trust: 4 }),
        choice('직접 합류해 첫 주문을 포장한다', { happiness: 12, skill: 8 }),
      ],
    },
  },
  {
    name: '로봇 창업자',
    icon: 'robot',
    cash: 910,
    skill: 58,
    happiness: 60,
    trust: 41,
    story:
      '여객선에서 내리던 로봇이 경사로 한가운데 멈췄어요. 바퀴 달린 짐을 든 승객들이 함께 밀어 주었습니다. 이 섬에서 첫 제품을 다시 만들기로 했어요.',
    perk: '피지컬 AI 비중 25% 이상이면 수익률 +1.5%p',
    weakness: '시제품 정비비로 매달 생활비 20만 원을 씁니다.',
    goal: '피지컬 AI 건물 2단계 이상, 역량 75 이상',
    achieved: (p) => p.levels[5] >= 2 && p.life.skill >= 75,
    epilogue: '이번에는 로봇이 경사로를 내려와 승객들의 짐부터 받아 들었어요.',
    episode: {
      title: '빗길 시연',
      text: '새 로봇을 선보이는 날, 비에 젖은 경사로가 미끄러워졌어요. 관객석에는 첫날 도와주던 승객들도 보입니다.',
      choices: [
        choice('방수 바퀴를 구해 다시 시험한다', { cash: -85, skill: 15, trust: 5 }),
        choice('실내 시연을 열고 예약을 받는다', { cash: 160, skill: 3 }),
        choice('관객과 함께 이동 경로를 다시 짠다', { trust: 12, happiness: 7 }),
      ],
    },
  },
  {
    name: '에너지 기업가',
    icon: 'bolt',
    cash: 810,
    skill: 48,
    happiness: 60,
    trust: 54,
    story:
      '첫날 밤 불 꺼진 민박집 창밖으로 데이터센터만 환하게 빛났어요. 옥상에 오래된 태양광 패널이 보입니다. 주인이 공구함을 내밀었어요.',
    perk: '전력 비중 20% 이상이면 매달 35만 원, 전력 부족 50 이상이면 75만 원 수입',
    weakness: '설비 계약금 탓에 초기 생활비가 적습니다.',
    goal: '전력 건물 2단계 이상, 신뢰 75 이상',
    achieved: (p) => p.levels[4] >= 2 && p.life.trust >= 75,
    epilogue: '남는 전기를 이웃집에 보내자 포구의 가로등도 밤새 빛났어요.',
    episode: {
      title: '축제 전날, 배터리 한 대',
      text: '저장해 둔 전력으로 무대와 냉동 창고 중 한 곳만 밤새 가동할 수 있어요. 두 곳에서 동시에 전화가 옵니다.',
      choices: [
        choice('배터리를 빌려 두 곳에 공급한다', { cash: -110, trust: 18, happiness: 6 }),
        choice('창고 계약을 지키고 축제를 낮으로 옮긴다', { cash: 120, trust: 5 }),
        choice('주민들과 자전거 발전 무대를 만든다', { skill: 9, happiness: 12 }),
      ],
    },
  },
  {
    name: 'AI 안전 전문가',
    icon: 'shield',
    cash: 940,
    skill: 54,
    happiness: 58,
    trust: 61,
    story:
      '항구의 안내 로봇이 빈 여객선에 승객이 가득 찼다고 말해요. 고장 접수함을 열자 석 달 전에도 같은 신고가 들어왔습니다.',
    perk: '사고가 난 달에 신뢰 +3, 시장 손실의 절반 보전, 최대 +4%p',
    weakness: '검토 절차 때문에 상승장에서는 수익률이 0.4%p 낮아집니다.',
    goal: '신뢰 85 이상, 보안·안전 건물 2단계 이상',
    achieved: (p) => p.life.trust >= 85 && p.levels[1] >= 2,
    epilogue: '신고한 사람이 수리 결과까지 확인하는 표준이 모든 항구에 자리 잡았어요.',
    episode: {
      title: '빈 좌석 서른 개',
      text: '예약 취소 기록을 복구하자 사라졌던 좌석이 돌아왔어요. 문제를 처음 신고한 승객이 조사 결과를 기다립니다.',
      choices: [
        choice('외부 검증을 거쳐 보고서를 공개한다', { cash: -80, trust: 16, skill: 6 }),
        choice('선사 직원 교육을 맡는다', { cash: 115, skill: 8 }),
        choice('승객들과 함께 오류 신고소를 연다', { trust: 10, happiness: 9 }),
      ],
    },
  },
  {
    name: '정책 결정자',
    icon: 'globe',
    cash: 970,
    skill: 41,
    happiness: 55,
    trust: 64,
    story:
      '이웃 항구의 배가 부두 앞에서 사흘째 기다립니다. 서로 다른 인증서 두 장 사이에는 당신이 서명할 빈칸이 남아 있어요.',
    perk: '관계 2 이상인 국가·지역마다 수익률 +0.5%p, 최대 +2%p',
    weakness: '세계 신뢰가 40 미만이면 매달 개인 신뢰가 3 떨어집니다.',
    goal: '국가·지역 2곳과 관계 2 이상, 개인 신뢰 80 이상',
    achieved: (p) => ties(p.relations) >= 2 && p.life.trust >= 80,
    epilogue: '두 항구의 도장을 나란히 찍은 첫 여객선이 입항했어요.',
    episode: {
      title: '두 언어로 쓴 한 줄',
      text: '공동 인증서의 마지막 한 줄을 두고 협상이 멈췄어요. 항구에는 서명식에 입을 옷을 차려입은 아이들이 모였습니다.',
      choices: [
        choice('통역단을 불러 공개 토론을 연다', { cash: -65, trust: 14, skill: 7 }),
        choice('시험 운항 계획을 짜고 지원금을 받는다', { cash: 130, skill: 5 }),
        choice('두 항구의 선원들과 함께 초안을 쓴다', { trust: 9, happiness: 9 }),
      ],
    },
  },
  {
    name: '대학생',
    icon: 'book',
    cash: 610,
    skill: 37,
    happiness: 82,
    trust: 48,
    story:
      '등록금을 모으러 온 섬에서 밤마다 문을 여는 연구실을 발견했어요. 문에는 “모르는 것을 하나씩 가져오세요”라고 쓰여 있습니다.',
    perk: '매달 실습으로 역량 +3',
    weakness: '여덟 직업 중 초기 생활비가 가장 적습니다.',
    goal: '역량 85 이상, 행복 75 이상',
    achieved: (p) => p.life.skill >= 85 && p.life.happiness >= 75,
    epilogue: '연구실 열쇠를 물려받았어요. 오늘은 새내기가 가져온 질문으로 수업을 시작합니다.',
    episode: {
      title: '단 한 번의 여름방학',
      text: '연구실에서 여름 발표를 맡아 달래요. 같은 날 도착한 인턴 합격 편지와 친구들의 캠핑 초대장을 나란히 펼쳤어요.',
      choices: [
        choice('밤샘 실험 끝에 연구를 발표한다', { skill: 17, happiness: -6 }),
        choice('유급 인턴으로 첫 프로젝트를 맡는다', { cash: 175, skill: 6 }),
        choice('친구들과 별을 관측하는 캠프를 연다', { happiness: 12, skill: 5, trust: 5 }),
      ],
    },
  },
  {
    name: '실직한 직장인',
    icon: 'briefcase',
    cash: 690,
    skill: 42,
    happiness: 46,
    trust: 57,
    story:
      '마지막 월급과 낡은 사원증을 들고 섬에 도착했어요. 단골 도시락 가게 사장님이 종이 장부를 펴며 주문 정리를 도와줄 수 있냐고 묻습니다.',
    perk: '역량 60 이상이거나 사업을 보유하면 매달 55만 원 추가 수입',
    weakness: '실직 후 생활비와 행복이 낮은 상태로 출발합니다.',
    goal: '역량 65 이상, 사업 1곳 이상 보유',
    achieved: (p) => p.life.skill >= 65 && p.life.owned.length >= 1,
    epilogue: '가게에서 시작한 주문 관리 일이 자라 옛 동료에게도 첫 월급을 보냈어요.',
    episode: {
      title: '다시 온 출근 제안',
      text: '옛 회사에서 복직 전화를 걸어 왔어요. 그때 옆 가게 사장님도 종이 장부를 들고 찾아왔습니다.',
      choices: [
        choice('가게들을 위한 공동 주문망을 배운다', { cash: -60, skill: 16, trust: 7 }),
        choice('단기 복직해 창업 자금을 모은다', { cash: 210, happiness: -5 }),
        choice('전 직장 동료와 동네 상담소를 연다', { happiness: 14, trust: 8 }),
      ],
    },
  },
]

export const roles = careers.map(({ achieved, epilogue, ...profile }) => profile)

export function benefit(roleIndex, { life, weights, rates, world, incident, relations }) {
  const rate = weights.reduce((sum, weight, i) => sum + weight * rates[i], 0) / 100
  const delta = {}
  let bonus = 0,
    note = ''
  switch (roleIndex) {
    case 0:
      if (weights[0] >= 30) {
        delta.skill = 2
        bonus = 0.8
        note = '모델 최적화'
      }
      break
    case 1:
      bonus = Math.min(3, Math.max(-3, rate * 0.2))
      note = bonus < 0 ? '벤처 손실 확대' : '벤처 성과 배분'
      break
    case 2:
      delta.cash = -20
      if (weights[5] >= 25) bonus = 1.5
      note = bonus ? '로봇 특허 수입과 정비비' : '시제품 정비비'
      break
    case 3:
      if (weights[4] >= 20) {
        delta.cash = world.power >= 50 ? 75 : 35
        note = '전력 판매'
      }
      break
    case 4:
      if (incident) delta.trust = 3
      if (rate > 0) {
        bonus = -Math.min(rate, 0.4)
        note = '출시 전 안전 검토'
      } else if (incident) {
        bonus = Math.min(4, -rate / 2)
        note = '사고 손실 보전'
      }
      break
    case 5:
      bonus = Math.min(2, ties(relations) * 0.5)
      if (world.trust < 40) delta.trust = -3
      note = world.trust < 40 ? '여론 악화' : '국제 협약'
      break
    case 6:
      delta.skill = 3
      note = '연구실 실습'
      break
    case 7:
      if (life.skill >= 60 || life.owned.length) {
        delta.cash = 55
        note = '새 일거리'
      }
      break
  }
  for (const key of Object.keys(delta)) {
    delta[key] = Math.max(-life[key], Math.min(delta[key], key === 'cash' ? Infinity : 100 - life[key]))
    if (!delta[key]) delete delta[key]
  }
  bonus = Math.round(bonus * 100) / 100 || 0
  return { delta, bonus, note: bonus || Object.keys(delta).length ? note : '' }
}

// Higher priority endings choose the closing scene. All earned distinctions
// remain visible as badges even when a different scene wins the tie.
const finales = [
  [
    '특이점 이후의 새로운 문명',
    '섬의 첫 자율 연구소가 바다 위에 새 마을을 설계했어요. 첫 번째 집의 열쇠는 주민 회의에서 주인을 찾습니다.',
    (p, w) => w.tech >= 90 && w.robots >= 65 && w.safety >= 60 && p.life.skill >= 80,
  ],
  [
    '파산 후 재기에 성공한 창업가',
    '통장에 남은 마지막 숫자를 수첩에 적던 날이 떠오릅니다. 오늘은 다시 문을 연 가게에 첫 손님이 찾아왔어요.',
    (p) => p.lowest <= 650 && p.balance >= 1000 && p.life.owned.length > 0,
  ],
  [
    '인류를 지킨 AI 안전 전문가',
    '항구의 경보가 멎자 주민들이 다시 배에 올랐어요. 새 점검표에는 당신이 발견한 위험이 첫 줄에 적혔습니다.',
    (p, w) => p.levels[1] >= 2 && p.helped >= 2 && w.safety >= 60,
  ],
  [
    '세계 에너지 구원자',
    '바다 건너 마지막 섬에도 불이 켜져요. 아이들이 창문에 손전등을 비춰 답례합니다.',
    (p, w) => p.levels[4] >= 2 && w.power <= 30 && p.life.trust >= 70,
  ],
  [
    '로봇 시대의 개척자',
    '여객선에서 내리는 사람들 옆을 로봇 짐꾼이 오갑니다. 내일부터는 이웃 섬에서도 같은 풍경을 볼 수 있어요.',
    (p, w) => p.levels[5] >= 2 && w.robots >= 50 && p.life.skill >= 70,
  ],
  [
    '국제 협력의 지도자',
    '항구 이름이 네 가지 언어로 불려요. 당신이 연결한 팀들이 바다 건너 공동 연구소를 세웠습니다.',
    (p) => ties(p.relations) >= 3 && p.life.trust >= 70,
  ],
  [
    '인간과 AI의 공존',
    '광장의 자동화 배당금으로 야간 학교가 열렸어요. 사람과 로봇이 서로에게 첫 수업을 해 줍니다.',
    (p, w) => p.helped >= 2 && w.trust >= 60 && w.jobs <= 40 && w.safety >= 55,
  ],
  [
    'AI 산업의 제왕',
    '첫 연구실에서 내다본 야경이 온통 당신의 연구 성과로 빛납니다. 이제 다음 세대의 연구자를 맞을 시간이에요.',
    (p, w, place) => place === 1 && p.levels.filter((n) => n >= 2).length >= 2,
  ],
  [
    '세계 최고의 투자자',
    '폐장 종이 울리고 전광판 맨 위에 당신의 이름이 떴어요. 첫 투자 노트를 보러 견학생들이 줄을 섭니다.',
    (p, w, place) => place === 1,
  ],
  [
    '행복한 평범한 인생',
    '친구들과 마지막 배를 배웅하고 단골 가게에 둘러앉았어요. 내년 달력에도 함께할 약속이 가득합니다.',
    (p) => p.life.happiness >= 80,
  ],
  [
    '동네의 연결자',
    '이웃이 건넨 편지에 이름이 빼곡해요. 힘든 날 가장 먼저 찾아갈 사람으로 당신을 꼽았습니다.',
    (p) => p.life.trust >= 75,
  ],
  [
    '다시 출발하는 여행자',
    '아직 가 보지 못한 곳에 동그라미를 쳤어요. 이번에는 첫 배의 승객에게 당신이 먼저 손을 내밉니다.',
    () => true,
  ],
]

export function ending(player, world, place, lost) {
  const career = careers[player.role]
  const goalMet = career.achieved(player)
  const matches = finales.filter(([, , test]) => test(player, world, place))
  const badges = []
  if (goalMet) badges.push(career.name + '의 약속')
  if (player.deals >= 3) badges.push('협상의 달인')
  if (player.helped >= 3) badges.push('위기의 이웃')
  if (player.balance >= 2000) badges.push('두 배의 기적')
  if (player.life.owned.length >= 3) badges.push('골목의 사장님')
  if (Math.min(player.life.trust, player.life.happiness, player.life.skill) >= 85)
    badges.push('균형의 달인')
  if (lost)
    return {
      title: 'AI 디스토피아',
      text: '항구의 전광판이 꺼졌어요. 모두가 의지하던 시스템이 멎고 주민들은 손으로 쓴 시간표 앞에 모였습니다.',
      goalMet,
      badges,
    }
  const [title, scene] = matches[0]
  for (const [name] of matches.slice(1, -1)) badges.push(name)
  return { title, text: scene + (goalMet ? ' ' + career.epilogue : ''), goalMet, badges }
}
