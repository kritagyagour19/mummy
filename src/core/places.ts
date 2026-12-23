import type { Client, Place } from './birth'

const olderNames: Record<string, string> = {
  bengaluru: 'bangalore',
  mumbai: 'bombay',
  kolkata: 'calcutta',
  chennai: 'madras',
  gurugram: 'gurgaon',
  prayagraj: 'allahabad',
  varanasi: 'banaras kashi',
  kochi: 'cochin',
  mysuru: 'mysore',
  pune: 'poona',
  vadodara: 'baroda',
  thiruvananthapuram: 'trivandrum',
  puducherry: 'pondicherry',
  'new york city': 'nyc',
  'navi mumbai': 'new bombay',
  vishakhapatnam: 'vizag',
  visakhapatnam: 'vizag',
  purnia: 'purnea',
}
interface Entry extends Place {
  keywords: string
  city: string
  region: string
}
const clean = (value: string) => value.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().trim()
export function matchesClient(client: Client, query: string) {
  const city = client.place?.name ?? ''
  const aliases = olderNames[clean(city.split(',')[0])] || ''
  // Preserve vowel marks in Devanagari names.
  const text = [client.name, client.date, city, aliases].join(' ').normalize().toLowerCase()
  return query
    .normalize()
    .toLowerCase()
    .trim()
    .split(/\s+/)
    .every((word) => text.includes(word))
}

let pending: Promise<Entry[]> | undefined

export function parsePlaces(data: string) {
  const countries = new Intl.DisplayNames('en', { type: 'region' })
  const countryNames = new Map<string, string>()
  return data
    .trim()
    .split('\n')
    .map((line) => {
      const [name, region, code, lat, lon, zone] = line.split('\t')
      if (!countryNames.has(code)) countryNames.set(code, countries.of(code) || code)
      const country = countryNames.get(code)!
      const city = clean(name)
      const aliases = olderNames[city] || ''
      const label = [...new Set([name, region, country].filter(Boolean))].join(', ')
      return {
        name: label,
        city,
        region,
        latitude: +lat,
        longitude: +lon,
        zone,
        keywords: clean(label + ' ' + code) + ' ' + aliases,
      }
    })
}

export function findPlaces(entries: Entry[], query: string): Place[] {
  const key = clean(query)
  const words = key.split(/[ ,]+/).filter(Boolean)
  if (!words.length) return []
  const matches: Entry[][] = [[], [], [], []]
  for (const place of entries) {
    if (!words.every((w) => place.keywords.includes(w))) continue
    const score =
      place.city === key || olderNames[place.city]?.split(' ').includes(key)
        ? 0
        : place.city.startsWith(words[0])
          ? 1
          : place.keywords.includes(' ' + words[0])
            ? 2
            : 3
    if (matches[score].length < 10) matches[score].push(place)
  }
  return matches
    .flat()
    .slice(0, 10)
    .map(({ name, latitude, longitude, zone }) => ({ name, latitude, longitude, zone }))
}

export function loadPlaces() {
  pending ??= fetch(import.meta.env.BASE_URL + 'places.tsv')
    .then((res) => {
      if (!res.ok) throw new Error()
      return res.text()
    })
    .then(parsePlaces)
    .catch((error) => {
      pending = undefined
      throw error
    })
  return pending
}
