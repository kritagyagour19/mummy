import { Temporal } from '@js-temporal/polyfill'

export interface Place {
  name: string
  latitude: number
  longitude: number
  zone: string
}

export interface Client {
  name: string
  date: string
  time?: string
  place?: Place
  occurrence?: 'earlier' | 'later'
}

export type BirthError = 'invalidDate' | 'invalidTime' | 'invalidPlace' | 'invalidZone' | 'gap' | 'overlap'

export class BirthIssue extends Error {
  readonly code: BirthError
  constructor(code: BirthError) {
    super(code)
    this.code = code
  }
}

export function calendarDate(iso: string) {
  if (!/^\d{4}-\d\d-\d\d$/.test(iso)) throw new BirthIssue('invalidDate')
  try {
    const d = Temporal.PlainDate.from(iso)
    if (d.year < 1900 || d.year > 2099) throw new Error()
    return d
  } catch {
    throw new BirthIssue('invalidDate')
  }
}

export function atBirth(client: Client) {
  const date = calendarDate(client.date)
  const { time, place } = client
  if (!time || !/^([01]\d|2[0-3]):[0-5]\d(:[0-5]\d)?$/.test(time)) throw new BirthIssue('invalidTime')
  if (
    !place ||
    !place.name.trim() ||
    !Number.isFinite(place.latitude) ||
    !Number.isFinite(place.longitude) ||
    Math.abs(place.latitude) >= 90 ||
    Math.abs(place.longitude) > 180
  )
    throw new BirthIssue('invalidPlace')
  const local = date.toPlainDateTime(time)
  const zone = place.zone.trim()
  if (!zone || /^[+-]/.test(zone)) throw new BirthIssue('invalidZone')
  try {
    // Always test both sides of an offset transition. Never move a birth through a DST gap.
    const early = local.toZonedDateTime(zone, { disambiguation: 'earlier' })
    const late = local.toZonedDateTime(zone, { disambiguation: 'later' })
    if (!early.toPlainDateTime().equals(local)) throw new BirthIssue('gap')
    if (!early.equals(late) && !client.occurrence) throw new BirthIssue('overlap')
    const actual = client.occurrence === 'later' ? late : early
    return { instant: new Date(actual.epochMilliseconds), offset: actual.offset, place }
  } catch (e) {
    if (e instanceof BirthIssue) throw e
    throw new BirthIssue('invalidZone')
  }
}
