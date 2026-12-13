import { modelCard, modelSummary, modelReport, modelPreview } from './foundation-view.js'
import {
  services,
  damage,
  served,
  penalty,
  productivity,
  recoveryRate,
  recoveryMonths,
  plan,
  civicScore,
  publicRank,
  civicEnding,
} from './society.js'

import { createSound } from './sound.js'
import { panelArt, sectorFor } from './show.js'
import { tiles, bonus, summary } from './year.js'
import { sectors } from './exchange.js'
import { allocate } from './season.js'
import { charm } from './charms.js'
import { pilot } from './island.js'
import { stage } from './stage.js'
import { modes, embark } from './embark.js'
import { cinematic } from './cinema.js'
import { roles } from './origins.js'
import { countries, indicators, partnerSectors, homeEffects } from './universe.js'
import { homeGoal, assignHome } from './voyage.js'
import {
  active,
  newRun,
  validRun,
  upgrade,
  lock,
  respond,
  choicesFor,
  pick,
  standings,
  year,
  month,
  bulletin,
  playerName,
  offer,
  accept,
  cards,
  useCard,
  envoy,
  forecastMonth,
  epilogues,
} from './voyage.js'
const $ = (s) => document.querySelector(s)
const key = 'future-island-2027.v2'
let game = newRun('speed', undefined, undefined, [2]),
  busy = false,
  timeout,
  clock,
  stopMovie,
  badges = []
try {
  const saved = JSON.parse(localStorage.getItem(key))
  const old = JSON.parse(localStorage.getItem('future-island-2027.v1'))
  if (validRun(saved)) game = saved
  else if (old?.market?.history?.length) game = upgrade(old) ?? game
  const list = JSON.parse(localStorage.getItem('island-badges'))
  if (Array.isArray(list)) badges = list.filter((x) => typeof x === 'string')
} catch {}
const dialog = $('#sheet')
const board = stage(
  $('#island'),
  (i) => {
    if (!busy) place(i)
  },
  () => {
    if (!busy) worldNews()
  },
)
const reduced = matchMedia('(prefers-reduced-motion: reduce)')
const me = () => active(game)
const role = () => roles[me().role]
const who = () => playerName(game, game.seat)
const date = () => year(game) + '년 ' + month(game) + '월'
const latest = () => game.log.at(-1)
const report = () => latest()?.reports[game.seat]
const multiplayer = () => game.players.length > 1
const money = (x, d = 2) => x.toLocaleString('ko-KR', { maximumFractionDigits: d })
const sign = (x) => (x > 0 ? '+' : '') + money(x)
const tone = (x) => (x > 0 ? 'up' : x < 0 ? 'down' : '')
const pct = (x, unit = '%') => '<b class="' + tone(x) + '">' + sign(x) + unit + '</b>'
const escape = (s) => String(s).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;')
const names = { skill: '역량', trust: '신뢰', happiness: '행복', cash: '생활비' }
const short = ['AI 모델', '보안·안전', '인프라', '에이전트', '전력·에너지', '피지컬 AI']
const art = (name) => '<span class="art" aria-hidden="true" data-art="' + name + '"></span>'
const symbols = {
  volume: '<path d="M11 4 6 9H3v6h3l5 5z M16 9l6 6m0-6-6 6"/>',
  on: '<path d="M11 4 6 9H3v6h3l5 5z M15 8q4 4 0 8 M18 5q7 7 0 14"/>',
  menu: '<path d="M4 6h16M4 12h16M4 18h16"/>',
  help: '<circle cx="12" cy="12" r="9"/><path d="M9 9c0-4 6-4 6 0 0 2-3 2-3 4m0 3v.2"/>',
  arrow: '<path d="m9 5 7 7-7 7"/>',
  close: '<path d="m6 6 12 12M6 18 18 6"/>',
  focus: '<path d="M8 3H3v5m13-5h5v5M3 16v5h5m13-5v5h-5"/><circle cx="12" cy="12" r="4"/>',
  rotate: '<path d="M3 11a9 9 0 1 1 2 7M3 4v7h7"/>',
  in: '<path d="M4 12h16M12 4v16"/>',
  out: '<path d="M4 12h16"/>',
  layers: '<path d="m2 8 10-5 10 5-10 5zM2 12l10 5 10-5M2 16l10 5 10-5"/>',
}
const svg = (id) =>
  '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round">' +
  symbols[id] +
  '</svg>'
document.querySelectorAll('[data-symbol]').forEach((el) => (el.innerHTML = svg(el.dataset.symbol)))
function drawArts(root = document) {
  root.querySelectorAll('[data-art]:empty').forEach((el) => {
    const canvas = document.createElement('canvas')
    canvas.width = canvas.height = 144
    const ctx = canvas.getContext('2d')
    if (el.dataset.art === 'me') pilot(ctx, 72, 121, 114)
    else charm(ctx, el.dataset.art, 72, 72, 124)
    el.append(canvas)
  })
}
let audioState = 'paused'
const sound = createSound((state) => {
  audioState = state
  showAudioState()
})
const audioKey = 'future-island-sound.v1'
const mix = { music: 0.35, effects: 0.6 }
try {
  const saved = JSON.parse(localStorage.getItem(audioKey))
  for (const key of Object.keys(mix)) {
    if (Number.isFinite(saved?.[key]) && saved[key] >= 0 && saved[key] <= 1) mix[key] = saved[key]
  }
} catch {}
function showAudioState() {
  const running = audioState === 'running'
  const active = running && (mix.music || mix.effects)
  const status =
    audioState === 'unsupported'
      ? '이 브라우저에서는 소리를 지원하지 않습니다.'
      : !mix.music
        ? '배경음악 꺼짐'
        : running
          ? '배경음악 재생 중'
          : '배경음악 재생 대기 중'
  $('#startMusic').hidden = !mix.music || audioState !== 'paused' || document.hidden
  $('#sound').innerHTML = svg(active ? 'on' : 'volume')
  $('#sound').setAttribute('aria-label', '소리 설정 · ' + status)
  if ($('#musicStatus')) $('#musicStatus').textContent = status
}
function setMix(save = true) {
  sound.configure(mix)
  showAudioState()
  if (save) {
    try {
      localStorage.setItem(audioKey, JSON.stringify(mix))
    } catch {}
  }
}
sound.setMood(game.turn === 1 ? 'intro' : 'normal')
setMix(false)
function activateAudio() {
  if (mix.music || mix.effects) void sound.unlock()
}
if (mix.music) activateAudio()
document.addEventListener('click', activateAudio, true)
document.addEventListener(
  'keydown',
  (e) => {
    if (!e.repeat && ['Space', 'Enter'].includes(e.code)) activateAudio()
  },
  true,
)
window.addEventListener('pagehide', (e) => {
  if (!e.persisted) sound.dispose()
})
function soundSettings() {
  const knobs = [
    ['music', '배경음악', 'music'],
    ['effects', '효과음', 'dice'],
  ]
  modal(
    '미래섬 라디오',
    '소리 설정',
    '<p id="musicStatus" role="status"></p>' +
      knobs
        .map(
          ([key, name, icon]) =>
            '<div class="field volume-field"><label for="' +
            key +
            '">' +
            art(icon) +
            name +
            '</label><output for="' +
            key +
            '"></output><input id="' +
            key +
            '" type="range" min="0" max="100" step="1"></div>',
        )
        .join('') +
      '<div class="split">' +
      btn('quiet', '모두 끄기', 'tab') +
      btn('audition', '효과음 듣기', 'tab') +
      btn('restore', '기본 음량', 'tab') +
      '</div>' +
      primary('back', '닫기'),
    'music',
  )
  const sync = () => {
    setMix()
    for (const [key] of knobs) {
      const input = $('#' + key)
      input.value = Math.round(mix[key] * 100)
      input.previousElementSibling.textContent = input.value === '0' ? '꺼짐' : input.value + '%'
    }
  }
  for (const [key] of knobs) {
    $('#' + key).oninput = (e) => {
      mix[key] = Number(e.target.value) / 100
      sync()
      activateAudio()
    }
    $('#' + key).onchange = () => {
      if (key === 'effects') sound.play('buy')
    }
  }
  $('[data-do="quiet"]').onclick = () => {
    mix.music = mix.effects = 0
    sync()
  }
  $('[data-do="restore"]').onclick = () => {
    mix.music = 0.35
    mix.effects = 0.6
    sync()
    activateAudio()
    sound.play('select')
  }
  $('[data-do="audition"]').onclick = async () => {
    if (!mix.effects) {
      $('#tag').textContent = '효과음 음량을 올려 주세요.'
      return
    }
    if (await sound.unlock()) sound.play('finish')
    else $('#tag').textContent = '이 브라우저에서 재생을 허용해 주세요.'
  }
  sync()
}
function toast(t) {
  clearTimeout(timeout)
  $('#toast').textContent = t
  $('#toast').className = 'show'
  timeout = setTimeout(() => ($('#toast').className = ''), 2500)
}

let storage = true
function save() {
  try {
    localStorage.setItem(key, JSON.stringify(game))
    storage = true
  } catch {
    if (storage) toast('저장 공간 부족으로 이번 창에서만 진행됩니다.')
    storage = false
  }
}
function commit() {
  save()
  render()
}

function axInfo(city) {
  const ax = productivity(city)
  const scale = Math.max(160, ax.processed)
  const row = (label, n, redo = 0) =>
    `<div class="ax-line"><span>${label}</span><span class="ax-track"><i style="width:${(100 * n) / scale}%"></i><i style="width:${(100 * redo) / scale}%"></i></span><b>${n}건</b></div>`
  return `<div class="ax-report"><div class="fund-line"><b>AX · AI Transformation</b><strong>+${ax.completed - 100}%</strong></div>
 같은 예산과 100시간으로 정상 완료한 업무
 ${row('AI 도입 전', 100)}${row('AI 활용', ax.completed, ax.rework)}
 <p>총 ${ax.processed}건 − <span class="redo">재작업 ${ax.rework}건</span> = 정상 완료 <b>${ax.completed}건</b></p>
 <p class="small">무료 이용권과 전환 교육은 처리량을 늘리고 안전·권리는 재작업을 줄입니다. 현재 AX로 다른 공공사업의 예산 효과가 ${money(ax.gain / 2)}% 커집니다.${ax.completed > 200 ? ' 기본사회 평가에는 최대 100% 향상까지 반영합니다.' : ''}</p></div>`
}
const civicRows = () => publicRank(game, standings(game, false))
function coverageGrid(p) {
  return `<div class="coverage">${services.map(([name, , icon], i) => `<span>${art(icon)}${name}<b>${served(p.city)[i]}%</b></span>`).join('')}</div>`
}
function recoveryInfo(p = me()) {
  const c = p.city,
    n = c.outage.reduce((a, b) => a + b, 0) * 10
  return `<div class="recovery ${n ? 'damaged' : ''}"><b>${n ? '복구 중 · 서비스 중단 ' + n + '명' : '서비스 정상'}</b> · 매월 잔여 피해 ${recoveryRate(c)}% 복구
 ${n ? '<br>현재 속도로 ' + recoveryMonths(c) + '개월 후 완전 복구' : ''}
 <br>누적 피해 ${c.unserved}인·월 · ${c.monthsDown}개월 중단 · 감점 ${money(penalty(c))}점</div>`
}
function civicPanel() {
  const p = me(),
    c = p.city
  modal(
    who() + ' · ' + date(),
    'AI 기본사회 ' + civicScore(p, game.mode) + '점',
    `<p>앞의 다섯 지표는 대상 주민 1,000명 중 서비스를 받는 비율입니다. 복원력과 AX는 복구 능력과 업무 생산성입니다. 가장 낮은 분야부터 개선해 보세요.</p>
 ${coverageGrid(p)}${axInfo(p.city)}${recoveryInfo(p)}
 <p>사고 발생 시 보안 투자와 안전·권리가 초기 피해를 줄입니다. 지역 복구센터와 AX에 투자하면 복구 속도가 빨라집니다. 월 복구율은 기본 15%에 복원력의 70%와 AX의 15%를 더한 값입니다. 소수점은 버립니다. 한 명이 한 달간 이용하지 못하면 1인·월입니다.</p>
 <div class="note">기본사회 지수 = 일곱 지표 평균의 70% + 최저 지표의 30%. ${game.mode === 'world' ? '세계 패권에서는 이 값의 80%에 우호도 합계 × 0.5점을 더합니다. ' : ''}누적 피해 100인·월마다 1점씩, 최대 15점을 뺍니다. 복구 후에도 감점은 남습니다.</div>
 <h3>공공사업 · 누적 ${money(c.spent)}만 원</h3>
 ${services.map(([name, title, icon, help, ids], i) => `<details><summary>${title} · ${c.counts[i]}회</summary><p>${help}. 연관 산업은 ${ids.map((j) => short[j]).join('·')}입니다.</p></details>`).join('')}
 ${btn('objectives', '승리 조건과 직업 목표')}${btn('profile', '내 직업과 생활비')}${primary('ranks', '다른 지역과 비교')}`,
    'globe',
  )
}
function programPicker() {
  const p = me(),
    city = p.city
  const r = plan(p, report().profit, game.world)
  const preview = { ...city, coverage: r.coverage }
  const next = served(preview)
  return `<div class="policy-box">
 <div class="fund-line"><b>이달의 공공사업</b> ${r.budget}만 원</div>
 <label>예산을 쓸 곳 <select id="policy">${services.map(([name, title], i) => `<option value="${i}" ${i === r.i ? 'selected' : ''}>${title} · ${served(city)[i]}%</option>`).join('')}</select></label>
 <p>${services[r.i][0]} <b>${served(city)[r.i]}% → ${next[r.i]}%</b> · 다음 달 ${['기술 +2', '사회 신뢰 +2', '실업 −3', '안전 +3', '전력 부족 −3', '안전 +2 · 사회 신뢰 +1', '기술 +2 · 실업 −1'][r.i]}</p>
 ${r.modelSupport ? `<p>파운데이션 모델 · ${r.i === 0 ? '개발사 보급 지원' : '자체 개발 역량 지원'} +${r.modelSupport} 반영</p>` : ''}
 ${r.i === 6 ? axInfo(preview) : [0, 2, 3].includes(r.i) ? `<p>AX 생산성 +${productivity(city).gain}% → +${productivity(preview).gain}%</p>` : ''}${r.i === 5 ? `<p>월 복구율 ${recoveryRate(city)}% → ${recoveryRate(preview)}%${recoveryMonths(city) ? ' · 복구 예상 ' + recoveryMonths(city) + ' → ' + recoveryMonths(preview) + '개월' : ''}</p>` : ''}
 <label class="extra"><input type="checkbox" id="extraFund" ${city.extra ? 'checked' : ''} ${p.life.cash < 40 ? 'disabled' : ''}>생활비 40만 원 추가 기부</label>
 <details><summary>기본 지원 60만 원 + 수익 연계 지원 ${r.grant}만 원</summary>
 <p>이번 달 투자 이익의 30%를 시에서 최대 100만 원까지 지원합니다. 투자 계좌에서 차감하지 않습니다. 연관 산업 비중과 개인 역량도 보급 속도에 영향을 줍니다. 상황이 나빠지거나 보장률이 65% 이상이면 유지 부담으로 보장률이 떨어질 수 있습니다.</p>
 ${coverageGrid(p)}</details></div>`
}
function bindPolicy() {
  const p = me()
  $('#policy').onchange = (e) => {
    p.city.policy = Number(e.target.value)
    refreshPolicy('#policy')
  }
  $('#extraFund').onchange = (e) => {
    p.city.extra = e.target.checked
    refreshPolicy('#extraFund')
  }
  function refreshPolicy(focus) {
    save()
    $('#program').innerHTML = programPicker()
    drawArts($('#program'))
    bindPolicy()
    $('#decisions').innerHTML = decisionButtons()
    $(focus).focus({ preventScroll: true })
  }
}
function decisionButtons() {
  const r = latest()
  return r.incident
    ? '<h3>사업 확정과 사고 대응</h3>' + showOptions()
    : primary('pick', '사업 확정 · ' + tiles[me().life.pos].name + ' 이동')
}

function leaderboard(detail = false, finance = false) {
  let rows = finance ? standings(game, false) : civicRows()
  if (!detail && rows.length > 7)
    rows = rows.filter((r, i) => i < 6 || r.mine || (i === 6 && rows.slice(0, 6).some((x) => x.mine)))
  return rows
    .map(
      (
        r,
      ) => `<span class="rankrow ${r.mine ? 'mine' : ''}"><span class="place">${r.place}</span>${art(r.icon)}
 <span><b>${r.name}</b>${detail ? `<small>${r.strategy}</small>` : ''}</span>
 <span class="number">${finance ? money(r.balance) : r.score + '점'}<small>${finance ? sign(r.gain) + '%' : detail ? '최저 · ' + services[r.weak][0] + ' ' + r.floor + '%' : ''}</small></span></span>`,
    )
    .join('')
}
function stats() {
  const l = me().life
  return (
    '<span class="stat">' +
    art('coin') +
    '<span>생활비</span><b>' +
    money(l.cash) +
    '만</b></span>' +
    [
      ['skill', 'book', '#337af5'],
      ['happiness', 'heart', '#ff688a'],
      ['trust', 'gem', '#19be96'],
    ]
      .map(
        ([k, icon, color]) =>
          '<span class="stat" aria-label="' +
          names[k] +
          ' ' +
          l[k] +
          '">' +
          art(icon) +
          '<span>' +
          names[k] +
          '</span><i style="--value:' +
          l[k] +
          '%;--color:' +
          color +
          '"></i><b>' +
          l[k] +
          '</b></span>',
      )
      .join('')
  )
}

function mood() {
  if (game.phase === 'alert')
    return [2, 5].includes(game.pending.event.tier)
      ? 'innovation'
      : game.pending.event.tier >= 3
        ? 'crisis'
        : 'normal'
  if (game.phase === 'end') return game.lost ? 'loss' : 'win'
  if (game.phase === 'news') return report().profit < 0 ? 'loss' : 'success'
  return game.phase === 'ready' && game.turn === 1 ? 'intro' : 'normal'
}
function goalLabel() {
  return (
    { world: '기본사회·외교', survival: '12개월 생존', coop: '안전·신뢰 50', endless: '기본사회 성장' }[
      game.mode
    ] || '기본사회 1위'
  )
}
function countryEffect(delta) {
  const c = countries[me().home]
  if (!c) return ''
  const rates = delta ?? homeEffects(me().home, bulletin(game).kind, game.world.tension)
  return (
    c.flag +
    ' ' +
    c.name +
    ' · ' +
    short[c.sector] +
    ' 우호도 +' +
    me().relations[me().home] +
    '%p · ' +
    rates
      .map((v, i) => (v ? short[i] + ' ' + sign(v) + '%p' : ''))
      .filter(Boolean)
      .join('')
  )
}
function objectives() {
  const p = me(),
    c = countries[p.home],
    row = civicRows().find((r) => r.mine)
  const met = epilogues(game)[game.seat].goalMet
  const mode = modes[game.mode]
  modal(
    modes[game.mode].name +
      ' · ' +
      game.turn +
      (game.mode === 'endless' ? '' : ' / ' + mode.months) +
      '개월',
    goalLabel(),
    `<p>${mode.description}</p><div class="summary">${who()} · 기본사회 ${row.score}점 · ${row.place}위 · 우호도 ${row.influence}점</div>
 ${coverageGrid(p)}${btn('player', 'AX·복원력과 점수 계산 보기')}<h3>공동 생존 조건</h3><p>매달 결산 후 AI 안전성과 사회적 신뢰가 모두 0보다 높아야 합니다.</p>
 <div class="note">AI 안전성 ${game.world.safety} / 100 · 사회적 신뢰 ${game.world.trust} / 100</div>
 <h3>${role().name} · ${met ? '목표 달성' : '직업 목표'}</h3><p>${role().goal}</p>
 ${c ? `<h3>${c.flag} ${c.name} 산업 대사 · ${homeGoal(p) ? '달성' : '추가 도전'}</h3><p>${short[c.sector]} 시설 ${p.levels[c.sector]} / 2단계 · ${short[partnerSectors[p.home]]} 시설 ${p.levels[partnerSectors[p.home]]} / 1단계 · 자국 우호도 ${p.relations[p.home]} / 3</p><div class="note">${countryEffect()}</div>` : ''}
 ${modelCard(p)}
 <p class="small">직업 목표와 산업 대사 배지는 최종 결산 시 획득합니다. 기본사회 순위와 별개입니다.</p>
 <div class="split">${btn('profile', '내 직업', 'tab')}${btn('envoy', '외교', 'tab')}${btn('log', '여정 기록', 'tab')}</div>${primary('back', '돌아가기')}`,
    'flag',
  )
}
function render() {
  const p = me(),
    m = month(game),
    w = bulletin(game),
    style = mood()
  sound.setQuarter(Math.ceil(m / 3))
  sound.setMood(style)
  $('#date').innerHTML =
    `<strong>${year(game)}년 <em>${m}월</em></strong><small>${modes[game.mode].name}</small><span class="progress">${Array.from({ length: 12 }, (_, i) => `<i class="${i < m - 1 || (game.phase === 'end' && i === m - 1) ? 'done' : i === m - 1 ? 'now' : ''}"></i>`).join('')}</span>`
  $('#date').insertAdjacentHTML(
    'beforeend',
    '<span class="objective">목표 · ' + goalLabel() + ' ›</span>',
  )
  $('#ranks').innerHTML =
    `<span class="section-title">${art('medal')}기본사회 순위${svg('arrow')}</span>` + leaderboard()
  $('#player').innerHTML =
    `<span class="section-title">${art(role().icon)}${multiplayer() ? who() + ' ' : ''}${role().name}${svg('arrow')}</span>` +
    coverageGrid(p)
  $('#world').innerHTML =
    `${art('globe')}<span><small>안전 ${game.world.safety} · 신뢰 ${game.world.trust} · 외교</small>${w.title}</span>${svg('arrow')}`
  $('#desk').innerHTML = `${art('gift')}<span>황금카드 ${p.cards.length} · 거래</span>`
  $('#player .section-title').insertAdjacentHTML('afterbegin', countries[p.home]?.flag ?? '')
  $('#begin').hidden = game.turn !== 1 || game.phase !== 'ready' || game.chosen
  $('#roll strong').textContent = busy
    ? '이동 중…'
    : (multiplayer() ? who() + ' ' : '') +
      {
        ready: '주사위 굴리기',
        alert: '특별 속보',
        news: '시장 소식',
        choice: '나의 선택',
        episode: '직업 이야기',
        end: '최종 결산',
      }[game.phase]
  for (const b of ['invest', 'roll', 'desk', 'begin']) $('#' + b).disabled = busy
  drawArts()
  board.set(p.life)
  board.climate({
    levels: p.levels,
    month: m,
    year: year(game),
    mood: style === 'intro' ? 'normal' : style,
    positions: game.players.map((h) => h.life.pos),
    active: game.seat,
  })
}
function clearScene() {
  stopMovie?.()
  stopMovie = null
  clearInterval(clock)
  dialog.classList.remove('movie', 'urgent')
}
function movie(tier, sector) {
  dialog.classList.add('movie')
  stopMovie = cinematic($('#film'), tier, sector, reduced.matches)
}
dialog.addEventListener('close', () => {
  if (!dialog.open) clearScene()
})
function modal(tag, title, html, icon) {
  clearScene()
  $('#tag').textContent = tag
  $('#body').innerHTML =
    '<div class="lead">' + (icon ? art(icon) : '') + '<h2 id="title">' + title + '</h2></div>' + html
  drawArts(dialog)
  if (!dialog.open) dialog.showModal()
  dialog.scrollTop = 0
  $('#close').focus({ preventScroll: true })
}
const btn = (id, label, cls = 'option') =>
  '<button class="' + cls + '" data-do="' + id + '">' + label + '</button>'
const primary = (id, label) => btn(id, label, 'primary')
const link = (f) =>
  '<a target="_blank" rel="noopener noreferrer" href="https://hollobit.github.io/AI2027/forecasts/' +
  f.id +
  '.html">전망 근거 ' +
  f.id +
  ' ↗</a>'
const rates = (changes, unit = '%') =>
  '<div class="rates">' +
  changes.map((x, i) => '<span class="row">' + short[i] + pct(x, unit) + '</span>').join('') +
  '</div>'
const forecast = (f) =>
  '<div class="note">' + f.text + '<br>원문 추정 ' + f.p + '% (±' + f.unc + '%p) · ' + link(f) + '</div>'
const worldBox = (w) =>
  '<h3>' +
  w.title +
  '</h3><p>' +
  w.text +
  '</p>' +
  rates(w.changes, '%p') +
  '<p class="small">세 달 동안 매월 수익률에 더하는 게임 효과 · ' +
  link(w) +
  '</p>'

function worldNews() {
  const w = bulletin(game),
    p = me()
  modal(
    '세계 관측소 · ' + date(),
    '세계 지표와 외교',
    `<div class="gauges">${indicators.map(([k, label, hint]) => `<details><summary>${label}<b>${game.world[k]}</b><meter min="0" max="100" value="${game.world[k]}"></meter></summary>${hint}</details>`).join('')}</div>
 <p class="small">각 지표를 누르면 산업에 미치는 영향을 볼 수 있어요. 안전이나 신뢰가 0이 되면 모두 패배합니다.</p>
 ${btn('envoy', '국가·지역별 협력 제안 · 우호도 ' + p.relations.reduce((a, b) => a + b, 0) + '점')}
 ${modelCard(p)}${worldBox(w)}${impact()}${primary('invest', '투자 전략 보기')}`,
    'globe',
  )
  panelArt('world')
}
function impact() {
  return `<p class="small">같은 비중과 개인 보너스로 분기 국제 효과만 뺀 계좌와 비교한 차이 &nbsp; <b>${sign(me().balance - me().baseline)}만 원</b></p>`
}
function diplomacy(free = false) {
  if (me().home === undefined && game.phase === 'ready') {
    modal(
      '이전 여정 이어하기',
      '소속 국가·지역을 선택하세요',
      '<p>선택한 지역의 우호도 2로 출발합니다. 이 여정 동안 지역은 유지됩니다.</p>' +
        countries
          .map((c, i) =>
            btn(
              'home' + i,
              c.flag +
                ' ' +
                c.name +
                ' · ' +
                short[c.sector] +
                '<small>' +
                modelSummary({ home: i }) +
                '</small>',
            ),
          )
          .join(''),
      'flag',
    )
    return
  }
  const p = me(),
    price = game.mode === 'world' ? 35 : 60,
    competitive = game.world.tension >= 50 || bulletin(game).kind === '경쟁'
  modal(
    '세계 외교 · 생활비 ' + money(p.life.cash) + '만 원',
    free ? '국제 협력권 사용' : '외교 사절단',
    `<p>${free ? '비용 없이 한 지역의 우호도를 2 올립니다.' : '매월 한 곳과 협력해 우호도를 1 높입니다. 비용은 ' + price + '만 원입니다.'} 단계마다 해당 분야 월 수익률에 가산됩니다. 다른 지역의 우호도가 2 이상이면 AI 모델에 20% 이상 투자할 때 연구 +1을 추가로 얻습니다.</p>
 ${p.used.envoy !== undefined && !free ? '<div class="note">이달 협력 지역 · ' + countries[p.used.envoy].name + '</div>' : ''}
 ${countries.map((c, i) => `<button data-do="${free ? 'free' : 'send'}${i}" class="option" ${game.phase !== 'ready' || p.relations[i] === 5 || (!free && (p.used.envoy !== undefined || p.life.cash < price)) ? 'disabled' : ''}>${c.flag} ${c.name} · ${p.relations[i]} / 5<small>${c.detail}<br>${short[c.sector]} +${c.bonus}%p / 단계 ${competitive && !free ? ' · ' + countries[c.rival].name + ' 우호도 −1' : ''}</small></button>`).join('')}${btn('world', '세계 지표 보기')}`,
    'globe',
  )
}
function desk() {
  const p = me(),
    { terms, bot } = offer(game)
  modal(
    who() + ' · ' + date(),
    '황금카드와 거래',
    `<p>한 달에 카드 한 장과 거래 한 건을 쓸 수 있어요. 홀수 달에 한 장씩, 최대 세 장까지 받습니다.</p>
 ${p.used.card !== undefined ? '<div class="note">사용한 카드 · ' + cards[p.used.card][0] + '</div>' : ''}
 ${p.used.card === 1 && game.phase === 'ready' ? '<div class="note">' + forecastMonth(game).title + rates(forecastMonth(game).changes) + '세계 지표와 특별 속보 적용 전입니다.</div>' : ''}
 ${p.cards.map((i) => `<button class="option gold" data-do="card${i}" ${p.used.card !== undefined || (i === 8 ? game.phase !== 'news' : game.phase !== 'ready') ? 'disabled' : ''}>${art(cards[i][1])} ${cards[i][0]}<small>${cards[i][2]}</small></button>`).join('') || '<p>다음 지급일까지 빈 가방입니다.</p>'}
 <h3>${sectors[bot].rival}의 제안 · ${terms[0]}</h3><p>${terms[1]}</p>
 ${p.alliance !== null ? '동맹 중 · ' + sectors[p.alliance].rival + (game.phase === 'ready' ? btn('break', '동맹 종료', 'tab') : '') : ''}
 ${game.phase === 'ready' && !p.used.deal && p.life.cash >= terms[2] ? primary('accept', '거래 수락하기') : '<p class="note">' + (p.used.deal ? '이번 달 거래 완료' : game.phase === 'ready' ? '생활비 부족' : '다음 달에 거래할 수 있어요.') + '</p>'}
 ${btn('envoy', '외교 사절단 보내기')}${btn('book', '황금카드 9종 보기')}`,
    'gift',
  )
}
function cardMenu(i) {
  if (i === 8) return openWeights(true)
  if (i === 5) return diplomacy(true)
  const select = [0, 3, 6].includes(i)
  modal(
    '한 달에 한 장',
    cards[i][0],
    '<p>' +
      cards[i][2] +
      '</p>' +
      (select
        ? sectors
            .map((s, j) =>
              btn(
                'use' + i + '-' + (i === 0 ? j + 1 : j),
                i === 0 ? j + 1 + '칸' : s.name + ' · ' + me().levels[j] + '단계',
              ),
            )
            .join('')
        : primary('use' + i, '카드 사용')) +
      btn('desk', '돌아가기'),
    cards[i][1],
  )
}
function use(i, arg) {
  if (!useCard(game, i, arg)) {
    $('#tag').textContent = '지금은 사용할 수 없어요. 다른 대상을 선택하세요.'
    return
  }
  sound.play('card')
  commit()
  if (i === 1) return desk()
  if (i === 8) return news()
  dialog.close()
  board.reward(cards[i][1])
  toast(cards[i][0] + ' 사용 완료')
}
function openWeights(swap = false) {
  const locked = game.phase !== 'ready' && !swap
  const w = bulletin(game)
  let weights = me().weights.slice()
  const mix = '<div id="mix" class="allocation"></div>'
  const effect = w.changes
    .map((n, i) => (n ? short[i] + ' ' + sign(n) + '%p' : ''))
    .filter(Boolean)
    .join(' · ')
  modal(
    '기본사회 투자 · ' + month(game) + '월',
    swap ? '포트폴리오 교체' : '나의 투자 전략',
    '<div class="note">' +
      btn('world', w.title + ' ↗', 'link') +
      '<br>이달 국제 효과 &nbsp; ' +
      effect +
      '</div>' +
      (swap
        ? '<p>이번 달 분야별 수익률을 다시 반영합니다. 직업 보너스와 시설 성장, 연구 성과와 거래 조건은 유지됩니다.</p>' +
          rates(report().personal)
        : '<p>' + role().perk + '</p><p class="small">' + countryEffect() + '</p>') +
      '<p class="small">' +
      (locked
        ? '이미 거래를 마쳤습니다. 이번 달에 적용된 비중입니다.'
        : '비중 하나를 조절하면 나머지가 비례해 바뀝니다. 이번 달부터 다음 변경 전까지 같은 비율로 매달 재투자합니다.') +
      '</p>' +
      (!locked && !swap && me().home !== undefined
        ? '<div id="modelPreview" aria-live="polite"></div>'
        : '') +
      mix +
      sectors
        .map(
          (s, i) =>
            '<div class="field" style="--tint:' +
            s.color +
            '"><label for="s' +
            i +
            '">' +
            art(s.icon) +
            s.name +
            '</label><output></output><input aria-label="' +
            s.name +
            ' 비중" type="range" id="s' +
            i +
            '" min="0" max="100" step="any" ' +
            (locked ? 'disabled' : '') +
            '></div>',
        )
        .join('') +
      (locked
        ? primary('finance', '수익률 비교')
        : btn('equal', '여섯 분야 균등 배분', 'link') + primary('apply', '비중 적용하기')),
    'coin',
  )
  function sync() {
    if ($('#modelPreview')) $('#modelPreview').innerHTML = modelPreview(me(), weights)
    $('#mix').innerHTML = weights
      .map((n, i) => '<i style="width:' + n + '%;background:' + sectors[i].color + '"></i>')
      .join('')
    dialog.querySelectorAll('input').forEach((el, i) => {
      el.value = weights[i]
      el.previousElementSibling.textContent = money(weights[i], 1) + '%'
      el.oninput = () => {
        weights = allocate(weights, i, Math.round(+el.value))
        sync()
      }
    })
  }
  sync()
  if (!locked) {
    $('[data-do="equal"]').onclick = () => {
      weights = sectors.map(() => 100 / sectors.length)
      sync()
    }
    $('[data-do="apply"]').onclick = () => {
      if (swap) return use(8, weights)
      me().weights = weights
      commit()
      dialog.close()
      toast('투자 비중을 적용했어요. 주사위를 굴리세요.')
      sound.play('invest')
    }
  }
}
function chart() {
  const history = game.log
  if (!history.length) return ''
  const points = [Array(game.players.length + 6).fill(1000), ...history.map((r) => r.balances)]
  const low = Math.min(...points.flat()),
    high = Math.max(...points.flat())
  const y = (n) => 124 - (103 * (n - low)) / Math.max(1, high - low)
  return (
    '<svg class="chart" viewBox="0 0 420 157" role="img" aria-label="월별 투자 자산 추이, 굵은 선은 나의 계좌">' +
    '<path d="M50 ' +
    y(1000) +
    'H407" stroke="#9db3ca" stroke-dasharray="5 4"/>' +
    '<g fill="#53688b" font-size="12"><text x="4" y="23">' +
    Math.ceil(high) +
    '</text><text x="4" y="125">' +
    Math.floor(low) +
    '</text><text x="42" y="149">출발</text><text x="374" y="149">' +
    history.length +
    '개월</text></g>' +
    [...standings(game)]
      .sort((x, y) => y.index - x.index)
      .map(
        (r) =>
          '<polyline points="' +
          points.map((p, i) => 52 + (345 * i) / history.length + ',' + y(p[r.index])).join(' ') +
          '" stroke="' +
          r.color +
          '" stroke-width="' +
          (r.mine ? 4.5 : 2.4) +
          '" fill="none" stroke-linejoin="round"/>',
      )
      .join('') +
    '</svg>'
  )
}

function compare(finance = false) {
  const rows = finance ? standings(game, false) : civicRows()
  modal(
    modes[game.mode].name + ' · ' + rows.length + '인 대회',
    finance ? '투자 순위' : 'AI 기본사회 순위',
    `<div class="split">${btn('ranks', '기본사회', 'tab')}${btn('finance', '투자 계좌', 'tab')}</div>
 <p>${finance ? '각자 1,000만 원으로 출발합니다. 투자 이익에 따라 공공사업 지원금이 늘어납니다.' : modes[game.mode].description + ' 각 지역의 가장 낮은 지표가 점수의 30%를 차지합니다.'}</p>
 ${finance ? chart() + impact() : ''}${leaderboard(true, finance)}
 ${btn('player', '우리 지역 기본사회 지표')}${btn('desk', '경쟁자의 제안 확인')}${btn('atlas0', '여섯 분야 투자 도감')}${btn('log', '사건과 투자 기록')}`,
    'medal',
  )
  dialog.querySelectorAll('.rankrow').forEach((el, i) => {
    const r = rows[i]
    el.style.borderLeft = '4px solid ' + r.color
    const p = [...game.players, ...game.bots][r.index]
    if (!r.human && finance)
      el.querySelector('small').textContent +=
        ' ' +
        r.weights
          .map((x, j) => (x ? short[j] + ' ' + x + '%' : ''))
          .filter(Boolean)
          .join(' · ')
    if (finance && p.home !== undefined) el.querySelector('small').textContent += ' · ' + modelSummary(p)
    if (!finance)
      el.querySelector('small').textContent =
        r.strategy.split(' · ')[0] +
        ' · AX ' +
        productivity(p.city).gain +
        '% · 복구율 ' +
        recoveryRate(p.city) +
        '% · 누적 피해 ' +
        p.city.unserved +
        '인·월'
  })
}
function player() {
  const l = me().life
  const income = l.owned.reduce((n, i) => n + tiles[i].income, 0)
  modal(
    '생활비와 투자 대회 계좌는 별개입니다',
    who() + ' · ' + role().name,
    '<p>' +
      role().story +
      '</p>' +
      btn('objectives', '대회 목표와 소속 지역 확인') +
      '<div class="note">' +
      role().perk +
      '<br>목표 · ' +
      role().goal +
      '</div>' +
      stats() +
      '<div class="summary">인생 점수 <b>' +
      money(summary(l).score) +
      '점</b><br>월 수입 ' +
      (100 + income + bonus(l)) +
      '만 원 · 기본 100 + 사업 ' +
      income +
      ' + 보너스 ' +
      bonus(l) +
      '</div><p>역량이 65 이상이면 매달 40만 원, 신뢰가 65 이상이면 30만 원을 더 받아요.</p>' +
      '<h3>내 사업 ' +
      l.owned.length +
      '곳</h3>' +
      (l.owned
        .map((i) => btn('tile' + i, tiles[i].name + ' · 매월 +' + tiles[i].income + '만 원'))
        .join('') || '<p>사업 칸에 도착해 생활비로 투자하면 다음 달부터 수입이 생깁니다.</p>') +
      '<h3>산업별 시설</h3><p class="small">매월 투자 비중을 누적해 60, 160, 300점마다 성장합니다. 한 단계마다 해당 분야에 +0.5%p를 더합니다.</p>' +
      rates(me().levels, '단계') +
      btn('log', '올해의 기록 보기'),
    'me',
  )
}
function place(i) {
  const t = tiles[i]
  modal(
    '미래섬 지도 · ' + (i + 1) + ' / 24',
    t.name,
    '<p>' +
      t.story +
      '</p>' +
      forecast(t.forecast) +
      (t.price
        ? '<div class="summary">사업 매입가 ' + t.price + '만 원 · 월수입 ' + t.income + '만 원</div>'
        : '') +
      btn('map', '전체 지도 목록'),
    t.icon,
  )
  panelArt('post', i)
}
function map() {
  modal(
    '미래섬 · 원문 전망 24건',
    '어디로 떠날까요?',
    '<p class="small">칸을 눌러 장소와 관련 전망을 확인하세요. 이동은 주사위가 결정합니다.</p><div class="map">' +
      tiles
        .map((t, i) => btn('tile' + i, art(t.icon) + t.name + (me().life.pos === i ? ' · 현재' : '')))
        .join('') +
      '</div>',
  )
}
function showOptions() {
  return choicesFor(game)
    .map((o, i) => {
      const effects = Object.entries(o.delta)
        .filter(([, n]) => n)
        .map(
          ([k, n]) =>
            '<span class="' +
            tone(n) +
            '">' +
            names[k] +
            ' ' +
            sign(n) +
            (k === 'cash' ? '만' : '') +
            '</span>',
        )
        .join(' &nbsp; ')
      return (
        '<button data-do="pick' +
        i +
        '" class="option" ' +
        (o.disabled ? 'disabled' : '') +
        '>' +
        o.label +
        (o.disabled ? ' · 생활비 부족' : '') +
        '<small>' +
        (effects || '추가 변화 없음') +
        (o.detail ? ' · ' + o.detail : '') +
        '</small></button>'
      )
    })
    .join('')
}

function news() {
  const r = latest(),
    a = report()
  modal(
    date() + ' · ' + who() + ' · ' + (r.incident ? '돌발 사고' : '시장 소식'),
    r.title,
    `<p>${r.text}</p>${rates(r.changes)}
 <div class="note ${r.incident ? 'alert' : ''}">${who()}의 투자 손익 <b>${sign(a.profit)}만 원</b> · ${money(me().balance)}만 원
 ${a.note ? '<br>' + a.note : ''}${a.growth?.length ? '<br>시설 성장 · ' + a.growth.join(', ') : ''}<br>${countryEffect(a.homeDelta)}${a.research ? '<br>' + modelReport(a.research) : ''}<br>${link(r)}</div>
 ${me().cards.includes(8) && me().used.card === undefined && a.personal ? btn('card8', '황금카드 · 이달 포트폴리오 교체', 'tab') : ''}
 ${r.chain.length ? '<p class="small">' + r.chain.join('<br>') + '</p>' : ''}
 ${a.repaired || a.down ? recoveryInfo() + '<p class="small">이달 ' + (a.repaired || 0) * 10 + '명 서비스 복구</p>' : ''}
 <div id="program">${programPicker()}</div><div id="decisions">${decisionButtons()}</div>`,
    r.incident ? 'bolt' : 'globe',
  )
  panelArt('market', sectorFor(r.id), r.incident)
  bindPolicy()
}
function choice() {
  const l = me().life,
    t = tiles[l.pos]
  modal(
    who() + ' · ' + l.month + '월 · 주사위 ' + l.die + '칸 이동',
    t.name,
    '<p class="small">' +
      escape(l.history[0].text) +
      (report()?.program
        ? '<br>공공사업 · ' + report().programName + ' 확정 · 기본사회 ' + report().publicScore + '점'
        : '') +
      '</p><p>' +
      t.story +
      '</p>' +
      forecast(t.forecast) +
      '<h3>나의 선택</h3><p class="small">생활비 ' +
      money(l.cash) +
      '만 원 · 역량 ' +
      l.skill +
      ' · 행복 ' +
      l.happiness +
      ' · 신뢰 ' +
      l.trust +
      '</p>' +
      showOptions(),
    t.icon,
  )
  panelArt('post', l.pos)
}

function alertScene() {
  const e = game.pending.event,
    timed = e.tier >= 3
  const tier = ['일반', '희귀', '특급', '위기', '재난', '전설', '블랙스완'][e.tier]
  modal(
    who() + ' · ' + tier + ' 속보 · 생활비 ' + money(me().life.cash) + '만 원',
    e.title,
    `<div class="feature"><div><canvas id="film"></canvas><p>${e.text}</p>${e.affected !== undefined ? `<p class="small">${services[e.affected][0]} 중단 위기 · 월 복구율 ${recoveryRate(me().city)}%</p>` : ''}${rates(e.changes, '%p')}</div>
 <div>${timed ? '<div class="countdown"><b id="seconds">15</b>초 뒤 마지막 선택 자동 적용</div>' : ''}
 ${e.choices
   .map(
     (
       c,
       i,
     ) => `<button class="option" data-do="respond${i}" ${c.cost > me().life.cash ? 'disabled' : ''}>${c.label}
 <small>${c.cost ? '-' + c.cost + '만 원' : '무료'} ${c.bonus ? ' · 내 수익률 ' + sign(c.bonus) + '%p' : ''}<br>${c.detail}${e.affected !== undefined ? ' · 중단 ' + (me().used.card === 2 ? 0 : damage(me(), e, c.loss) * 10) + '명' : ''}</small></button>`,
   )
   .join('')}
 <p class="small">안전 ${game.world.safety} · 사회적 신뢰 ${game.world.trust} ${multiplayer() ? '· 세계 지표에는 참가자 선택의 평균을 적용합니다.' : ''}</p></div></div>`,
  )
  movie(e.tier, e.sector)
  sound.play(mood() === 'innovation' ? 'innovation' : timed ? 'crisis' : 'news')
  if (timed) {
    dialog.classList.add('urgent')
    if (!game.deadline) {
      game.deadline = Date.now() + 15000
      save()
    }
    let last = 16
    const tick = () => {
      const left = Math.ceil((game.deadline - Date.now()) / 1000)
      if (left <= 0) return answer(e.choices.length - 1)
      if (left !== last) {
        $('#seconds').textContent = left
        if (left <= 4) sound.play('tick')
        last = left
      }
    }
    clock = setInterval(tick, 180)
    tick()
  }
}
function answer(i) {
  const event = game.pending.event
  if (game.deadline && Date.now() >= game.deadline) i = event.choices.length - 1
  clearScene()
  respond(game, i)
  commit()
  if (game.phase === 'alert') return handoff()
  resume()
}
function handoff() {
  const label =
    game.phase === 'ready'
      ? '투자와 주사위'
      : game.phase === 'alert'
        ? '특별 속보 대응'
        : '나의 시장 결과'
  modal(
    date() + ' · ' + label,
    who() + '에게 기기를 넘겨 주세요',
    '<p>' +
      role().name +
      '의 차례입니다. ' +
      (game.phase === 'ready'
        ? '모든 참가자의 투자가 끝나면 시장 소식을 공개합니다.'
        : '준비되면 계속하세요.') +
      '</p>' +
      primary('proceed', who() + ' 시작'),
    role().icon,
  )
}
function resume() {
  if (game.phase === 'alert') return alertScene()
  if (game.phase === 'news') {
    sound.play(report().profit < 0 ? 'loss' : 'success')
    return news()
  }
  if (game.phase === 'choice') return choice()
  if (game.phase === 'episode') {
    const e = role().episode
    modal(
      who() + ' · ' + role().name + '의 이야기',
      e.title,
      '<p>' + e.text + '</p>' + showOptions(),
      role().icon,
    )
    panelArt('market', me().role % 6)
    return
  }
  if (game.phase === 'end') return result()
  dialog.close()
}
function select(id) {
  const prior = game.seat,
    phase = game.phase
  pick(game, id)
  commit()
  if (game.phase === 'end') {
    sound.play(game.lost ? 'loss' : 'victory')
    return result()
  }
  sound.play('select')
  if (multiplayer() && prior !== game.seat) return handoff()
  if (game.phase !== 'ready') return resume()
  dialog.close()
  board.reward(phase === 'episode' ? 'star' : 'coin')
  if (month(game) % 3 === 1) {
    sound.play('quarter')
    return worldNews()
  }
  toast(me().life.history[0]?.text || '새해가 시작됐어요.')
}
async function play() {
  if (busy || dialog.open) return
  if (game.phase !== 'ready') return resume()
  busy = true
  render()
  const p = me()
  lock(game, 1 + Math.floor(Math.random() * 6))
  save()
  try {
    await board.move(p.life.die, (name, step) => sound.play(name, step))
    sound.play('land')
  } finally {
    busy = false
    render()
    if (multiplayer()) handoff()
    else resume()
  }
}
function log() {
  modal(
    date() + ' · ' + who(),
    '여정 기록',
    game.log.length
      ? game.log
          .slice()
          .reverse()
          .map((r, i) => {
            const a = r.reports[game.seat]
            return `<details ${!i ? 'open' : ''}><summary>${r.turn}개월 · ${r.title}</summary>
 <p>${r.text} ${link(r)}</p>${rates(r.changes)}
 <div class="note">${a.weights.map((w, j) => short[j] + ' ' + money(w, 1) + '%').join(' · ')}<br>${money(r.balances[game.seat])}만 원 (${sign(a.profit)}만)
 <br>${[r.event, a.note, a.answer, a.action, a.episode, modelReport(a.research), a.programName, a.ax && 'AX +' + (a.ax.completed - 100) + '% · 정상 완료 ' + a.ax.completed + '건 · 재작업 ' + a.ax.rework + '건', a.program ? a.publicScore + '점 · 중단 ' + (a.down || 0) * 10 + '명' : '', ...r.chain].filter(Boolean).map(escape).join('<br>')}</div>${worldBox(r.world)}</details>`
          })
          .join('')
      : '<p>주사위를 굴리면 여기에 기록이 쌓입니다.</p>',
    'book',
  )
}
function result() {
  const rows = civicRows(),
    stories = epilogues(game),
    winners = rows
      .filter((r) => r.place === 1)
      .map((r) => r.name)
      .join(' · ')
  const heading = game.lost
    ? '공동 패배'
    : game.mode === 'coop'
      ? '협력 성공!'
      : game.mode === 'survival'
        ? '생존 성공!'
        : '기본사회 1위 · ' + winners
  badges = [...new Set([...badges, ...stories.flatMap((a) => [a.title, ...a.badges])])]
  try {
    localStorage.setItem('island-badges', JSON.stringify(badges))
  } catch {}
  modal(
    date() + ' · ' + modes[game.mode].name + ' 결산',
    heading,
    `<canvas id="film"></canvas><p>세계 안전 ${game.world.safety} · 사회적 신뢰 ${game.world.trust}</p>

 ${stories
   .map((a, i) => {
     const p = game.players[i],
       r = rows.find((r) => r.index === i),
       [title, text] = civicEnding(p, game)
     return `<h3>${playerName(game, i)} · ${title}</h3><p>${text}</p>
  <div class="summary">AI 기본사회 <b>${r.score}점 · ${r.place}위</b><br>공공사업 ${money(p.city.spent)}만 원 · 투자 ${money(p.balance)}만 원</div>
  ${modelCard(p)}${coverageGrid(p)}${recoveryInfo(p)}${axInfo(p.city)}<details><summary>직업 후일담 · ${a.title}</summary><p>${a.text}</p>${a.badges.join(' · ')}</details>`
   })
   .join('')}
 ${btn('finance', '투자 성과 비교')}
 <div class="split">${btn('ranks', '순위 비교', 'tab')}${btn('log', '사건 기록', 'tab')}${btn('badges', '업적', 'tab')}</div>
 ${primary('restart', '새로운 여정 시작하기')}${btn('download', '결산 기록 저장하기')}`,
    'medal',
  )
  movie(game.lost ? 8 : 7, 0)
}
function download() {
  const text = [
    '미래섬 · ' + modes[game.mode].name + ' · ' + date(),
    ...epilogues(game).map(
      (e, i) => playerName(game, i) + ' ' + e.title + ' ' + e.text + ' ' + e.badges.join(', '),
    ),
    ...civicRows().map((r) => r.place + '위 ' + r.name + ' 기본사회 ' + r.score + '점'),
    ...game.players.map((p, i) => {
      const ax = productivity(p.city)
      return `${playerName(game, i)} · ${modelSummary(p)} · AX +${ax.completed - 100}% · 100시간에 ${ax.processed}건 처리 · 재작업 ${ax.rework}건 · 정상 완료 ${ax.completed}건 · 월 복구율 ${recoveryRate(p.city)}% · 누적 피해 ${p.city.unserved}인·월`
    }),
    ...standings(game, false).map(
      (r) => '투자 ' + r.place + '위 ' + r.name + ' ' + r.balance + '만 원 ' + r.gain + '%',
    ),
    ...game.log.map((r) =>
      [
        r.turn + '개월 ' + r.title,
        r.world.title,
        r.event,
        ...r.chain,
        ...r.reports.map((a, i) =>
          [
            playerName(game, i),
            a.note,
            a.answer,
            a.action,
            a.episode,
            modelReport(a.research),
            a.programName,
            a.ax && `AX +${a.ax.completed - 100}%`,
            a.publicScore,
            r.balances[i] + '만 원',
            a.weights.map((x, j) => short[j] + ' ' + money(x) + '%').join(' / '),
          ]
            .filter(Boolean)
            .join(' · '),
        ),
      ]
        .filter(Boolean)
        .join('\n'),
    ),
    '가상 게임 · https://hollobit.github.io/AI2027/',
  ].join('\n\n')
  const a = document.createElement('a')
  a.href = URL.createObjectURL(new Blob([text], { type: 'text/plain;charset=utf-8' }))
  a.download = 'AI-기본사회-' + year(game) + '.txt'
  a.click()
  setTimeout(() => URL.revokeObjectURL(a.href), 2000)
}

function story() {
  modal(
    modes[game.mode].name + ' · ' + who() + '의 출발',
    role().name + '의 첫 항해',
    `<p>${role().story}</p><div class="note">${role().perk}<br>${role().weakness}</div><h3>나의 목표</h3><p>${role().goal}</p><p>${modes[game.mode].description}</p><p>${countryEffect()}</p>${modelCard(me())}${btn('objectives', '세부 목표 보기')}${primary('back', '미래섬으로')}`,
    role().icon,
  )
  panelArt('post', 0)
}
function setup() {
  embark({
    modal,
    drawArts,
    start(mode, ids, homes) {
      game = newRun(mode, ids, undefined, homes)
      game.chosen = true
      view('reset')
      commit()
      sound.play('quarter')
      story()
    },
    cancel: () => dialog.close(),
  })
}
function help() {
  modal(
    '플레이 가이드 · ' + modes[game.mode].name,
    '미래섬에서 살아가기',
    `<p>${modes[game.mode].description}</p>
 <h3>1. 직업과 여정 선택</h3><p>상단 날짜를 누르면 목표를 확인할 수 있습니다. 매달 시장 소식에서 공공사업 하나를 정하세요. 투자 이익에 비례해 지원금이 늘어납니다. 바로 굴리면 한국 소속 무작위 직업으로 스피드 대회에 참가합니다. 메뉴의 새 게임에서 모드, 인원, 직업, 소속 지역을 지정하세요. 친구와 할 때는 한 기기를 넘겨 가며 투자하고, 모두가 주사위를 굴린 뒤 시장 결과를 확인합니다.</p>
 <h3>2. 투자와 협상</h3><p>투자금은 각자 1,000만 원입니다. 매월 주사위를 굴리기 전에 비중을 바꾸고 거래 제안을 살펴보세요. 황금카드는 최대 3장, 한 달 한 장입니다. 외교는 왼쪽 아래 국제 소식에서 진행합니다.</p>
 <h3>3. 섬의 미래</h3><p>플레이어 평균 투자 65%와 경쟁자 평균 투자 35%가 세계에 영향을 줍니다. 지구본을 눌러 산업에 닥칠 변화를 알아보세요. 공통 시장 수익률에 우호도와 시설 보너스를 더해 투자 비중으로 평균을 내고, 직업·거래·사건 효과를 반영해 매달 복리로 정산합니다.</p>
 <h3>4. 위기를 넘기세요</h3><p>위기 등급부터는 15초 안에 결정하세요. 시간이 지나면 마지막 선택이 적용됩니다. 안전이나 사회적 신뢰가 0이면 모두 패배합니다. 협력 모드는 연말 두 지표가 각각 50 이상이어야 승리합니다.</p>
 <h3>5. AX와 복원력</h3><p>AI 업무 혁신은 같은 시간과 예산으로 정확히 끝내는 일의 양을 늘려요. 재작업을 뺀 생산성 향상률이 AX입니다. 지역 복구센터를 키우면 중단된 서비스가 빨리 복구돼 누적 피해가 줄어요. 내 지역의 AX 생산성을 눌러 계산 내역을 확인하세요.</p>
 <h3>6. 생활비와 사업</h3><p>주사위를 굴리면 매월 생활비 100만 원과 사업 수익을 받습니다. 출발 통과 시 200만 원이 추가됩니다. 역량과 신뢰가 각각 65 이상이면 매달 40만 원과 30만 원을 더 받습니다. 직업과 목표는 내 정보에서 확인하세요.</p>
 <div class="note">기본사회 지수는 일곱 지표 평균 70%와 가장 낮은 지표 30%를 더한 뒤 누적 피해 감점을 뺍니다. 세계 패권은 외교 점수도 반영합니다.</div>
 <p class="small">드래그로 회전, 스크롤로 확대, 스페이스로 주사위를 굴립니다. <a href="https://hollobit.github.io/AI2027/" target="_blank" rel="noopener noreferrer">AI 2027 전망</a>을 각색한 게임이며 사건과 수익률은 가상입니다.</p>${btn('story', '내 직업 이야기 읽기')}`,
    'book',
  )
}
function menu() {
  modal(
    'AI 2027 기본사회 마블 · ' + modes[game.mode].name,
    '미래섬 메뉴',
    `<p>${storage ? '이 기기에 진행 상황을 자동 저장합니다.' : '이 창에서만 기록이 유지됩니다.'}</p>` +
      [
        ['objectives', 'flag', '게임 목표와 달성 현황'],
        ['story', 'rocket', '내 직업 이야기'],
        ['profile', 'coffee', '생활비와 사업 관리'],
        ['desk', 'gift', '황금카드와 거래'],
        ['envoy', 'flag', '외교 사절단'],
        ['atlas0', 'brain', '여섯 분야 투자 도감'],
        ['help', 'book', '게임 방법'],
        ['map', 'globe', '24개 장소와 전망'],
        ['log', 'briefcase', '여정 기록'],
        ['player', 'globe', '기본사회 · AX와 복원력'],
        ['finance', 'medal', '투자 성과 비교'],
        ['badges', 'star', '업적과 엔딩'],
        ['restart', 'dice', '새 게임'],
      ]
        .map(([id, icon, title]) => btn(id, '<span class="menurow">' + art(icon) + title + '</span>'))
        .join('') +
      (game.mode === 'endless' && game.phase === 'ready' && game.log.length
        ? btn('retire', '무한 모드 결산하기')
        : ''),
  )
}
const actions = {
  help,
  story,
  log,
  objectives,
  world: worldNews,
  invest: () => openWeights(),
  ranks: () => compare(),
  finance: () => compare(true),
  player: civicPanel,
  profile: player,
  map,
  download,
  menu,
  desk,
  begin: setup,
  envoy: () => diplomacy(),
  back: () => dialog.close(),
  proceed: resume,
  badges: () =>
    modal(
      '이 기기의 모든 여정',
      '업적과 엔딩',
      badges.length
        ? badges.map((x) => '<div class="note">🏅 ' + escape(x) + '</div>').join('')
        : '<p>여정을 마치면 이곳에 결말과 배지가 쌓입니다.</p>',
      'medal',
    ),
  book: () =>
    modal(
      '황금카드 9종',
      '카드 도감',
      cards
        .map(
          ([title, icon, text]) => '<h3 class="lead">' + art(icon) + title + '</h3><p>' + text + '</p>',
        )
        .join('') + btn('desk', '돌아가기'),
      'book',
    ),
  accept() {
    if (accept(game)) {
      commit()
      sound.play('deal')
      desk()
    }
  },
  break() {
    if (game.phase === 'ready') {
      me().alliance = null
      commit()
      desk()
    }
  },
  retire: () =>
    modal('무한 모드', '여기서 결산할까요?', primary('finish', '여정 마치기') + btn('back', '계속하기')),
  finish() {
    if (game.mode === 'endless' && game.phase === 'ready') {
      game.phase = 'end'
      commit()
      result()
    }
  },
  restart: () =>
    modal(
      '새 게임',
      '새로운 여정을 떠날까요?',
      '<p>승선권에서 출발을 누르면 이 여정은 새 게임으로 교체됩니다. 획득한 업적은 남습니다.</p>' +
        primary('new', '모드와 직업·국가 선택') +
        btn('back', '현재 게임 유지'),
    ),
  new: setup,
}
dialog.onclick = (e) => {
  const id = e.target.closest('button')?.dataset.do
  if (!id) return
  const [, key, n, arg] = /^([a-z]+)(\d+)?(?:-(\d+))?$/.exec(id) || []
  if (key === 'atlas' || key === 'alarm') atlas(+n, key === 'alarm')
  else if (key === 'pick') select(n === undefined ? null : +n)
  else if (key === 'respond') answer(+n)
  else if (key === 'tile') place(+n)
  else if (key === 'card') cardMenu(+n)
  else if (key === 'use') use(+n, arg === undefined ? undefined : +arg)
  else if (key === 'home') {
    if (assignHome(me(), +n)) {
      commit()
      diplomacy()
    }
  } else if (key === 'free') use(5, +n)
  else if (key === 'send') {
    if (envoy(game, +n)) {
      commit()
      sound.play('deal')
      diplomacy()
    }
  } else actions[id]?.()
}
dialog.addEventListener('cancel', (e) => {
  if (dialog.classList.contains('urgent')) e.preventDefault()
})
$('#close').onclick = () => {
  if (!dialog.classList.contains('urgent')) dialog.close()
}
for (const id of ['player', 'menu', 'world', 'invest', 'ranks', 'help', 'begin', 'desk'])
  $('#' + id).onclick = () => {
    if (!busy) actions[id]()
  }
$('#in').onclick = () => view('in')
$('#out').onclick = () => view('out')
$('#date').onclick = () => {
  if (!busy) objectives()
}
$('#roll').onclick = play
function view(id) {
  $('#top').setAttribute('aria-pressed', String(board.view(id)))
}
for (const id of ['rotate', 'reset', 'top']) $('#' + id).onclick = () => view(id)
$('#sound').onclick = () => {
  if (!busy) soundSettings()
}
document.addEventListener(
  'click',
  (e) => {
    if (
      e.target.closest?.('#menu,#ranks,#player,#help,#world,#date,#rotate,#reset,#top,#invest,#in,#out')
    )
      sound.play('click')
  },
  true,
)
document.addEventListener('keydown', (e) => {
  if (dialog.open || e.repeat || e.altKey || e.ctrlKey || e.metaKey) return
  if (e.code === 'Space' && e.target === document.body) {
    e.preventDefault()
    play()
  }
  if (e.key === '+' || e.key === '=') view('in')
  if (e.key === '-') view('out')
})
render()
save()
if (game.phase === 'alert' && game.deadline) resume()
const profiles = [
  [
    '모모는 더 똑똑하고 저렴한 모델을 만드는 회사에 투자해요.',
    '기업 계약과 새 기능이 기회입니다. 평가 오류가 드러나면 주문이 줄어들 수 있어요.',
  ],
  [
    '단비는 AI의 신원과 동작을 검증하는 회사에 투자해요.',
    '새 인증 기준은 검증 수요를 늘리지만 정상 거래를 막으면 보상 비용이 들어요.',
  ],
  [
    '토리는 메모리와 AI 서버, 클라우드에 투자해요.',
    '데이터센터 증설은 호재지만 클라우드 장애나 전력 부족은 부담이에요.',
  ],
  [
    '루미는 예약부터 업무까지 대신하는 AI 비서에 투자해요.',
    '여러 앱을 연결할 때 기회가 커져요. 잘못된 업무 처리로 계약을 잃기도 합니다.',
  ],
  [
    '해솔은 발전소와 전력망, 변압기에 투자해요.',
    '장기 전력 계약은 기회지만 정전이나 연결 지연에는 손실을 볼 수 있어요.',
  ],
  [
    '두리는 로봇이 실제 현장에서 일하는 기술에 투자해요.',
    '반복되는 창고 업무에서 주문이 늘어도 낯선 가정에서의 시연은 실패할 수 있어요.',
  ],
]
function atlas(i = 0, incident = false) {
  const s = sectors[i],
    r = standings(game, false).find((v) => v.index === i + game.players.length)
  const previous = (i + 5) % 6,
    next = (i + 1) % 6
  modal(
    '투자 도감 · ' + (i + 1) + ' / 6',
    s.name,
    '<div class="split">' +
      btn('atlas' + previous, '‹ 이전', 'tab') +
      btn((incident ? 'atlas' : 'alarm') + i, incident ? '평상시 보기' : '사고 장면 보기', 'tab') +
      btn('atlas' + next, '다음 ›', 'tab') +
      '</div>' +
      '<p>' +
      profiles[i][0] +
      ' ' +
      profiles[i][1] +
      '</p><div class="summary">' +
      r.name +
      '의 계좌 · ' +
      r.place +
      '위<br><b>' +
      money(r.balance) +
      '만 원</b> &nbsp; ' +
      pct(r.gain) +
      '</div>' +
      '<div class="split">' +
      btn('finance', '투자 순위', 'tab') +
      btn('invest', '투자 전략', 'tab') +
      '</div>',
    s.icon,
  )
  panelArt('market', i, incident)
}
