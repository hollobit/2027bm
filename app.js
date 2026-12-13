import { createSound } from './sound.js'
import { panelArt, sectorFor } from './show.js'
import { tiles, bonus, summary } from './year.js'
import { sectors, rank, worldImpact, quarter } from './exchange.js'
import { begin, check, advance, options, decide, allocate } from './season.js'
import { charm } from './charms.js'
import { pilot } from './island.js'
import { stage } from './stage.js'
const $ = (s) => document.querySelector(s)
const key = 'future-island-2027.v1'
let game = begin(),
  busy = false,
  timeout
try {
  const saved = JSON.parse(localStorage.getItem(key))
  if (check(saved)) game = saved
} catch {}
const dialog = $('#sheet')
const board = stage($('#island'), (i) => {
  if (!busy) place(i)
})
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
function commit(next) {
  game = next
  try {
    localStorage.setItem(key, JSON.stringify(game))
    storage = true
  } catch {
    if (storage) toast('저장 공간을 쓸 수 없어 이 창에서만 진행됩니다.')
    storage = false
  }
}
const currentWorld = () =>
  game.step === 'news' || game.step === 'choice' ? game.market.history.at(-1).world : quarter(game.market)
function leaderboard(detail = false) {
  return rank(game.market)
    .map(
      (r) =>
        '<span class="rankrow ' +
        (r.index ? '' : 'mine') +
        '"><span class="place">' +
        r.place +
        '</span>' +
        art(r.index ? sectors[r.index - 1].icon : 'me') +
        '<span><b>' +
        r.name +
        '</b><small>' +
        (detail ? r.strategy : r.index ? short[r.index - 1] : '내 투자') +
        '</small></span><span class="number">' +
        money(r.balance, detail ? 2 : 0) +
        '<small class="' +
        tone(r.gain) +
        '">' +
        sign(r.gain) +
        '%</small></span></span>',
    )
    .join('')
}
function stats() {
  const l = game.life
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
function render() {
  const { life: l, step } = game
  sound.setQuarter(Math.ceil(l.month / 3))
  const world = currentWorld()
  $('#date').title = '올해의 기록'
  $('#date').innerHTML =
    '<strong>2027년 <em>' +
    l.month +
    '월</em></strong><small>' +
    Math.ceil(l.month / 3) +
    '분기</small><span class="progress">' +
    Array.from(
      { length: 12 },
      (_, i) =>
        '<i class="' +
        (step === 'end' || i + 1 < l.month ? 'done' : i + 1 === l.month ? 'now' : '') +
        '"></i>',
    ).join('') +
    '</span>'
  $('#ranks').innerHTML =
    '<span class="section-title">' +
    art('medal') +
    '투자 순위<small class="unit">만 원</small>' +
    svg('arrow') +
    '</span>' +
    leaderboard()
  $('#player').innerHTML =
    '<span class="section-title">' + art('me') + '나의 인생' + svg('arrow') + '</span>' + stats()
  $('#world').innerHTML =
    art('globe') +
    '<span><small>' +
    Math.ceil(l.month / 3) +
    '분기 · 국제 ' +
    world.kind +
    '</small>' +
    world.title +
    '</span>' +
    svg('arrow')
  $('#roll strong').textContent = busy
    ? '이동 중…'
    : { ready: '주사위 굴리기', news: '시장 소식', choice: '선택 이어가기', end: '연말 결산' }[step]
  $('#invest').disabled = busy
  $('#roll').disabled = busy
  drawArts()
  board.set(l)
}
function modal(tag, title, html, icon) {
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
const impact = () =>
  '<p class="small">같은 비중으로 국제 효과 없이 투자했을 때와 비교하면 내 계좌 차이는 <b>' +
  sign(worldImpact(game.market)) +
  '만 원</b>입니다.</p>'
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
  modal(
    '국제 ' + currentWorld().kind,
    '2027년 ' + Math.ceil(game.life.month / 3) + '분기',
    worldBox(currentWorld()) + impact() + primary('invest', '투자 전략 보기'),
    'globe',
  )
  panelArt('world')
}
function openWeights() {
  const locked = game.step !== 'ready'
  const w = currentWorld()
  let weights = game.market.weights.slice()
  const mix = '<div id="mix" class="allocation"></div>'
  const effect = w.changes
    .map((n, i) => (n ? short[i] + ' ' + sign(n) + '%p' : ''))
    .filter(Boolean)
    .join(' · ')
  modal(
    '모의 투자 대회 · ' + game.life.month + '월',
    '나의 투자 전략',
    '<div class="note">' +
      btn('world', w.title + ' ↗', 'link') +
      '<br>이달 국제 효과 &nbsp; ' +
      effect +
      '</div>' +
      '<p class="small">' +
      (locked
        ? '이미 거래를 마쳤습니다. 이번 달에 적용된 비중입니다.'
        : '비중 하나를 조절하면 나머지가 비례해 바뀝니다. 이번 달부터 다음 변경 전까지 같은 비율로 매달 재투자합니다.') +
      '</p>' +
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
        ? primary('ranks', '수익률 비교')
        : btn('equal', '여섯 분야 균등 배분', 'link') + primary('apply', '비중 적용하기')),
    'coin',
  )
  function sync() {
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
      commit({ ...game, market: { ...game.market, weights } })
      dialog.close()
      toast('투자 비중을 적용했어요. 주사위를 굴리세요.')
      sound.play('invest')
    }
  }
}
function chart() {
  const { history } = game.market
  if (!history.length) return ''
  const points = [Array(7).fill(1000), ...history.map((r) => r.balances)]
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
    '월</text></g>' +
    [...rank(game.market)]
      .sort((x, y) => y.index - x.index)
      .map(
        (r) =>
          '<polyline points="' +
          points.map((p, i) => 52 + (345 * i) / history.length + ',' + y(p[r.index])).join(' ') +
          '" stroke="' +
          r.color +
          '" stroke-width="' +
          (r.index ? 2.4 : 4.5) +
          '" fill="none" stroke-linejoin="round"/>',
      )
      .join('') +
    '</svg>'
  )
}
function compare() {
  const m = game.market
  modal(
    '동일한 시장 · 7인 대회',
    '투자 순위',
    '<p>모두 1,000만 원으로 출발합니다. 여섯 경쟁자는 각자 한 분야에 전액 투자합니다. 순위는 투자 계좌만 비교합니다.</p>' +
      chart() +
      '<p class="small">평가액(만 원) · 시작 대비 수익률</p>' +
      leaderboard(true) +
      impact() +
      primary('invest', '나의 투자 전략') +
      btn('atlas0', '여섯 분야 투자 도감') +
      btn('log', '월별 사건과 투자 기록'),
    'medal',
  )
  dialog
    .querySelectorAll('.rankrow')
    .forEach((el, i) => (el.style.borderLeft = '4px solid ' + rank(m)[i].color))
}
function player() {
  const l = game.life
  const income = l.owned.reduce((n, i) => n + tiles[i].income, 0)
  modal(
    '생활비와 투자 대회 계좌는 별개입니다',
    '나의 인생',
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
        .map((t, i) => btn('tile' + i, art(t.icon) + t.name + (game.life.pos === i ? ' · 현재' : '')))
        .join('') +
      '</div>',
  )
}
function showOptions() {
  return options(game)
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
  const l = game.life,
    m = game.market,
    r = m.history.at(-1)
  const profit = r.balances[0] - (m.history.at(-2)?.balances[0] ?? 1000)
  modal(
    '2027년 ' + l.month + '월 · ' + (r.incident ? '돌발 사고' : '시장 소식'),
    r.title,
    '<p>' +
      r.text +
      '</p>' +
      rates(r.changes) +
      '<div class="note ' +
      (r.incident ? 'alert' : '') +
      '">내 계좌 <b>' +
      sign(profit) +
      '만 원</b> · 현재 ' +
      rank(m).find((r) => !r.index).place +
      '위<br>국제 효과를 포함한 가상 수익률 · ' +
      link(r) +
      '</div>' +
      (r.incident
        ? '<h3>어떻게 대응할까요?</h3><p class="small">생활비 ' +
          money(l.cash) +
          '만 원 · 대응은 내 생활에만 영향을 줍니다.</p>' +
          showOptions()
        : primary('pick', '도착한 칸 보기 · ' + tiles[l.pos].name)),
    r.incident ? 'bolt' : 'globe',
  )
  panelArt('market', sectorFor(r.id), r.incident)
}
function choice() {
  const l = game.life,
    t = tiles[l.pos]
  modal(
    l.month + '월 · 주사위 ' + l.die + '칸 이동',
    t.name,
    '<p class="small">' +
      escape(l.history[0].text) +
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
function pick(id) {
  const prior = game.life
  const next = decide(game, id)
  commit(next)
  render()
  const effect =
    next.step === 'end'
      ? 'finish'
      : next.step === 'ready' && next.life.month % 3 === 1
        ? 'quarter'
        : next.life.owned.length > prior.owned.length
          ? 'buy'
          : 'select'
  sound.play(effect)
  if (game.step === 'choice') return choice()
  dialog.close()
  const reward =
    next.life.owned.length > prior.owned.length
      ? 'flag'
      : next.life.cash > prior.cash
        ? 'coin'
        : next.life.happiness > prior.happiness
          ? 'heart'
          : next.life.skill > prior.skill
            ? 'book'
            : 'gem'
  board.reward(reward)
  if (next.step === 'end') return result()
  if (next.life.month % 3 === 1) return worldNews()
  toast(next.life.history[0].text)
}
async function play() {
  if (busy || dialog.open) return
  if (game.step === 'news') return news()
  if (game.step === 'choice') return choice()
  if (game.step === 'end') return result()
  const next = advance(game, 1 + Math.floor(Math.random() * 6))
  busy = true
  render()
  // Save the roll before the animation so reloads cannot skip a market shock.
  commit(next)
  try {
    await board.move(next.life.die, (name, step) => sound.play(name, step))
    sound.play('land')
    if (!matchMedia('(prefers-reduced-motion: reduce)').matches)
      await new Promise((done) => setTimeout(done, 240))
    sound.play(next.market.history.at(-1).incident ? 'incident' : 'news')
  } finally {
    busy = false
    render()
    news()
  }
}
function log() {
  const { market: m, life: l, responses } = game
  modal(
    '자동 기록 · 2027년',
    '올해의 기록',
    m.history.length
      ? m.history
          .map((r, i) => {
            const answer = r.responses[responses[i]]
            return (
              '<details ' +
              (i === m.history.length - 1 ? 'open' : '') +
              '><summary>' +
              (i + 1) +
              '월 · ' +
              r.title +
              '</summary><p>' +
              r.text +
              ' ' +
              link(r) +
              '</p>' +
              rates(r.changes) +
              '<p class="small">' +
              r.weights.map((w, j) => short[j] + ' ' + money(w, 1) + '%').join(' · ') +
              '</p><div class="note">내 잔액 ' +
              money(r.balances[0]) +
              '만 원' +
              (answer ? '<br>사고 대응 · ' + answer.label : '') +
              '<br>' +
              l.history
                .filter((h) => h.month === i + 1)
                .reverse()
                .map((h) => escape(h.text))
                .join('<br>') +
              '</div>' +
              worldBox(r.world) +
              '</details>'
            )
          })
          .reverse()
          .join('')
      : '<p>첫 주사위를 굴리면 이곳에 한 달씩 기록됩니다.</p>',
    'book',
  )
}
function result() {
  const l = game.life,
    m = game.market,
    life = summary(l),
    rows = rank(m),
    me = rows.find((r) => !r.index)
  const winner = rows
    .filter((r) => r.place === 1)
    .map((r) => r.name)
    .join(' · ')
  modal(
    '2027년 12월 · 한 해의 결산',
    life.title,
    '<p>' +
      life.description +
      '</p><div class="summary">투자 우승 <b>' +
      winner +
      '</b><br>내 투자 순위 <b>' +
      me.place +
      '위</b> · ' +
      money(me.balance) +
      '만 원 (' +
      pct(me.gain) +
      ')<br>인생 점수 <b>' +
      money(life.score) +
      '점</b> · 사업 ' +
      l.owned.length +
      '곳</div>' +
      chart() +
      impact() +
      '<div class="split">' +
      btn('ranks', '전략별 순위', 'tab') +
      btn('log', '사건 돌아보기', 'tab') +
      '</div>' +
      primary('restart', '새로운 한 해 시작하기') +
      btn('download', '내 결산 기록 저장하기'),
    'medal',
  )
  panelArt('post', 18)
}
function download() {
  const { market, life, responses } = game
  const text = [
    '미래섬 2027 · ' + summary(life).title + ' · ' + summary(life).score + '점',
    ...rank(market).map(
      (r) => r.place + '위 ' + r.name + ' ' + r.strategy + ' ' + r.balance + '만원 ' + r.gain + '%',
    ),
    '국제 효과 ' + worldImpact(market) + '만원',
    ...market.history.map((r, i) =>
      [
        i + 1 + '월 ' + r.title,
        r.world.title,
        r.responses[responses[i]]?.label || '',
        r.weights.map((w, j) => short[j] + ' ' + money(w) + '%').join(' / '),
        '평가액 ' + r.balances[0] + '만원',
        ...life.history
          .filter((h) => h.month === i + 1)
          .reverse()
          .map((h) => h.text),
      ].join('\n'),
    ),
    '전망을 각색한 가상 게임 · https://hollobit.github.io/AI2027/',
  ].join('\n\n')
  const a = document.createElement('a')
  a.href = URL.createObjectURL(new Blob([text], { type: 'text/plain;charset=utf-8' }))
  a.download = '미래섬-2027.txt'
  a.click()
  setTimeout(() => URL.revokeObjectURL(a.href), 2000)
}
function story() {
  modal(
    '프롤로그 · 미래섬',
    '2027년, 첫 배가 도착했다',
    '<p>부두에서 작은 로봇이 당신에게 두 개의 통장을 건넵니다. 하나는 새집과 일터를 위한 생활비, 다른 하나는 연말 투자 대회에 쓸 돈. 각각 1,000만 원씩 들어 있어요.</p><p>“섬에 먼저 도착한 여섯 명은 벌써 투자할 곳을 정했어요. 당신은 어떤 미래를 고르겠어요?”</p><h3>올해 마주칠 수 있는 이야기</h3><div class="note">첫 출근 날 후배가 일을 배울 기회를 잃었습니다. 밀린 외주를 끝낼까요, 함께 첫 고객을 만날까요?</div><div class="note">야외 공연을 앞두고 정전이 발생했습니다. 새 행사장을 빌리면 지출이 커집니다. 이웃에게 손을 내밀어 볼까요?</div><p>12월 마지막 배가 떠날 때, 수익률 우승자와 당신의 인생 이야기가 공개됩니다. 매번 다른 칸과 사건이 기다리고 있습니다.</p>' +
      primary('back', '미래섬으로 돌아가기'),
    'rocket',
  )
  panelArt('post', 0)
}
function help() {
  modal(
    '플레이 가이드',
    '미래섬의 열두 달',
    '<h3>1. 투자 대회에 도전하세요</h3><p>일곱 명이 각자 1,000만 원으로 출발합니다. 여섯 경쟁자는 각자 한 분야에 집중하고, 나는 매달 주사위를 굴리기 전에 비중을 바꿀 수 있어요. 기본값은 균등 배분입니다.</p><p>월 수익률은 분야별 시장 사건에 분기별 국제 효과를 더한 값입니다. 매달 직전 잔액에 새 비중을 적용해 복리로 계산해요. 연말 잔액이 같으면 공동 순위입니다.</p>' +
      '<h3>2. 주사위를 굴리세요</h3><p>한 달에 한 번, 1~6칸 이동합니다. 시장 상황은 모두에게 같지만, 사고가 나면 나의 생활에 미칠 영향을 직접 고릅니다. 사고는 매년 3~7번 발생해요.</p>' +
      '<h3>3. 나의 삶을 설계하세요</h3><p>별도 생활비로 사업을 시작하거나 배움과 관계에 투자하세요. 매달 100만 원과 사업 소득을 받고 출발을 통과하면 200만 원을 더 받아요. 역량 65부터 매월 40만 원, 신뢰 65부터 30만 원이 추가됩니다.</p>' +
      '<div class="note">인생 점수 = 생활비 잔액 + 사업 매입가 + (역량 + 행복 + 신뢰) × 20 + 가장 낮은 능력치 × 10. 투자 대회 순위는 별도로 계산합니다.</div>' +
      '<p class="small">드래그로 회전하고 스크롤로 확대합니다. 보드의 칸을 누르면 관련 전망을 볼 수 있어요. 스페이스 키로 주사위를 굴리고 Esc로 창을 닫습니다.</p>' +
      '<p class="small"><a href="https://hollobit.github.io/AI2027/" target="_blank" rel="noopener noreferrer">전종홍의 AI 2027 전망 ↗</a>에서 영감을 받은 창작 게임입니다. 국가별 사건과 매출, 수익률은 가상 설정입니다. 원문 확률은 게임의 발생 빈도에 사용하지 않습니다.</p>' +
      btn('story', '미래섬 이야기 읽기'),
    'book',
  )
}
const actions = {
  help,
  story,
  log,
  world: worldNews,
  invest: openWeights,
  ranks: compare,
  player,
  map,
  download,
  back: () => dialog.close(),
  menu: () =>
    modal(
      'AI 2027 인생마블',
      '미래섬 메뉴',
      '<p class="small">' +
        (storage ? '이 브라우저에 여정을 자동 저장합니다.' : '저장이 제한되어 이 창에서만 진행됩니다.') +
        '</p>' +
        [
          ['story', 'rocket', '미래섬 이야기'],
          ['atlas0', 'brain', '여섯 분야 투자 도감'],
          ['help', 'book', '게임 방법'],
          ['map', 'globe', '24개 장소와 전망'],
          ['log', 'briefcase', '올해의 기록'],
          ['ranks', 'medal', '투자 성과 비교'],
          ['restart', 'dice', '새 게임'],
        ]
          .map(([id, icon, name]) => btn(id, '<span class="menurow">' + art(icon) + name + '</span>'))
          .join(''),
    ),
  restart: () =>
    modal(
      '새 게임',
      '다시 1월로 떠날까요?',
      '<p>지금의 여정을 새 게임으로 교체합니다. 시장 사건과 국제 정세도 새로 정해져요.</p>' +
        primary('new', '새 여정 시작') +
        btn('back', '현재 게임 유지'),
    ),
  new: () => {
    commit(begin())
    dialog.close()
    view('reset')
    render()
    story()
  },
}
dialog.onclick = (e) => {
  const id = e.target.closest('button')?.dataset.do
  if (!id) return
  if (id.startsWith('atlas') || id.startsWith('alarm')) atlas(Number(id.slice(5)), id.startsWith('alarm'))
  else if (id.startsWith('pick')) pick(id === 'pick' ? null : +id.slice(4))
  else if (id.startsWith('tile')) place(+id.slice(4))
  else actions[id]?.()
}
$('#close').onclick = () => dialog.close()
for (const id of ['player', 'menu', 'world', 'invest', 'ranks', 'help'])
  $('#' + id).onclick = () => {
    if (!busy) actions[id]()
  }
$('#in').onclick = () => view('in')
$('#out').onclick = () => view('out')
$('#date').onclick = () => {
  if (!busy) log()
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
commit(game)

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
    r = rank(game.market).find((v) => v.index === i + 1)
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
      btn('ranks', '전체 순위', 'tab') +
      btn('invest', '투자 전략', 'tab') +
      '</div>',
    s.icon,
  )
  panelArt('market', i, incident)
}
