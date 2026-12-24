import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest'
import { activities, elements, entries, zones } from '../src/data/vastu'
import {
  zoneAt,
  entryAt,
  sectorRange,
  checkBearing,
  bearingOf,
  inspect,
  exampleHome,
  aaya,
  clockForZone,
  alternatives,
  newProperty,
} from '../src/core/vastu'
import { saveProperty, properties, removeProperty } from '../src/core/properties'

describe('Vastu bearings from the centre', () => {
  it('wraps north, assigns lower bounds to the clockwise sector and handles the worksheet gaps', () => {
    for (const [degree, zone, entry] of [
      [0, 'N', 'N5'],
      [11.25, 'NNE', 'N6'],
      [45, 'NE', 'E1'],
      [89.9999, 'E', 'E4'],
      [90, 'E', 'E5'],
      [126, 'SE', 'E8'],
      [135, 'SE', 'S1'],
      [180, 'S', 'S5'],
      [191.25, 'SSW', 'S6'],
      [225, 'SW', 'W1'],
      [236, 'SW', 'W1'],
      [236.25, 'WSW', 'W2'],
      [270, 'W', 'W5'],
      [315, 'NW', 'N1'],
      [326.25, 'NNW', 'N2'],
      [348.75, 'N', 'N4'],
      [360, 'N', 'N5'],
      [-0.01, 'N', 'N4'],
    ] as const) {
      expect(zones[zoneAt(degree)].code).toBe(zone)
      expect(entries[entryAt(degree)].code).toBe(entry)
    }
    expect(checkBearing('entrance', 0)).toMatchObject({ boundary: true, previous: 'N4' })
    expect(checkBearing('study', 0)).toMatchObject({ boundary: false, start: 348.75, end: 11.25 })
    expect(checkBearing('study', 11.25)).toMatchObject({ boundary: true, previous: 'N' })
  })
  it('distinguishes a rounded display from a genuine sector boundary', () => {
    expect(checkBearing('entrance', 89.9999)).toMatchObject({
      code: 'E4',
      boundary: false,
      nearBoundary: true,
      adjacent: 'E5',
    })
    expect(checkBearing('entrance', 90.0001)).toMatchObject({
      code: 'E5',
      boundary: false,
      nearBoundary: true,
      adjacent: 'E4',
    })
    for (let i = 0; i < 32; i++) {
      const angle = i * 11.25
      const point = {
        x: 0.5 + 0.4 * Math.sin((angle * Math.PI) / 180),
        y: 0.5 - 0.4 * Math.cos((angle * Math.PI) / 180),
      }
      const projected = bearingOf(point, newProperty('Test', ''))!
      expect(projected).toBe(angle)
      expect(checkBearing('entrance', projected).boundary).toBe(true)
    }
  })
  it('covers each of 32 and 16 arcs continuously and exactly once', () => {
    for (const count of [16, 32]) {
      const at = count === 16 ? zoneAt : entryAt
      for (let i = 0; i < count; i++) {
        const { start, end } = sectorRange(i, count === 32)
        expect(end - start).toBe(360 / count)
        expect(at(start)).toBe(i)
        expect(at(end - 1e-7)).toBe(i)
        expect(at(end)).toBe((i + 1) % count)
      }
    }
  })
  it('calibrates mapped points with aspect ratio, centre and north, leaving hand measurements alone', () => {
    const setup = { center: { x: 0.25, y: 0.5 }, north: 0, aspect: 2 }
    const point = { x: 0.5, y: 0 }
    expect(bearingOf(point, setup)).toBeCloseTo(45)
    expect(bearingOf(point, { ...setup, north: 90 })).toBeCloseTo(315)
    expect(bearingOf(point, { ...setup, center: { x: 0.5, y: 0.6 } })).toBe(0)
    expect(bearingOf(73, { ...setup, north: 90 })).toBe(73)
    expect(bearingOf(setup.center, setup)).toBeNull()
    expect(bearingOf(null, setup)).toBeNull()
    expect(inspect(exampleHome()).map((c) => c.result?.code)).toEqual(['E3', 'SE', 'SW', 'WNW', 'N'])
  })
})
describe('Traditional notes', () => {
  it('shows conflicting door guidance separately from the preferred entries', () => {
    expect(entries.filter((e) => e.preferred).map((e) => e.code)).toEqual([
      'E3',
      'E4',
      'E5',
      'S3',
      'S4',
      'W3',
      'W4',
      'W5',
      'N3',
      'N4',
      'N5',
      'N8',
    ])
    expect(alternatives('entrance')).toEqual(['E3', 'E4', 'S4', 'W3', 'W4', 'W5', 'N3', 'N4', 'N5', 'N8'])
    expect(checkBearing('entrance', 91).verdict).toBe('mixed')
    expect(checkBearing('entrance', 162).verdict).toBe('mixed')
    expect(checkBearing('entrance', 185).verdict).toBe('review')
  })
  it('separates ambiguous, missing and explicit activity rules', () => {
    expect(alternatives('kitchen')).toEqual(['SE', 'SSE', 'S', 'W'])
    expect(alternatives('toilet')).toEqual(['ESE', 'SSW', 'WNW'])
    expect(alternatives('guest')).toEqual(['WNW'])
    for (const use of ['kitchen', 'toilet', 'drawing', 'store'] as const)
      expect(checkBearing(use, 45).verdict).toBe('mixed')
    expect(checkBearing('bedroom', 45).verdict).toBe('review')
    expect(checkBearing('drawing', 20).verdict).toBe('mixed')
    expect(checkBearing('kitchen', 341).verdict).toBe('unknown')
    expect(checkBearing('study', 245).verdict).toBe('match')
    expect(checkBearing('puja', 45).verdict).toBe('unknown')
  })
  it('uses the timing lesson, including midnight, and bilingual captions', () => {
    expect(clockForZone(0)).toBe('00:00 – 01:30')
    expect(clockForZone(4)).toBe('06:00 – 07:30')
    expect(clockForZone(15)).toBe('22:30 – 00:00')
    expect(zones[5].element).toBe('air')
    expect(zones[6].theme[0]).toContain('Fire')
    for (const [english, hindi] of [
      ...Object.values(activities),
      ...zones.flatMap((z) => [z.name, z.theme, elements[z.element].name]),
      ...entries.flatMap((e) => [e.devta, e.theme]),
    ]) {
      expect(english).toMatch(/[A-Z]/)
      expect(hindi).toMatch(/[ऀ-ॿ]/)
    }
  })
})
describe('Aaya and Vyaya', () => {
  it('matches the two lesson examples without treating zero as eight in comparisons', () => {
    expect(aaya({ length: 600, width: 600 })).toMatchObject({
      area: 2500,
      aaya: 4,
      vyaya: 4,
      number: 4,
      direction: 'SW',
    })
    expect(aaya({ length: 360, width: 720 })).toMatchObject({
      area: 1800,
      aaya: 0,
      vyaya: 0,
      number: 8,
      direction: 'NE',
    })
  })
  it('keeps fractional feet exact until display, without inventing a direction', () => {
    expect(aaya({ length: 489, width: 366 })).toMatchObject({
      area: 1242.875,
      aaya: 2.875,
      vyaya: 0.625,
      number: null,
      direction: null,
    })
    for (const n of [NaN, Infinity, -1, 0, 1.5, 120001])
      expect(() => aaya({ length: n, width: 120 })).toThrow()
  })
})
describe('Local properties', () => {
  let memory: Map<string, string>
  beforeEach(() => {
    memory = new Map()
    vi.stubGlobal('localStorage', {
      getItem: (k: string) => memory.get(k) ?? null,
      setItem: (k: string, v: string) => memory.set(k, v),
    })
  })
  afterEach(() => vi.unstubAllGlobals())
  it('keeps properties separate from birth details and never stores an image', () => {
    const a = { ...newProperty('Home', ''), image: 'blob:private', plan: 'local' as const }
    const b = saveProperty(a)
    const c = saveProperty(newProperty('Office', ''))
    expect(properties()).toEqual([c, b])
    expect([...memory.values()].join()).not.toContain('blob:')
    saveProperty({ ...a, name: 'Renamed' }, b.id)
    removeProperty(c.id)
    expect(properties().map((p) => p.name)).toEqual(['Renamed'])
    expect(inspect(properties()[0])[0].result).toBeNull()
  })
  it('preserves damaged data instead of replacing it', () => {
    memory.set('jyoti.properties.v1', '[{}]')
    expect(() => saveProperty(newProperty('Property', ''))).toThrow()
    expect(memory.get('jyoti.properties.v1')).toBe('[{}]')
  })
})
