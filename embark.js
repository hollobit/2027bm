import { modelCard } from './foundation-view.js'
import { roles } from './origins.js'
import { countries, partnerSectors } from './universe.js'
import { sectors } from './exchange.js'

export const modes = {
  speed: {
    name: '스피드',
    months: 12,
    description:
      '매달 한 번씩 투자하고 주사위를 던져요. 공공사업을 선택해 12월 기본사회 점수 1위에 도전하세요.',
  },
  classic: {
    name: '클래식',
    months: 36,
    description: '세 번의 겨울을 지나며 사업을 키우세요. 3년 뒤 기본사회 점수로 승부해요.',
  },
  world: {
    name: '세계 패권',
    months: 24,
    description:
      '8개 국가·지역과 관계를 쌓으세요. 기본사회 80점과 외교 20점을 합산해 피해 감점을 뺍니다.',
  },
  survival: {
    name: '생존',
    months: 12,
    description: '위기가 잦은 한 해예요. 사회적 신뢰와 AI 안전 중 하나라도 0이 되면 모두 패배해요.',
  },
  coop: {
    name: '협력',
    months: 12,
    description:
      '혼자 또는 함께 섬을 지켜요. 연말에 사회적 신뢰와 AI 안전을 각각 50 이상으로 유지하세요.',
  },
  multi: {
    name: '멀티플레이',
    months: 12,
    description:
      '한 기기에서 차례로 투자해요. 모두의 선택이 끝나면 같은 시장에서 누가 더 나은 기본사회를 만드는지 겨룹니다.',
  },
  endless: {
    name: '무한',
    months: 12,
    description: '기한 없이 미래섬에서 살아가세요. 원하는 시점에 여정을 마치고 결산할 수 있어요.',
  },
}

const symbols = {
  speed: 'bolt',
  classic: 'dice',
  world: 'globe',
  survival: 'shield',
  coop: 'heart',
  multi: 'flag',
  endless: 'rocket',
}
const art = (icon) => `<span class="art" data-art="${icon}" aria-hidden="true"></span>`
const duration = (key) => (key === 'endless' ? '무기한' : `${modes[key].months}개월`)

function pass(role, seat) {
  return `<div class="boarding-stub">
    ${art(role.icon)}
    <strong>${role.name}</strong>
    <span>생활비 <b>${role.cash.toLocaleString('ko-KR')}만 원</b></span>
    <i aria-hidden="true">F27 / 0${seat + 1}</i>
  </div>
  <div class="boarding-terms">
    <p>${role.story}</p>
    <dl>
      <dt>능력</dt><dd>${role.perk}</dd>
      <dt>약점</dt><dd>${role.weakness}</dd>
      <dt>목표</dt><dd>${role.goal}</dd>
    </dl>
    <div class="boarding-stats">역량 <b>${role.skill}</b> 행복 <b>${role.happiness}</b> 신뢰 <b>${role.trust}</b></div>
  </div>`
}

export function embark({ modal, drawArts, start, cancel }) {
  let mode = 'speed'
  let seat = 0
  const counts = { multi: 2, coop: 1 }
  const count = () => counts[mode] ?? 1
  // The first N seats play. Keep the spare roles in the same permutation so
  // changing the group size or swapping two tickets cannot duplicate a job.
  const seats = roles.map((_, i) => i)
  const homes = [2, 0, 1, 3, 4, 5]
  function swap(i, j) {
    ;[seats[i], seats[j]] = [seats[j], seats[i]]
  }
  for (let i = seats.length - 1; i > 0; i--) swap(i, Math.floor(Math.random() * (i + 1)))

  modal(
    '2027년 1월 출항',
    '미래섬 승선권',
    `
    <section class="embark">
      <div class="voyage">
        <h3>게임 모드</h3>
        <div class="trip-options" role="group" aria-label="게임 모드">
          ${Object.entries(modes)
            .map(
              ([key, item]) => `
            <button data-mode="${key}">${art(symbols[key])}${item.name}<small>${duration(key)}</small></button>
          `,
            )
            .join('')}
        </div>
        <p id="voyageInfo" aria-live="polite"></p>
      </div>
      <div class="passengers">
        <div id="party">
          <div class="seat-count" role="group" aria-label="참가 인원">
            <strong>참가 인원</strong>
            ${Array.from({ length: 6 }, (_, i) => `<button data-count="${i + 1}">${i + 1}인</button>`).join('')}
          </div>
          <div id="seatList" role="group" aria-label="직업을 고를 플레이어"></div>
        </div>
        <div class="role-head">
          <h3 id="roleHeading"></h3>
          <button id="shuffleRole">${art('dice')}무작위 배정</button>
        </div>
        <div class="role-options" role="group" aria-labelledby="roleHeading">
          ${roles.map((r, i) => `<button data-role="${i}">${art(r.icon)}${r.name}<small></small></button>`).join('')}
        </div>
        <p id="seatTip" class="small">다른 사람이 고른 직업을 누르면 두 사람의 직업이 바뀝니다.</p>
        <label class="home-select">소속 국가·지역
          <select id="homeRegion">${countries.map((c, i) => `<option value="${i}">${c.flag} ${c.name} · ${sectors[c.sector].name}</option>`).join('')}</select>
        </label>
        <p class="small" id="homePerk" aria-live="polite"></p>
        <div id="homeModels" aria-live="polite"></div>
        <div class="boarding-pass" aria-live="polite" aria-atomic="true"></div>
      </div>
      <footer>
        <button id="cancelTrip">돌아가기</button>
        <button id="depart"></button>
      </footer>
    </section>`,
    'flag',
  )

  const root = document.querySelector('#body .embark')
  const find = (selector) => root.querySelector(selector)
  const group = (key, fn) => root.querySelectorAll(`[data-${key}]`).forEach((b) => fn(b, b.dataset[key]))
  function render() {
    const n = count()
    group('mode', (button, key) => button.setAttribute('aria-pressed', key === mode))
    find('#voyageInfo').textContent = modes[mode].description
    find('#party').hidden = !counts[mode]
    group('count', (button, num) => {
      button.hidden = mode === 'multi' && num === '1'
      button.setAttribute('aria-pressed', Number(num) === n)
    })
    const roster = find('#seatList')
    roster.hidden = n === 1
    if (roster.childElementCount !== n) {
      roster.innerHTML = seats
        .slice(0, n)
        .map((_, i) => `<button data-seat="${i}"></button>`)
        .join('')
    }
    group('seat', (button, i) => {
      button.setAttribute('aria-pressed', Number(i) === seat)
      button.textContent = `P${Number(i) + 1} ${countries[homes[i]].flag} ${roles[seats[i]].name}`
    })
    find('#roleHeading').textContent = n > 1 ? `P${seat + 1} 직업 선택` : '직업 선택'
    group('role', (button, index) => {
      const owner = seats.indexOf(Number(index))
      button.setAttribute('aria-pressed', owner === seat)
      button.querySelector('small').textContent = n > 1 && owner < n ? `P${owner + 1}` : ''
    })
    find('#seatTip').hidden = n === 1
    find('#homeRegion').value = homes[seat]
    const c = countries[homes[seat]]
    find('#homePerk').textContent =
      `${c.detail} 우호도 2로 출발해 ${sectors[c.sector].name} +2%p. 협력기에는 ${sectors[partnerSectors[homes[seat]]].name} +1%p, 경쟁기 또는 긴장도 60 이상이면 대신 주력 분야 −3%p.`
    find('#homeModels').innerHTML = modelCard({ home: homes[seat] }, true)
    find('.boarding-pass').innerHTML = pass(roles[seats[seat]], seat)
    find('#depart').textContent = `${modes[mode].name} · ${n}인 출발`
    drawArts(root)
  }

  find('#homeRegion').onchange = (e) => {
    homes[seat] = Number(e.target.value)
    render()
  }
  root.onclick = (event) => {
    const button = event.target.closest('button')
    if (!button) return
    const data = button.dataset
    if (button.id === 'depart') return start(mode, seats.slice(0, count()), homes.slice(0, count()))
    if (button.id === 'cancelTrip') return cancel()
    if (data.mode) {
      mode = data.mode
      seat = Math.min(seat, count() - 1)
    } else if (data.count) {
      counts[mode] = Number(data.count)
      seat = Math.min(seat, count() - 1)
    } else if (data.seat) seat = Number(data.seat)
    else if (data.role) swap(seat, seats.indexOf(Number(data.role)))
    else if (button.id === 'shuffleRole') {
      // Reroll just this seat, leaving every other player's choice intact.
      swap(seat, count() + Math.floor(Math.random() * (seats.length - count())))
    }
    render()
  }
  render()
}
