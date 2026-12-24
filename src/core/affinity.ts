// Rows are directional, always read from Moolank to the comparison digit.
// Store both explicit sets. Every remaining digit in the row is neutral.
const relationships = [
  { friendly: [3, 5, 9], challenging: [4, 7, 8] },
  { friendly: [3], challenging: [4, 7, 8, 9] },
  { friendly: [1, 2, 8, 9], challenging: [4] },
  { friendly: [5, 6, 7], challenging: [1, 2, 3, 8, 9] },
  { friendly: [1, 3, 4, 6, 8], challenging: [] },
  { friendly: [4, 5, 8, 9], challenging: [] },
  { friendly: [4], challenging: [1, 2, 8, 9] },
  { friendly: [3, 5, 6], challenging: [1, 2, 4, 7, 9] },
  { friendly: [1, 3, 6], challenging: [2, 4, 7, 8] },
]

export type Affinity = 'Friendly' | 'Challenging' | 'Neutral'
export function affinity(moolank: number, digit: number): Affinity {
  if (![moolank, digit].every((d) => Number.isInteger(d) && d >= 1 && d <= 9))
    throw new RangeError('Expected digits 1 through 9')
  const row = relationships[moolank - 1]
  if (row.friendly.includes(digit)) return 'Friendly'
  if (row.challenging.includes(digit)) return 'Challenging'
  return 'Neutral'
}
