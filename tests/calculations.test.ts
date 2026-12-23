import { describe, expect, it } from 'vitest'
import { atBirth, calendarDate } from '../src/core/birth'
import { numerology } from '../src/core/numbers'
import { chart, kendraYogas, kundli, panchang, signFor, starOf, aspects } from '../src/core/kundli'
import { vimshottari } from '../src/core/dasha'

const birth = {
  name: 'Sample',
  date: '1992-08-14',
  time: '10:35',
  place: { name: 'Jaipur', zone: 'Asia/Kolkata', latitude: 26.91962, longitude: 75.78781 },
}
const newYork = {
  ...birth,
  place: { name: 'New York', zone: 'America/New_York', latitude: 40.71, longitude: -74.01 },
}

describe('birth input', () => {
  it('resolves local clock time with seconds and half-hour offsets', () => {
    expect(atBirth({ ...birth, time: '00:05:10' }).instant.toISOString()).toBe('1992-08-13T18:35:10.000Z')
  })
  it('rejects imaginary clock times and ambiguous dates', () => {
    expect(() => atBirth({ ...newYork, date: '2024-03-10', time: '02:20' })).toThrow('gap')
    expect(() => atBirth({ ...newYork, date: '2024-11-03', time: '01:10' })).toThrow('overlap')
    expect(() => calendarDate('2023-02-29')).toThrow('invalidDate')
    expect(() => atBirth({ ...birth, time: '24:00' })).toThrow('invalidTime')
    expect(() => atBirth({ ...birth, place: { ...birth.place, latitude: 95 } })).toThrow('invalidPlace')
    expect(() => atBirth({ ...birth, place: { ...birth.place, zone: 'Unknown' } })).toThrow('invalidZone')
  })
  it('lets the user choose which repeated time they mean', () => {
    const b = { ...newYork, date: '2024-11-03', time: '01:10' }
    expect(atBirth({ ...b, occurrence: 'earlier' }).offset).toBe('-04:00')
    expect(atBirth({ ...b, occurrence: 'later' }).offset).toBe('-05:00')
  })
})

describe('numerology', () => {
  const p = { year: 2024, month: 1 }
  it('uses birthday and full birth date separately with zero-free counting', () => {
    const n = numerology('2000-03-02', 'Asha', p)
    expect(n.birth.value).toBe(2)
    expect(n.destiny.value).toBe(7)
    expect(n.yearEnd.value).toBe(0)
    expect(n.name?.value).toBe(1)
    expect(n.cells.map((c) => c.number)).toEqual([6, 1, 8, 7, 5, 3, 2, 9, 4])
    expect(n.repeated).toEqual([2])
    expect(n.missing).toEqual([1, 4, 5, 6, 7, 8, 9])
  })
  it('reduces the day plus target month without adding personal year', () => {
    expect(numerology('1989-05-24', '', p).month.value).toBe(7)
    expect(numerology('1989-05-24', '', { ...p, year: 2027 }).month.value).toBe(7)
    expect(numerology('1989-05-24', '', p).year.value).toBe(1)
  })
  it('does not invent Latin transliterations or parse invalid dates', () => {
    expect(numerology('2000-02-29', 'मीरा', p).name).toBeNull()
    expect(() => numerology('2001-02-29', 'Asha', p)).toThrow()
    expect(() => numerology('2001-02-20', 'Asha', { ...p, month: 0 })).toThrow()
  })
})

describe('sidereal Kundli', () => {
  const k = kundli(birth)
  it('tracks independent Swiss Ephemeris 2.10 Moshier, Lahiri, mean node positions', () => {
    const ref = [
      178.405433, 117.900253, 306.356662, 48.483859, 102.278777, 144.008002, 134.780955, 290.870704,
      244.06917, 64.06917,
    ]
    k.positions.forEach((p, i) => expect(Math.abs(p.longitude - ref[i])).toBeLessThan(0.002))
    expect(k.vara).toBe('Friday')
    expect(k.positions[7].retrograde).toBe(true)
    expect(chart(k, 'Moon')[2].house).toBe(1)
    expect(chart(k, 'D1')[0].house).toBe(1)
    expect(aspects(chart(k, 'D1')[3])).toEqual([12, 3, 4])
  })
  it('changes weekday at sunrise', () => {
    expect(kundli({ ...birth, time: '02:30' }).vara).toBe('Thursday')
  })
  it('uses exact divisions before rounding display values', () => {
    expect(starOf(360)).toMatchObject({ star: 'Ashwini', pada: 1 })
    expect(starOf(359.999)).toMatchObject({ star: 'Revati', pada: 4 })
    expect(starOf(10 / 3)).toMatchObject({ pada: 2 })
    expect(starOf(40 / 3).star).toBe('Bharani')
    expect(signFor(30, 'D9')).toBe(9)
    expect(signFor(60, 'D9')).toBe(6)
    expect(signFor(30, 'D10')).toBe(9)
    expect(signFor(270, 'D10')).toBe(5)
  })
  it('places each of 108 padas into one Navamsha', () => {
    for (let i = 0; i < 108; i++) {
      const d = ((i + 0.5) * 360) / 108
      expect(starOf(d).pada).toBe((i % 4) + 1)
      expect(signFor(d, 'D9')).toBe(i % 12)
    }
  })
  it('requires a qualifying sign and a Kendra for Ruchaka', () => {
    const edit = (mars: number) => ({
      ...k,
      positions: k.positions.map((p) =>
        p.body === 'Lagna' ? { ...p, longitude: 0 } : p.body === 'Mars' ? { ...p, longitude: mars } : p,
      ),
    })
    expect(kendraYogas(edit(275)).map((x) => x.name)).toContain('Ruchaka')
    expect(kendraYogas(edit(215)).map((x) => x.name)).not.toContain('Ruchaka')
    expect(kendraYogas(edit(95)).map((x) => x.name)).not.toContain('Ruchaka')
  })
  it('covers all 60 half-tithis in the correct order', () => {
    const halves = Array.from({ length: 60 }, (_, i) => panchang(355, (355 + i * 6) % 360))
    expect(halves[0].karana).toBe('Kimstughna')
    expect(halves[29].karana).toBe('Bava')
    expect(halves.slice(-3).map((v) => v.karana)).toEqual(['Shakuni', 'Chatushpada', 'Naga'])
    expect(halves.filter((v) => v.karana === 'Vishti')).toHaveLength(8)
    expect(halves.at(-1)?.tithi).toBe('Amavasya')
  })
  it('clips the initial major and sub-periods without rescaling', () => {
    const periods = vimshottari(20 / 3, 0)
    const yr = 365.25 * 86400000
    expect(periods[0].lord).toBe('Ketu')
    expect(periods[0].end).toBe(3.5 * yr)
    expect(periods.at(-1)?.end).toBe(120 * yr)
    const sub = periods.flatMap((p) => p.children)
    expect(sub[0].start).toBe(0)
    sub.slice(1).forEach((p, i) => expect(p.start).toBe(sub[i].end))
  })
})
