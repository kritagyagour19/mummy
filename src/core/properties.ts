import { boundary, inBounds, validLayout } from './coverage'
import { contains } from './plan'
import { validOffice } from '../data/industry'
import { validSite } from './site'
import { activities } from '../data/vastu'
import { aaya, type Point, type Property } from './vastu'

export type SavedProperty = Property & { id: string }
const key = 'jyoti.properties.v1'
const within = (n: number, max: number) => Number.isFinite(n) && n >= 0 && n <= max
const point = (p: Point) => p && within(p.x, 1) && within(p.y, 1)

function validate(p: SavedProperty) {
  if (
    typeof p.id !== 'string' ||
    typeof p.name !== 'string' ||
    !p.name.trim() ||
    typeof p.client !== 'string' ||
    typeof p.note !== 'string' ||
    !within(p.north, 360) ||
    !point(p.center) ||
    !Number.isFinite(p.aspect) ||
    p.aspect <= 0 ||
    !['blank', 'illustration', 'local'].includes(p.plan) ||
    !Array.isArray(p.rooms) ||
    p.rooms[0]?.use !== 'entrance' ||
    !p.rooms.every(
      (r, i) =>
        Object.hasOwn(activities, r.use) &&
        (r.outline === undefined ||
          (r.use !== 'entrance' &&
            Array.isArray(r.outline) &&
            r.outline.length >= 3 &&
            r.outline.length <= 320 &&
            r.outline.every(point) &&
            r.at !== null &&
            typeof r.at !== 'number' &&
            contains(r.outline, r.at))) &&
        (r.office === undefined || validOffice(r.use, r.office)) &&
        (!i || r.use !== 'entrance') &&
        typeof r.name === 'string' &&
        (r.at === null || (typeof r.at === 'number' ? within(r.at, 360) : point(r.at))),
    )
  )
    throw new Error('Invalid property')
  if (p.layout !== undefined && (!validLayout(p.layout) || !inBounds(boundary(p), p.center)))
    throw new Error('Invalid plan boundary')
  if (p.site !== undefined && !validSite(p.site)) throw new Error('Invalid site')
  if (p.size !== undefined) aaya(p.size)
}

export function properties(): SavedProperty[] {
  const list: SavedProperty[] = JSON.parse(localStorage.getItem(key) ?? '[]')
  if (!Array.isArray(list)) throw new Error('Invalid property book')
  list.forEach(validate)
  return list
}

// Images never enter the records. A user can reopen a report and reattach
// the same plan without losing the original measurements or calibration.
export function saveProperty(p: Property, id?: string) {
  const records = properties()
  const record: SavedProperty = {
    id: id ?? crypto.randomUUID(),
    name: p.name,
    client: p.client,
    north: p.north,
    center: p.center,
    aspect: p.aspect,
    rooms: p.rooms,
    note: p.note,
    plan: p.plan,
    size: p.size,
    site: p.site,
    layout: p.layout,
  }
  validate(record)
  localStorage.setItem(key, JSON.stringify([record, ...records.filter((x) => x.id !== record.id)]))
  return record
}
export function removeProperty(id: string) {
  localStorage.setItem(key, JSON.stringify(properties().filter((x) => x.id !== id)))
}
