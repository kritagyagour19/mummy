import { useState } from 'react'
import { ChevronDown } from 'lucide-react'
import type { Client } from '../core/birth'
import { numerology, numberLords } from '../core/numbers'
import type { Lang } from '../data/terms'
import { NumberPredictions } from './Predictions'
import { GridPlanes } from './GridPlanes'
import { GrahaIcon, Highlights } from './Artwork'

export function Numerology({
  client,
  lang,
  predictions,
}: {
  client: Client
  lang: Lang
  predictions: boolean
}) {
  const { t, locale } = lang
  const [period, setPeriod] = useState(() => {
    const today = new Date()
    return { year: today.getFullYear(), month: today.getMonth() + 1 }
  })
  const n = numerology(client.date, client.name, period)
  const months = Array.from({ length: 12 }, (_, i) =>
    new Date(2000, i, 1).toLocaleString(locale, { month: 'long' }),
  )
  const birth = t('Moolank', 'मूलांक')
  const destiny = t('Bhagyank', 'भाग्यांक')
  const year = t('Personal year', 'व्यक्तिगत वर्ष')
  const month = t('Personal month', 'व्यक्तिगत माह')
  const rows = [
    { label: birth, calc: n.birth, source: t('Birth day', 'जन्म का दिन') },
    { label: destiny, calc: n.destiny, source: t('Full date of birth', 'पूरी जन्म तिथि') },
    { label: t('Name number', 'नामांक'), calc: n.name, source: t('Chaldean', 'कैल्डियन') },
    { label: year, calc: n.year, source: t('Birth day and month', 'जन्म दिन व माह') + ' + ' + period.year },
    { label: month, calc: n.month, source: t('Birth day', 'जन्म का दिन') + ' + ' + months[period.month - 1] },
    {
      label: t('Year ending', 'वर्ष के अंतिम अंक'),
      calc: n.yearEnd,
      source: t('Last two digits of birth year', 'जन्म वर्ष के अंतिम दो अंक'),
    },
  ]
  const picker = (
    <div className="period-picker">
      <div className="picker">
        <select
          value={period.month}
          aria-label={t('Target month', 'माह चुनें')}
          onChange={(e) => setPeriod({ ...period, month: +e.target.value })}
        >
          {months.map((name, i) => (
            <option key={name} value={i + 1}>
              {name}
            </option>
          ))}
        </select>
        <ChevronDown />
      </div>
      <div className="picker">
        <select
          value={period.year}
          aria-label={t('Target year', 'वर्ष चुनें')}
          onChange={(e) => setPeriod({ ...period, year: +e.target.value })}
        >
          {Array.from({ length: 300 }, (_, i) => (
            <option key={i} value={1900 + i}>
              {1900 + i}
            </option>
          ))}
        </select>
        <ChevronDown />
      </div>
    </div>
  )
  const summary = (
    <Highlights
      items={[rows[0], rows[1], rows[3], rows[4]].map(({ label, calc }) => ({
        label,
        value: calc!.value + ' · ' + t(numberLords[calc!.value - 1]),
      }))}
    />
  )

  if (predictions)
    return (
      <>
        {summary}
        <NumberPredictions n={n} lang={lang} date={client.date} period={period} controls={picker} />
      </>
    )
  return (
    <>
      {summary}
      <div className="reports numbers">
        <section className="panel">
          <div className="section-heading">
            <h2>{t('Indian numerology grid', 'भारतीय अंक कुंडली')}</h2>
          </div>
          <div className="digit-grid">
            {n.cells.map(({ number, count, lord }) => (
              <div key={number} className={count > 1 ? 'repeat' : !count ? 'absent' : ''}>
                <span className="digit-lord">
                  <GrahaIcon body={lord} />
                  {t(lord)}
                </span>
                <strong>{String(number).repeat(count || 1)}</strong>
                <small>
                  {!count
                    ? t('Missing', 'अनुपस्थित')
                    : count > 1
                      ? count + ' ' + t('times', 'बार')
                      : t('Once', 'एक बार')}
                </small>
              </div>
            ))}
          </div>
          <dl className="facts">
            <div>
              <dt>{t('Missing digits', 'अनुपस्थित अंक')}</dt>
              <dd>{n.missing.join(', ') || '—'}</dd>
            </div>
            <div>
              <dt>{t('Repeated digits', 'दोहराए अंक')}</dt>
              <dd>{n.repeated.join(', ') || '—'}</dd>
            </div>
          </dl>
          <p className="small-note">
            {t(
              'The grid counts digits 1 to 9 in the birth date. It excludes zeros and calculated numbers.',
              'कुंडली में केवल जन्म तिथि के 1 से 9 तक के अंक गिने जाते हैं। शून्य और गणना से आए अंक शामिल नहीं हैं।',
            )}
          </p>
        </section>
        <section className="panel calculations">
          <div className="section-heading">
            <h2>{t('Calculations', 'गणना')}</h2>
            {picker}
            <span className="print-only">
              {months[period.month - 1]} {period.year}
            </span>
          </div>
          {rows.map(({ label, source, calc }) => (
            <div className="calculation" key={label}>
              <div>
                <h3>
                  {label} <small>{source}</small>
                </h3>
                <p>
                  {calc
                    ? calc.steps.join(' → ')
                    : t('Use a Latin spelling to calculate this value.', 'इस गणना के लिए नाम अंग्रेज़ी में भरें।')}
                </p>
              </div>
              <b>{calc?.value ?? '—'}</b>
            </div>
          ))}
        </section>
      </div>
      <GridPlanes planes={n.planes} lang={lang} />
      <div className="settings">
        <p>
          {t(
            'Personal month uses the day of birth and the selected month. Name values use the letters as entered, including initials.',
            'व्यक्तिगत माह में जन्म का दिन और चुना हुआ माह जुड़ता है। नामांक दिए गए अक्षरों से निकलता है।',
          )}
        </p>
      </div>
    </>
  )
}
