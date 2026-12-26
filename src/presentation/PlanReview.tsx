import { useState } from 'react'
import { Check } from 'lucide-react'
import type { Lang } from '../data/terms'
import { activities } from '../data/vastu'
import { isIndustrial } from '../data/industry'
import { inspect, type Property, type Placement, type Point } from '../core/vastu'
import { contains, applyRooms, occupied, planCentre, type Candidate, type RoomUse } from '../core/plan'
import type { Scan } from '../core/planScan'
import { Status } from './VastuReport'
import { roomColors, OverlayLegend } from './VastuOverlay'

type Props = {
  scan: Scan
  plan: Property
  suggestions: Candidate[]
  lang: Lang
  apply: (rooms: Placement[], centre: Point, useDetectedBounds: boolean) => void
}

export function PlanReview({ scan, plan, suggestions, lang, apply }: Props) {
  const { t } = lang
  const [focus, select] = useState(0)
  const used = suggestions.map((c) => occupied(c, plan.rooms))
  const [choices, edit] = useState<(RoomUse | '')[]>(() =>
    suggestions.map((c, i) => (used[i] ? '' : (c.use ?? ''))),
  )
  const estimate = planCentre(scan.regions)
  const [adjust, setAdjust] = useState(false)
  const center = adjust && estimate ? estimate : plan.center
  const options = Object.entries(activities).filter(
    ([use]) => use !== 'entrance' && isIndustrial(use) === !!plan.site?.industrial,
  )
  const next = applyRooms(plan.rooms, suggestions, choices)
  const count = next.length - plan.rooms.length
  const results = inspect({
    ...plan,
    center,
    rooms: suggestions.map((c, i) => ({ at: c.at, name: '', use: choices[i] || 'hall' })),
  })
  const numbered = (i: number) => t('Room ', 'कमरा ') + (i + 1)
  const width = 1000,
    height = width / plan.aspect
  const size = Math.min(width, height) / 36
  function activate(i: number) {
    select(i)
    const row = document.getElementById('plan-room-' + i)
    row?.scrollIntoView({ block: 'nearest' })
  }
  return (
    <div className="plan-review">
      <p>
        {t(
          'Check each outline and label. Leave a room unassigned to skip it. Verify the centre and north on the compass.',
          'हर सीमा और नाम जाँचें। कमरा छोड़ने के लिए उपयोग खाली रखें। चक्र पर केंद्र और उत्तर की पुष्टि करें।',
        )}
      </p>
      {scan.state === 'manual' && (
        <p role="status">
          {t(
            'Text recognition was unavailable. Choose room types manually.',
            'पाठ पहचाना नहीं जा सका। उपयोग स्वयं चुनें।',
          )}
        </p>
      )}
      <div className="plan-grid">
        <div className="plan-picture">
          <svg
            viewBox={'0 0 ' + width + ' ' + height}
            role="img"
            aria-label={t('Detected rooms', 'पहचाने गए कमरे')}
          >
            <image href={scan.source} width={width} height={height} preserveAspectRatio="none" />
            {suggestions.map((c, i) => {
              const r = results[i].result
              const color = choices[i] && r ? roomColors[r.verdict] : '#6b6473'
              const x = c.at.x * width,
                y = c.at.y * height
              const markerY =
                c.outline && contains(c.outline, { x: c.at.x, y: (y - 2.8 * size) / height })
                  ? y - 2.8 * size
                  : y
              return (
                <g key={i} onClick={() => activate(i)} style={{ cursor: 'pointer' }}>
                  {c.outline && (
                    <polygon
                      points={c.outline.map((p) => p.x * width + ',' + p.y * height).join(' ')}
                      fill={color}
                      fillOpacity={i === focus ? 0.34 : 0.19}
                      stroke={i === focus ? '#542b89' : color}
                      strokeWidth={i === focus ? 6 : 2}
                    />
                  )}
                  {markerY !== y && <circle cx={x} cy={y} r={size * 0.17} fill={color} stroke="white" />}
                  <circle
                    cx={x}
                    cy={markerY}
                    r={size}
                    fill={i === focus ? '#542b89' : color}
                    stroke="white"
                    strokeWidth={2}
                  />
                  <text
                    x={x}
                    y={markerY}
                    fill="white"
                    textAnchor="middle"
                    dominantBaseline="central"
                    fontWeight="700"
                    fontSize={size * 1.18}
                  >
                    {i + 1}
                  </text>
                </g>
              )
            })}
            <g
              transform={
                'translate(' + center.x * width + ' ' + center.y * height + ') rotate(' + plan.north + ')'
              }
              pointerEvents="none"
              fill="#702657"
              stroke="white"
              strokeWidth="2"
            >
              <path d="M0 -43 L-10 -18 L0 -24 L10 -18Z" />
              <circle r="9" />
            </g>
          </svg>
          <OverlayLegend lang={lang} />
        </div>
        <div className="plan-results editor">
          {suggestions.map((c, i) => {
            const r = results[i].result
            return (
              <div
                className="plan-choice"
                key={i}
                id={'plan-room-' + i}
                data-focus={focus === i}
                onFocus={() => select(i)}
              >
                <div className="vs-reading-title">
                  <button type="button" onClick={() => select(i)}>
                    {numbered(i)}
                    {r ? ' · ' + r.zone.code : ''}
                  </button>
                  {choices[i] && r && <Status status={r.verdict} lang={lang} />}
                </div>
                <small>
                  {c.outline ? t('Outline', 'सीमा') : t('Label position only', 'केवल नाम का स्थान')}
                  {c.label ? ' · ' + c.label : ''}
                </small>
                {used[i] ? (
                  <p>{t('Already marked on the plan', 'नक्शे पर पहले से दर्ज')}</p>
                ) : (
                  <select
                    aria-label={numbered(i)}
                    value={choices[i]}
                    onChange={(e) => {
                      const next = [...choices]
                      next[i] = e.target.value as RoomUse | ''
                      edit(next)
                      select(i)
                    }}
                  >
                    <option value="">{t('Skip or choose use', 'छोड़ें या उपयोग चुनें')}</option>
                    {options.map(([use, label]) => (
                      <option key={use} value={use}>
                        {t(...label)}
                      </option>
                    ))}
                  </select>
                )}
                {!r && choices[i] && (
                  <small>
                    {t('At centre. Adjust the marker after adding.', 'केंद्र पर है। जोड़ने के बाद बिंदु समायोजित करें।')}
                  </small>
                )}
              </div>
            )
          })}
        </div>
      </div>
      {estimate && (
        <label className="plan-center">
          <input type="checkbox" checked={adjust} onChange={(e) => setAdjust(e.target.checked)} />
          {t('Use the midpoint of detected room bounds', 'पहचाने गए कमरों की संयुक्त सीमा का मध्य लें')} (
          {(estimate.x * 100).toFixed(1)}%, {(estimate.y * 100).toFixed(1)}%).{' '}
          {t(
            'This sets the building boundary and recalculates all points on the image.',
            'इससे भवन की सीमा तय होगी और नक्शे के सभी बिंदु फिर से जाँचे जाएँगे।',
          )}
        </label>
      )}
      {!count && !adjust && (
        <p>
          {t(
            'Choose a room use to add it. Already marked rooms can be edited in Layout.',
            'कमरा जोड़ने के लिए उपयोग चुनें। पहले से दर्ज कमरे नक्शे में बदलें।',
          )}
        </p>
      )}
      <button className="primary" disabled={!count && !adjust} onClick={() => apply(next, center, adjust)}>
        <Check />
        {!count && adjust
          ? t('Apply centre', 'केंद्र लागू करें')
          : t('Add selected rooms', 'चुने कमरे जोड़ें') + ' · ' + count}
      </button>
    </div>
  )
}
