import { describe, expect, it } from 'vitest'
import { combinationReading } from '../src/core/combinations'
import { kundli } from '../src/core/kundli'
import { language } from '../src/data/terms'

const en = language(false)
const hi = language(true)
const sample = kundli({
  name: 'Sample',
  date: '1992-08-14',
  time: '10:35',
  place: { name: 'Jaipur', zone: 'Asia/Kolkata', latitude: 26.91962, longitude: 75.78781 },
})

// Keep the nodes opposite, with unlisted planets at 10° Aries.
function read(degrees: Partial<Record<string, number>>, lang = en) {
  const positions = sample.positions.map((p) => ({
    ...p,
    longitude: p.body === 'Ketu' ? ((degrees.Rahu ?? 10) + 180) % 360 : (degrees[p.body] ?? 10),
  }))
  return combinationReading({ ...sample, positions }, lang)
}

describe('D1 planetary links', () => {
  it('combines a conjunction and nakshatra exchange, with the angular distance', () => {
    // Sun in Rohini (Moon) and Moon in Krittika (Sun).
    const pair = read({ Sun: 42, Moon: 32.5 }).natal.filter((entry) => entry.id === 'link-Sun-Moon')
    expect(pair).toHaveLength(1)
    expect(pair[0].basis).toContain('Conjunction')
    expect(pair[0].basis).toContain('9° 30′')
    expect(pair[0].basis).toContain('Nakshatra exchange')
    expect(pair[0].basis).toContain('Rohini')
    expect(pair[0].basis).toContain('Krittika')
    expect(pair[0].basis).not.toContain('Sign exchange')
  })
  it('requires both directions for exchanges and aspects and lists all matches once', () => {
    const get = (venus: number) =>
      read({ Mars: 35, Venus: venus }).natal.filter((entry) => entry.id === 'link-Mars-Venus')
    const pair = get(215)
    expect(pair).toHaveLength(1)
    expect(pair[0].basis).toContain('Sign exchange')
    expect(pair[0].basis).toContain('Mutual aspect')
    // Mars is in a Venus sign and aspects Leo, but neither link is reciprocal.
    expect(get(125)).toEqual([])
  })
  it('distinguishes the 8 named conjunctions from other links, even across a sign boundary', () => {
    const all = read({})
    expect(all.timed.filter((entry) => entry.id.startsWith('pair-')).map((entry) => entry.id)).toEqual([
      'pair-Sun-Saturn',
      'pair-Sun-Rahu',
      'pair-Moon-Rahu',
      'pair-Mars-Saturn',
      'pair-Mars-Rahu',
      'pair-Jupiter-Rahu',
      'pair-Venus-Rahu',
      'pair-Saturn-Rahu',
    ])
    expect(all.natal).toHaveLength(35)
    expect(all.natal.some((entry) => /Lagna|Rahu-Ketu/.test(entry.id))).toBe(false)
    const near = read({ Sun: 29.99, Rahu: 30.01 })
    expect(near.timed.some((entry) => entry.id === 'pair-Sun-Rahu')).toBe(false)
    expect(near.natal.some((entry) => entry.id === 'link-Sun-Rahu')).toBe(false)
    expect(read({ Sun: 0, Rahu: 29.99 }).timed.some((entry) => entry.id === 'pair-Sun-Rahu')).toBe(true)
  })
})

describe('D1 named combinations', () => {
  it('distinguishes joint Kendra and Trikona rulership from the course’s fifth-lord fallback', () => {
    const expected = [
      'Sun',
      'Saturn',
      'Venus',
      'Mars',
      'Mars',
      'Saturn',
      'Saturn',
      'Jupiter',
      'Mars',
      'Venus',
      'Venus',
      'Moon',
    ]
    expected.forEach((planet, sign) => {
      const support = read({ Lagna: sign * 30 + 1 }).timed.find((p) => p.id === 'supporting-lord')!
      expect(support.title).toContain(planet)
      expect(support.title.startsWith('Yogakaraka')).toBe([1, 3, 4, 6, 9, 10].includes(sign))
    })
  })
  it('requires debility and a listed helper, counting an incoming aspect only', () => {
    const get = (overrides: Record<string, number> = {}) =>
      read({ Jupiter: 275, Mars: 155, Saturn: 155, Venus: 277, ...overrides }).timed.filter(
        (entry) => entry.id === 'neecha-Jupiter',
      )
    // Jupiter aspects Virgo. Neither Mars nor Saturn aspects Capricorn from there.
    expect(get()).toEqual([])
    expect(get({ Saturn: 213 })).toHaveLength(1)
    const both = get({ Saturn: 213, Mars: 276 })
    expect(both).toHaveLength(1)
    expect(both[0].basis).toContain('Mars')
    expect(both[0].basis).toContain('Saturn')
    expect(both[0].basis).not.toContain('Venus')
    expect(get({ Jupiter: 245, Mars: 246 })).toEqual([])
  })
  it('recognises all seven debilities and reuses Kendra yogas once', () => {
    for (const [body, degree, helper] of [
      ['Sun', 185, 'Venus'],
      ['Moon', 215, 'Mars'],
      ['Mars', 95, 'Moon'],
      ['Mercury', 335, 'Jupiter'],
      ['Jupiter', 275, 'Saturn'],
      ['Venus', 155, 'Mercury'],
      ['Saturn', 5, 'Sun'],
    ] as const) {
      expect(
        read({ [body]: degree, [helper]: degree }).timed.filter((entry) => entry.id === 'neecha-' + body),
      ).toHaveLength(1)
    }
    const bhadra = (lagna: number) =>
      read({ Lagna: lagna, Mercury: 155 }).timed.filter((entry) => entry.id === 'kendra-Bhadra')
    expect(bhadra(155)).toHaveLength(1)
    expect(bhadra(10)).toEqual([])
  })
  it('checks both open semicircles across zero and rejects a single outsider or an exact tie', () => {
    const get = (rahu: number, moon: number) =>
      read({ Lagna: 205, Rahu: rahu, Moon: moon }).timed.find((entry) => entry.id === 'kaal-sarp')
    expect(get(350, 359)?.title).toContain('Kaal Sarp')
    expect(get(170, 359)?.title).toContain('Kaal Sarp')
    expect(get(350, 349.99)).toBeUndefined()
    expect(get(350, 350)).toBeUndefined()
    expect(get(350, 170)).toBeUndefined()
    expect(get(350, 169.99)).toBeDefined()
  })
  it('preserves IDs, localizes evidence and does not repeat prompts across columns', () => {
    for (const degrees of [
      {},
      { Sun: 42, Moon: 32.5, Venus: 215, Mars: 35, Rahu: 350 },
      { Jupiter: 275, Mars: 277, Saturn: 213 },
    ]) {
      const english = read(degrees)
      const hindi = read(degrees, hi)
      for (const column of ['timed', 'natal'] as const)
        expect(hindi[column].map((e) => e.id)).toEqual(english[column].map((e) => e.id))
      for (const reading of [english, hindi]) {
        const items = [...reading.timed, ...reading.natal]
        expect(new Set(items.map((e) => e.id)).size).toBe(items.length)
        expect(new Set(items.map((e) => e.text)).size).toBe(items.length)
        for (const part of [...reading.notes, ...items.flatMap((e) => [e.title, e.text, e.basis])]) {
          expect(part).toMatch(reading === hindi ? /[ऀ-ॿ]/ : /[a-z]/)
          if (reading === hindi) expect(part.replaceAll('D1', '')).not.toMatch(/[a-z]/i)
        }
      }
    }
  })
})
