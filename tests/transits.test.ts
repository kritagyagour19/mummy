import { describe, expect, it } from 'vitest'
import { kundli } from '../src/core/kundli'
import { passages, intersect, transitTargets, transitSchedule } from '../src/core/transits'

const hour = 3600000
const aries = { count: 12, index: 0 } as const
const span = { start: Date.UTC(2026, 0, 1), end: Date.UTC(2029, 0, 1) }
const near = (actual: number, reference: string, toleranceMinutes: number) =>
  expect(Math.abs(actual - Date.parse(reference)) / 60000).toBeLessThan(toleranceMinutes)

describe('Sidereal passages', () => {
  it('clips ongoing windows at either end and handles wraparound and exact boundaries', () => {
    const test = { start: 0, end: 5 * hour }
    expect(passages(test, aries, () => 0, hour)).toEqual([test])
    expect(passages(test, aries, () => 30, hour)).toEqual([])
    expect(passages(test, aries, (ms) => 355 + (ms / hour) * 5, hour)).toEqual([
      { start: hour, end: test.end },
    ])
    expect(passages(test, aries, (ms) => 360 - (ms / hour) * 5 + 5, hour)[0].end).toBeCloseTo(hour, -3.5)
    expect(passages(test, aries, (ms) => 355 + ms / hour, hour)).toEqual([])
    expect(passages({ start: 1, end: 1 }, aries, () => 15, hour)).toEqual([])
  })
  it('catches a short visit near a station between samples, including at the clipped edge', () => {
    const time = { start: 0, end: 6 * hour }
    const motion = (ms: number) => 360.01 - (ms / hour - 0.4) ** 2 / 4
    const found = passages(time, aries, motion, hour)
    expect(found).toHaveLength(1)
    expect(Math.abs(found[0].start - 0.2 * hour)).toBeLessThan(1000)
    expect(Math.abs(found[0].end - 0.6 * hour)).toBeLessThan(1000)
    const retro = passages(time, aries, (ms) => 360 - motion(ms), hour)
    expect(retro).toHaveLength(2)
    expect(retro[0].start).toBe(0)
    expect(retro[1].end).toBe(time.end)
  })
  it('excludes touching spans and retains every overlap in chronological order', () => {
    expect(
      intersect(
        [
          { start: 2, end: 8 },
          { start: 10, end: 15 },
        ],
        [
          { start: 1, end: 2 },
          { start: 3, end: 4 },
          { start: 7, end: 13 },
        ],
      ),
    ).toEqual([
      { start: 3, end: 4 },
      { start: 7, end: 8 },
      { start: 10, end: 13 },
    ])
  })
  it('uses the D1 subperiod ruler, the actual star and both relationship houses and lords', () => {
    const k = kundli({
      name: 'Test',
      date: '1992-08-14',
      time: '10:35',
      place: { name: 'Jaipur', zone: 'Asia/Kolkata', latitude: 26.91962, longitude: 75.78781 },
    })
    const targets = transitTargets(k, 'Saturn')
    expect(targets.map((b) => b.name)).toEqual([
      'Capricorn',
      'Shravana',
      'Capricorn',
      'Capricorn',
      'Taurus',
      'Leo',
    ])
    expect(targets[5].body).toBe('Venus')
    expect(transitTargets(k, 'Venus')[1].name).toBe('Purva Phalguni')
    const relationship = transitSchedule(span, targets[2], true)
    expect(relationship.individual.map((x) => x.body)).toEqual(['Jupiter', 'Saturn'])
    expect(relationship.simultaneous).toEqual([])
  })
  // Independent UTC crossings from an offline Lahiri / Moshier comparison.
  it('keeps all Jupiter returns to Leo, and only the actual three-way intersection', () => {
    const {
      individual: [jupiter, sun, moon],
      simultaneous,
    } = transitSchedule(span, { count: 12, index: 4 }, false)
    expect(jupiter.windows).toHaveLength(3)
    for (const [i, expected] of ['2026-10-31T06:32Z', '2027-06-25T23:48Z', '2028-02-28T13:47Z'].entries())
      near(jupiter.windows[i].start, expected, 20)
    near(sun.windows[0].start, '2026-08-17T02:28Z', 3)
    near(moon.windows[0].start, '2026-01-06T06:47Z', 3)
    expect(simultaneous).toHaveLength(1)
    near(simultaneous[0].start, '2027-08-30T19:33Z', 3)
  })
  it('locates Shravana independently of the sign boundary', () => {
    const {
      individual: [, sun, moon],
    } = transitSchedule(span, { count: 27, index: 21 }, false)
    near(sun.windows[0].start, '2026-01-24T05:20Z', 3)
    near(moon.windows[0].start, '2026-01-19T06:22Z', 3)
  })
})
