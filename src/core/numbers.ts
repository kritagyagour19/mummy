import { calendarDate } from './birth'

/** Indian numeroscope layout. The first row points north. */
export const gridOrder = [6, 1, 8, 7, 5, 3, 2, 9, 4] as const
export const numberLords = [
  'Sun',
  'Moon',
  'Jupiter',
  'Rahu',
  'Mercury',
  'Venus',
  'Ketu',
  'Saturn',
  'Mars',
] as const

const chaldean = ['AIJQY', 'BKR', 'CGLS', 'DMT', 'EHNX', 'UVW', 'OZ', 'FP']

export function reduceDigits(values: number[]) {
  let value = values.reduce((a, b) => a + b, 0)
  const steps = [values.join(' + ')]
  while (value > 9) {
    steps.push(String(value))
    const digits = Array.from(String(value), Number)
    steps.push(digits.join(' + '))
    value = digits.reduce((a, b) => a + b, 0)
  }
  if (steps[0] !== String(value)) steps.push(String(value))
  return { value, steps }
}

function nameNumber(name: string) {
  const letters = name
    .trim()
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .replace(/[\s.'’-]/g, '')
    .toUpperCase()
  if (!/^[A-Z]+$/.test(letters)) return null
  return reduceDigits(
    Array.from(letters, (letter) => chaldean.findIndex((group) => group.includes(letter)) + 1),
  )
}

export function numerology(date: string, name: string, period: { year: number; month: number }) {
  calendarDate(date)
  if (
    !Number.isInteger(period.year) ||
    period.year < 1900 ||
    period.year > 2199 ||
    !Number.isInteger(period.month) ||
    period.month < 1 ||
    period.month > 12
  )
    throw new RangeError('Invalid period')
  const [year, month, day] = date.split('-').map((part) => Array.from(part, Number))
  const digits = [...day, ...month, ...year]
  const cells = gridOrder.map((number) => ({
    number,
    count: digits.filter((d) => d === number).length,
    lord: numberLords[number - 1],
  }))
  return {
    birth: reduceDigits(day),
    destiny: reduceDigits(digits),
    name: nameNumber(name),
    year: reduceDigits([...day, ...month, ...Array.from(String(period.year), Number)]),
    // The practitioner's month rule uses birth day and target month only.
    month: reduceDigits([...day, ...Array.from(String(period.month), Number)]),
    yearEnd: reduceDigits(year.slice(-2)),
    cells,
    missing: cells
      .filter((c) => c.count === 0)
      .map((c) => c.number)
      .sort(),
    repeated: cells
      .filter((c) => c.count > 1)
      .map((c) => c.number)
      .sort(),
  }
}
