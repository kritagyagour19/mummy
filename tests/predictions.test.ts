import { describe, expect, it } from 'vitest'
import { affinity } from '../src/core/affinity'
import {
  birthdayCycle,
  dashaWindows,
  houseRelation,
  natalSignals,
  numberSignals,
  professionalLinks,
  windowAt,
} from '../src/core/forecast'
import { astrologyReading, numerologyReading } from '../src/core/predictions'
import { chart, kendraYogas, kundli, signDignities, signTraits } from '../src/core/kundli'
import { numerology } from '../src/core/numbers'
import { language } from '../src/data/terms'

const en = language(false),
  hi = language(true)
const sample = {
  name: 'Test',
  date: '1992-08-14',
  time: '10:35',
  place: { name: 'Jaipur', zone: 'Asia/Kolkata', latitude: 26.91962, longitude: 75.78781 },
}
const k = kundli(sample)

describe('Sign rules and Vimshottari readings', () => {
  it('uses separate flags for Mercury in Virgo, excludes nodes and tests each opposite sign', () => {
    expect(signDignities({ body: 'Mercury', sign: 5 })).toEqual(['Own sign', 'Exaltation sign'])
    for (const body of ['Lagna', 'Rahu', 'Ketu'])
      for (let sign = 0; sign < 12; sign++) expect(signDignities({ body, sign })).toEqual([])
    for (const [body, sign] of Object.entries({
      Sun: 0,
      Moon: 1,
      Mars: 9,
      Mercury: 5,
      Jupiter: 3,
      Venus: 11,
      Saturn: 6,
    })) {
      expect(signDignities({ body, sign })).toContain('Exaltation sign')
      expect(signDignities({ body, sign: (sign + 6) % 12 })).toEqual(['Debilitation sign'])
    }
    expect(signTraits(5)).toEqual({ mode: 'Dual', element: 'Earth', lord: 'Mercury' })
    expect(signTraits(10)).toEqual({ mode: 'Fixed', element: 'Air', lord: 'Saturn' })
  })
  it('only interprets actual qualifying yogas and does not duplicate Mercury', () => {
    const edited = {
      ...k,
      positions: k.positions.map((p) => (p.body === 'Mercury' ? { ...p, longitude: 165 } : p)),
    }
    expect(kendraYogas(edited).filter((y) => y.name === 'Bhadra')).toHaveLength(1)
    expect(astrologyReading(edited, undefined, en).natal.filter((y) => y.id === 'yoga-Bhadra')).toHaveLength(
      1,
    )
    expect(astrologyReading(k, undefined, en).natal.some((y) => y.id.startsWith('yoga-'))).toBe(false)
  })
  it('counts houses from Lagna and separates occupation from rulership', () => {
    const d1 = chart(k, 'D1')
    expect(houseRelation(d1, 'Mercury', 10)).toEqual({ rules: true, occupies: false, sign: 2 })
    expect(houseRelation(d1, 'Ketu', 10)).toEqual({ rules: false, occupies: true, sign: 2 })
    expect(houseRelation(d1, 'Sun', 10)).toBeNull()
    expect(natalSignals(k).ruler.body).toEqual('Mercury')
    const reading = astrologyReading(k, undefined, en)
    expect(reading.natal.find((r) => r.id === 'sun-house')?.title).toContain('House 11')
    expect(reading.timed).toHaveLength(0)
  })
  it('selects the new subperiod at each change, never before birth or after the table', () => {
    const windows = dashaWindows(k)
    expect(windowAt(windows, k.instant.getTime() - 1)).toBe(-1)
    expect(windowAt(windows, k.instant.getTime())).toBe(0)
    windows.forEach((w, i) => {
      expect(windowAt(windows, w.start)).toBe(i)
      expect(windowAt(windows, w.end - 1)).toBe(i)
      expect(windowAt(windows, w.end)).toBe(i === windows.length - 1 ? -1 : i + 1)
    })
  })
  it('never promotes D10 alone to a career trigger, and lists a repeated period lord once', () => {
    let supporting = 0
    for (const w of dashaWindows(k)) {
      const links = professionalLinks(k, w)
      for (const link of links) {
        expect(link.links.some((l) => l.division === 'D1' || l.division === 'D9')).toBe(true)
        expect([w.major, w.lord]).toContain(link.body)
        if (link.links.some((l) => l.division === 'D10')) supporting++
      }
      const reading = astrologyReading(k, w, en)
      expect(reading.natal).toEqual(astrologyReading(k, undefined, en).natal)
      expect(reading.timed.some((r) => r.id === 'profession')).toBe(links.length > 0)
      expect(reading.timed.filter((r) => r.id.startsWith('dasha-'))).toHaveLength(w.major === w.lord ? 1 : 2)
    }
    expect(supporting).toBeGreaterThan(0)
  })
  it('has bilingual readings for all signs, Sun houses and period lords', () => {
    for (let i = 0; i < 12; i++) {
      const mock = {
        ...k,
        positions: k.positions.map((p) =>
          p.body === 'Lagna'
            ? { ...p, longitude: 4 }
            : p.body === 'Moon' || p.body === 'Sun'
              ? { ...p, longitude: 30 * i + 1 }
              : p,
        ),
      }
      for (const lang of [hi, en]) {
        const r = astrologyReading(mock, dashaWindows(k)[i], lang)
        for (const item of [...r.timed, ...r.natal]) {
          expect(item.basis).toBeTruthy()
          expect(item.text).toMatch(lang.hi ? /[ऀ-ॿ]/ : /[a-z]/)
        }
      }
    }
  })
})

describe('Date numerology and interpretation', () => {
  it('checks all 81 directional pairs against the digit table', () => {
    const rows = [
      '359/478/126',
      '3/4789/1256',
      '1289/4/3567',
      '567/12389/4',
      '13468//2579',
      '4589//12367',
      '4/1289/3567',
      '356/12479/8',
      '136/2478/59',
    ]
    rows.forEach((r, i) =>
      r.split('/').forEach((s, j) => {
        for (const d of s) expect(affinity(i + 1, Number(d))).toBe(['Friendly', 'Challenging', 'Neutral'][j])
      }),
    )
    expect(affinity(5, 3)).not.toBe(affinity(3, 5))
    expect(() => affinity(0, 4)).toThrow()
  })
  it('uses anniversaries including leap days', () => {
    expect(birthdayCycle('2000-02-29', 2023)).toEqual({
      start: '2023-02-28',
      end: '2024-02-28',
      beforeBirth: false,
    })
    expect(birthdayCycle('2000-02-29', 2024)).toEqual({
      start: '2024-02-29',
      end: '2025-02-27',
      beforeBirth: false,
    })
    const p = { year: 1990, month: 6 }
    expect(numerologyReading(numerology(sample.date, '', p), sample.date, p, en).timed).toEqual([])
  })
  it('retains the worked month rule, stays cautious about conflicting pairs and omits unavailable names', () => {
    const p = { year: 2024, month: 10 }
    const s = numberSignals(numerology('1996-03-24', 'मीरा', p))
    expect(s.name).toBeNull()
    expect(s.month.pair).toBe('6-7')
    const date = '1986-09-09',
      period = { year: 2024, month: 5 }
    const report = numerologyReading(numerology(date, 'Test', period), date, period, en)
    expect(report.timed[1].text).toContain('No monthly outlook')
    expect(report.timed[0].title).toContain('Personal year 8')
  })
  it('applies a guarded year 1 rule and avoids unsupported effects for partial grid lines', () => {
    const p = { year: 2023, month: 1 },
      date = '1990-07-04'
    const n = numerology(date, '', p)
    expect(n.year.value).toBe(9)
    const match = numerology(date, '', { ...p, year: 2024 })
    expect(match.year.value).toBe(1)
    expect(numberSignals(match).allowYearTheme).toBe(false)
    const reading = numerologyReading(match, date, { ...p, year: 2024 }, en)
    expect(reading.timed[0].text).not.toContain('A new contact')
    expect(reading.natal.filter((i) => i.id.startsWith('absence-')).map((i) => i.id)).toEqual(
      match.planes.filter((line) => line.status === 'Missing').map((l) => 'absence-' + l.name),
    )
  })
  it('covers all year, month and Moolank values in both languages', () => {
    for (let d = 1; d <= 9; d++)
      for (let month = 1; month <= 12; month++) {
        const date = '1980-03-0' + d,
          p = { year: 2020 + month, month }
        const n = numerology(date, 'A', p)
        for (const lang of [en, hi]) {
          const r = numerologyReading(n, date, p, lang)
          expect(r.timed.length).toBe(2)
          for (const item of [...r.natal, ...r.timed]) expect(item.text).toMatch(lang.hi ? /[ऀ-ॿ]/ : /[a-z]/)
        }
      }
  })
})
