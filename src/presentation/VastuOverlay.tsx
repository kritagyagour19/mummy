import type { Lang } from '../data/terms'
import { elements, verdicts } from '../data/vastu'
import type { Verdict } from '../core/vastu'

export type OverlayMode = 'rooms' | 'zones' | 'elements' | 'devtas' | 'brahma' | 'off'
export const roomColors: Record<Verdict, string> = {
  match: '#11755a',
  review: '#b83d24',
  mixed: '#986200',
  unknown: '#566477',
}
export function OverlayLegend({ lang: { t } }: { lang: Lang }) {
  return (
    <div className="plan-key">
      {(Object.keys(roomColors) as Verdict[]).map((v) => (
        <span key={v}>
          <i style={{ background: roomColors[v] }} />
          {t(...verdicts[v])}
        </span>
      ))}
    </div>
  )
}

// First listed colours in the supplied Element sheet.
export const elementColors: Record<keyof typeof elements, string> = {
  water: '#2683de',
  air: '#159758',
  fire: '#db3636',
  earth: '#edc11c',
  space: '#ffffff',
}
export function ElementLegend({ lang: { t } }: { lang: Lang }) {
  return (
    <div className="plan-key">
      {(Object.keys(elements) as (keyof typeof elements)[]).map((key) => (
        <span key={key}>
          <i style={{ background: elementColors[key], border: '1px solid #0003' }} />
          {t(...elements[key].name)} · {t(...elements[key].color)}
        </span>
      ))}
    </div>
  )
}
