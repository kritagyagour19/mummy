import { affinity } from './affinity'
import { chart, kendraYogas, lords, signDignities, signTraits, type Kundli, type Placement } from './kundli'
import type { numerology } from './numbers'
import { calendarDate } from './birth'

export type Numbers = ReturnType<typeof numerology>

export function numberSignals(n: Numbers) {
  const base = n.birth.value
  const compare = (digit: number) => ({
    digit,
    pair: base + '-' + digit,
    affinity: affinity(base, digit),
    // The dedicated table and a worked year example differ for this pair.
    disputed: base === 9 && digit === 5,
  })
  const year = compare(n.year.value)
  return {
    base,
    year,
    month: compare(n.month.value),
    destiny: compare(n.destiny.value),
    name: n.name ? compare(n.name.value) : null,
    allowYearTheme: year.digit !== 1 || year.affinity !== 'Challenging',
    repeats: n.cells
      .filter((c) => c.count > 1)
      .sort((a, b) => b.count - a.count || a.number - b.number)
      .map((c) => ({ ...c, key: c.number + '-' + c.count })),
  }
}

export function birthdayCycle(date: string, year: number) {
  const birth = calendarDate(date)
  // Constrain a Feb 29 anniversary to Feb 28 in a common year. Derive
  // both dates from the original birth date to preserve leap years.
  const start = birth.with({ year })
  const end = birth.with({ year: year + 1 }).subtract({ days: 1 })
  return { start: start.toString(), end: end.toString(), beforeBirth: year < birth.year }
}

export function dashaWindows(k: Kundli) {
  return k.periods.flatMap((major) =>
    major.children.map((sub) => ({
      ...sub,
      major: major.lord,
    })),
  )
}
export type DashaWindow = ReturnType<typeof dashaWindows>[number]

export function windowAt(windows: DashaWindow[], instant: number) {
  return windows.findIndex((w) => w.start <= instant && instant < w.end)
}

type Division = 'D1' | 'D9' | 'D10'
export function houseRelation(rows: Placement[], body: string, house: number) {
  const sign = (rows[0].sign + house - 1) % 12
  const rules = lords[sign] === body
  const occupies = rows.some((p) => p.body === body && p.house === house)
  return rules || occupies ? { rules, occupies, sign } : null
}

export function professionalLinks(k: Kundli, window: DashaWindow) {
  const charts = { D1: chart(k, 'D1'), D9: chart(k, 'D9'), D10: chart(k, 'D10') }
  const divisions: Division[] = ['D1', 'D9', 'D10']
  const bodies = Array.from(new Set([window.major, window.lord]))
  return bodies.flatMap((body) =>
    [10, 11].flatMap((house) => {
      const links = divisions.flatMap((division) => {
        const relation = houseRelation(charts[division], body, house)
        return relation ? [{ division, ...relation }] : []
      })
      // D10 can corroborate a matching ruler and house. It cannot trigger a reading alone.
      return links.some((link) => link.division !== 'D10') ? [{ body, house, links }] : []
    }),
  )
}

export function natalSignals(k: Kundli) {
  const rows = chart(k, 'D1')
  const describe = (placement: Placement) => ({
    ...placement,
    ...signTraits(placement.sign),
    dignities: signDignities(placement),
  })
  const [asc, , moon] = rows
  const ruler = rows.find((row) => row.body === lords[asc.sign])!
  return {
    moon: describe(moon),
    asc: describe(asc),
    ruler: describe(ruler),
    planets: rows.slice(1).map(describe),
    yogas: kendraYogas(k),
    nearSign: rows
      .filter((p) => Math.min(p.longitude % 30, 30 - (p.longitude % 30)) < 0.02)
      .map((p) => p.body),
  }
}
