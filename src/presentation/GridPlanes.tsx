import { gridOrder, type numerology } from '../core/numbers'
import type { Lang } from '../data/terms'

type Planes = ReturnType<typeof numerology>['planes']

function LineDiagram({ plane }: { plane: Planes[number] }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 42 42" width="42" height="42">
      {gridOrder.map((number, i) => {
        const onLine = plane.digits.includes(number)
        const absent = plane.missing.includes(number)
        return (
          <rect
            key={number}
            x={2 + (i % 3) * 14}
            y={2 + Math.floor(i / 3) * 14}
            width="10"
            height="10"
            rx="2"
            fill={!onLine ? '#e9e5ed' : absent ? 'white' : 'currentColor'}
            stroke={absent ? 'currentColor' : 'none'}
            strokeWidth="1.4"
          />
        )
      })}
    </svg>
  )
}

export function GridPlanes({ planes, lang }: { planes: Planes; lang: Lang }) {
  const { t } = lang
  return (
    <section className="panel grid-planes">
      <div className="section-heading">
        <h2>{t('Grid planes', 'अंक कुंडली के प्लेन')}</h2>
        <span className="small-note">
          {planes.filter((p) => p.status === 'Complete').length} / {planes.length} {t('complete', 'पूर्ण')}
        </span>
      </div>
      <ul>
        {planes.map((plane) => (
          <li key={plane.name} className={'plane ' + plane.status.toLowerCase()}>
            <LineDiagram plane={plane} />
            <div>
              <h3>{t(plane.name)}</h3>
              <span className="plane-digits">{plane.digits.join(' · ')}</span>
            </div>
            <div className="plane-coverage">
              <strong>
                {t(plane.status)} · {3 - plane.missing.length}/3
              </strong>
              {plane.status === 'Partial' && (
                <small>
                  {t('Missing')} {plane.missing.join(', ')}
                </small>
              )}
            </div>
          </li>
        ))}
      </ul>
      <p className="small-note">
        {t(
          'Each plane follows a row, column or diagonal. Filled squares show digits present in the birth date. Repeated digits count once.',
          'हर प्लेन एक पंक्ति, स्तंभ या विकर्ण है। भरे हुए खाने जन्म तिथि में मौजूद अंक दिखाते हैं। हर अंक केवल एक बार गिना जाता है।',
        )}
      </p>
    </section>
  )
}
