import { wrap } from './angles.ts'
import {
  AstroTime,
  Body,
  Ecliptic,
  GeoVector,
  Observer,
  SearchRiseSet,
  SiderealTime,
  e_tilt,
} from 'astronomy-engine'
import { atBirth, type Client } from './birth.ts'

const radians = Math.PI / 180
const bodies = [Body.Sun, Body.Moon, Body.Mars, Body.Mercury, Body.Jupiter, Body.Venus, Body.Saturn] as const

// TT centuries from J2000.0. Use true ecliptic-of-date longitudes consistently,
// including nutation in both the sidereal offset and the lunar mean node.
export function lahiri(t: number, nutationArcsec: number) {
  const precession = t * (5028.796195 + t * (1.1054348 + t * (0.00007964 - t * 0.000023857)))
  return 23.8570923254552 + (precession + nutationArcsec) / 3600
}

export type TransitBody = Body.Jupiter | Body.Sun | Body.Moon | Body.Saturn

export function transitLongitude(body: TransitBody, instant: number) {
  const time = new AstroTime(new Date(instant))
  return wrap(Ecliptic(GeoVector(body, time, true)).elon - lahiri(time.tt / 36525, e_tilt(time).dpsi))
}

function meanNode(t: number, nutationArcsec: number) {
  // IERS 2003 lunar fundamental argument Ω, in arcseconds.
  const omega = 450160.398036 + t * (-6962890.5431 + t * (7.4722 + t * (0.007702 - t * 0.00005939)))
  return wrap((omega + nutationArcsec) / 3600)
}

function ascendant(time: AstroTime, latitude: number, longitude: number, obliquity: number) {
  const ramc = (SiderealTime(time) * 15 + longitude) * radians
  const eps = obliquity * radians
  const x = -Math.sin(ramc) * Math.cos(eps) - Math.tan(latitude * radians) * Math.sin(eps)
  const y = Math.cos(ramc)
  // Choose the eastern intersection, including above the polar circles.
  const east = -x * Math.sin(ramc) + y * Math.cos(eps) * Math.cos(ramc)
  return wrap(Math.atan2(y, x) / radians + (east < 0 ? 180 : 0))
}

export function sky(client: Client) {
  const { instant, offset, place } = atBirth(client)
  const time = new AstroTime(instant)
  const tilt = e_tilt(time)
  const t = time.tt / 36525
  const ayanamsa = lahiri(t, tilt.dpsi)
  const asc = wrap(ascendant(time, place.latitude, place.longitude, tilt.tobl) - ayanamsa)
  const planets = bodies.map((body) => {
    const at = (when: AstroTime) => Ecliptic(GeoVector(body, when, true)).elon
    const speed = wrap(at(time.AddDays(1 / 48)) - at(time.AddDays(-1 / 48)) + 180) - 180
    return { body: body as string, longitude: wrap(at(time) - ayanamsa), retrograde: speed < 0 }
  })
  const rahu = wrap(meanNode(t, tilt.dpsi) - ayanamsa)
  const observer = new Observer(place.latitude, place.longitude, 0)
  const sunrise = SearchRiseSet(Body.Sun, observer, 1, time, -1.1)
  // The Vedic weekday runs from local sunrise. Do not substitute civil
  // midnight if a polar region has no recent sunrise.
  const vara = sunrise
    ? new Intl.DateTimeFormat('en-US', {
        timeZone: place.zone,
        weekday: 'long',
      }).format(sunrise.date)
    : null
  const positions = [
    { body: 'Lagna', longitude: asc, retrograde: false },
    ...planets,
    { body: 'Rahu', longitude: rahu, retrograde: true },
    { body: 'Ketu', longitude: wrap(rahu + 180), retrograde: true },
  ]
  return { instant, offset, ayanamsa, vara, positions }
}
