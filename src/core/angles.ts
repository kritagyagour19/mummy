export function wrap(deg: number) {
  const result = deg - 360 * Math.floor(deg / 360)
  return result === 360 ? 0 : result
}

/** Return fractional progress through equal divisions of the zodiac.
 * A boundary such as 11 * 360 / 108 can land just below 11 when multiplied
 * back. Snap round-off only, keeping the final fraction below count. */
export function divisions(degree: number, count: number) {
  const progress = (wrap(degree) * count) / 360
  const nearest = Math.round(progress)
  if (nearest < count && Math.abs(progress - nearest) < 1e-12) return nearest
  return Math.min(count - Number.EPSILON * count, progress)
}
