import type { PlanLayout } from './coverage'
import { factoryMatch, isIndustrial, type OfficeAnswers } from '../data/industry'
import { gateCheck, type Site } from './site'
import { wrap } from './angles'
import { entries, zones, type Activity, type verdicts } from '../data/vastu'

export const arc = 360 / 32
export type Verdict = keyof typeof verdicts
export type Point = { x: number; y: number }
export type Location = number | Point | null
export type Placement = {
  use: Activity
  name: string
  at: Location
  outline?: Point[]
  office?: OfficeAnswers
}
export type Dimensions = { length: number; width: number } // whole inches
export type Property = {
  layout?: PlanLayout
  site?: Site
  name: string
  client: string
  north: number
  center: Point
  aspect: number
  rooms: Placement[]
  size?: Dimensions
  note: string
  plan: 'blank' | 'illustration' | 'local'
}

export function newProperty(name: string, client: string): Property {
  return {
    name,
    client,
    north: 0,
    center: { x: 0.5, y: 0.5 },
    aspect: 1,
    plan: 'blank',
    rooms: [{ use: 'entrance', name: '', at: null }],
    note: '',
  }
}

export function exampleHome(): Property {
  // Exact walls of the built-in drawing, in its 300 × 250 viewBox.
  const rect = (x: number, y: number, w: number, h: number) => [
    { x: x / 300, y: y / 250 },
    { x: (x + w) / 300, y: y / 250 },
    { x: (x + w) / 300, y: (y + h) / 250 },
    { x: x / 300, y: (y + h) / 250 },
  ]
  return {
    ...newProperty('', 'Ananya Sharma'),
    plan: 'illustration',
    aspect: 1.2,
    rooms: [
      { use: 'entrance', name: '', at: { x: 1, y: 0.31 } },
      { use: 'kitchen', outline: rect(185, 140, 113, 108), name: '', at: { x: 0.82, y: 0.83 } },
      { use: 'bedroom', outline: rect(2, 125, 118, 123), name: '', at: { x: 0.2, y: 0.8 } },
      { use: 'study', outline: rect(2, 2, 98, 123), name: '', at: { x: 0.18, y: 0.27 } },
      { use: 'toilet', outline: rect(100, 2, 70, 66), name: '', at: { x: 0.45, y: 0.14 } },
    ],
    size: { length: 40 * 12, width: 32 * 12 },
  }
}

// A point is a fraction of the plan's intrinsic width and height. Bearings
// entered by hand already refer to north and must survive recalibration.
export function bearingOf(
  at: Location,
  { center, north, aspect }: Pick<Property, 'center' | 'north' | 'aspect'>,
) {
  if (at === null) return null
  if (typeof at === 'number') return wrap(at)
  const dx = (at.x - center.x) * aspect,
    dy = center.y - at.y
  if (Math.hypot(dx, dy) < 1e-9) return null
  const angle = wrap((Math.atan2(dx, dy) * 180) / Math.PI - north)
  // Snap only trigonometric round-off at exact divisions.
  const edge = Math.round(angle / arc) * arc
  return Math.abs(angle - edge) < 1e-10 ? wrap(edge) : angle
}

export function zoneAt(deg: number) {
  // Avoid adding an offset to a value infinitesimally below a boundary.
  const n = Math.floor(wrap(deg) / arc)
  return Math.floor((n + 1) / 2) % 16
}

export function entryAt(deg: number) {
  return (Math.floor(wrap(deg) / arc) + 28) % 32
}

export function sectorRange(index: number, entry: boolean) {
  const start = wrap(entry ? 45 + index * arc : index * 2 * arc - arc)
  return { start, end: start + arc * (entry ? 1 : 2) }
}

export function clockForZone(index: number) {
  const label = (min: number) =>
    String(Math.floor(min / 60) % 24).padStart(2, '0') + ':' + String(min % 60).padStart(2, '0')
  return label(index * 90) + ' – ' + label((index + 1) * 90)
}

export function roomVerdict(use: Exclude<Activity, 'entrance'>, zone: (typeof zones)[number]): Verdict {
  if (isIndustrial(use)) return factoryMatch(use, zone.code) ? 'match' : 'review'
  const yes = zone.accepts.includes(use),
    no = zone.avoids.includes(use)
  if ((yes && no) || zone.unclear?.includes(use)) return 'mixed'
  return yes ? 'match' : no ? 'review' : 'unknown'
}

export function checkBearing(use: Activity, angle: number) {
  const door = use === 'entrance'
  const zoneIndex = zoneAt(angle),
    entryIndex = entryAt(angle)
  const zone = zones[zoneIndex],
    entry = entries[entryIndex]
  const verdict: Verdict = door
    ? entry.conflict
      ? 'mixed'
      : entry.preferred
        ? 'match'
        : 'review'
    : roomVerdict(use, zone)
  const { start, end } = sectorRange(door ? entryIndex : zoneIndex, door)
  // The N interval crosses 360. Its displayed upper bound is 11.25.
  const fromStart = wrap(angle - start)
  const boundary = fromStart === 0
  // The UI displays three decimals. Warn if rounding could mask the side of a boundary.
  const nearBoundary = !boundary && Math.min(fromStart, end - start - fromStart) <= 0.0005
  const next = door ? entries[(entryIndex + 1) % 32].code : zones[(zoneIndex + 1) % 16].code
  const previous = door ? entries[(entryIndex + 31) % 32].code : zones[(zoneIndex + 15) % 16].code
  return {
    zone,
    zoneIndex,
    entry,
    entryIndex,
    verdict,
    start,
    end: end > 360 ? end - 360 : end,
    boundary,
    previous,
    nearBoundary,
    adjacent: fromStart < (end - start) / 2 ? previous : next,
    code: door ? entry.code : zone.code,
  }
}

export function inspect(p: Property) {
  return p.rooms.map((room) => {
    const bearing = bearingOf(room.at, p)
    const result = bearing === null ? null : checkBearing(room.use, bearing)
    const industrial = !!p.site?.industrial
    const incompatible = room.use !== 'entrance' && isIndustrial(room.use) !== industrial
    const gate = industrial && room.use === 'entrance' ? p.site : undefined
    if (result && gate) result.verdict = gateCheck(gate, result.code).status
    if (result && incompatible) result.verdict = 'unknown'
    return { room, bearing, result, gate, incompatible }
  })
}
export type Inspection = ReturnType<typeof inspect>[number]

export function alternatives(use: Activity) {
  return use === 'entrance'
    ? entries.filter((e) => e.preferred && !e.conflict).map((e) => e.code)
    : zones.filter((z) => roomVerdict(use, z) === 'match').map((z) => z.code)
}

// Use integer square inches so feet/inches do not lose the remainder at 8 ft².
// Compare the actual remainders, including 0. The direction table uses 1–8.
export function aaya({ length, width }: Dimensions) {
  if (![length, width].every((n) => Number.isInteger(n) && n > 0 && n <= 120000))
    throw new RangeError('Invalid dimensions')
  const area = length * width
  const income = area % (8 * 144),
    expense = (area * 3) % (8 * 144)
  const number = income % 144 === 0 ? income / 144 || 8 : null
  const direction = number ? zones[(2 + number * 2) % 16].code : null
  return { area: area / 144, aaya: income / 144, vyaya: expense / 144, number, direction }
}
