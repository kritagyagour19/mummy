import { devtas, mandala } from '../data/site'
import { zones } from '../data/vastu'
import { arc, roomVerdict, type Point, type Property, type Verdict } from './vastu'

export type Bounds = { left: number; top: number; right: number; bottom: number }
export type Scope = 'building' | 'plot'
export type PlanLayout = { scope: Scope; building?: Bounds; plot?: Bounds }
export const fullPlan: Bounds = { left: 0, top: 0, right: 1, bottom: 1 }
export const boundary = (p: Property) => p.layout?.[p.layout.scope] ?? fullPlan
export const midpoint = (b: Bounds) => ({ x: (b.left + b.right) / 2, y: (b.top + b.bottom) / 2 })
export const inBounds = (b: Bounds, p: Point) =>
  p.x >= b.left && p.x <= b.right && p.y >= b.top && p.y <= b.bottom

export function validBounds(b: Bounds) {
  return (
    !!b &&
    [b.left, b.top, b.right, b.bottom].every((v) => Number.isFinite(v) && v >= 0 && v <= 1) &&
    b.right - b.left >= 0.005 &&
    b.bottom - b.top >= 0.005
  )
}
export function validLayout(layout: PlanLayout) {
  return (
    !!layout &&
    (layout.scope === 'plot' || layout.scope === 'building') &&
    Object.keys(layout).every((k) => ['plot', 'building', 'scope'].includes(k)) &&
    (layout.building === undefined || validBounds(layout.building)) &&
    (layout.plot === undefined || validBounds(layout.plot))
  )
}
export function boundsOf(points: Point[]): Bounds {
  return points.reduce(
    (b, p) => ({
      left: Math.min(b.left, p.x),
      right: Math.max(b.right, p.x),
      top: Math.min(b.top, p.y),
      bottom: Math.max(b.bottom, p.y),
    }),
    { left: 1, right: 0, top: 1, bottom: 0 },
  )
}
export function rectangle({ left, top, right, bottom }: Bounds): Point[] {
  return [
    { x: left, y: top },
    { x: right, y: top },
    { x: right, y: bottom },
    { x: left, y: bottom },
  ]
}

// The 45 contiguous regions in the 81-pada chart share a single source with the observation sheet.
export const fields = devtas.map((d) => {
  const positions = mandala.flatMap((row, y) => row.flatMap((id, x) => (id === d.id ? [{ x, y }] : [])))
  const box = boundsOfCells(positions)
  return { ...d, box, area: [box.top + 1, box.left + 1, box.bottom + 1, box.right + 1].join(' / ') }
})
function boundsOfCells(points: Point[]) {
  const xs = points.map((p) => p.x),
    ys = points.map((p) => p.y)
  return {
    left: Math.min(...xs),
    right: Math.max(...xs) + 1,
    top: Math.min(...ys),
    bottom: Math.max(...ys) + 1,
  }
}

const rad = Math.PI / 180
// Work in units of image height, with north up. The outer grid encloses
// the chosen rectangle. Clip its visible cells to the actual boundary.
export function gridFor(p: Property) {
  const b = boundary(p),
    c = Math.cos(p.north * rad),
    s = Math.sin(p.north * rad)
  const project = ({ x, y }: Point) => {
    const dx = (x - p.center.x) * p.aspect,
      dy = y - p.center.y
    return { x: c * dx + s * dy, y: c * dy - s * dx }
  }
  const corners = rectangle(b).map(project)
  const width = 2 * Math.max(...corners.map((a) => Math.abs(a.x)))
  const height = 2 * Math.max(...corners.map((a) => Math.abs(a.y)))
  const toGrid = (a: Point) => {
    const q = project(a)
    return { x: 9 * (0.5 + q.x / width), y: 9 * (0.5 + q.y / height) }
  }
  const fromGrid = ({ x, y }: Point) => {
    const u = (x / 9 - 0.5) * width,
      v = (y / 9 - 0.5) * height
    return { x: p.center.x + (c * u - s * v) / p.aspect, y: p.center.y + s * u + c * v }
  }
  return { b, project, toGrid, fromGrid }
}

// Signed shoelace area keeps the contributions of disconnected fragments
// correct when a half-plane cuts across a concave outline.
export function area(points: Point[]) {
  let twice = 0
  for (let i = 1; i < points.length - 1; i++) {
    const a = points[0],
      b = points[i],
      c = points[i + 1]
    twice += (b.x - a.x) * (c.y - a.y) - (b.y - a.y) * (c.x - a.x)
  }
  return Math.abs(twice) / 2
}

function clip(points: Point[], distance: (a: Point) => number) {
  const output: Point[] = []
  if (!points.length) return output
  let a = points[points.length - 1],
    da = distance(a)
  for (const b of points) {
    const db = distance(b)
    if (da < 0 !== db < 0) {
      const u = da / (da - db)
      output.push({ x: a.x + u * (b.x - a.x), y: a.y + u * (b.y - a.y) })
    }
    if (db >= 0) output.push(b)
    a = b
    da = db
  }
  return output
}
export function clipBox(points: Point[], b: Bounds) {
  let r = clip(points, (p) => p.x - b.left)
  r = clip(r, (p) => b.right - p.x)
  r = clip(r, (p) => p.y - b.top)
  return clip(r, (p) => b.bottom - p.y)
}

// Each half-plane goes through the calibrated centre. N crosses the 360° seam.
function sector(points: Point[], i: number) {
  const a = (2 * i - 1) * arc * rad,
    b = (2 * i + 1) * arc * rad
  const left = clip(points, (p) => p.x * Math.cos(a) + p.y * Math.sin(a))
  return clip(left, (p) => -p.x * Math.cos(b) - p.y * Math.sin(b))
}

export type Share = { code: string; fraction: number; tenths: number }
function percentages(parts: { code: string; value: number }[]): Share[] {
  const sum = parts.reduce((n, r) => n + r.value, 0)
  if (sum <= 0) return []
  const shares = parts
    .filter((p) => p.value > sum * 1e-10)
    .map((p) => {
      const fraction = p.value / sum
      return { code: p.code, fraction, tenths: Math.floor(fraction * 1000) }
    })
  // Distribute rounding remainders so each displayed breakdown totals 100.0%.
  shares.sort((a, b) => b.fraction * 1000 - b.tenths - (a.fraction * 1000 - a.tenths))
  const extra = 1000 - shares.reduce((n, r) => n + r.tenths, 0)
  for (let i = 0; i < extra && i < shares.length; i++) shares[i].tenths++
  return shares.sort((a, b) => b.fraction - a.fraction)
}
export const percent = (s: Share) => (s.tenths ? s.tenths / 10 + '%' : '<0.1%')
export type Coverage = {
  zones: (Share & { status: Verdict })[]
  fields: Share[]
  brahma?: Share
}
export function coverage(p: Property, grid = gridFor(p)): (Coverage | undefined)[] {
  return p.rooms.map((room) => {
    const { outline, use } = room
    if (!outline || use === 'entrance' || area(outline) < 1e-12) return undefined
    const north = outline.map(grid.project)
    const byZone = percentages(zones.map((zone, i) => ({ code: zone.code, value: area(sector(north, i)) })))
    const inside = clipBox(outline, grid.b).map(grid.toGrid)
    const total = area(outline.map(grid.toGrid))
    const parts = fields.map((f) => ({ code: f.id, value: area(clipBox(inside, f.box)) }))
    parts.push({ code: 'outside', value: Math.max(0, total - area(inside)) })
    const byField = percentages(parts)
    return {
      zones: byZone.map((z) => ({
        ...z,
        status: roomVerdict(
          use,
          zones.find((t) => t.code === z.code)!,
        ),
      })),
      fields: byField,
      brahma: byField.find((f) => f.code === 'BR'),
    }
  })
}
export function fieldAt(at: Point, grid: ReturnType<typeof gridFor>) {
  if (!inBounds(grid.b, at)) return
  const { x, y } = grid.toGrid(at)
  const cell = (n: number) => Math.min(8, Math.max(0, Math.floor(n + 1e-10)))
  return mandala[cell(y)][cell(x)]
}
