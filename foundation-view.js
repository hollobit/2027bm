import { countries } from './universe.js'
import { foundation, researchGain } from './foundation.js'

// Public examples illustrate different types of model work. They do not set game weights.
const examples = [
  [
    ['OpenAI · GPT-4', 'https://openai.com/index/gpt-4-research/'],
    ['Meta · Llama 3', 'https://ai.meta.com/blog/meta-llama-3/'],
  ],
  [
    ['Alibaba · Qwen', 'https://www.alibabagroup.com/en-US/ai-governance/qwen'],
    ['DeepSeek · V3', 'https://github.com/deepseek-ai/DeepSeek-V3'],
  ],
  [
    ['네이버 · HyperCLOVA X', 'https://www.navercorp.com/en/tech/hyperclovax'],
    ['LG AI연구원 · EXAONE 4.5', 'https://arxiv.org/abs/2604.08644'],
  ],
  [
    ['NTT · tsuzumi 2', 'https://group.ntt/en/ir/library/annual/pdf/integrated_report_26e_p.pdf#page=66'],
    ['Rakuten · AI 7B (Mistral 기반)', 'https://global.rakuten.com/corp/news/press/2024/0321_01.html'],
  ],
  [['Mistral AI · Mistral Large 3', 'https://mistral.ai/news/mistral-3/']],
  [
    [
      'MediaTek Research · Breeze-7B (Mistral 기반 현지화)',
      'https://huggingface.co/MediaTek-Research/Breeze-7B-Base-v1_0',
    ],
  ],
  [
    ['HUMAIN · ALLaM 34B', 'https://www.spa.gov.sa/en/N2385004'],
    ['정부 기관 SDAIA · ALLaM', 'https://www.spa.gov.sa/en/N2169386'],
  ],
  [['Krutrim AI Labs · Krutrim-1', 'https://huggingface.co/krutrim-ai-labs/Krutrim-1-instruct']],
]
function sources(i) {
  return examples[i]
    .map(([title, url]) => `<a target="_blank" rel="noopener noreferrer" href="${url}">${title} ↗</a>`)
    .join(' · ')
}
export function modelSummary(p) {
  const f = foundation(p)
  if (!f) return ''
  return `개발사 ${f.firms}곳 · 개발 역량 ${f.ability}점`
}
export function modelReport(r) {
  if (!r) return ''
  return `AI 모델 +${r.modelBonus}%p · 연구 +${r.gain} · 개발 역량 ${r.ability}점 · 개발사 ${r.firms}곳${r.entrants ? ' (신규 참여!)' : ''}`
}
export function modelPreview(p, weights) {
  const f = foundation(p)
  if (!f) return ''
  const gain = researchGain(p, weights)
  const after = foundation({ ...p, research: (p.research ?? 0) + gain })
  return `<b>파운데이션 모델</b> · 이달 AI 모델 수익률 +${f.modelBonus}%p<br>연구 +${gain} · 개발 역량 ${f.ability} → ${after.ability}점 · 개발사 ${f.firms} → ${after.firms}곳
 <small>${f.ability === 100 && !f.next ? '최대 성장 달성' : researchRule}</small>`
}
const researchRule =
  'AI 모델 20% 이상이면 연구 +1. 이때 인프라 15% 이상, 전력 10% 이상, 다른 지역 우호도 2 이상을 충족할 때마다 +1씩 더합니다.'
export function modelCard(p, setup = false) {
  const f = foundation(p)
  if (!f) return ''
  return `<section class="model-card">
 <div class="model-caption"><strong>파운데이션 모델</strong><span>${setup ? '가상 시작 조건' : '가상 시나리오'}</span></div>
 <div class="model-pair"><div>참여 개발사 <b>${f.firms}곳</b><meter min="0" max="8" value="${f.firms}" aria-label="참여 개발사 수"></meter></div>
 <div>자체 개발 역량 <b>${f.ability} / 100</b><meter min="0" max="100" value="${f.ability}" aria-label="자체 개발 역량"></meter></div></div>
 <div>AI 모델 수익률 <b>+${f.modelBonus}%p</b> · 무료 이용권 지원 +${f.access} · 업무 혁신 지원 +${f.innovation}</div>
 ${setup ? '' : `<div>누적 연구 ${p.research ?? 0}점 · ${f.next ? '연구 ' + f.next + '점 후 개발사 1곳 합류' : '개발사 8곳 모두 참여'}</div>`}
 <div class="model-links">실제 개발 사례 · ${sources(p.home)}</div>
 <details><summary>8개 지역 시작 조건과 성장 규칙</summary>
 <p>참여 개발사 수와 역량은 게임을 위해 정한 가상 수치입니다. 실제 사례는 자체 사전학습과 기존 모델을 활용한 개발을 함께 소개합니다.</p>
 <table><thead><tr><th>국가·지역</th><th>개발사</th><th>역량</th><th>모델 수익률</th></tr></thead><tbody>${countries
   .map((c, i) => {
     const x = foundation({ home: i })
     return `<tr class="${i === p.home ? 'selected' : ''}"><th>${c.flag} ${c.name}</th><td>${x.firms}곳</td><td>${x.ability}점</td><td>+${x.modelBonus}%p</td></tr>`
   })
   .join('')}</tbody></table>
 <p>${researchRule} 연구 1점마다 역량이 1점 높아지고 10점마다 개발사 한 곳이 합류합니다. 최대 100점과 8곳까지 성장합니다.</p>
 <p>개발사 1곳당 0.15%p와 역량 1점당 0.01%p를 합쳐 소수 첫째 자리까지 반올림한 값을 AI 모델 수익률에 더합니다. 연구 성과는 다음 달 수익률부터 반영됩니다.</p>
 <p>이달 사업에는 개발사 3곳당 무료 AI 이용권 지원 +1, 역량 40점당 AI 업무 혁신 지원 +1이 적용됩니다. 지원은 사업 성장 계산에 쓰이며 최종 AX는 정상 완료 건수로 결정됩니다.</p>
 </details></section>`
}
