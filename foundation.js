// Starting conditions for the game, independent of the real examples in the guide.
// Same order as the home markets in universe.js. Each seat develops its own ecosystem.
const starting = [
  [6, 92], // US
  [5, 89], // China
  [4, 74], // Korea
  [3, 64], // Japan
  [4, 79], // EU
  [2, 52], // Taiwan
  [1, 55], // Saudi Arabia
  [3, 60], // India
]
export const researchLimit = 70
export function foundation({ home, research = 0 }) {
  const start = starting[home]
  if (!start) return null
  const firms = Math.min(8, start[0] + Math.floor(research / 10))
  const ability = Math.min(100, start[1] + research)
  return {
    firms,
    ability,
    modelBonus: Math.round(firms * 1.5 + ability / 10) / 10,
    access: Math.floor(firms / 3),
    innovation: Math.floor(ability / 40),
    next: firms === 8 ? 0 : 10 - (research % 10),
  }
}
export function researchGain(p, weights = p.weights) {
  const current = foundation(p)
  if (!current || weights[0] < 20 || (current.firms === 8 && current.ability === 100)) return 0
  const joint = p.relations.some((n, i) => i !== p.home && n >= 2)
  const research = p.research ?? 0
  const gain = 1 + Number(weights[2] >= 15) + Number(weights[4] >= 10) + Number(joint)
  return Math.min(gain, researchLimit - research)
}
// Apply once at settlement. The portfolio swap card changes returns only.
export function advanceResearch(p) {
  const before = foundation(p)
  if (!before) return null
  const gain = researchGain(p)
  p.research = (p.research ?? 0) + gain
  const after = foundation(p)
  return {
    modelBonus: before.modelBonus,
    gain,
    firms: after.firms,
    ability: after.ability,
    entrants: after.firms - before.firms,
  }
}
