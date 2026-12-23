import { glyphs, type Lang } from '../data/terms'
import { type Placement, rashis } from '../core/kundli'

const north = [
  [240, 117],
  [120, 46],
  [46, 120],
  [117, 240],
  [46, 360],
  [120, 434],
  [240, 363],
  [360, 434],
  [434, 360],
  [363, 240],
  [434, 120],
  [360, 46],
]
// South Indian charts have fixed signs, starting at Aries just right of Pisces.
const south = [
  [180, 60],
  [300, 60],
  [420, 60],
  [420, 180],
  [420, 300],
  [420, 420],
  [300, 420],
  [180, 420],
  [60, 420],
  [60, 300],
  [60, 180],
  [60, 60],
]
const outlines = ['240,0 360,120 240,240 120,120', '0,0 240,0 120,120', '0,0 120,120 0,240']

function Lotus({ large }: { large: boolean }) {
  return (
    <g
      transform={'translate(240 240) scale(' + (large ? 1.85 : 1) + ')'}
      stroke="#b2702f"
      fill="#fff9ee"
      strokeWidth=".95"
    >
      <circle r="32" />
      <circle r="29" strokeDasharray="1 2.9" />
      {Array.from({ length: 12 }, (_, i) => (
        <g key={i} transform={'rotate(' + i * 30 + ')'}>
          <path d="M0-26Q-10-14 0-5Q10-14 0-26Z" fill="#fbe4b8" />
          <path d="M0-20V-5" strokeWidth=".7" />
          <circle cx="6.4" cy="-23.8" r=".7" fill="#b2702f" />
        </g>
      ))}
      <circle r="8" fill="#ebbc72" />
      <circle r="4" fill="#b3672d" stroke="none" />
    </g>
  )
}

interface Props {
  lang: Lang
  rows: Placement[]
  southern: boolean
  active?: string
}
export function Chart({ rows, lang, southern, active }: Props) {
  const { hi, t } = lang
  const root = rows.find((p) => p.house === 1)!.sign
  const selected = rows.find((p) => p.body === active)
  const labels = rows
    .map((p) => t(p.body) + ' · ' + t(rashis[p.sign]) + ' · ' + t('House', 'भाव') + ' ' + p.house)
    .join(', ')
  return (
    <svg className="chart" role="img" aria-label={labels} viewBox="-7 -7 494 494">
      <rect x="-6" y="-6" width="492" height="492" rx="5" fill="#fffaf1" stroke="#ae6930" strokeWidth="1.6" />
      <rect width="480" height="480" fill="none" stroke="#ba7638" strokeWidth="1.5" />
      {selected &&
        (southern ? (
          <rect
            x={south[selected.sign][0] - 60}
            y={south[selected.sign][1] - 60}
            width="120"
            height="120"
            fill="#fce7bb"
          />
        ) : (
          <polygon
            fill="#fce7bb"
            points={outlines[(selected.house - 1) % 3]}
            transform={'rotate(' + -90 * Math.floor((selected.house - 1) / 3) + ' 240 240)'}
          />
        ))}
      <g fill="none" stroke="#b8763e" strokeWidth="1.45">
        <path
          d={
            southern
              ? 'M120 0v480M360 0v480M0 120h480M0 360h480M240 0v120M240 360v120M0 240h120M360 240h120'
              : 'M0 0 480 480M480 0 0 480M240 0 480 240 240 480 0 240Z'
          }
        />
        {[0, 90, 180, 270].map((angle) => (
          <g key={angle} transform={'rotate(' + angle + ' 240 240)'}>
            <path strokeWidth="1" d="M4 30Q4 7 15 14Q16 8 30 4M4 4 Q12 3 13 13Q3 12 4 4Z" />
            <circle cx="24" cy="4" r="1.2" fill="#b8763e" />
            <circle cx="4" cy="24" r="1.2" fill="#b8763e" />
          </g>
        ))}
      </g>
      <Lotus large={southern} />
      {Array.from({ length: 12 }, (_, i) => {
        const sign = (root + i) % 12
        const [x, y] = southern ? south[sign] : north[i]
        const planets = rows.filter((p) => p.house === i + 1)
        const narrow = !southern && [2, 4, 8, 10].includes(i)
        const count = planets.length
        const columns = count <= 4 ? 2 : 3
        const lines = Math.ceil(count / columns)
        const size = lines > 2 ? (narrow ? 13 : 16) : lines === 2 ? (narrow ? 16 : 19) : 22
        const gap = size * 1.92
        const height = size * 1.13
        const start = lines ? -(height * lines) / 2 : 0
        return (
          <g
            key={i}
            transform={'translate(' + x + ' ' + y + ')'}
            textAnchor="middle"
            dominantBaseline="central"
          >
            <text y={start - 2} className="chart-sign" fontSize={lines > 2 ? 14 : 17}>
              {sign + 1}
            </text>
            {planets.map(({ body, retrograde }, j) => {
              const line = Math.floor(j / columns)
              const width = Math.min(count - line * columns, columns)
              const cx = ((j % columns) - (width - 1) / 2) * gap
              return (
                <text
                  key={body}
                  x={cx}
                  y={start + height * (line + 1)}
                  className={'graha ' + glyphs[body][2]}
                  fontSize={size}
                >
                  {glyphs[body][hi ? 1 : 0]}
                  {retrograde && (
                    <tspan dy={-size * 0.28} fontSize={size * 0.53}>
                      R
                    </tspan>
                  )}
                </text>
              )
            })}
          </g>
        )
      })}
    </svg>
  )
}
