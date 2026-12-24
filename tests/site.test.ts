import { describe, it, expect } from 'vitest'
import { officeAdvice, gateCheck, siteAdvice, validSite, type Site } from '../src/core/site'
import { alternatives, inspect, newProperty } from '../src/core/vastu'
import { devtas, mandala, shapes, corners } from '../src/data/site'
import { validOffice, industrialUses, gateRatings, conditionalGates } from '../src/data/industry'
import { language } from '../src/data/terms'

const advice = (s: Site) => siteAdvice(s, language(false))
describe('81 padas', () => {
  it('covers all 45 fields once as contiguous rectangles with north up', () => {
    const cells = mandala.flat()
    expect(cells).toHaveLength(81)
    expect(devtas).toHaveLength(45)
    expect([...new Set(cells)].sort()).toEqual(devtas.map((d) => d.id).sort())
    expect(cells.filter((c) => c === 'BR')).toHaveLength(9)
    expect(mandala[0]).toEqual('N1 N2 N3 N4 N5 N6 N7 N8 E1'.split(' '))
    for (const d of devtas) {
      const points = cells.flatMap((c, i) => (c === d.id ? [i] : []))
      const start = points[0],
        end = points.at(-1)!
      expect(points.length).toEqual(
        (Math.floor(end / 9) - Math.floor(start / 9) + 1) * ((end % 9) - (start % 9) + 1),
      )
      expect(d.name[1]).toMatch(/[ऀ-ॿ]/)
    }
  })
  it('does not infer depth or fill blank worksheet rules', () => {
    expect(advice({})).toEqual([])
    expect(advice({ fields: { E3: 'toilet' } })[0].detail).toContain('green pot')
    expect(siteAdvice({ fields: { E3: 'toilet' } }, language(true))[0].detail).toContain('हरे गमले')
    const rows = advice({
      fields: { E5: 'door', S4: 'door', AP: 'wall', BR: 'pillar', AR: 'open', N6: 'store' },
    })
    expect(Object.fromEntries(rows.map((i) => [i.key, i.status]))).toEqual({
      E5: 'mixed',
      S4: 'match',
      AP: 'unknown',
      BR: 'review',
      AR: 'match',
      N6: 'review',
    })
  })
})
describe('Plot review', () => {
  it('uses the long axis and conditional shapes', () => {
    expect(Object.keys(shapes)).toHaveLength(15)
    expect(advice({ shape: 'ns' })[0].status).toBe('match')
    expect(advice({ shape: 'ew' })[0].status).toBe('review')
    expect(advice({ shape: 'unequal' })[0].status).toBe('unknown')
    expect(advice({ shape: 'cow' })[0].status).toBe('unknown')
    expect(advice({ shape: 'cow', corners: { NE: 'cut' } })[0].status).toBe('review')
    expect(advice({ shape: 'cow', corners: { NE: 'intact' } })[0].status).toBe('match')
  })
  it('distinguishes residential and industrial corner rules', () => {
    for (const c of corners) {
      expect(advice({ corners: { [c]: 'cut' } })[0].status).toBe('review')
      expect(advice({ corners: { [c]: 'extension' } })[0].status).toBe(c === 'NE' ? 'match' : 'review')
    }
    expect(
      advice({ industrial: true, shape: 'ew', corners: { NE: 'extension', SW: 'cut' } }).map((i) => i.status),
    ).toEqual(['review', 'review', 'review'])
  })
})
describe('Industrial checks', () => {
  it('uses exact spans independent of click order, flags proportions and mismatched midpoints', () => {
    for (const span of Object.keys(gateRatings))
      expect(gateCheck({ gate: span.split(' ').reverse() }).rating).toBe(gateRatings[span])
    for (const span of Object.keys(conditionalGates))
      expect(gateCheck({ gate: span.split(' ') }).status).toBe('review')
    expect(gateCheck({ gate: ['E3', 'E4'] }, 'E5').status).toBe('review')
    expect(gateCheck({ gate: ['W8', 'N1'] }).status).toBe('review')
    expect(gateCheck({ gate: ['N4', 'N6'] }).status).toBe('unknown')
    expect(gateCheck({ gate: ['N2', 'N3', 'N4'] }).status).toBe('review')
  })
  it('does not apply home entrance or room ratings to a factory', () => {
    const p = newProperty('Test', '')
    p.rooms[0].at = 78
    p.rooms.push({ use: 'kitchen', name: '', at: 135 }, { use: 'dispatch', name: '', at: 0 })
    p.site = { industrial: true }
    expect(inspect(p).map((i) => i.result?.verdict)).toEqual(['unknown', 'unknown', 'match'])
    p.site.gate = ['E3', 'E4']
    expect(inspect(p)[0].result?.verdict).toBe('match')
    p.site.industrial = false
    expect(inspect(p)[2].incompatible).toBe(true)
  })
  it('includes the activity-specific alternatives and slopes', () => {
    expect(Object.keys(industrialUses)).toHaveLength(13)
    expect(alternatives('inward')).toHaveLength(14)
    expect(alternatives('rawDoor')).not.toContain('SW')
    expect(alternatives('dispatch')).toEqual(['N', 'NNE'])
    expect(alternatives('finished')).toEqual(['NW', 'NNW'])
    expect(advice({ industrial: true, slope: 'W → E' })[0].status).toBe('match')
    expect(advice({ industrial: true, slope: 'E → W' })[0].status).toBe('review')
  })
  it('validates the saved observations and rejects invalid codes and extra data', () => {
    expect(
      validSite({
        fields: { BR: 'wall' },
        shape: 'ns',
        industrial: true,
        corners: { NW: 'cut' },
        gate: ['S4'],
      }),
    ).toBe(true)
    for (const item of [
      { fields: { bogus: 'open' } },
      { fields: { BR: 'image' } },
      { corners: { SW: 'x' } },
      { gate: ['S4', 'S4'] },
      { slope: 'x' },
      { image: 'data:' },
      null,
    ])
      expect(validSite(item as Site)).toBe(false)
  })
})

describe('Detailed observations', () => {
  it('retains several independent observations per field and reads older records', () => {
    const fields: Site['fields'] = { BR: ['pillar', 'wall'], E3: 'toilet' }
    expect(validSite({ fields })).toBe(true)
    const rows = advice({ fields })
    expect(new Set(rows.map((r) => r.key)).size).toEqual(3)
    expect(rows.map((r) => r.title)).toEqual(['Jayant · Toilet', 'Brahma · Pillar', 'Brahma · Wall'])
    for (const values of [
      ['cut', 'extension'],
      ['wall', 'wall'],
      ['pillar', 'open'],
      [],
      ['wall', 'wrong'],
    ]) {
      expect(validSite({ fields: { BR: values } } as Site)).toBe(false)
    }
  })
  it('keeps the west boundary and centre pit checks industrial', () => {
    const site: Site = { westCut: true, fields: { BR: 'pit' }, shape: 'ns' }
    expect(advice(site).map((r) => r.status)).toEqual(['match', 'unknown'])
    expect(advice({ ...site, industrial: true }).map((r) => r.status)).toEqual(['review', 'review', 'review'])
  })
  it('checks the actual gate continuity through north and east', () => {
    expect(gateCheck({ gate: ['N8', 'E1'] }).corner).toBe(true)
    expect(gateCheck({ gate: ['N4', 'E4'] }).disconnected).toBe(true)
    expect(gateCheck({ gate: ['N4', 'E4'] }).corner).toBe(false)
  })
  it('evaluates facing and table placement independently of room location', () => {
    const office = { accountsFacing: 'S', tableWall: 'no' }
    expect(validOffice('accounts', office)).toBe(true)
    expect(validOffice('staff', office)).toBe(false)
    expect(validOffice('accounts', { accountsFacing: 'other' })).toBe(false)
    const rows = officeAdvice({ use: 'accounts', name: '', at: 0, office }, language(false), 1)
    expect(rows.map((r) => r.status)).toEqual(['review', 'match'])
    expect(
      officeAdvice(
        { use: 'conference', name: '', at: null, office: { longAxis: 'ew', speakerFacing: 'N' } },
        language(true),
        3,
      ).map((r) => r.status),
    ).toEqual(['match', 'review'])
  })
})
