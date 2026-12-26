import { FieldOverlay, pointsFor } from './FieldOverlay'
import { useId } from 'react'
import { elementColors, roomColors, type OverlayMode } from './VastuOverlay'
import type { MouseEvent } from 'react'
import { wrap } from '../core/angles'
import { arc, checkBearing, type Inspection, type Point, type Property } from '../core/vastu'
import { elements, entries, zones, activities } from '../data/vastu'
import type { Lang } from '../data/terms'

const rad = Math.PI / 180
const polar = (angle: number, radius: number) => ({
  x: Math.sin(angle * rad) * radius,
  y: -Math.cos(angle * rad) * radius,
})
function wedge(start: number, span: number, inner: number, outer: number) {
  const a = polar(start, outer),
    b = polar(start + span, outer),
    c = polar(start + span, inner),
    d = polar(start, inner)
  return [
    'M',
    a.x,
    a.y,
    'A',
    outer,
    outer,
    0,
    0,
    1,
    b.x,
    b.y,
    'L',
    c.x,
    c.y,
    'A',
    inner,
    inner,
    0,
    0,
    0,
    d.x,
    d.y,
    'Z',
  ].join(' ')
}

// Fit even an off-centre floor plan inside the dial without changing its aspect.
function frame({ center, aspect }: Property) {
  const width = 206 / Math.hypot(Math.max(center.x, 1 - center.x), Math.max(center.y, 1 - center.y) / aspect)
  const height = width / aspect
  return { x: -center.x * width, y: -center.y * height, width, height }
}

export function SamplePlan({ box }: { box: ReturnType<typeof frame> }) {
  return (
    <svg {...box} viewBox="0 0 300 250" fill="none" stroke="#766657" strokeWidth="1.4" strokeLinejoin="round">
      <path d="M0 0H300V250H0Z" fill="#fffdf7" />
      <path d="M0 0H100V122H0Z" fill="#efeaf8" />
      <path d="M0 128H120V250H0Z" fill="#faedd6" />
      <path d="M100 0H170V68H100Z" fill="#e8f2f4" />
      <path d="M185 140H300V250H185Z" fill="#f9e8df" />
      <g fill="#fffefa" stroke="#aa9984">
        <path d="M12 12H85V36H12Z M12 36H34V104H12Z" />
        <rect x="45" y="41" width="25" height="24" rx="6" />
        <path d="M105 7H123V23H105Z M105 45h14a9 9 0 0 1 0 18h-14Z" />
        <ellipse cx="113" cy="15" rx="5" ry="6" />
        <path d="M135 0v33h35m-15-17 13-14m-13 14-19-14m19 14-18 15" />
        <rect x="17" y="163" width="84" height="76" rx="3" />
        <path d="M20 178H98M20 205H98" />
        <rect x="22" y="211" width="33" height="21" rx="5" />
        <rect x="61" y="211" width="33" height="21" rx="5" />
        <path d="M8 132H73V148H8Z M40 132V148" />
        <rect x="206" y="22" width="70" height="36" rx="9" />
        {[216, 241, 266].map((x) => (
          <g key={x}>
            <rect x={x - 8} y="8" width="16" height="12" rx="3" />
            <rect x={x - 8} y="60" width="16" height="12" rx="3" />
          </g>
        ))}
        <rect x="187" y="87" width="83" height="21" rx="6" />
        <path d="M195 87V108M217 87V108M240 87V108M261 87V108" />
        <rect x="215" y="114" width="32" height="12" rx="3" />
        <path d="M192 221H271V152H296V245H192Z" />
        <rect x="202" y="225" width="28" height="15" rx="4" />
        {[165, 179].map((y) => (
          <g key={y}>
            <circle cx="278" cy={y} r="5" />
            <circle cx="289" cy={y} r="4" />
          </g>
        ))}
        <path d="M130 185H173V240H130Z M130 195h43M130 205h43M130 215h43M130 225h43M130 235h43" />
      </g>
      <g strokeWidth="5.5" stroke="#625565">
        <path d="M300 62V2H2V248H298V94 M100 2V74M100 102V125H2M100 68H130M158 68H170V0M98 125H120V138M120 168V250M185 250V188M185 156V140H300" />
      </g>
      <g stroke="#a99277">
        <path d="M298 94h-32a32 32 0 0 1 32-32M120 168H90a30 30 0 0 1 30-30M185 188H217a32 32 0 0 0-32-32M100 102H72a28 28 0 0 1 28-28M130 68V40a28 28 0 0 1 28 28" />
      </g>
      <g stroke="#77b6bb" strokeWidth="4">
        <path d="M17 2H71M211 2H272M2 163V202M298 197V231M137 248H167" />
      </g>
    </svg>
  )
}

export type DialMode = 'place' | 'center' | 'north'
type DialProps = {
  property: Property
  overlay: OverlayMode
  field: string
  chooseField: (id: string) => void
  checks: Inspection[]
  active: number
  image?: string
  mode: DialMode
  lang: Lang
  select: (index: number) => void
  setPosition: (point: Point | number) => void
  notify: (message: string) => void
}

export function VastuDial({
  property,
  overlay,
  field,
  chooseField,
  checks,
  active,
  image,
  mode,
  lang,
  select,
  setPosition,
  notify,
}: DialProps) {
  const { t } = lang
  const clip = useId()
  const { north, plan } = property
  const box = frame(property)
  const { result, bearing, room } = checks[active]
  const door = room.use === 'entrance'
  const showEntries = door && overlay === 'zones'
  const mapped =
    plan === 'illustration' || !!image || !!property.layout || property.rooms.some((r) => r.outline)
  const spatial = overlay === 'devtas' || overlay === 'brahma'
  const focus = bearing === null ? null : polar(bearing + north, 221)
  function place(e: MouseEvent<SVGSVGElement>) {
    if (spatial && mode === 'place') return
    const svg = e.currentTarget
    const transform = svg.getScreenCTM()
    if (!transform) return
    const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(transform.inverse())
    const distance = Math.hypot(p.x, p.y)
    if (distance > 303) return
    const point = { x: (p.x - box.x) / box.width, y: (p.y - box.y) / box.height }
    const onPlan = mapped && point.x >= 0 && point.x <= 1 && point.y >= 0 && point.y <= 1
    if (mode === 'center') {
      if (!onPlan) return notify(t('Choose a point inside the plan.', 'नक्शे के अंदर कोई बिंदु चुनें।'))
      return setPosition(point)
    }
    if (distance < 2)
      return notify(
        t(
          'A point at the centre has no bearing. Choose a point farther away.',
          'केंद्र पर दिशा तय नहीं होती। केंद्र से दूर कोई बिंदु चुनें।',
        ),
      )
    const angle = Math.atan2(p.x, -p.y) / rad
    if (mode === 'north') return setPosition(wrap(angle))
    if (onPlan) return setPosition(point)
    setPosition(wrap(angle - north))
  }
  return (
    <svg
      className="vs-dial"
      viewBox="-310 -310 620 620"
      role="img"
      aria-label={t(
        'Vastu compass. Enter a bearing with the edit button or place a point on the map.',
        'वास्तु चक्र। संपादन बटन से डिग्री भरें या नक्शे पर बिंदु चुनें।',
      )}
      onClick={place}
    >
      <circle r="296" fill="#fffaf1" stroke="#d4b58b" />
      <circle r="222" fill="#fffefd" />
      {zones.map((z, i) => {
        const a = i * arc * 2 + north
        const color = elements[z.element],
          selected = i === result?.zoneIndex
        return (
          <g key={z.code}>
            <path
              d={wedge(a - arc, 2 * arc, 0.01, 222)}
              fill={color.tint}
              fillOpacity={selected ? 0.92 : 0.46}
              stroke="#c1ac94"
              strokeDasharray="3 5"
            />
            <path
              d={wedge(a - arc, 2 * arc, 222, 258)}
              fill={selected ? '#48236e' : color.tint}
              stroke="#fcfbf9"
              strokeWidth="1.5"
            />
            <text
              {...polar(a, 240)}
              fill={selected ? 'white' : color.ink}
              fontSize={z.code.length === 1 ? 22 : 17}
              fontWeight="750"
            >
              {z.code}
            </text>
          </g>
        )
      })}
      {entries.map((entry, i) => {
        const a = north + 45 + i * arc
        const chosen = door && result?.entryIndex === i
        const mid = a + arc / 2
        return (
          <g key={entry.code}>
            <path d={wedge(a, arc, 259, 294)} fill={chosen ? '#5c3288' : '#fffbf6'} stroke="#d6c2a7" />
            <text {...polar(mid, 277)} fontSize="15.5" fontWeight="650" fill={chosen ? '#fff' : '#60442d'}>
              {entry.code}
            </text>
            {door && !property.site?.industrial && entry.preferred && !entry.conflict && (
              <circle cx={polar(mid, 293).x} cy={polar(mid, 293).y} r="3.5" fill="#29745a" />
            )}
          </g>
        )
      })}
      <path transform={'rotate(' + north + ')'} d="M0 -309L-9 -290L0 -294L9 -290Z" fill="#ae3a35" />
      {!mapped && (
        <g stroke="#b69353" fill="none" opacity=".65">
          {[58, 92, 147, 203].map((r) => (
            <circle key={r} r={r} strokeDasharray={r === 147 ? '2 6' : undefined} />
          ))}
          {Array.from({ length: 16 }, (_, i) => (
            <g key={i} transform={'rotate(' + (i * 22.5 + north) + ')'}>
              <path d={'M0 -14L-10 -44L0 -' + (i % 4 ? (i % 2 ? 82 : 121) : 171) + 'Z'} fill="#d6be88" />
              <path d={'M0 -14L10 -44L0 -' + (i % 4 ? (i % 2 ? 82 : 121) : 171) + 'Z'} fill="#fffaf0" />
            </g>
          ))}
        </g>
      )}
      {image ? (
        <image href={image} {...box} preserveAspectRatio="none" />
      ) : (
        plan === 'illustration' && <SamplePlan box={box} />
      )}
      {mapped && !image && plan !== 'illustration' && <rect {...box} fill="#fffefa" stroke="#aaa1ac" />}
      {mapped && overlay !== 'rooms' && (overlay !== 'off' || (!image && plan !== 'illustration')) && (
        <g pointerEvents="none" fill="none" stroke="#50475f" strokeWidth="1.2">
          {property.rooms.map((r, i) => r.outline && <polygon key={i} points={pointsFor(r.outline, box)} />)}
        </g>
      )}
      {mapped && spatial && (
        <FieldOverlay
          plan={property}
          box={box}
          lang={lang}
          active={overlay === 'devtas' ? field : 'BR'}
          choose={mode === 'place' && overlay === 'devtas' ? chooseField : undefined}
          centreOnly={overlay === 'brahma'}
        />
      )}
      {mapped && overlay === 'rooms' && (
        <g pointerEvents="none" className="plan-fills">
          {checks.map((c, i) => {
            if (!c.room.outline) return null
            const color = roomColors[c.result?.verdict ?? 'unknown']
            return (
              <polygon
                key={i}
                points={c.room.outline
                  .map((p) => box.x + p.x * box.width + ',' + (box.y + p.y * box.height))
                  .join(' ')}
                fill={color}
                fillOpacity={i === active ? 0.38 : 0.25}
                stroke={color}
                strokeWidth={i === active ? 2 : 0.9}
              />
            )
          })}
        </g>
      )}
      {mapped &&
        (overlay === 'elements' ||
          (overlay === 'zones' && !checks[active].incompatible && !(door && property.site?.industrial))) && (
          <>
            <defs>
              <clipPath id={clip}>
                <rect {...box} />
              </clipPath>
            </defs>
            <g clipPath={'url(#' + clip + ')'} className="plan-sectors" pointerEvents="none">
              {(showEntries ? entries : zones).map((item, i) => {
                const start = showEntries ? 45 + i * arc : i * arc * 2 - arc
                const span = showEntries ? arc : arc * 2
                const color =
                  overlay === 'elements'
                    ? elementColors[zones[i].element]
                    : roomColors[checkBearing(room.use, start + span / 2).verdict]
                return (
                  <path
                    key={item.code}
                    d={wedge(start + north, span, 0.01, 210)}
                    fill={color}
                    fillOpacity=".29"
                    stroke={color}
                    strokeWidth=".65"
                  />
                )
              })}
            </g>
          </>
        )}
      {mapped &&
        !spatial &&
        zones.map((zone, i) => {
          const dest = polar(north + i * arc * 2 - arc, 221)
          return (
            <line
              key={zone.code}
              x2={dest.x}
              y2={dest.y}
              stroke="#543e5f"
              opacity=".35"
              strokeDasharray="4 5"
            />
          )
        })}
      {!spatial && (
        <>
          {focus && (
            <line x2={focus.x} y2={focus.y} stroke="#653495" strokeWidth="2.8" strokeDasharray="6 4" />
          )}
          <circle r="9" fill="white" stroke="#6c4589" strokeWidth="2" />
          <circle r="4.5" fill="#563477" />
        </>
      )}
      {checks
        .map((check, i) => {
          const at = check.room.at
          if (spatial || at === null || check.bearing === null) return null
          const pos =
            typeof at === 'number' || !mapped
              ? polar(check.bearing + north, 190)
              : { x: box.x + at.x * box.width, y: box.y + at.y * box.height }
          const color = { match: '#236c56', review: '#9c5217', mixed: '#855315', unknown: '#666272' }[
            check.result!.verdict
          ]
          return (
            <g
              key={i}
              transform={'translate(' + pos.x + ' ' + pos.y + ')'}
              className="vs-pin"
              onClick={(e) => {
                if (mode === 'place') {
                  e.stopPropagation()
                  select(i)
                }
              }}
            >
              <title>{i + 1 + ' · ' + (check.room.name || t(...activities[check.room.use]))}</title>
              {i === active && <circle r="21" fill="#f4e7ff" stroke="#673694" strokeWidth="2" />}
              <circle r="16" stroke="white" strokeWidth="2.5" fill={i === active ? '#5d3387' : color} />
              <text fontSize="17" fill="white" fontWeight="700">
                {i + 1}
              </text>
            </g>
          )
        })
        .sort((a, b) => Number(a?.key === String(active)) - Number(b?.key === String(active)))}
    </svg>
  )
}
