import { divisions } from './angles.ts'
export const dashaLords = [
  'Ketu',
  'Venus',
  'Sun',
  'Moon',
  'Mars',
  'Rahu',
  'Jupiter',
  'Saturn',
  'Mercury',
] as const
const years = [7, 20, 6, 10, 7, 18, 16, 19, 17]
const year = 365.25 * 86400000

export interface Period {
  lord: string
  start: number
  end: number
}

/** Compute boundaries from the true period start, including the portion
 * that elapsed before birth. Clip only after calculating subdivisions. */
export function vimshottari(moon: number, birth: number) {
  const progress = divisions(moon, 27)
  const star = Math.floor(progress)
  const first = star % 9
  let cursor = birth - (progress - star) * years[first] * year
  const limit = birth + 120 * year
  const periods: (Period & { children: Period[] })[] = []
  for (let step = 0; step < 10 && cursor < limit; step++) {
    const index = (first + step) % 9
    const length = years[index] * year
    const end = Math.min(cursor + length, limit)
    const children: Period[] = []
    let elapsed = 0
    for (let n = 0; n < 9; n++) {
      const j = (index + n) % 9
      const subStart = Math.max(birth, cursor + (length * elapsed) / 120)
      elapsed += years[j]
      const subEnd = Math.min(end, cursor + (length * elapsed) / 120)
      if (subStart < subEnd) children.push({ lord: dashaLords[j], start: subStart, end: subEnd })
    }
    periods.push({ lord: dashaLords[index], start: Math.max(birth, cursor), end, children })
    cursor = end
  }
  return periods
}
