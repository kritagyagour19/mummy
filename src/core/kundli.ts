import { type Client } from './birth.ts'
import { sky } from './sky.ts'
import { divisions, wrap } from './angles.ts'
import { dashaLords, vimshottari } from './dasha.ts'

export const rashis = [
  'Aries',
  'Taurus',
  'Gemini',
  'Cancer',
  'Leo',
  'Virgo',
  'Libra',
  'Scorpio',
  'Sagittarius',
  'Capricorn',
  'Aquarius',
  'Pisces',
]
export const lords = [
  'Mars',
  'Venus',
  'Mercury',
  'Moon',
  'Sun',
  'Mercury',
  'Venus',
  'Mars',
  'Jupiter',
  'Saturn',
  'Saturn',
  'Jupiter',
]
export const stars = [
  'Ashwini',
  'Bharani',
  'Krittika',
  'Rohini',
  'Mrigashira',
  'Ardra',
  'Punarvasu',
  'Pushya',
  'Ashlesha',
  'Magha',
  'Purva Phalguni',
  'Uttara Phalguni',
  'Hasta',
  'Chitra',
  'Swati',
  'Vishakha',
  'Anuradha',
  'Jyeshtha',
  'Mula',
  'Purva Ashadha',
  'Uttara Ashadha',
  'Shravana',
  'Dhanishtha',
  'Shatabhisha',
  'Purva Bhadrapada',
  'Uttara Bhadrapada',
  'Revati',
]
export const yogas = [
  'Vishkumbha',
  'Priti',
  'Ayushman',
  'Saubhagya',
  'Shobhana',
  'Atiganda',
  'Sukarma',
  'Dhriti',
  'Shula',
  'Ganda',
  'Vriddhi',
  'Dhruva',
  'Vyaghata',
  'Harshana',
  'Vajra',
  'Siddhi',
  'Vyatipata',
  'Variyana',
  'Parigha',
  'Shiva',
  'Siddha',
  'Sadhya',
  'Shubha',
  'Shukla',
  'Brahma',
  'Indra',
  'Vaidhriti',
]
export const tithis = [
  'Pratipada',
  'Dwitiya',
  'Tritiya',
  'Chaturthi',
  'Panchami',
  'Shashthi',
  'Saptami',
  'Ashtami',
  'Navami',
  'Dashami',
  'Ekadashi',
  'Dwadashi',
  'Trayodashi',
  'Chaturdashi',
  'Purnima',
  'Amavasya',
]
const moving = ['Bava', 'Balava', 'Kaulava', 'Taitila', 'Garaja', 'Vanija', 'Vishti']

export function panchang(sun: number, moon: number) {
  const angle = wrap(moon - sun)
  const lunarDay = Math.floor(angle / 12)
  const halfDay = Math.floor(angle / 6)
  const karana =
    halfDay === 0
      ? 'Kimstughna'
      : halfDay < 57
        ? moving[(halfDay - 1) % 7]
        : ['Shakuni', 'Chatushpada', 'Naga'][halfDay - 57]
  return {
    tithi: tithis[lunarDay === 29 ? 15 : lunarDay % 15],
    paksha: lunarDay < 15 ? 'Shukla' : 'Krishna',
    yoga: yogas[Math.floor(divisions(moon + sun, 27))],
    karana,
  }
}

export type ChartType = 'D1' | 'D9' | 'D10' | 'Moon'

export function signFor(degree: number, type: ChartType) {
  const longitude = wrap(degree)
  const sign = Math.floor(longitude / 30)
  if (type === 'D9') return Math.floor(divisions(longitude, 108)) % 12
  if (type === 'D10') return (sign + (sign % 2 === 1 ? 8 : 0) + Math.floor((longitude % 30) / 3)) % 12
  return sign
}

export function starOf(degree: number) {
  const index = Math.floor(divisions(degree, 108))
  const star = Math.floor(index / 4)
  return { star: stars[star], pada: (index % 4) + 1, starLord: dashaLords[star % 9] }
}

export function formatAngle(degree: number) {
  const minutes = Math.floor(degree * 60)
  return Math.floor(minutes / 60) + '° ' + String(minutes % 60).padStart(2, '0') + '′'
}

export function kundli(client: Client) {
  const { positions, ...meta } = sky(client)
  const sun = positions[1].longitude
  const moon = positions[2].longitude
  return {
    ...meta,
    positions,
    panchang: panchang(sun, moon),
    periods: vimshottari(moon, meta.instant.getTime()),
  }
}

export type Kundli = ReturnType<typeof kundli>
export function chart(k: Kundli, type: ChartType) {
  const root = signFor(k.positions[type === 'Moon' ? 2 : 0].longitude, type)
  return k.positions.map((planet) => {
    const sign = signFor(planet.longitude, type)
    return {
      ...planet,
      ...starOf(planet.longitude),
      sign,
      house: ((sign - root + 12) % 12) + 1,
    }
  })
}
export type Placement = ReturnType<typeof chart>[number]

export function lordOf(rows: Placement[], house: number) {
  const ruler = lords[(rows[0].sign + house - 1) % 12]
  return rows.find((p) => p.body === ruler)!
}

export function aspects(placement: Placement) {
  if (placement.body === 'Lagna') return []
  const offsets: Record<string, number[]> = {
    Mars: [4, 7, 8],
    Jupiter: [5, 7, 9],
    Saturn: [3, 7, 10],
    Rahu: [5, 7, 9],
    Ketu: [5, 7, 9],
  }
  return (offsets[placement.body] ?? [7]).map((n) => ((placement.house + n - 2) % 12) + 1)
}

const exalted: Record<string, number> = {
  Sun: 0,
  Moon: 1,
  Mars: 9,
  Mercury: 5,
  Jupiter: 3,
  Venus: 11,
  Saturn: 6,
}

export function signDignities({ body, sign }: Pick<Placement, 'body' | 'sign'>) {
  const high = exalted[body]
  const labels: ('Own sign' | 'Exaltation sign' | 'Debilitation sign')[] = []
  if (high === undefined) return labels
  if (lords[sign] === body) labels.push('Own sign')
  if (sign === high) labels.push('Exaltation sign')
  if (sign === (high + 6) % 12) labels.push('Debilitation sign')
  return labels
}

export function signTraits(sign: number) {
  return {
    element: ['Fire', 'Earth', 'Air', 'Water'][sign % 4],
    mode: ['Movable', 'Fixed', 'Dual'][sign % 3],
    lord: lords[sign],
  }
}

// Use the same sign conditions for placement details and the five Kendra yogas.
const mahapurusha: Record<string, string> = {
  Mars: 'Ruchaka',
  Mercury: 'Bhadra',
  Jupiter: 'Hamsa',
  Venus: 'Malavya',
  Saturn: 'Shasha',
}
export function kendraYogas(k: Kundli) {
  return chart(k, 'D1').flatMap(({ body, sign, house }) => {
    const name = mahapurusha[body]
    const qualifies = signDignities({ body, sign }).some(
      (label) => label === 'Own sign' || label === 'Exaltation sign',
    )
    return name && qualifies && [1, 4, 7, 10].includes(house) ? [{ name, body, sign, house }] : []
  })
}
