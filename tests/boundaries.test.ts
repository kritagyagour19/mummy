import { describe, expect, it } from 'vitest'
import { readFileSync } from 'node:fs'
import { findPlaces, matchesClient, parsePlaces } from '../src/core/places'
import { signFor, starOf, stars } from '../src/core/kundli'
import { dashaLords, vimshottari } from '../src/core/dasha'

describe('division boundaries', () => {
  it('assigns all 108 exact boundaries to the following Pada and D9 sign', () => {
    for (let i = 0; i < 108; i++) {
      const d = (i * 360) / 108
      expect(starOf(d)).toMatchObject({ pada: (i % 4) + 1, star: stars[Math.floor(i / 4)] })
      expect(signFor(d, 'D9')).toBe(i % 12)
      expect(signFor(d - 1e-8, 'D9')).toBe((i + 11) % 12)
      expect(starOf(d - 1e-8).pada).toBe(((i + 3) % 4) + 1)
      if (i % 4 === 0) expect(vimshottari(d, 0)[0].lord).toBe(dashaLords[(i / 4) % 9])
    }
  })
  it('starts each D10 section in the expected sign', () => {
    for (let sign = 0; sign < 12; sign++) {
      const first = sign % 2 === 0 ? sign : sign + 8
      for (let i = 0; i < 10; i++) expect(signFor(sign * 30 + i * 3, 'D10')).toBe((first + i) % 12)
    }
  })
})

describe('birthplace search', () => {
  const places = parsePlaces(readFileSync('public/places.tsv', 'utf8'))
  it('finds former city names and ranks by population for ambiguous names', () => {
    for (const [old, modern] of [
      ['Bangalore', 'Bengaluru'],
      ['Bombay', 'Mumbai'],
      ['Calcutta', 'Kolkata'],
      ['Gurgaon', 'Gurugram'],
    ]) {
      const place = findPlaces(places, old)[0]
      expect(place.name).toContain(modern)
      expect(place.zone).toBe('Asia/Kolkata')
      expect(matchesClient({ name: 'Test', date: '1990-01-02', place }, old)).toBe(true)
    }
    expect(findPlaces(places, 'Calcutta South Africa')[0].zone).toBe('Africa/Johannesburg')
  })
  it('accepts a region and exposes coordinates without search metadata', () => {
    const city = findPlaces(places, 'Jaipur, Rajasthan')[0]
    expect(Object.keys(city).sort()).toEqual(['latitude', 'longitude', 'name', 'zone'])
    expect(city.latitude).toBeCloseTo(26.92, 1)
    expect(city.longitude).toBeCloseTo(75.79, 1)
    expect(findPlaces(places, ',, ')).toHaveLength(0)
  })
})
