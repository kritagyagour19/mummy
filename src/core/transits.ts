import { Body } from 'astronomy-engine'
import { divisions, wrap } from './angles.ts'
import { chart, lords, rashis, stars, type Kundli } from './kundli.ts'
import { transitLongitude, type TransitBody } from './sky.ts'

export type Span = { start: number; end: number }
type Band = { count: 12 | 27; index: number }
const day = 86400000
const delta = (a: number, b: number) => wrap(a - b + 180) - 180

// A planet can enter and leave the same sign between two samples near a station.
// Refine each reversal in an unwrapped local coordinate, including at 0°.
function station(at: (ms: number) => number, mid: number, step: number, direction: number) {
  let lo = mid - step,
    hi = mid + step
  while (hi - lo > 1000) {
    const third = (hi - lo) / 3
    if (direction * delta(at(hi - third), at(lo + third)) > 0) lo += third
    else hi -= third
  }
  return (lo + hi) / 2
}

// The sampling step must be shorter than one full band of motion. Adding
// the extrema splits the path into monotone arcs before crossing searches.
export function passages(span: Span, band: Band, at: (ms: number) => number, step: number) {
  const { start, end } = span
  if (end <= start) return []
  const inside = (lon: number) => Math.floor(divisions(lon, band.count)) === band.index
  const points = [
    { time: start, lon: at(start) },
    { time: end, lon: at(end) },
  ]
  let last = at(start - step),
    lon = points[0].lon
  // Pad both ends so a station just inside a clipped period is still found.
  for (let time = start; time < end + step; time += step) {
    if (time > start && time < end) points.push({ time, lon })
    const next = at(time + step)
    const before = delta(lon, last),
      after = delta(next, lon)
    if (before !== 0 && before * after <= 0) {
      const turn = station(at, time, step, Math.sign(before))
      if (start < turn && turn < end) points.push({ time: turn, lon: at(turn) })
    }
    last = lon
    lon = next
  }
  points.sort((a, b) => a.time - b.time)
  const results: Span[] = []
  let entered = start
  for (let i = 1; i < points.length; i++) {
    const a = points[i - 1],
      b = points[i]
    const wasInside = inside(a.lon)
    if (wasInside === inside(b.lon)) continue
    let lo = a.time,
      hi = b.time
    while (hi - lo > 1000) {
      const mid = (lo + hi) / 2
      if (inside(at(mid)) === wasInside) lo = mid
      else hi = mid
    }
    if (wasInside) results.push({ start: entered, end: hi })
    else entered = hi
  }
  if (inside(points[points.length - 1].lon) && entered < end) results.push({ start: entered, end })
  return results
}

export function intersect(left: Span[], right: Span[]): Span[] {
  const out: Span[] = []
  let j = 0
  for (const a of left) {
    while (j < right.length && right[j].end <= a.start) j++
    for (let i = j; i < right.length && right[i].start < a.end; i++) {
      out.push({ start: Math.max(a.start, right[i].start), end: Math.min(a.end, right[i].end) })
    }
  }
  return out
}

export function transitTargets(k: Kundli, lord: string) {
  const rows = chart(k, 'D1')
  const planet = (name: string) => rows.find((p) => p.body === name)!
  const sub = planet(lord)
  function target(id: string, count: 12 | 27, index: number, body?: string) {
    return { id, count, index, name: count === 12 ? rashis[index] : stars[index], body }
  }
  return [
    target('sign', 12, sub.sign, lord),
    target('star', 27, stars.indexOf(sub.star), lord),
    ...[5, 9].flatMap((h) => {
      const sign = (rows[0].sign + h - 1) % 12
      const ruler = lords[sign]
      return [target('house' + h, 12, sign), target('lord' + h, 12, planet(ruler).sign, ruler)]
    }),
  ]
}

export function transitSchedule(span: Span, band: Band, relationship: boolean) {
  const bodies: TransitBody[] = relationship
    ? [Body.Jupiter, Body.Saturn]
    : [Body.Jupiter, Body.Sun, Body.Moon]
  const individual = bodies.map((body) => {
    const step = (body === Body.Moon ? 0.625 : 7) * day
    return { body, windows: passages(span, band, (ms) => transitLongitude(body, ms), step) }
  })
  const simultaneous = individual.reduce((spans, row) => intersect(spans, row.windows), [span])
  return { individual, simultaneous }
}
