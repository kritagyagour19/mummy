import { wrap } from './angles'
import { starOf, stars } from './kundli'

export const taras = [
  'Janma',
  'Sampat',
  'Vipat',
  'Kshema',
  'Pratyari',
  'Sadhaka',
  'Vadha',
  'Mitra',
  'Atimitra',
] as const

/** Count the birth Moon's Nakshatra as one. The same nine Taras repeat three times. */
export function navatara(moonLongitude: number) {
  const birthIndex = stars.indexOf(starOf(moonLongitude).star)
  return taras.map((tara, row) => ({
    tara,
    members: [0, 9, 18].map((offset) => {
      const index = offset + row
      return { count: index + 1, star: stars[(birthIndex + index) % stars.length] }
    }),
  }))
}

export const stages = ['Bala', 'Kumara', 'Yuva', 'Vriddha', 'Mrita'] as const
const classical = new Set(['Sun', 'Moon', 'Mars', 'Mercury', 'Jupiter', 'Venus', 'Saturn'])

/** Always use the unrounded natal angle. The five six-degree bands run
 * in reverse order in even signs. The ascendant and nodes have no entry. */
export function baladi({ body, longitude }: { body: string; longitude: number }) {
  if (!classical.has(body)) return null
  const angle = wrap(longitude)
  const sign = Math.floor(angle / 30)
  const degree = angle % 30
  const band = Math.floor(degree / 6)
  const stage = stages[sign % 2 === 0 ? band : 4 - band]
  const start = band * 6
  const end = start + 6
  return {
    body,
    sign,
    degree,
    stage,
    start,
    end,
    nearBoundary: Math.min(degree - start, end - degree) < 0.02,
  }
}
