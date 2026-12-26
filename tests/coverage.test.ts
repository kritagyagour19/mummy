import { afterEach, describe, expect, it, vi } from 'vitest'
import {
  area,
  boundary,
  coverage,
  fields,
  fieldAt,
  fullPlan,
  gridFor,
  midpoint,
  percent,
  rectangle,
  type Share,
} from '../src/core/coverage'
import { newProperty, inspect, exampleHome, type Point } from '../src/core/vastu'
import { marker, moveOutline, mergeRooms, splitRoom, validRoom, withShape } from '../src/core/roomEdit'
import { saveProperty, properties } from '../src/core/properties'
import { contains } from '../src/core/plan'
import { mandala } from '../src/data/site'
import { language } from '../src/data/terms'
import { centreNotes } from '../src/presentation/RoomCoverage'

const box = (left: number, top: number, right: number, bottom: number) =>
  rectangle({ left, top, right, bottom })
function setup(outline: Point[]) {
  const p = newProperty('Studio', '')
  p.rooms.push(withShape({ use: 'kitchen', name: '', at: null }, outline))
  return p
}
function complete(parts: Share[]) {
  expect(parts.reduce((s, t) => s + t.fraction, 0)).toBeCloseTo(1, 10)
  expect(parts.reduce((s, t) => s + t.tenths, 0)).toBe(1000)
}

describe('Brahmasthan and Devta grid', () => {
  it('assigns all 81 cells once, including the nine central padas, across 45 merged fields', () => {
    const p = setup(rectangle(fullPlan))
    const grid = gridFor(p)
    expect(fields).toHaveLength(45)
    for (let y = 0; y < 9; y++)
      for (let x = 0; x < 9; x++) {
        const code = mandala[y][x]
        const owners = fields.filter(({ box: b }) => b.left <= x && x < b.right && b.top <= y && y < b.bottom)
        expect(owners.map((f) => f.id)).toEqual([code])
        expect(fieldAt({ x: (x + 0.5) / 9, y: (y + 0.5) / 9 }, grid)).toBe(code)
      }
    const c = coverage(p)[1]!
    expect(c.fields).toHaveLength(45)
    expect(c.brahma?.fraction).toBeCloseTo(9 / 81, 12)
    expect(percent(c.brahma!)).toBe('11.1%')
    expect(c.zones).toHaveLength(16)
    complete(c.zones)
    complete(c.fields)
  })
  it('recalculates from the selected rectangle and reports any room area beyond it', () => {
    const p = setup(rectangle(fullPlan))
    p.layout = {
      scope: 'building',
      building: { left: 0.1, right: 0.6, top: 0.2, bottom: 0.8 },
      plot: fullPlan,
    }
    p.center = midpoint(boundary(p))
    expect(p.center).toEqual({ x: 0.35, y: 0.5 })
    const c = coverage(p)[1]!
    expect(c.fields[0]).toMatchObject({ code: 'outside', tenths: 700 })
    expect(c.brahma!.fraction).toBeCloseTo(0.3 / 9, 10)
    expect(fieldAt({ x: 0, y: 0 }, gridFor(p))).toBeUndefined()
    expect(fieldAt(p.center, gridFor(p))).toBe('BR')
    complete(c.fields)
    p.layout.scope = 'plot'
    p.center = midpoint(boundary(p))
    expect(coverage(p)[1]!.fields.some((f) => f.code === 'outside')).toBe(false)
    expect(p.center).toEqual({ x: 0.5, y: 0.5 })
  })
  it('respects north and aspect without inferring field depth from a degree', () => {
    const p = setup(box(0.85, 0.49, 0.95, 0.51))
    p.aspect = 2
    expect(coverage(p)[1]!.zones).toMatchObject([{ code: 'E', tenths: 1000 }])
    p.north = 90
    const c = coverage(p)[1]!
    expect(c.zones).toMatchObject([{ code: 'N', tenths: 1000 }])
    expect(c.fields).toMatchObject([{ code: 'N5', tenths: 1000 }])
    expect(fieldAt({ x: 1, y: 0.5 }, gridFor(p))).toBe('N5')
    expect(fieldAt({ x: 1, y: 0 }, gridFor(p))).toBe('N1')
    p.rooms.push({ use: 'study', name: '', at: 0 })
    expect(coverage(p)[2]).toBeUndefined()
    expect(coverage(p)[0]).toBeUndefined()
    expect(centreNotes(p, inspect(p), coverage(p), language(false))).toEqual([])
  })
  it('handles oblique north, concave rooms and a manual centre', () => {
    const outline = [
      { x: 0, y: 0 },
      { x: 1, y: 0 },
      { x: 1, y: 1 },
      { x: 0.8, y: 1 },
      { x: 0.8, y: 0.2 },
      { x: 0.2, y: 0.2 },
      { x: 0.2, y: 1 },
      { x: 0, y: 1 },
    ]
    const p = setup(outline)
    expect(coverage(p)[1]?.brahma).toBeUndefined()
    expect(area(outline)).toBeCloseTo(0.52)
    p.center = { x: 0.41, y: 0.34 }
    p.aspect = 1.8
    for (const north of [0, 11.25, 33, 45, 85.8, 135, 180, 217.7, 290, 359.999]) {
      p.north = north
      const grid = gridFor(p)
      for (const a of outline) {
        const round = grid.fromGrid(grid.toGrid(a))
        expect(round.x).toBeCloseTo(a.x, 10)
        expect(round.y).toBeCloseTo(a.y, 10)
      }
      const c = coverage(p)[1]!
      complete(c.fields)
      complete(c.zones)
      expect(fieldAt(p.center, grid)).toBe('BR')
      expect(c.fields.some((f) => f.code === 'outside')).toBe(false)
    }
  })
  it('measures a crossing through north even when the marker is central or near a sector edge', () => {
    const p = setup(box(0.49, 0.1, 0.51, 0.25))
    expect(coverage(p)[1]!.zones).toMatchObject([{ code: 'N', tenths: 1000 }])
    p.north = 11.25
    const seam = coverage(p)[1]!.zones
    expect(seam.map((r) => r.code).sort()).toEqual(['N', 'NNW'])
    expect(seam.map((r) => r.tenths)).toEqual([500, 500])
    p.north = 0
    p.rooms[1] = withShape(p.rooms[1], box(0.45, 0.45, 0.55, 0.55))
    expect(inspect(p)[1].bearing).toBeNull()
    const c = coverage(p)[1]!
    expect(c.brahma?.tenths).toBe(1000)
    complete(c.zones)
    expect(c.zones).toHaveLength(16)
  })
  it('shows sourced reviews for an overlap and a central marker without assigning an overall score', () => {
    const p = setup(box(0.2, 0.4, 0.37, 0.6))
    p.rooms[0].at = { x: 0.5, y: 0.51 }
    p.rooms.push(
      { name: '', use: 'toilet', at: { x: 0.48, y: 0.52 } },
      { name: '', use: 'study', at: { x: 0.5, y: 0.65 } },
    )
    const notes = centreNotes(p, inspect(p), coverage(p), language(false))
    expect(notes.map((n) => n.source.split(' · ').pop())).toEqual(['306', '305', '307', '306'])
    expect(notes[1].detail).toContain('21.6%')
    expect(notes.every((n) => n.status === 'review')).toBe(true)
    expect(centreNotes(p, inspect(p), coverage(p), language(true))[1].title).toContain('ब्रह्मस्थान')
  })
})

describe('Editable outlines', () => {
  it('moves within the image, rejects crossing edges and keeps the marker in a concave room', () => {
    const l = [
      { x: 0, y: 0 },
      { x: 1, y: 0 },
      { x: 1, y: 0.1 },
      { x: 0.1, y: 0.1 },
      { x: 0.1, y: 1 },
      { x: 0, y: 1 },
    ]
    expect(validRoom(l)).toBe(true)
    expect(contains(l, marker(l))).toBe(true)
    expect(contains(l, marker(l.slice().reverse()))).toBe(true)
    expect(validRoom([l[0], l[2], l[1], l[5]])).toBe(false)
    expect(validRoom([...l, l[0]])).toBe(false)
    const changed = moveOutline(box(0.1, 0.1, 0.6, 0.6), 1, -1)
    expect(changed[0]).toEqual({ x: 0.5, y: 0 })
    expect(area(changed)).toBeCloseTo(0.25)
  })
  it('splits and rejoins through either edge and rejects disjoint outlines, holes and corner-only joins', () => {
    const r = rectangle(fullPlan)
    const halves = splitRoom(r, { x: 0.3, y: 0 }, { x: 0.3, y: 1 })!
    expect(halves.map(area).sort()).toEqual([expect.closeTo(0.3), expect.closeTo(0.7)])
    expect(area(mergeRooms(halves[0], halves[1])!)).toBeCloseTo(1)
    expect(mergeRooms(box(0, 0, 0.4, 0.4), box(0.6, 0.6, 1, 1))).toBeUndefined()
    expect(mergeRooms(box(0, 0, 0.5, 0.5), box(0.5, 0.5, 1, 1))).toBeUndefined()
    const u = [
      { x: 0, y: 0 },
      { x: 1, y: 0 },
      { x: 1, y: 1 },
      { x: 0.8, y: 1 },
      { x: 0.8, y: 0.2 },
      { x: 0.2, y: 0.2 },
      { x: 0.2, y: 1 },
      { x: 0, y: 1 },
    ]
    expect(mergeRooms(u, box(0, 0.7, 1, 1))).toBeUndefined()
    expect(splitRoom(u, { x: 0, y: 0.4 }, { x: 1, y: 0.4 })).toBeUndefined()
    expect(splitRoom(r, { x: 0, y: 0 }, { x: 0, y: 1 })).toBeUndefined()
  })
  it('conserves coverage after a slanted split and an overlapping merge', () => {
    const p = exampleHome()
    const original = p.rooms[1].outline!
    const parts = splitRoom(original, { x: 0.5, y: 0.53 }, { x: 1, y: 0.96 })!
    const weighted = parts.reduce(
      (s, poly) => s + (coverage(setup(poly))[1]?.brahma?.fraction ?? 0) * area(poly),
      0,
    )
    expect(weighted / area(original)).toBeCloseTo(coverage(setup(original))[1]!.brahma!.fraction, 10)
    expect(area(mergeRooms(box(0, 0, 0.6, 0.5), box(0.5, 0.1, 0.8, 0.5))!)).toBeCloseTo(0.38)
  })
  afterEach(() => vi.unstubAllGlobals())
  it('round trips a triangle and two boundaries while preserving earlier property records', () => {
    let stored = '[]'
    vi.stubGlobal('localStorage', {
      getItem: () => stored,
      setItem: (_: string, value: string) => {
        stored = value
      },
    })
    saveProperty(newProperty('Old', ''))
    const p = setup([
      { x: 0.15, y: 0.2 },
      { x: 0.5, y: 0.1 },
      { x: 0.7, y: 0.8 },
    ])
    p.layout = {
      scope: 'building',
      plot: fullPlan,
      building: { left: 0.1, top: 0.1, right: 0.85, bottom: 0.9 },
    }
    saveProperty(p)
    const [plan, old] = properties()
    expect(plan.layout).toEqual(p.layout)
    expect(coverage(plan)).toEqual(coverage(p))
    expect(old.layout).toBeUndefined()
    p.layout.building!.left = 0.95
    expect(() => saveProperty(p)).toThrow()
    expect(properties()).toHaveLength(2)
  })
})
