import { useId } from 'react'
import type { Site } from '../core/site'
import { shapes } from '../data/site'
import type { Lang } from '../data/terms'

type Shape = keyof typeof shapes
// Schematic north-up outlines, including the six distinct trapezoids from pages 6–8.
const paths: Record<Exclude<Shape, 'ns' | 'ew' | 'square'>, string> = {
  triangle: 'M120 27 L195 151 H45 Z',
  circle: 'M120 26 A64 64 0 1 1 120 154 A64 64 0 1 1 120 26 Z',
  pentagon: 'M120 22 L185 69 L160 146 H80 L55 69 Z',
  hex: 'M48 90 L84 27.65 H156 L192 90 L156 152.35 H84 Z',
  unequal: 'M34 99 L61 32 H140 L200 88 L147 150 H75 Z',
  nNE: 'M65 49 L175 22 V151 H65 Z',
  eNE: 'M52 35 H189 L162 145 H52 Z',
  sSE: 'M65 26 H175 V158 L65 132 Z',
  sSW: 'M65 26 H175 V132 L65 158 Z',
  wNW: 'M51 35 H188 V145 H78 Z',
  nNW: 'M65 22 L175 49 V151 H65 Z',
  cow: 'M49 28 H191 L153 139 H87 Z',
}
function rectangle(site: Site, width: number, height: number) {
  const x = 120 - width / 2,
    y = 90 - height / 2
  const outline = 'M' + x + ' ' + y + ' h' + width + ' v' + height + ' h-' + width + ' Z'
  const corners = site.corners
  const path = ['M120 ' + y]
  for (const [key, cx, cy, sx, sy] of [
    ['NE', x + width, y, 1, -1],
    ['SE', x + width, y + height, 1, 1],
    ['SW', x, y + height, -1, 1],
    ['NW', x, y, -1, -1],
  ] as const) {
    const turn = key === 'NE' || key === 'SW'
    const add = (a: number, b: number) =>
      path.push('L' + (cx + sx * (turn ? a : b)) + ' ' + (cy + sy * (turn ? b : a)))
    if (corners?.[key] === 'cut') {
      add(-22, 0)
      add(-22, -22)
      add(0, -22)
    } else if (corners?.[key] === 'extension') {
      add(-20, 0)
      add(-20, 13)
      add(13, 13)
      add(13, -20)
      add(0, -20)
    } else add(0, 0)
    if (key === 'SW' && site.industrial && site.westCut) path.push('V101 h15 V79 h-15')
  }
  return { outline, actual: path.join(' ') + ' Z' }
}

export function PlotPreview({ site, lang: { t } }: { site: Site; lang: Lang }) {
  const grid = useId()
  const shape = site.shape
  if (!shape) return null
  const rect = shape === 'square' || shape === 'ns' || shape === 'ew'
  const { outline, actual } = rect
    ? rectangle(
        site,
        shape === 'ew' ? 154 : shape === 'ns' ? 82 : 108,
        shape === 'ew' ? 82 : shape === 'ns' ? 116 : 108,
      )
    : { outline: '', actual: paths[shape] }
  const road = shape === 'cow'
  return (
    <figure className="site-outline">
      <svg viewBox="0 0 240 180" role="img" aria-label={t(...shapes[shape])}>
        <defs>
          <pattern id={grid} width="10" height="10" patternUnits="userSpaceOnUse">
            <path d="M10 0H0V10" stroke="#ece6f1" strokeWidth=".8" fill="none" />
          </pattern>
        </defs>
        <rect width="240" height="180" fill={'url(#' + grid + ')'} />
        <path
          d={actual}
          fill="#e4d7f7"
          fillOpacity=".75"
          stroke="#593484"
          strokeWidth="2"
          strokeLinejoin="round"
        />
        {outline && <path d={outline} fill="none" stroke="#593484" strokeDasharray="4 3" />}
        {road && <path d="M56 149 H184" stroke="#7c7483" strokeWidth="7" />}
        {road && <path d="M56 149 H184" stroke="white" strokeDasharray="5 3" />}
        <g fontSize="10" fontWeight="650" textAnchor="middle" fill="#4e3666">
          <text x="120" y="14">
            N
          </text>
          <text x="120" y="175">
            S
          </text>
          <text x="13" y="94">
            W
          </text>
          <text x="227" y="94">
            E
          </text>
        </g>
      </svg>
      <figcaption>
        <strong>{t(...shapes[shape])}</strong>
        {rect
          ? t(
              'Schematic with recorded cuts and extensions. Dashed lines mark the base outline.',
              'दर्ज कटाव और विस्तार का सांकेतिक चित्र। बिंदीदार रेखाएँ मूल सीमा दिखाती हैं।',
            )
          : t(
              'Base shape only. Check corner observations separately.',
              'मूल आकार का सांकेतिक चित्र। कोनों की अलग जाँच करें।',
            )}
      </figcaption>
    </figure>
  )
}
