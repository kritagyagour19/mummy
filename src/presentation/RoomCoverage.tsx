import { useState } from 'react'
import { ChevronDown, Grid3X3, LocateFixed, PencilRuler } from 'lucide-react'
import { boundary, fieldAt, fields, gridFor, midpoint, percent, type Coverage } from '../core/coverage'
import { verdicts } from '../data/vastu'
import type { Property, Inspection } from '../core/vastu'
import type { Lang } from '../data/terms'
import type { Advice } from '../core/site'
import { readingName } from './VastuReport'
import { roomColors } from './VastuOverlay'

export function gridDescription(p: Property, { t }: Lang) {
  const centre = midpoint(boundary(p))
  const manual = Math.hypot(p.center.x - centre.x, p.center.y - centre.y) > 0.000001
  const scope = p.layout?.scope === 'plot' ? t('Full plot', 'पूरा भूखंड') : t('Building', 'भवन')
  return (
    scope +
    ' · ' +
    (manual
      ? t('Manual centre', 'चुना केंद्र')
      : p.layout?.[p.layout.scope]
        ? t('Diagonal intersection', 'विकर्णों का प्रतिच्छेद')
        : t('Full image midpoint', 'पूरे नक्शे का मध्य')) +
    ' · ' +
    [p.center.x, p.center.y].map((v) => Number((v * 100).toFixed(2)) + '%').join(', ')
  )
}

// All Vastu Devta, pp. 305–307. Prompt for a site check on any actual
// intersection. The lessons do not assign a severity to the overlap size.
export function centreNotes(
  p: Property,
  checks: Inspection[],
  areas: (Coverage | undefined)[],
  lang: Lang,
): Advice[] {
  const { t } = lang
  const grid = gridFor(p)
  const list: Advice[] = []
  for (const [i, c] of checks.entries()) {
    const { room } = c
    if (c.incompatible || c.gate) continue
    const page = (
      { kitchen: 305, bedroom: 305, study: 306, entrance: 306, toilet: 307 } as Record<string, number>
    )[room.use]
    if (!page) continue
    const overlap = areas[i]?.brahma
    const point = room.at && typeof room.at !== 'number' && fieldAt(room.at, grid) === 'BR'
    if (!overlap && !point) continue
    list.push({
      key: 'br-' + i,
      title: readingName(c, lang) + ' · ' + t('Brahmasthan', 'ब्रह्मस्थान'),
      status: 'review',
      detail:
        (overlap
          ? percent(overlap) +
            t(
              ' of this room overlaps the central nine padas. Confirm the actual use in that portion.',
              ' कमरा बीच के नौ पदों में आता है। इस हिस्से का वास्तविक उपयोग जाँचें।',
            )
          : t(
              'The marked point is in the central nine padas. Confirm its position.',
              'चिह्नित बिंदु बीच के नौ पदों में है। स्थान की पुष्टि करें।',
            )) +
        ' ' +
        t('The lesson flags this use in the centre.', 'पाठ में इस उपयोग को केंद्र में रखने की समीक्षा दी है।'),
      source: t('All Vastu Devta', 'सभी वास्तु देवता') + ' · ' + page,
    })
  }
  return list
}

export function RoomCoverage({
  plan,
  checks,
  areas,
  lang,
  edit,
  show,
  reset,
}: {
  plan: Property
  checks: Inspection[]
  areas: (Coverage | undefined)[]
  lang: Lang
  edit: () => void
  show: () => void
  reset: () => void
}) {
  const { t } = lang
  const [open, expand] = useState<number[]>([])
  const centre = midpoint(boundary(plan))
  const manual = Math.hypot(plan.center.x - centre.x, plan.center.y - centre.y) > 0.000001
  const measured = areas.filter(Boolean).length
  const grid = gridFor(plan)
  const marked = checks.filter(
    (c, i) =>
      areas[i]?.brahma ||
      (!areas[i] && c.room.at && typeof c.room.at !== 'number' && fieldAt(c.room.at, grid) === 'BR'),
  )
  return (
    <section className="panel jy-areas">
      <div className="vs-heading">
        <h2>{t('Room coverage', 'कमरों का क्षेत्रफल वितरण')}</h2>
        <button className="text-btn vs-screen" onClick={edit}>
          <PencilRuler size={17} />
          {t('Edit boundaries', 'सीमाएँ बदलें')}
        </button>
      </div>
      <div className="jy-centre">
        <div>
          <strong>{t('Brahmasthan', 'ब्रह्मस्थान')}</strong>
          <p>{gridDescription(plan, lang)}</p>
          {plan.plan === 'local' && !plan.layout?.[plan.layout.scope] && (
            <p>
              {t(
                'If the drawing has margins, set the outer boundary before using these readings.',
                'चित्र के बाहर खाली जगह हो तो पहले बाहरी सीमा तय करें।',
              )}
            </p>
          )}
          <p>
            {t('Central nine padas', 'बीच के नौ पद')} ·{' '}
            {marked.length
              ? marked.map((c) => readingName(c, lang)).join(', ')
              : t('No recorded overlap', 'कोई दर्ज फैलाव नहीं')}
          </p>
        </div>
        <div className="vs-screen">
          <button className="secondary" onClick={show}>
            <Grid3X3 />
            {t('View on plan', 'नक्शे पर देखें')}
          </button>
          {manual && (
            <button className="text-btn" onClick={reset}>
              <LocateFixed size={16} />
              {t('Use automatic centre', 'स्वचालित केंद्र लें')}
            </button>
          )}
        </div>
      </div>
      <p className="jy-area-note">
        {measured
          ? t(
              'Percentages measure each room’s floor area. The point reading uses the marker.',
              'प्रतिशत हर कमरे का क्षेत्रफल दिखाते हैं। बिंदु की जाँच उसके स्थान से होती है।',
            )
          : t(
              'Draw a room or accept a detected outline to measure its area across zones.',
              'क्षेत्रों में वितरण देखने के लिए कमरे की सीमा बनाएँ या पहचानी गई सीमा स्वीकार करें।',
            )}
        {measured > 0 && (
          <span className="vs-screen">
            {' '}
            {t('Expand a room to see its Devta fields.', 'देवता पद देखने के लिए कमरा खोलें।')}
          </span>
        )}
      </p>
      {areas.map((a, i) => {
        if (!a) return null
        const c = checks[i]
        const expanded = open.includes(i)
        const parts = a.zones.map((z) => ({ ...z, status: c.incompatible ? ('unknown' as const) : z.status }))
        return (
          <article className="jy-area" key={i}>
            <button
              className="jy-area-head"
              aria-expanded={expanded}
              onClick={() => expand(expanded ? open.filter((n) => n !== i) : [...open, i])}
            >
              <strong>
                {i + 1} · {readingName(c, lang)}
              </strong>
              <span>
                {t('Brahmasthan', 'ब्रह्मस्थान')} {a.brahma ? percent(a.brahma) : '0%'}
              </span>
              <ChevronDown size={18} className="vs-screen" />
            </button>
            <div className="jy-bar" aria-hidden="true">
              {parts.map((z) => (
                <span
                  key={z.code}
                  style={{ width: 100 * z.fraction + '%', background: roomColors[z.status] }}
                >
                  {z.fraction > 0.09 ? z.code : ''}
                </span>
              ))}
            </div>
            <div className="jy-parts">
              {parts.map((z) => (
                <span key={z.code}>
                  <i style={{ background: roomColors[z.status] }} />
                  <b>
                    {z.code} {percent(z)}
                  </b>{' '}
                  {t(...verdicts[z.status])}
                </span>
              ))}
            </div>
            <div className={'jy-field-list ' + (expanded ? '' : 'jy-collapsed')}>
              <strong>{t('Devta fields', 'देवता पद')}</strong>
              {a.fields.map((f) => {
                const name = fields.find((d) => d.id === f.code)
                return (
                  <span key={f.code}>
                    {name ? f.code + ' · ' + t(...name.name) : t('Outside boundary', 'सीमा के बाहर')}{' '}
                    <b>{percent(f)}</b>
                  </span>
                )
              })}
            </div>
          </article>
        )
      })}
      {checks.some((_, i) => i > 0 && !areas[i]) && (
        <p className="jy-area-note">
          {t('No outline', 'सीमा नहीं बनी')} ·{' '}
          {checks
            .filter((_, i) => i > 0 && !areas[i])
            .map((c) => readingName(c, lang))
            .join(', ')}
        </p>
      )}
    </section>
  )
}
