import type { Activity } from '../data/vastu'
import type { Placement, Point } from './vastu'
import { isIndustrial } from '../data/industry'

export type RoomUse = Exclude<Activity, 'entrance'>
export type Region = { at: Point; outline: Point[] }
export type Label = { at: Point; text: string }
export type Candidate = { at: Point; outline?: Point[]; use?: RoomUse; label?: string }

export function contains(polygon: Point[], p: Point) {
  let inside = false
  for (let i = 0, j = polygon.length - 1; i < polygon.length; j = i++) {
    const a = polygon[i],
      b = polygon[j]
    if (a.y > p.y !== b.y > p.y && p.x < ((b.x - a.x) * (p.y - a.y)) / (b.y - a.y) + a.x) inside = !inside
  }
  return inside
}

// Follow clockwise pixel edges with the room on the right. A component's
// first pixel is on its exterior contour, even if furniture forms holes.
function trace(grid: Int32Array, w: number, h: number, start: number) {
  const id = grid[start],
    sx = start % w,
    sy = Math.floor(start / w)
  let x = sx,
    y = sy,
    dir = 0
  const path: Point[] = []
  const dx = [1, 0, -1, 0],
    dy = [0, 1, 0, -1]
  const inRoom = (a: number, b: number) => a >= 0 && a < w && b >= 0 && b < h && grid[b * w + a] === id
  function edge(d: number) {
    const a = x + (dx[d] - dy[d] - 1) / 2,
      b = y + (dy[d] + dx[d] - 1) / 2
    return inRoom(a, b) && !inRoom(a + dy[d], b - dx[d])
  }
  do {
    path.push({ x: x / w, y: y / h })
    if (path.length > 160) return []
    do {
      x += dx[dir]
      y += dy[dir]
    } while (edge(dir))
    dir = edge((dir + 1) % 4) ? (dir + 1) % 4 : (dir + 3) % 4
  } while (x !== sx || y !== sy)
  return path
}

// Accept straight wall runs in either orientation. Bridge only collinear
// gaps between substantial runs, so a missing outside wall stays open.
export function detectRooms(pixels: Uint8ClampedArray, w: number, h: number, gap = 0.12): Region[] {
  if (
    !Number.isInteger(w) ||
    !Number.isInteger(h) ||
    Math.min(w, h) < 24 ||
    w * h > 1200000 ||
    pixels.length !== w * h * 4
  )
    return []
  const scale = Math.min(w, h)
  const mask = new Uint8Array(w * h)
  const minRun = Math.max(6, Math.round(scale * 0.058))
  const maxGap = Math.round(scale * gap)
  let dark = 0
  for (let i = 0; i < mask.length; i++) {
    const j = i * 4
    if (pixels[j + 3] > 120 && pixels[j] + 2 * pixels[j + 1] + pixels[j + 2] < 4 * 175) {
      mask[i] = 1
      dark++
    }
  }
  if (dark < minRun * 4 || dark > mask.length * 0.55) return []
  // Discard thin ink (furniture and labels) when substantial walls remain.
  // Fall back to the original strokes for drawings with fine walls.
  const radius = Math.round(scale * 0.003)
  if (radius) {
    const thick = mask.slice()
    for (let i = 0; i < mask.length; i++) {
      if (!mask[i]) continue
      for (let k = -radius; k <= radius; k++)
        if (!mask[i + k] || !mask[i + k * w]) {
          thick[i] = 0
          break
        }
    }
    const clean = enclosures(thick, w, h, minRun, maxGap)
    if (clean.length >= 2 && clean.reduce((sum, r) => sum + r.area, 0) >= w * h * 0.25)
      return clean.map((r) => r.region)
  }
  return enclosures(mask, w, h, minRun, maxGap).map((r) => r.region)
}

function enclosures(mask: Uint8Array, w: number, h: number, minRun: number, maxGap: number) {
  const scale = Math.min(w, h)
  const walls = new Int32Array(w * h)
  function scan(lines: number, length: number, stride: number, step: number) {
    for (let line = 0; line < lines; line++) {
      const from = line * stride
      let end = -length
      for (let k = 0; k < length;) {
        if (!mask[from + k * step]) {
          k++
          continue
        }
        const start = k
        while (k < length && mask[from + k * step]) k++
        if (k - start < minRun) continue
        const first = start - end <= maxGap ? end : start
        for (let v = Math.max(0, first - 1); v < Math.min(length, k + 1); v++) walls[from + v * step] = -1
        end = k
      }
    }
  }
  scan(h, w, w, 1)
  scan(w, h, 1, w)
  const queue = new Int32Array(w * h)
  const regions: { region: Region; area: number }[] = []
  let id = 0
  for (let start = 0; start < w * h; start++) {
    if (walls[start]) continue
    let count = 1,
      totalX = 0,
      totalY = 0,
      minX = w,
      maxX = 0,
      minY = h,
      maxY = 0
    queue[0] = start
    walls[start] = ++id
    const add = (i: number) => {
      if (walls[i] === 0) {
        queue[count++] = i
        walls[i] = id
      }
    }
    for (let n = 0; n < count; n++) {
      const i = queue[n],
        x = i % w,
        y = Math.floor(i / w)
      totalX += x
      totalY += y
      minX = Math.min(x, minX)
      maxX = Math.max(x, maxX)
      minY = Math.min(y, minY)
      maxY = Math.max(y, maxY)
      if (x > 0) add(i - 1)
      if (x < w - 1) add(i + 1)
      if (y > 0) add(i - w)
      if (y < h - 1) add(i + w)
    }
    if (
      !minX ||
      !minY ||
      maxX === w - 1 ||
      maxY === h - 1 ||
      count < w * h * 0.006 ||
      Math.min(maxX - minX, maxY - minY) < scale * 0.055 ||
      count < (maxX - minX) * (maxY - minY) * 0.24
    )
      continue
    const outline = trace(walls, w, h, start)
    if (outline.length < 4) continue
    // Keep the marker inside concave rooms, as close to the area centre as possible.
    let best = Infinity,
      at = { x: (totalX / count + 0.5) / w, y: (totalY / count + 0.5) / h }
    if (walls[Math.floor(at.y * h) * w + Math.floor(at.x * w)] !== id)
      for (let n = 0; n < count; n++) {
        const x = queue[n] % w,
          y = Math.floor(queue[n] / w)
        const d = (x - totalX / count) ** 2 + (y - totalY / count) ** 2
        if (d < best) {
          best = d
          at = { x: (x + 0.5) / w, y: (y + 0.5) / h }
        }
      }
    if (contains(outline, at)) regions.push({ region: { outline, at }, area: count })
  }
  return regions
    .sort((a, b) => b.area - a.area)
    .slice(0, 48)
    .filter(
      (r, i, sorted) => !sorted.slice(0, i).some((parent) => contains(parent.region.outline, r.region.at)),
    )
    .sort((a, b) => a.region.at.y - b.region.at.y || a.region.at.x - b.region.at.x)
}

const patterns: [RoomUse, RegExp][] = [
  ['guest', /\bguest\b|अतिथि/],
  ['bedroom', /\b(?:bed\s*(?:room|rm)?|br)\b|शयन|बेडरूम/],
  ['kitchen', /\b(?:kitchen|kit|pantry)\b|रसोई|किचन/],
  ['toilet', /\b(?:toilet|wc|w c|bath(?:room)?|washroom|lavatory)\b|शौचालय|स्नान|टॉयलेट/],
  ['puja', /\b(?:p[ou]+ja|mandir|prayer|temple)\b|पूजा|मंदिर/],
  ['dining', /\bdining\b|भोजन/],
  ['hall', /\b(?:hall|living|lounge)\b|हॉल/],
  ['drawing', /\bdrawing\b|बैठक/],
  ['study', /\bstudy\b|अध्ययन/],
  ['store', /\bstor(?:e|age)(?:room)?\b|भंडार/],
  ['accounts', /\baccounts?\b|लेखा/],
  ['conference', /\bconference\b|सम्मेलन/],
  ['manager', /\bmanager\b|प्रबंधक/],
  ['director', /\b(?:director|owner)\b|निदेशक/],
  ['raw', /\braw materials?\b|कच्चा माल/],
  ['finished', /\bfinished goods\b|तैयार माल/],
  ['scrap', /\bscrap\b|स्क्रैप/],
  ['quarters', /\bstaff quarters?\b|कर्मचारी आवास/],
  ['staff', /\bstaff office\b|कर्मचारी कार्यालय/],
  ['temple', /\b(?:temple|mandir)\b|मंदिर/],
]
export function labelUse(text: string, industrial: boolean): RoomUse | undefined {
  const name = text
    .toLowerCase()
    .replace(/[^a-z\u0900-\u097f]+/g, ' ')
    .trim()
  const hits = patterns
    .filter(([key, pattern]) => isIndustrial(key) === industrial && pattern.test(name))
    .map(([key]) => key)
  if (hits.includes('guest') && hits.includes('bedroom')) hits.splice(hits.indexOf('bedroom'), 1)
  return hits.length === 1 ? hits[0] : undefined
}
export function candidates(regions: Region[], labels: Label[], industrial: boolean): Candidate[] {
  const result: Candidate[] = regions.map((r) => ({ ...r }))
  const found = regions.map(() => new Set<RoomUse>())
  for (const label of labels) {
    const use = labelUse(label.text, industrial)
    if (!use) continue
    const index = regions.findIndex((r) => contains(r.outline, label.at))
    if (index < 0) {
      if (result.length < 64) result.push({ at: label.at, use, label: label.text })
      continue
    }
    found[index].add(use)
    result[index].label = label.text
  }
  found.forEach((set, i) => {
    if (set.size === 1) result[i].use = [...set][0]
    if (set.size > 1) result[i].label = undefined
  })
  return result
}
export function planCentre(regions: Region[]): Point | undefined {
  if (regions.length < 2) return
  const points = regions.flatMap((r) => r.outline)
  const xs = points.map((p) => p.x),
    ys = points.map((p) => p.y)
  return { x: (Math.min(...xs) + Math.max(...xs)) / 2, y: (Math.min(...ys) + Math.max(...ys)) / 2 }
}
export function occupied(c: Candidate, rooms: Placement[]) {
  return rooms.some(
    (r) =>
      r.use !== 'entrance' &&
      r.at !== null &&
      typeof r.at !== 'number' &&
      (c.outline ? contains(c.outline, r.at) : Math.hypot(r.at.x - c.at.x, r.at.y - c.at.y) < 0.035),
  )
}

export function applyRooms(rooms: Placement[], suggestions: Candidate[], choices: (RoomUse | '')[]) {
  const next = [...rooms]
  suggestions.forEach((candidate, i) => {
    const use = choices[i]
    if (!use || occupied(candidate, next)) return
    next.push({ at: candidate.at, outline: candidate.outline, name: '', use })
  })
  return next
}
