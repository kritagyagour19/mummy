import { describe, expect, it } from 'vitest'
import { kundli } from '../src/core/kundli'
import { relationshipReading } from '../src/core/relationships'
import { language } from '../src/data/terms'

const en = language(false)
const hi = language(true)
const sample = kundli({
  name: 'Test',
  date: '2000-01-01',
  time: '12:00',
  place: { name: 'Test', latitude: 26, longitude: 75, zone: 'Asia/Kolkata' },
})

// Aries rises by default. Venus rules 2 and 7, Sun rules 5, Saturn rules 11.
function fixture(degrees: Record<string, number>) {
  const defaults: Record<string, number> = { Sun: 66, Venus: 124, Mars: 35, Saturn: 92, Rahu: 44, Ketu: 224 }
  return {
    ...sample,
    positions: sample.positions.map((p) => ({ ...p, longitude: degrees[p.body] ?? defaults[p.body] ?? 1 })),
  }
}
const period = (major: string, lord: string) => ({ major, lord, start: 0, end: 1 })

describe('Partnership themes', () => {
  it('computes the Navamsha ruler and its workplace theme independently of D1', () => {
    const k = fixture({ Lagna: 4 })
    const reading = relationshipReading(k, undefined, en)
    expect(reading.timed).toEqual([])
    expect(reading.natal[0].basis).toBe('D1 · 7th lord Venus · Leo · House 5')
    expect(reading.natal[0].title).toContain('Affection')
    expect(reading.natal[1].basis).toBe('D9 · 7th lord Mars · Aquarius · House 10')
    expect(reading.natal[1].text).toContain('workplace')
    const moved = relationshipReading(fixture({ Lagna: 4, Mars: 31 }), undefined, en)
    expect(moved.natal[0]).toEqual(reading.natal[0])
    expect(moved.natal[1].text).not.toContain('workplace')
  })

  it('qualifies the routines question only when Jupiter aspects the sixth house', () => {
    const question = (Jupiter: number) =>
      relationshipReading(fixture({ Venus: 151, Jupiter }), undefined, en).natal[0]
    expect(question(31).title).toContain('daily tasks')
    expect(question(31).basis).toContain('Jupiter aspects House 6 from House 2')
    expect(question(61).basis).not.toContain('Jupiter')
    expect(question(61).text).not.toEqual(question(31).text)
  })

  it('checks the two natal lords by sign and groups only qualifying seventh-house occupants', () => {
    const { natal } = relationshipReading(
      fixture({ Sun: 149, Mars: 181, Saturn: 193, Moon: 192 }),
      undefined,
      en,
    )
    expect(natal.find((r) => r.id === 'affection-link')?.basis).toContain('5th lord Sun · 7th lord Venus')
    const priorities = natal.filter((r) => r.id === 'different-priorities')
    expect(priorities).toHaveLength(1)
    expect(priorities[0].basis).toBe('D1 · House 7 · Mars, Saturn')
    expect(relationshipReading(fixture({ Sun: 150, Moon: 192 }), undefined, en).natal).toHaveLength(2)
  })

  it('checks both period rulers together, counting each D1 house once', () => {
    const window = period('Venus', 'Saturn')
    const reading = relationshipReading(fixture({}), window, en)
    expect(reading.timed).toHaveLength(1)
    expect(reading.timed[0].id).toBe('relationship-romance')
    expect(reading.timed[0].basis).toContain('Venus occupies House 5')
    expect(reading.timed[0].basis).toContain('Saturn rules House 11')
    const basic = relationshipReading(fixture({ Venus: 31 }), window, en).timed[0]
    expect(basic.id).toBe('relationship-commitment')
    expect(basic.basis).toContain('Venus rules and occupies House 2')
    expect(basic.basis).toContain('Unlinked · 5')
  })

  it('discloses missing houses and keeps a repeated lord or a D9 link from completing a pattern', () => {
    const k = fixture({ Saturn: 181, Mars: 35 })
    const partial = relationshipReading(k, period('Sun', 'Saturn'), en)
    expect(partial.timed[0].id).toBe('relationship-partial')
    expect(partial.timed[0].basis).toContain('Unlinked · 2')
    const repeated = relationshipReading(k, period('Venus', 'Venus'), en)
    expect(repeated.timed[0].basis.match(/Venus rules House 7/g)).toHaveLength(1)
    expect(repeated.timed[0].basis).toContain('Unlinked · 11')
    const absent = relationshipReading(k, period('Mercury', 'Jupiter'), en)
    expect(absent.timed[0].id).toBe('relationship-unlinked')
    expect(absent.timed[0].basis).toContain('Unlinked · 2, 5, 7, 11')
    expect(absent.natal).toEqual(partial.natal)
  })

  it('localizes both sets of twelve house prompts, period outcomes and all evidence', () => {
    const seen = new Set<string>()
    for (let i = 0; i < 12; i++) {
      // Vary the sign and the Navamsha separately over all twelve houses.
      for (const Venus of [30 * i + 1, (i * 10) / 3 + 1]) {
        const k = fixture({ Venus, Mars: 181, Sun: Venus, Jupiter: 31 })
        for (const window of [period('Venus', 'Saturn'), period('Sun', 'Sun'), period('Mercury', 'Moon')]) {
          const reading = relationshipReading(k, window, hi)
          for (const item of [...reading.natal, ...reading.timed]) {
            seen.add(item.id)
            for (const text of [item.title, item.text, item.basis, ...reading.notes]) {
              expect(text).toMatch(/[ऀ-ॿ]/)
              expect(text.replace(/D[19]/g, '')).not.toMatch(/[a-z]/i)
            }
          }
        }
      }
    }
    expect(seen.size).toBe(8)
  })
})
