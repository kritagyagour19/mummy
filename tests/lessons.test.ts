import { describe, expect, it } from 'vitest'
import { baladi, navatara, stages } from '../src/core/natal'
import { numerology } from '../src/core/numbers'
import { stars, kundli, chart } from '../src/core/kundli'
import { language } from '../src/data/terms'

describe('Navatara Chakra', () => {
  it('follows the Ashwini example and wraps after Revati', () => {
    const groups = (degree: number) => navatara(degree).map((row) => row.members.map((m) => m.star))
    expect(groups(0)[0]).toEqual(['Ashwini', 'Magha', 'Mula'])
    expect(groups(0)[2]).toEqual(['Krittika', 'Uttara Phalguni', 'Uttara Ashadha'])
    expect(groups(0)[8]).toEqual(['Ashlesha', 'Jyeshtha', 'Revati'])
    expect(groups(359.999)[0]).toEqual(['Revati', 'Ashlesha', 'Jyeshtha'])
    expect(groups(359.999)[1]).toEqual(groups(0)[0])
    expect(groups(360)).toEqual(groups(0))
  })

  it('includes each star once, counting inclusively from each exact star boundary', () => {
    stars.forEach((birth, index) => {
      const rows = navatara((index * 360) / 27)
      expect(rows).toHaveLength(9)
      expect(rows[0].members[0]).toEqual({ count: 1, star: birth })
      const entries = rows.flatMap((row) => row.members)
      expect(new Set(entries.map((m) => m.star))).toEqual(new Set(stars))
      for (const { count, star } of entries) expect(star).toBe(stars[(index + count - 1) % 27])
    })
  })
})

describe('Baladi Avastha', () => {
  const at = (longitude: number) => baladi({ body: 'Mars', longitude })
  it('reverses the order for every even sign, including exact six-degree boundaries', () => {
    for (let s = 0; s < 12; s++) {
      for (let i = 0; i < 5; i++) {
        const d = s * 30 + i * 6
        const stage = stages[s % 2 === 0 ? i : 4 - i]
        expect(at(d)).toMatchObject({ stage, start: i * 6, end: i * 6 + 6, nearBoundary: true })
        expect(at(d + 5.999)?.stage).toBe(stage)
        expect(at(d + 3)?.nearBoundary).toBe(false)
      }
    }
    expect(at(360)).toEqual(at(0))
    expect(at(23.997)?.stage).toBe('Vriddha')
    expect(at(24)?.stage).toBe('Mrita')
    expect(at(30)?.stage).toBe('Mrita')
  })

  it('uses the seven classical planets and keeps the birth results across chart views', () => {
    const k = kundli({
      name: 'Sample',
      date: '1992-08-14',
      time: '10:35',
      place: {
        name: 'Jaipur',
        zone: 'Asia/Kolkata',
        latitude: 26.91962,
        longitude: 75.78781,
      },
    })
    const natal = chart(k, 'D1')
    const result = natal.map(baladi)
    expect(result.filter(Boolean).map((row) => row?.body)).toEqual([
      'Sun',
      'Moon',
      'Mars',
      'Mercury',
      'Jupiter',
      'Venus',
      'Saturn',
    ])
    expect(result).toEqual(chart(k, 'D9').map(baladi))
    expect(navatara(natal[2].longitude)[0].members.map((m) => m.star)).toEqual([
      'Dhanishtha',
      'Mrigashira',
      'Chitra',
    ])
  })
})

describe('Indian grid planes', () => {
  const planes = (date: string) => numerology(date, 'Sample', { year: 2026, month: 12 }).planes
  it('uses the three rows, three columns and two diagonals of the Indian grid', () => {
    const rows = planes('1992-08-14')
    expect(rows.map((row) => row.digits.join(''))).toEqual([
      '618',
      '753',
      '294',
      '672',
      '159',
      '834',
      '852',
      '654',
    ])
    expect(rows.map((row) => 3 - row.missing.length)).toEqual([2, 0, 3, 1, 2, 2, 2, 1])
    expect(rows[1]).toMatchObject({ name: 'Emotional', status: 'Missing', missing: [7, 5, 3] })
    expect(rows[2]).toMatchObject({ name: 'Hard work', status: 'Complete', missing: [] })
    expect(rows[4]).toMatchObject({ name: 'Will', status: 'Partial', missing: [5] })
  })
  it('counts a repeated digit once and keeps two complete diagonals separate', () => {
    expect(planes('2000-02-02').map((row) => 3 - row.missing.length)).toEqual([0, 0, 1, 1, 0, 0, 1, 0])
    expect(
      planes('1986-05-24')
        .slice(-2)
        .map((row) => row.status),
    ).toEqual(['Complete', 'Complete'])
    expect(planes('1986-05-24')).toEqual(numerology('1986-05-24', 'Other', { year: 2018, month: 1 }).planes)
  })
  it('translates each new calculation label in Hindi', () => {
    const hi = language(true)
    const terms = [
      ...stages,
      ...navatara(0).map((g) => g.tara),
      ...planes('1992-08-14').flatMap((p) => [p.name, p.status]),
    ]
    for (const term of terms) expect(hi.t(term)).toMatch(/[ऀ-ॿ]/)
  })
})
