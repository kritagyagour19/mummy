import { describe, expect, it } from 'vitest'
import { educationReading } from '../src/core/education'
import { dashaWindows } from '../src/core/forecast'
import { kundli } from '../src/core/kundli'
import { language } from '../src/data/terms'

const en = language(false)
const hi = language(true)
const sample = kundli({
  name: 'Test',
  date: '1992-08-14',
  time: '10:35',
  place: { name: 'Jaipur', zone: 'Asia/Kolkata', latitude: 26.91962, longitude: 75.78781 },
})
const period = (major: string, lord = major) => ({ major, lord, start: 0, end: 1 })

// Synthetic whole-sign charts. Ascendant is zero-based, house numbers start at one.
function placed(asc: number, houses: Record<string, number>) {
  return {
    ...sample,
    positions: sample.positions.map((p, i) => ({
      ...p,
      longitude: ((asc + (houses[p.body] ?? i + 1) - 1) % 12) * 30 + 5,
    })),
  }
}
const natal = (asc: number, houses: Record<string, number>) =>
  educationReading(placed(asc, houses), undefined, en).natal

describe('Education in the birth chart', () => {
  it('keeps the school and higher study lords visible with no combinations or selected period', () => {
    // Place the 11th lord outside house 8 to avoid the research link.
    const r = educationReading(placed(0, { Moon: 1, Saturn: 10 }), undefined, en)
    expect(r.timed).toEqual([])
    expect(r.natal.map((item) => item.id)).toEqual(['education-school', 'education-higher'])
    expect(r.natal[0].basis).toMatch(/House 4.*Moon.*House 1/)
    expect(r.natal[1].basis).toMatch(/House 9.*Jupiter.*House 6/)
  })
  it('requires the fourth lord in the third house before suggesting online tutoring', () => {
    expect(natal(0, { Moon: 3 })[0].text).toContain('online')
    expect(natal(0, { Moon: 2 })[0].text).not.toContain('online')
  })
  it('recognises occupation in either direction and distinct lords sharing a sign', () => {
    const exam = (houses: Record<string, number>) =>
      natal(0, houses).find((item) => item.id === 'education-exams')
    expect(exam({ Mercury: 11 })?.basis).toMatch(/House 6.*Mercury.*House 11/)
    expect(exam({ Saturn: 6 })?.basis).toMatch(/House 11.*Saturn.*House 6/)
    expect(exam({ Mercury: 3, Saturn: 3 })?.basis).toMatch(/Mercury.*Saturn.*House 3/)
    expect(exam({ Mercury: 3, Saturn: 4 })).toBeUndefined()
    expect(natal(0, { Saturn: 8 }).find((item) => item.id === 'education-research')?.basis).toMatch(
      /House 11.*Saturn.*House 8/,
    )
    expect(natal(0, { Mars: 9 }).find((item) => item.id === 'education-research')?.basis).toMatch(
      /House 8.*Mars.*House 9/,
    )
  })
  it.each([
    ['commerce', ['Mercury', 'Mars']],
    ['digital', ['Mercury', 'Mars', 'Venus']],
    ['management', ['Mercury', 'Mars', 'Jupiter']],
    ['international', ['Mercury', 'Mars', 'Saturn']],
    ['creative', ['Mars', 'Venus']],
    ['science', ['Sun', 'Mars']],
    ['practice', ['Jupiter', 'Mars']],
    ['routine', ['Jupiter', 'Saturn']],
    ['course', ['Mercury', 'Jupiter']],
  ] as const)('requires all planets in one D1 sign for %s', (id, bodies) => {
    const houses = Object.fromEntries(bodies.map((body) => [body, 12]))
    const match = (h: Record<string, number>) => natal(0, h).find((item) => item.id === 'education-' + id)
    const item = match(houses)
    for (const body of bodies) expect(item?.basis).toContain(body)
    expect(item?.basis).toContain('House 12')
    expect(match({ ...houses, [bodies[0]]: 11 })).toBeUndefined()
    if (bodies.length === 3) {
      expect(natal(0, houses).some((entry) => entry.id === 'education-commerce')).toBe(false)
    }
  })
  it('checks Mars and Saturn separately for a ninth-house technical interest', () => {
    const technical = (mars: number, saturn: number) =>
      natal(0, { Mars: mars, Saturn: saturn }).some((item) => item.id === 'education-technical')
    expect(technical(9, 9)).toBe(true)
    expect(technical(7, 7)).toBe(false)
    expect(technical(9, 7)).toBe(false)
    expect(technical(7, 9)).toBe(false)
  })
})

describe('Education during a Dasha', () => {
  it('allows either ruler to cover 4, 9 and 11 alone, without pooling or repeating rulers', () => {
    const full = placed(9, { Mars: 9 })
    for (const w of [period('Mars', 'Sun'), period('Sun', 'Mars'), period('Mars')]) {
      const matches = educationReading(full, w, en).timed.filter((i) => i.id === 'education-milestone')
      expect(matches).toHaveLength(1)
      expect(matches[0].basis).toMatch(/Mars.*rules House 4.*occupies House 9.*rules House 11/)
    }
    const split = educationReading(placed(9, { Mars: 1, Mercury: 9 }), period('Mars', 'Mercury'), en)
    expect(split.timed.some((i) => i.id === 'education-milestone')).toBe(false)
    expect(split.timed.some((i) => i.id === 'education-house-9')).toBe(true)
  })
  it.each([
    [4, 'away'],
    [9, 'abroad'],
  ] as const)('requires both a natal link and active houses 3, %i and 12', (house, id) => {
    const k = placed(9, { Jupiter: house })
    const found = (chart: typeof k, ruler: string) =>
      educationReading(chart, period(ruler), en).timed.find((i) => i.id === 'education-' + id)
    expect(found(k, 'Jupiter')?.basis).toMatch(/House 3.*House 12.*Jupiter/)
    expect(found(k, 'Sun')).toBeUndefined()
    // In Aries, Jupiter rules both 9 and 12. A shared ruler in house 3 covers
    // the period houses, but doesn't establish a separate natal connection.
    expect(found(placed(0, { Jupiter: 3 }), 'Jupiter')).toBeUndefined()
  })
  it('offers a neutral prompt when neither ruler touches a study house', () => {
    const r = educationReading(placed(0, { Rahu: 1, Ketu: 7 }), period('Rahu', 'Ketu'), en)
    expect(r.timed.map((i) => i.id)).toEqual(['education-review'])
    expect(r.timed[0].basis).toMatch(/Rahu.*House 1.*Ketu.*House 7/)
  })
  it('keeps natal results fixed and provides localized evidence and stable IDs', () => {
    for (const k of [sample, placed(9, { Jupiter: 9, Moon: 3, Mars: 9, Mercury: 9, Venus: 9 })]) {
      const birth = educationReading(k, undefined, en)
      for (const w of dashaWindows(k)) {
        const english = educationReading(k, w, en)
        const hindi = educationReading(k, w, hi)
        expect(english.natal).toEqual(birth.natal)
        expect(english.timed.length).toBeGreaterThan(0)
        const ids = [...english.timed, ...english.natal].map((item) => item.id)
        expect(new Set(ids).size).toBe(ids.length)
        const translated = [...hindi.timed, ...hindi.natal]
        expect(translated.map((item) => item.id)).toEqual(ids)
        for (const item of translated) {
          for (const line of [item.title, item.text, item.basis]) {
            expect(line).toMatch(/[ऀ-ॿ]/)
            expect(line.replaceAll('D1', '')).not.toMatch(/[a-z]/i)
          }
        }
        for (const note of hindi.notes) expect(note).toMatch(/[ऀ-ॿ]/)
      }
    }
  })
})
