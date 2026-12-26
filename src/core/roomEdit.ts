import clipping, { type Polygon, type MultiPolygon } from 'polygon-clipping'
import { contains } from './plan'
import { area, boundsOf, inBounds, fullPlan } from './coverage'
import type { Point, Placement } from './vastu'

const epsilon = 1e-10
const cross = (a: Point, b: Point, c: Point) => (b.x - a.x) * (c.y - a.y) - (b.y - a.y) * (c.x - a.x)
const distance = (a: Point, b: Point) => Math.hypot(a.x - b.x, a.y - b.y)
function intersect(a: Point, b: Point, c: Point, d: Point) {
  const side = (x: number) => (Math.abs(x) < epsilon ? 0 : Math.sign(x))
  const separate = (u: number, v: number, w: number, z: number) =>
    Math.max(u, v) < Math.min(w, z) - epsilon || Math.min(u, v) > Math.max(w, z) + epsilon
  return (
    !separate(a.x, b.x, c.x, d.x) &&
    !separate(a.y, b.y, c.y, d.y) &&
    side(cross(a, b, c)) * side(cross(a, b, d)) <= 0 &&
    side(cross(c, d, a)) * side(cross(c, d, b)) <= 0
  )
}

export function validRoom(poly: Point[]) {
  if (poly.length < 3 || poly.length > 320 || !poly.every((p) => inBounds(fullPlan, p)) || area(poly) < 1e-6)
    return false
  for (let i = 0; i < poly.length; i++) {
    const a = poly[i],
      b = poly[(i + 1) % poly.length],
      prev = poly[(i + poly.length - 1) % poly.length]
    if (distance(a, b) < 1e-6) return false
    if (
      Math.abs(cross(prev, a, b)) < epsilon &&
      (prev.x - a.x) * (b.x - a.x) + (prev.y - a.y) * (b.y - a.y) > 0
    )
      return false
    for (let j = i + 2; j < poly.length; j++) {
      if (!i && j === poly.length - 1) continue
      if (intersect(a, b, poly[j], poly[(j + 1) % poly.length])) return false
    }
  }
  return true
}

// Use a polygon centroid when possible. For an L-shaped room whose centroid
// falls in the notch, take an interior point on the widest horizontal span.
export function marker(poly: Point[]): Point {
  let x = 0,
    y = 0,
    w = 0
  for (let i = 0; i < poly.length; i++) {
    const a = poly[i],
      b = poly[(i + 1) % poly.length],
      k = a.x * b.y - b.x * a.y
    w += k
    x += (a.x + b.x) * k
    y += (a.y + b.y) * k
  }
  const center = { x: x / (3 * w), y: y / (3 * w) }
  if (contains(poly, center)) return center
  const levels = [...new Set(poly.map((p) => p.y))].sort((a, b) => a - b)
  let width = 0,
    point = center
  for (let i = 1; i < levels.length; i++) {
    const y = (levels[i - 1] + levels[i]) / 2,
      xs: number[] = []
    poly.forEach((a, j) => {
      const b = poly[(j + 1) % poly.length]
      if (a.y > y !== b.y > y) xs.push(a.x + ((b.x - a.x) * (y - a.y)) / (b.y - a.y))
    })
    xs.sort((a, b) => a - b)
    for (let j = 1; j < xs.length; j += 2)
      if (xs[j] - xs[j - 1] > width) {
        width = xs[j] - xs[j - 1]
        point = { x: (xs[j] + xs[j - 1]) / 2, y }
      }
  }
  return point
}
export function withShape(room: Placement, outline: Point[]): Placement {
  return { ...room, outline, at: marker(outline) }
}
export function moveOutline(shape: Point[], dx: number, dy: number) {
  const b = boundsOf(shape)
  const x = Math.max(-b.left, Math.min(1 - b.right, dx)),
    y = Math.max(-b.top, Math.min(1 - b.bottom, dy))
  return shape.map((p) => ({ x: p.x + x, y: p.y + y }))
}

const polygon = (poly: Point[]): Polygon => [poly.map((p) => [p.x, p.y])]
function single(result: MultiPolygon) {
  if (result.length !== 1 || result[0].length !== 1) return
  const points = result[0][0].slice(0, -1).map(([x, y]) => ({ x, y }))
  if (validRoom(points)) return points
}
export function mergeRooms(a: Point[], b: Point[]) {
  try {
    return single(clipping.union(polygon(a), polygon(b)))
  } catch {
    return
  }
}
export function splitRoom(poly: Point[], a: Point, b: Point) {
  const length = distance(a, b)
  if (length < 0.002) return
  const u = (b.x - a.x) / length,
    v = (b.y - a.y) / length
  const along = (s: number, t: number) => ({ x: a.x + 3 * (s * u - t * v), y: a.y + 3 * (s * v + t * u) })
  const side = (n: number) => polygon([along(-1, 0), along(1, 0), along(1, n), along(-1, n)])
  try {
    const left = single(clipping.intersection(polygon(poly), side(-1)))
    const right = single(clipping.intersection(polygon(poly), side(1)))
    if (left && right && Math.abs(area(left) + area(right) - area(poly)) < 1e-7) return [left, right]
  } catch {
    return
  }
}
