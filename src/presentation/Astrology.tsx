import { useMemo, useState } from 'react'
import { ChevronDown, ChevronRight, CircleHelp, Maximize2, TriangleAlert } from 'lucide-react'
import type { Client } from '../core/birth'
import {
  aspects,
  chart,
  formatAngle,
  kendraYogas,
  kundli,
  lords,
  rashis,
  signDignities,
  signTraits,
  type ChartType,
  type Kundli,
  type Placement,
} from '../core/kundli'
import { type Period } from '../core/dasha'
import { glyphs, type Lang } from '../data/terms'
import { GrahaIcon, Highlights } from './Artwork'
import { Chart } from './Chart'
import { NatalDetails } from './NatalDetails'
import { AstrologyPredictions } from './Predictions'
import { Modal } from './Modal'

const inPeriod = (p: Period, now: number) => p.start <= now && now < p.end

function Dasha({ k, lang, zone, now }: { k: Kundli; lang: Lang; zone: string; now: number }) {
  const { t, locale } = lang
  const formatter = new Intl.DateTimeFormat(locale, {
    timeZone: zone,
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  })
  function range(p: Period) {
    return (
      <>
        <span>{t(p.lord)}</span>
        <span className="now">
          {inPeriod(p, now) && <small className="tag">{t('Current', 'वर्तमान')}</small>}
        </span>
        <span>{formatter.format(p.start)}</span>
        <span>{formatter.format(p.end)}</span>
      </>
    )
  }
  return (
    <section className="panel dashas">
      <div className="section-heading">
        <h2>{t('Vimshottari Dasha', 'विंशोत्तरी दशा')}</h2>
      </div>
      <div className="period header-row">
        <span>{t('Mahadasha', 'महादशा')}</span>
        <span />
        {t('Starts', 'आरम्भ')}
        <span>{t('Ends', 'समाप्ति')}</span>
      </div>
      {k.periods.map((p) => (
        <details key={p.start}>
          <summary className={'period' + (inPeriod(p, now) ? ' current' : '')}>
            <ChevronRight />
            {range(p)}
          </summary>
          <div className="subperiods">
            <strong>{t('Antardasha', 'अन्तर्दशा')}</strong>
            {p.children.map((s) => (
              <div key={s.start} className="period">
                {range(s)}
              </div>
            ))}
          </div>
        </details>
      ))}
      <p className="small-note">
        {t(
          'Dates are approximate, shown from birth in the local birth time zone.',
          'अनुमानित तिथियाँ जन्म से, जन्म स्थान के समय में।',
        )}{' '}
        <span className="interactive-tip">
          {t('Expand a row for Antardasha.', 'अन्तर्दशा के लिए पंक्ति खोलें।')}
        </span>
      </p>
    </section>
  )
}

function Panchang({ k, lang }: { k: Kundli; lang: Lang }) {
  const { t } = lang
  const { paksha, tithi, yoga, karana } = k.panchang
  const moon = chart(k, 'D1')[2]
  const matches = kendraYogas(k)
  return (
    <section className="panel panchang">
      <div className="section-heading">
        <h2>{t('Birth Panchang', 'जन्म पंचांग')}</h2>
      </div>
      <dl className="facts">
        <div>
          <dt>{t('Tithi', 'तिथि')}</dt>
          <dd>
            {t(paksha)} {t(tithi)}
          </dd>
        </div>
        <div>
          <dt>{t('Vara', 'वार')}</dt>
          <dd>{k.vara ? t(k.vara) : t('Sunrise unavailable', 'सूर्योदय उपलब्ध नहीं')}</dd>
        </div>
        <div>
          <dt>{t('Nakshatra', 'नक्षत्र')}</dt>
          <dd>
            {t(moon.star)} · {t('Pada', 'चरण')} {moon.pada}
          </dd>
        </div>
        <div>
          <dt>{t('Yoga', 'योग')}</dt>
          <dd>{t(yoga)}</dd>
        </div>
        <div>
          <dt>{t('Karana', 'करण')}</dt>
          <dd>{t(karana)}</dd>
        </div>
      </dl>
      <h3>{t('Pancha Mahapurusha yogas', 'पंच महापुरुष योग')}</h3>
      {matches.length ? (
        matches.map((m) => (
          <p className="match" key={m.body}>
            <strong>{t(m.name)}</strong> · {t(m.body)} · {t(rashis[m.sign])} · {t('House', 'भाव')} {m.house}
          </p>
        ))
      ) : (
        <p className="small-note">{t('No matching placements.', 'कोई मेल नहीं मिला।')}</p>
      )}
      <p className="small-note">
        {t(
          'Checks Mars, Mercury, Jupiter, Venus and Saturn in an own or exaltation sign in houses 1, 4, 7 or 10.',
          'मंगल, बुध, गुरु, शुक्र और शनि की जाँच भाव 1, 4, 7 या 10 में स्वराशि या उच्च राशि के लिए होती है।',
        )}
      </p>
    </section>
  )
}

function Positions({
  rows,
  lang,
  active,
  select,
  type,
}: {
  rows: Placement[]
  lang: Lang
  active?: string
  select: (s?: string) => void
  type: ChartType
}) {
  const { t } = lang
  const p = rows.find((p) => p.body === active)
  const natal = type === 'D1' || type === 'Moon'
  return (
    <section className="panel positions">
      <div className="section-heading">
        <h2>{t('Planetary positions', 'ग्रह स्थिति')}</h2>
        <span className="retro-legend">
          <span className="retro">R</span>
          {t('Retrograde', 'वक्री')}
        </span>
      </div>
      <table>
        <thead>
          <tr>
            <th>{t('Planet', 'ग्रह')}</th>
            <th>{t('Sign', 'राशि')}</th>
            {natal ? (
              <>
                <th>{t('Degree', 'अंश')}</th>
                <th>
                  {t('Nakshatra', 'नक्षत्र')} <span>· {t('Pada', 'चरण')}</span>
                </th>
              </>
            ) : (
              <>
                <th>{t('Sign lord', 'राशि स्वामी')}</th>
                <th>{t('Aspects', 'दृष्टि')}</th>
              </>
            )}
            <th>{t('House', 'भाव')}</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr
              key={row.body}
              className={p === row ? 'selected' : ''}
              onClick={() => select(p === row ? undefined : row.body)}
            >
              <th scope="row">
                <button aria-pressed={p === row} title={t('Show placement details', 'ग्रह विवरण देखें')}>
                  <GrahaIcon body={row.body} />
                  {t(row.body)}
                  {row.retrograde && <sup className="retro">R</sup>}
                </button>
              </th>
              <td>{t(rashis[row.sign])}</td>
              {natal ? (
                <>
                  <td>{formatAngle(row.longitude % 30)}</td>
                  <td>
                    {t(row.star)} <span>· {row.pada}</span>
                  </td>
                </>
              ) : (
                <>
                  <td>{t(lords[row.sign])}</td>
                  <td>{aspects(row).join(', ') || '—'}</td>
                </>
              )}
              <td>{row.house}</td>
            </tr>
          ))}
        </tbody>
      </table>
      {p && (
        <div className="detail-row" role="status">
          <strong>{t(p.body)}</strong>
          <span>
            {t('Sign lord', 'राशि स्वामी')} · {t(lords[p.sign])}
          </span>
          <span>
            {t('Natal star lord', 'जन्म नक्षत्र स्वामी')} · {t(p.starLord)}
          </span>
          {natal && (
            <span>
              {[signTraits(p.sign).element, signTraits(p.sign).mode, ...signDignities(p)]
                .map((x) => t(x))
                .join(' · ')}
            </span>
          )}
          {p.body !== 'Lagna' && (
            <span>
              {t('Aspects houses', 'दृष्टि भाव')} · {aspects(p).join(', ')}
            </span>
          )}
        </div>
      )}
    </section>
  )
}

function nearBoundary(degree: number, span: number) {
  return Math.abs(degree - Math.round(degree / span) * span) < 0.02
}

export function Astrology({
  client,
  lang,
  predictions,
}: {
  client: Client
  lang: Lang
  predictions: boolean
}) {
  const { t } = lang
  const k = useMemo(() => kundli(client), [client])
  const [type, setType] = useState<ChartType>('D1')
  const [southern, setSouthern] = useState(false)
  const [active, select] = useState<string>()
  const [expand, setExpand] = useState(false)
  const [help, setHelp] = useState(false)
  const natal = chart(k, 'D1'),
    rows = chart(k, type)
  const [asc, , moon] = natal
  const now = Date.now()
  const maha = k.periods.find((p) => inPeriod(p, now))
  const labels = {
    D1: t('Lagna (D1)', 'लग्न (D1)'),
    D9: t('Navamsha (D9)', 'नवांश (D9)'),
    D10: t('Dashamsha (D10)', 'दशमांश (D10)'),
    Moon: t('Moon chart', 'चन्द्र कुंडली'),
  }
  const closeLabel = t('Close', 'बंद करें')
  const chartProps = { lang, rows, southern, active }
  const diagramName = t('Kundli', 'जन्म कुंडली')
  const boundaries = rows.filter((p) => nearBoundary(p.longitude, type === 'D10' ? 3 : 360 / 108))
  const summary = (
    <Highlights
      items={[
        { label: t('Ascendant', 'लग्न'), value: t(rashis[asc.sign]) },
        { label: t('Moon sign', 'चन्द्र राशि'), value: t(rashis[moon.sign]) },
        { label: t('Nakshatra', 'नक्षत्र'), value: t(moon.star) },
        {
          label: predictions ? t('Current Mahadasha', 'वर्तमान महादशा') : t('Mahadasha', 'महादशा'),
          value: maha ? t(maha.lord) : '—',
        },
      ]}
    />
  )

  if (predictions)
    return (
      <>
        {summary}
        <AstrologyPredictions key={k.instant.getTime()} lang={lang} k={k} zone={client.place!.zone} />
      </>
    )
  return (
    <>
      {summary}
      <div className="reports">
        <section className="panel chart-panel">
          <div className="section-heading">
            <h2>{diagramName}</h2>
            <div className="chart-tools">
              <div className="picker">
                <select
                  aria-label={t('Chart type', 'कुंडली का प्रकार')}
                  value={type}
                  onChange={(e) => setType(e.target.value as ChartType)}
                >
                  {Object.entries(labels).map(([key, label]) => (
                    <option key={key} value={key}>
                      {label}
                    </option>
                  ))}
                </select>
                <ChevronDown />
              </div>
              <button
                className="icon-btn"
                onClick={() => setExpand(true)}
                aria-label={t('Expand chart', 'बड़ी कुंडली')}
              >
                <Maximize2 size={18} />
              </button>
            </div>
          </div>
          <Chart {...chartProps} />
          <div className="chart-foot">
            <div className="segmented">
              <button aria-pressed={!southern} onClick={() => setSouthern(false)}>
                {t('North Indian', 'उत्तर भारतीय')}
              </button>
              <button aria-pressed={southern} onClick={() => setSouthern(true)}>
                {t('South Indian', 'दक्षिण भारतीय')}
              </button>
            </div>
            <button className="text-btn" onClick={() => setHelp(true)}>
              <CircleHelp size={16} />
              {t('Chart key', 'संकेत')}
            </button>
          </div>
          <p className="print-only">
            {labels[type]} · {southern ? t('South Indian', 'दक्षिण भारतीय') : t('North Indian', 'उत्तर भारतीय')}
          </p>
        </section>
        <Positions {...{ rows, lang, active, select, type }} />
      </div>
      {boundaries.length > 0 && (
        <p className="caution">
          <TriangleAlert size={17} />
          {t(
            'Verify placements within 0.02° of a sign or division boundary.',
            'राशि या अंश सीमा के 0.02° के भीतर की स्थिति जाँचें।',
          )}{' '}
          {boundaries.map((p) => t(p.body)).join(', ')}
        </p>
      )}
      <div className="reports lower">
        <Panchang k={k} lang={lang} />
        <Dasha k={k} lang={lang} zone={client.place!.zone} now={now} />
      </div>
      <div className="settings">
        <p>
          {t('Approximate Lahiri ayanamsa', 'अनुमानित लाहिड़ी अयनांश')} {formatAngle(k.ayanamsa)} ·{' '}
          {t('Whole signs', 'पूर्ण राशि भाव')} · {t('Mean Rahu and Ketu', 'माध्य राहु और केतु')} ·{' '}
          {t('365.25-day Dasha year', '365.25 दिन का दशा वर्ष')}
        </p>
        <p>
          {client.place!.zone} (UTC{k.offset}) · {client.place!.latitude}°, {client.place!.longitude}° ·{' '}
          {t(
            'Verify sensitive placements and period dates before advising clients.',
            'परामर्श से पहले संवेदनशील स्थितियों और दशा तिथियों की पुष्टि करें।',
          )}
        </p>
      </div>
      <NatalDetails key={k.instant.getTime()} client={client} rows={natal} lang={lang} />
      {expand && (
        <Modal title={labels[type]} closeLabel={closeLabel} wide onClose={() => setExpand(false)}>
          <Chart {...chartProps} />
        </Modal>
      )}
      {help && (
        <Modal title={t('Chart key', 'संकेत')} closeLabel={closeLabel} onClose={() => setHelp(false)}>
          <p>
            {t(
              'Numbers identify signs, from 1 for Aries through 12 for Pisces. R means retrograde. Select a planet in the table to highlight its house.',
              'संख्या राशियों की है, मेष 1 से मीन 12 तक। R वक्री का संकेत है। भाव देखने के लिए तालिका में ग्रह चुनें।',
            )}
          </p>
          <p>
            {southern
              ? t(
                  'Signs run clockwise from Aries. Look for Asc to find the ascendant.',
                  'मेष से राशियाँ घड़ी की दिशा में हैं। ल से लग्न पहचानें।',
                )
              : t(
                  'House 1 is at the top centre. Count houses counterclockwise.',
                  'पहला भाव ऊपर बीच में है। भाव वामावर्त गिनें।',
                )}
          </p>
          <div className="key-list">
            {rows.map((p) => (
              <div key={p.body}>
                <GrahaIcon body={p.body} />
                <b>{glyphs[p.body][lang.hi ? 1 : 0]}</b>
                {t(p.body)}
              </div>
            ))}
          </div>
          <p className="small-note">
            {t(
              'This reading uses 5th, 7th and 9th aspects for the lunar nodes. Degrees and Nakshatras always refer to birth longitudes.',
              'राहु और केतु की दृष्टि 5, 7 और 9 मानी गई है। अंश और नक्षत्र जन्म के हैं।',
            )}
          </p>
        </Modal>
      )}
    </>
  )
}
