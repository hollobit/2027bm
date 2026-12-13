// Forecast probabilities are editorial estimates. Only the die determines movement.
const cards = []
export const tiles = []

function space(name, icon, color, source, p, unc, text, story, actions, investment) {
  const id = 'F27-' + source
  const forecast = {
    id,
    text,
    p,
    unc,
    url: 'https://hollobit.github.io/AI2027/forecasts/' + id + '.html',
  }
  const tile = { name, icon, color, story, forecast }
  if (investment) {
    tile.price = investment.price
    tile.income = investment.income
  }
  tiles.push(tile)
  cards.push({ actions, investment })
}

const act = (label, delta) => ({ label, delta })
const invest = (label, price, income, revisit) => ({ label, price, income, revisit })

space(
  '출발',
  'flag',
  'blue',
  '08-002',
  60,
  20,
  '채용 공고에 AI 에이전트 감독 경험을 요구하는 기업이 나타난다.',
  '한 바퀴를 돌아 다시 광장에 섰어요. 채용 게시판에 처음 보는 직무가 생겼네요. “AI 팀장을 찾습니다.”',
  [
    act('팀장 면접에 도전한다', { cash: 180, skill: 6, happiness: -5 }),
    act('동료와 모의 면접을 연다', { skill: 9, trust: 9 }),
    act('축하 파티에 친구들을 부른다', { cash: -60, happiness: 15, trust: 6 }),
  ],
)

space(
  '첫 출근',
  'briefcase',
  'orange',
  '13-001',
  82,
  10,
  '한국 청년 취업자 감소가 50개월 넘게 이어지는 등 신입 채용난이 굳어진다.',
  '첫 출근 날, 사무실에 신입은 단 한 명. 후배가 “AI가 제 일까지 다 해버리면 전 뭘 배우죠?”라고 물어요.',
  [
    act('첫 고객 미팅을 함께 맡는다', { skill: 5, trust: 12, happiness: -3 }),
    act('후배의 실습비를 지원한다', { cash: -90, trust: 17, happiness: 5 }),
    act('급한 외주를 대신 끝낸다', { cash: 220, skill: 5, happiness: -8 }),
  ],
)

space(
  'AI 비서',
  'robot',
  'purple',
  '03-013',
  80,
  15,
  'AI 요금이 사용량과 성과에 따라 정해지면서 단가는 내려가도 기업의 총비용은 늘어난다.',
  '저렴한 AI 비서가 고객 예약을 뒤섞었어요. 고급 AI로 전부 재검토하면 이번 달 사용료가 80만 원 더 나와요.',
  [
    act('추가 사용료를 내고 예약을 재검토한다', { cash: -80, happiness: 7, trust: 10 }),
    act('밤새 고객에게 연락해 오류를 바로잡는다', { skill: 12, trust: 9, happiness: -9 }),
  ],
  invest('비서 맞춤 설정소에 투자', 270, 46, act('단골의 일정표를 손본다', { cash: 150, trust: 9 })),
)

space(
  '동네 시장',
  'home',
  'green',
  '09-006',
  60,
  20,
  'AI가 읽을 수 있는 상품 정보가 없는 동네 가게가 추천에서 밀려난다.',
  '매일 줄 서는 만둣집을 AI는 모른대요. 사장님이 손글씨 메뉴판을 내밀며 도와달라고 하세요.',
  [
    act('시장 전체의 메뉴판을 등록한다', { trust: 16, skill: 6, happiness: -5 }),
    act('가게 사진 촬영을 맡는다', { cash: 140, skill: 6 }),
    act('친구와 만두 투어를 연다', { cash: -45, happiness: 14, trust: 5 }),
  ],
)

space(
  '내 손 안 AI',
  'phone',
  'blue',
  '10-010',
  72,
  10,
  '전 세계에 출하되는 스마트폰의 절반 이상이 생성형 AI를 지원한다.',
  '사진을 지우려다 휴대폰이 만든 가족 여행 영상을 봤어요. 그런데 사진마다 엄마만 빠져 있네요. 늘 찍어 주셨거든요.',
  [
    act('엄마와 새 사진을 찍으러 간다', { cash: -70, happiness: 18, trust: 4 }),
    act('가족에게 배운 편집법을 나눈다', { skill: 8, trust: 8 }),
    act('오래된 폰을 보상 판매한다', { cash: 160, happiness: 3 }),
  ],
)

space(
  '뉴스레터',
  'book',
  'yellow',
  '09-005',
  85,
  10,
  '검색 결과에서 바로 답을 얻는 사람이 늘면서 광고로 운영하는 웹사이트의 수입이 흔들린다.',
  '밤새 쓴 기사가 AI 답변에 소개됐어요. 원문을 누르지 않는 제로클릭 검색 탓에 광고 수입은 뚝 떨어졌죠. 독자에게 직접 팔아 볼까요?',
  [
    act('현장 취재 노트를 공개한다', { skill: 6, trust: 11 }),
    act('심층 취재 특집을 낱권으로 판다', { cash: 180, skill: 5, happiness: -4 }),
  ],
  invest(
    '뉴스레터 유료 구독 시작',
    210,
    36,
    act('구독자와 공개 취재를 떠난다', { cash: 90, trust: 9, happiness: 5 }),
  ),
)

space(
  '황금 휴가',
  'gift',
  'yellow',
  '08-008',
  55,
  20,
  'AI 덕에 아낀 업무 시간을 주 4.5일제에 쓰자는 논의가 국내에서 활발해진다.',
  '회사가 금요일 오후를 통째로 비워 줬어요. 노트북을 닫는 순간, 기차표 한 장과 단기 일자리 제안이 동시에 도착해요.',
  [
    act('바다가 보이는 기차에 탄다', { cash: -100, happiness: 24 }),
    act('오후 한정 프로젝트를 맡는다', { cash: 240, skill: 4, happiness: -6 }),
    act('팀원들과 취미 모임을 만든다', { happiness: 11, trust: 9 }),
  ],
)

space(
  '로봇 공방',
  'robot',
  'orange',
  '06-034',
  70,
  15,
  '세계 휴머노이드 로봇 평균 판매가가 3만 달러 아래로 내려간다.',
  '공방에서 빌려온 로봇이 도자기 백 개를 똑같이 만들었어요. 장인 선생님은 삐뚤어진 첫 그릇을 더 좋아하시네요.',
  [
    act('장인의 시범 수업을 기록한다', { skill: 10, trust: 7 }),
    act('첫 그릇을 위한 전시를 연다', { cash: -60, happiness: 13, trust: 10 }),
  ],
  invest('공방 로봇 공동 임대', 380, 65, act('주말 도자기 수업을 연다', { cash: 130, happiness: 9 })),
)

space(
  '날씨 연구소',
  'cloud',
  'blue',
  '06-001',
  35,
  15,
  '주요 기상 기관이 일상적인 예보를 만들 때 AI를 주로 쓴다.',
  '소풍 전날, AI 예보에는 비가 오고 동네 관측소에는 해가 떠요. 단체 채팅방에서 다들 답을 기다리고 있어요.',
  [
    act('실내 소풍 장소를 빌린다', { cash: -80, trust: 15, happiness: 6 }),
    act('두 예보의 차이를 조사한다', { skill: 17, happiness: -4 }),
    act('비가 와도 좋은 산책길을 찾는다', { happiness: 9, skill: 5 }),
  ],
)

space(
  '전력 마을',
  'bolt',
  'yellow',
  '11-022',
  75,
  10,
  '변압기와 전선 공급이 수요를 못 따라가고 한국의 전력기기 수출은 최고치를 기록한다.',
  '마을 발전소에 필요한 변압기가 늦어져 개장식이 미뤄졌어요. 한여름 전력 사용을 줄일 아이디어를 모집한대요.',
  [
    act('사용량을 보여 주는 앱을 만든다', { skill: 13, trust: 5, happiness: -4 }),
    act('이웃과 저녁 소등 행사를 연다', { happiness: 9, trust: 8 }),
  ],
  invest('마을 발전소에 출자', 400, 70, act('전기 절약 사례집을 펴낸다', { cash: 140, skill: 8 })),
)

space(
  'AI 영화제',
  'star',
  'purple',
  '12-010',
  72,
  20,
  'AI가 제작의 중심이 된 장편 영화가 대중에게 공개되고 영화제 출품 자격이 쟁점이 된다.',
  '내 단편 영화가 결선에 올랐어요. 심사위원이 묻습니다. “이 영화의 엔딩 크레딧에는 누구의 이름이 들어가나요?”',
  [
    act('제작 과정을 담은 영상을 붙인다', { cash: -60, skill: 10, trust: 12 }),
    act('관객과의 대화를 연다', { happiness: 7, trust: 10 }),
    act('편집 강의 요청을 수락한다', { cash: 180, skill: 7, happiness: -5 }),
  ],
)

space(
  '퇴근길',
  'globe',
  'green',
  '06-007',
  72,
  15,
  '웨이모의 자율주행 차량 운행이 주 100만 회에 이른다.',
  '출장 마지막 밤, 낯선 도시의 자율주행 택시가 도착했어요. 뒷좌석에는 도시의 야경을 소개하는 안내서가 있어요.',
  [
    act('야경 코스를 타고 돌아간다', { cash: -55, happiness: 16, skill: 3 }),
    act('이동 경험 인터뷰에 응한다', { cash: 110, skill: 8 }),
    act('동료와 함께 걸어서 돌아간다', { trust: 9, happiness: 8 }),
  ],
)

space(
  '로켓 캠프',
  'rocket',
  'orange',
  '05-008',
  72,
  15,
  '두 곳 이상의 연구소에서 AI로 AI 연구 속도를 높였다는 증거가 나온다.',
  '밤샘 연구 캠프에서 AI가 다음 실험 방법을 제안했어요. 발사까지 세 시간, 연구팀이 마지막 한 자리를 내줍니다.',
  [
    act('새 실험 설계를 검증한다', { skill: 22, happiness: -8 }),
    act('발사 장면을 함께 생중계한다', { trust: 12, happiness: 10 }),
    act('캠프 기술 기록을 맡는다', { cash: 190, skill: 7, happiness: -4 }),
  ],
)

space(
  '반도체',
  'chip',
  'blue',
  '11-009',
  88,
  10,
  '일반 메모리와 고대역폭 메모리의 공급 부족이 계속된다.',
  '새 장비가 도착하려면 석 달이나 걸려요. 창고 구석에는 아직 쓸 만한 구형 컴퓨터 스무 대가 잠들어 있어요.',
  [
    act('구형 기기에 맞게 코드를 고친다', { skill: 16, happiness: -4 }),
    act('수리한 기기를 도서관에 보낸다', { cash: -75, skill: 5, trust: 18 }),
  ],
  invest('중고 부품 거래소에 투자', 350, 60, act('학교의 장비 교체를 맡는다', { cash: 150, trust: 7 })),
)

space(
  '작은 학교',
  'book',
  'green',
  '08-010',
  60,
  20,
  'AI 도입 전에 일터에서 협의하고 직원 재교육을 보장하는 단체협약이 늘어난다.',
  '고객 센터에 AI 상담사가 들어와요. 새 교육 과정 첫날, 동료들이 각자 가장 난감했던 통화 한 건씩을 꺼내 놓습니다.',
  [
    act('상담 사례를 교재로 엮는다', { skill: 8, trust: 12, happiness: -4 }),
    act('수업 시간에 맞춰 근무를 바꾼다', { cash: 140, trust: 7, happiness: -3 }),
    act('갈등 조정 수업에 등록한다', { cash: -90, skill: 18, happiness: 4 }),
  ],
)

space(
  '음악 카페',
  'music',
  'pink',
  '12-007',
  72,
  15,
  '새로 올라오는 음악의 절반 이상이 AI 곡이어도 실제 청취 비중은 5%에 못 미친다.',
  '매일 신곡이 쏟아지는데 카페 손님들은 늘 같은 노래만 신청해요. 오늘 하루 선곡을 당신에게 맡긴대요.',
  [
    act('손님들의 사연으로 곡을 고른다', { trust: 9, happiness: 9 }),
    act('무명 밴드의 라이브를 녹음한다', { cash: 125, skill: 8 }),
  ],
  invest('카페에 작은 무대를 짓는다', 260, 45, act('정기 공연을 기획한다', { cash: 110, happiness: 11 })),
)

space(
  '지갑 지킴이',
  'shield',
  'purple',
  '09-001',
  40,
  20,
  'AI의 잘못된 예약과 구매에 대응해 에이전트 거래 전용 결제 취소 절차가 생긴다.',
  'AI가 이번 여행 숙소를 두 군데나 잡았어요. 마침 예약을 바꾸고 싶다는 친구가 연락해 왔네요.',
  [
    act('친구와 방을 하나씩 나눠 쓴다', { happiness: 10, trust: 8 }),
    act('중복 예약 환불을 신청한다', { cash: 160, skill: 6, happiness: -3 }),
    act('여행자 모임에 해결법을 올린다', { skill: 7, trust: 11 }),
  ],
)

space(
  '그림 상점',
  'bulb',
  'pink',
  '12-005',
  55,
  20,
  '한국에서 AI 학습용 저작물 보상 논의가 깊어지고 표준계약서가 정해진다.',
  '일러스트 작가들이 AI 학습용 그림을 모아 팔자고 해요. 첫 구매자는 동네 풍경을 기억하는 모델을 만들고 싶대요.',
  [
    act('작가들과 계약 조건을 검토한다', { trust: 12, skill: 6, happiness: -3 }),
    act('동네 풍경을 직접 그려 납품한다', { cash: 145, happiness: 5 }),
  ],
  invest('공동 그림 상점에 출자', 235, 40, act('작가와 판화 한정판을 만든다', { cash: 115, trust: 10 })),
)

space(
  '별빛 축제',
  'star',
  'pink',
  '10-013',
  85,
  10,
  '별도 AI 장신구보다 이어폰 통역과 손목시계·반지의 건강 관리 기능이 널리 쓰인다.',
  '야외 축제의 마지막 곡이 시작돼요. 옆자리 여행자가 동시통역 이어폰을 가리키며 노랫말의 뜻을 물어봅니다.',
  [
    act('후렴을 함께 번역해 부른다', { happiness: 16, trust: 6 }),
    act('즉석 다국어 자막을 만든다', { skill: 14, trust: 8, happiness: -4 }),
    act('축제 통역 안내소를 돕는다', { cash: 160, trust: 7 }),
  ],
)

space(
  '데이터 숲',
  'tree',
  'green',
  '13-010',
  75,
  15,
  '한국에서 데이터센터와 송전망의 위치를 둘러싼 갈등이 국회 논의의 독립 주제가 된다.',
  '새 데이터센터가 들어올 곳이 매일 걷던 숲과 맞닿아 있어요. 주민 설명회에서 첫 번째 발언 기회를 얻었어요.',
  [
    act('산책로를 함께 지킬 안을 제안한다', { trust: 15, happiness: 4 }),
    act('전력과 소음 자료를 분석한다', { skill: 14, trust: 6, happiness: -5 }),
    act('주민 회의 기록을 맡는다', { cash: 125, trust: 7 }),
  ],
)

space(
  '앱 가게',
  'phone',
  'blue',
  '10-004',
  70,
  15,
  '안드로이드에서 외부 개발자가 만든 에이전트도 휴대폰 내부 AI로 도구를 쓸 수 있게 된다.',
  '통신이 끊긴 섬에서도 길을 찾는 앱을 만들었어요. 부두에서 기다리던 여행객들이 첫 사용자가 되겠대요.',
  [
    act('섬 주민과 골목 지도를 그린다', { skill: 7, trust: 11 }),
    act('여행사에 맞춤 경로를 판매한다', { cash: 170, skill: 5, happiness: -4 }),
  ],
  invest('오프라인 지도 앱 출시', 300, 52, act('여행자 추천 코스를 추가한다', { cash: 100, skill: 11 })),
)

space(
  '목소리',
  'music',
  'purple',
  '13-005',
  70,
  15,
  '성우와 배우 등 창작자들이 디지털 복제에 대한 동의 절차와 최저 보상을 요구한다.',
  '예전에 녹음한 동화 속 여우 목소리로 새 시리즈를 만들겠다는 제안이 왔어요. 이번에는 AI가 대신 읽는대요.',
  [
    act('한 편씩 사용을 허락한다', { cash: 170, trust: 5 }),
    act('성우들과 공동 계약안을 쓴다', { skill: 6, trust: 15, happiness: -4 }),
    act('어린이 도서관에서 직접 읽는다', { happiness: 12, trust: 6 }),
  ],
)

space(
  '구름 농장',
  'cloud',
  'green',
  '06-002',
  70,
  20,
  '주요 클라우드 세 곳 중 두 곳 이상이 시간에 따른 변화를 예측하는 AI 모델을 기본 제공한다.',
  '매년 딸기가 남아 고민이던 친구가 올해는 AI로 주문량을 예측했대요. 수확한 딸기 열 상자가 예상보다 더 남았어요.',
  [
    act('예측치와 실제 주문을 대조한다', { skill: 13, trust: 5, happiness: -3 }),
    act('딸기 잼 만들기 수업을 연다', { cash: 130, happiness: 6 }),
    act('이웃과 딸기 잔치를 연다', { cash: -40, trust: 12, happiness: 10 }),
  ],
)

space(
  '내일의 집',
  'home',
  'orange',
  '10-009',
  45,
  20,
  '국산 AI 칩과 국내 소형 언어 모델을 함께 쓰는 가전·차량·로봇 제품이 발표된다.',
  '집들이 선물로 받은 AI 스피커가 할머니의 사투리를 못 알아들어요. 할머니는 기계한테 직접 말을 가르쳐 보자고 하시네요.',
  [
    act('할머니와 사투리 사전을 만든다', { happiness: 10, skill: 9 }),
    act('사용자 시험단에 지원한다', { cash: 125, skill: 8 }),
    act('온 가족이 함께 쓰는 설명서를 쓴다', { skill: 6, trust: 13 }),
  ],
)

const traits = ['skill', 'happiness', 'trust']
const bounded = (n) => Math.max(0, Math.min(100, n))
const entry = (s, text) => [{ month: s.month, text }, ...s.history]
const incomeFor = (s) => s.owned.reduce((sum, i) => sum + tiles[i].income, 0)
const rewards = [
  { key: 'skill', label: '역량', amount: 40 },
  { key: 'trust', label: '신뢰', amount: 30 },
]
const earned = (s) => rewards.filter(({ key }) => s[key] >= 65)
export const bonus = (s) => earned(s).reduce((sum, r) => sum + r.amount, 0)

export function start() {
  return {
    phase: 'ready',
    month: 1,
    pos: 0,
    cash: 1000,
    skill: 40,
    happiness: 70,
    trust: 50,
    owned: [],
    history: [],
    die: 0,
  }
}

export function roll(s, die = 1 + Math.floor(Math.random() * 6)) {
  if (s.phase !== 'ready') throw new Error('이번 달 선택을 먼저 마쳐 주세요.')
  if (!Number.isInteger(die) || die < 1 || die > 6) throw new RangeError('주사위는 1~6입니다.')
  const pos = (s.pos + die) % tiles.length
  const extra = incomeFor(s)
  const lap = pos < s.pos ? 200 : 0
  const note = ['기본 수입 +100만 원']
  for (const reward of earned(s)) note.push(reward.label + ' 보너스 +' + reward.amount + '만 원')
  if (extra) note.push('투자 수익 +' + extra + '만 원')
  if (lap) note.push('출발 보너스 +200만 원')
  const text = tiles[pos].name + ' 도착 · ' + note.join(' · ')
  return {
    ...s,
    phase: 'choice',
    die,
    pos,
    cash: s.cash + 100 + bonus(s) + extra + lap,
    history: entry(s, text),
  }
}

export function choices(s) {
  if (s.phase !== 'choice') return []
  const { actions, investment } = cards[s.pos]
  const options = [...actions]
  if (investment) {
    const { label, price, income, revisit } = investment
    options.unshift(
      s.owned.includes(s.pos)
        ? revisit
        : {
            label,
            delta: { cash: -price },
            detail:
              s.month === 12 ? '연말 결산에 매입가만 반영' : '다음 달부터 매월 +' + income + '만 원',
          },
    )
  }
  // Display net changes so a player near a cap can see the actual benefit.
  return options.map((option) => {
    const delta = { ...option.delta }
    for (const key of traits) {
      if (key in delta) delta[key] = bounded(s[key] + delta[key]) - s[key]
      if (delta[key] === 0) delete delta[key]
    }
    return { ...option, delta, disabled: s.cash + (delta.cash || 0) < 0 }
  })
}

export function choose(s, i) {
  const option = choices(s)[i]
  if (!Number.isInteger(i) || !option || option.disabled) throw new Error('선택할 수 없는 항목입니다.')
  const next = { ...s }
  for (const [key, amount] of Object.entries(option.delta)) next[key] += amount
  const purchase = i === 0 && tiles[s.pos].price && !s.owned.includes(s.pos)
  if (purchase) next.owned = [...s.owned, s.pos]
  next.history = entry(s, tiles[s.pos].name + ' · ' + option.label)
  next.phase = s.month === 12 ? 'end' : 'ready'
  next.month = Math.min(s.month + 1, 12)
  return next
}

export function summary(s) {
  const wealth = s.cash + s.owned.reduce((sum, i) => sum + tiles[i].price, 0)
  const low = Math.min(s.skill, s.happiness, s.trust)
  const score = wealth + (s.skill + s.happiness + s.trust) * 20 + low * 10
  const [title, description] =
    low >= 85
      ? ['균형의 달인', '새 기술을 익히는 동안에도 내 시간과 곁에 있는 사람들을 챙겼어요.']
      : s.owned.length >= 4
        ? ['도시를 키운 투자자', '도시 곳곳에 심은 아이디어가 매달 수입을 만드는 일터로 자랐어요.']
        : wealth >= 3800
          ? ['기회를 읽는 사업가', '남들이 지나친 작은 일거리를 찾아 한 해의 든든한 밑천을 만들었어요.']
          : s.skill >= s.happiness && s.skill >= s.trust
            ? [
                '미래의 발명가',
                '낯선 기술을 만날 때마다 한 번 더 실험하며 내 손으로 할 수 있는 일을 늘렸어요.',
              ]
            : s.trust >= s.happiness
              ? ['동네의 연결자', '혼자서 풀기 힘든 일이 생기면 가장 먼저 찾는 사람이 되었어요.']
              : ['일상의 수집가', '일에서 아낀 시간을 좋아하는 사람과 새로운 추억을 만드는 데 썼어요.']
  return { score, title, description }
}

export function valid(s) {
  if (!s || !['ready', 'choice', 'end'].includes(s.phase)) return false
  const inRange = (n, min, max) => Number.isInteger(n) && min <= n && n <= max
  if (!inRange(s.month, 1, 12) || !inRange(s.pos, 0, tiles.length - 1)) return false
  if (s.phase === 'end' && s.month !== 12) return false
  if (!inRange(s.cash, 0, 20000) || !traits.every((k) => inRange(s[k], 0, 100))) return false
  const turns = s.phase === 'ready' ? s.month - 1 : s.month
  if (!inRange(s.die, turns === 0 ? 0 : 1, turns === 0 ? 0 : 6)) return false
  if (!Array.isArray(s.owned) || s.owned.length > turns - Number(s.phase === 'choice')) return false
  if (
    new Set(s.owned).size !== s.owned.length ||
    !s.owned.every((i) => inRange(i, 0, tiles.length - 1) && tiles[i].price)
  )
    return false
  const records = 2 * turns - Number(s.phase === 'choice')
  if (!Array.isArray(s.history) || s.history.length !== records) return false
  if (
    !s.history.every(
      (h, i) =>
        h &&
        h.month === Math.ceil((records - i) / 2) &&
        typeof h.text === 'string' &&
        h.text.length < 200,
    )
  )
    return false
  return turns > 0 || s.pos === 0
}
