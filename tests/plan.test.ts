import { describe, expect, it, vi, afterEach } from 'vitest'
import { candidates, applyRooms, contains, detectRooms, planCentre, labelUse } from '../src/core/plan'
import { newProperty, inspect } from '../src/core/vastu'
import { saveProperty, properties } from '../src/core/properties'

function drawing(w = 240, h = 200) {
  const pixels = new Uint8ClampedArray(w * h * 4).fill(255)
  function line(x: number, y: number, width: number, height: number) {
    for (let j = y; j < y + height; j++)
      for (let i = x; i < x + width; i++) pixels.fill(0, 4 * (j * w + i), 4 * (j * w + i) + 3)
  }
  return { line, scan: () => detectRooms(pixels, w, h) }
}
function plan() {
  const { line, scan } = drawing()
  line(30, 10, 200, 4)
  line(30, 186, 200, 4)
  line(30, 10, 4, 180)
  line(226, 10, 4, 180)
  line(128, 10, 4, 180)
  line(30, 98, 40, 4)
  line(90, 98, 140, 4)
  return scan()
}
describe('Local plan reader', () => {
  it('closes aligned doorway gaps, excludes margins and proposes an optional centre', () => {
    const rooms = plan()
    expect(rooms).toHaveLength(4)
    expect(rooms.every((r) => r.outline.length === 4 && contains(r.outline, r.at))).toBe(true)
    expect(planCentre(rooms)?.x).toBeCloseTo(130 / 240, 2)
    expect(planCentre(rooms)?.y).toBeCloseTo(0.5, 2)
  })
  it('keeps an irregular boundary and places a marker inside the room', () => {
    const { line, scan } = drawing()
    line(20, 20, 200, 4)
    line(216, 20, 4, 50)
    line(70, 66, 150, 4)
    line(70, 66, 4, 114)
    line(20, 176, 54, 4)
    line(20, 20, 4, 160)
    const rooms = scan()
    expect(rooms).toHaveLength(1)
    const r = rooms[0]
    expect(r.outline.length).toBeGreaterThanOrEqual(6)
    expect(contains(r.outline, r.at)).toBe(true)
    expect(contains(r.outline, { x: 0.65, y: 0.65 })).toBe(false)
  })
  it('leaves blank and open drawings empty and ignores undersized images', () => {
    const { line, scan } = drawing()
    expect(scan()).toEqual([])
    line(0, 0, 220, 4)
    line(0, 0, 4, 190)
    line(0, 186, 220, 4)
    expect(scan()).toEqual([])
    expect(detectRooms(new Uint8ClampedArray(8), 1, 2)).toEqual([])
  })
  it('recognises only appropriate and unambiguous uses', () => {
    expect(labelUse('BED ROOM 2', false)).toBe('bedroom')
    expect(labelUse('रसोई', false)).toBe('kitchen')
    expect(labelUse('Guest bedroom', false)).toBe('guest')
    expect(labelUse('Living / dining', false)).toBeUndefined()
    expect(labelUse('प्रबंधक', true)).toBe('manager')
    expect(labelUse('raw material', true)).toBe('raw')
    expect(labelUse('bedroom', true)).toBeUndefined()
    expect(labelUse('Entrance', false)).toBeUndefined()
  })
  it('supports labels without boundaries and never resolves conflicting labels automatically', () => {
    const regions = plan()
    const at = regions[0].at
    const results = candidates(
      regions,
      [
        { text: 'Study', at },
        { text: 'Kitchen', at },
      ],
      false,
    )
    expect(results[0].use).toBeUndefined()
    expect(candidates([], [{ text: 'Study', at }], false)[0]).toEqual({ use: 'study', at, label: 'Study' })
  })
  it('applies only accepted rooms, keeps manual points, and recalculates after north changes', () => {
    const p = newProperty('Test', '')
    const rooms = plan()
    p.rooms.push({ use: 'study', name: 'Existing', at: rooms[0].at })
    p.rooms = applyRooms(p.rooms, rooms, ['study', 'kitchen', '', 'bedroom'])
    expect(p.rooms.map((r) => r.use)).toEqual(['entrance', 'study', 'kitchen', 'bedroom'])
    const code = inspect(p)[2].result?.code
    expect(inspect({ ...p, north: 90 })[2].result?.code).not.toBe(code)
    expect(applyRooms(p.rooms, rooms, ['study', 'kitchen', '', 'bedroom'])).toHaveLength(4)
  })
  afterEach(() => vi.unstubAllGlobals())
  it('retains confirmed geometry but no image or OCR payload and validates stored points', () => {
    let stored = '[]'
    vi.stubGlobal('localStorage', {
      getItem: () => stored,
      setItem: (_: string, s: string) => {
        stored = s
      },
    })
    const p = newProperty('Layout', '')
    p.plan = 'local'
    const rooms = plan()
    const suggestions = candidates(rooms, [{ at: rooms[0].at, text: 'Private study' }], false)
    p.rooms = applyRooms(p.rooms, suggestions, ['study'])
    saveProperty(p)
    expect(properties()[0].rooms[1].outline).toEqual(rooms[0].outline)
    expect(stored).not.toContain('Private')
    p.rooms[1].at = { x: 0.99, y: 0.99 }
    expect(() => saveProperty(p)).toThrow()
  })
})
