import { useState } from 'react'
import { ChevronDown, TriangleAlert } from 'lucide-react'
import type { Client } from '../core/birth'
import { formatAngle, rashis, stars, type Placement } from '../core/kundli'
import { baladi, navatara } from '../core/natal'
import type { Lang } from '../data/terms'
import { GrahaIcon } from './Artwork'

function PlanetStages({ lang, rows }: { lang: Lang; rows: Placement[] }) {
  const { t } = lang
  const planets = rows.map(baladi).filter((p) => p !== null)
  const borderline = planets.filter((p) => p.nearBoundary)
  return (
    <section className="panel stages">
      <div className="section-heading">
        <h2 id="stage-heading">{t('Baladi Avastha', 'बाल्यादि अवस्था')}</h2>
        <span className="tag">D1</span>
      </div>
      <table aria-labelledby="stage-heading">
        <thead>
          <tr>
            <th>{t('Planet', 'ग्रह')}</th>
            <th>{t('Sign', 'राशि')}</th>
            <th>{t('Degree', 'अंश')}</th>
            <th>{t('Stage', 'अवस्था')}</th>
          </tr>
        </thead>
        <tbody>
          {planets.map((p) => (
            <tr key={p.body}>
              <th scope="row">
                <span className="body-label">
                  <GrahaIcon body={p.body} />
                  {t(p.body)}
                </span>
              </th>
              <td>{t(rashis[p.sign])}</td>
              <td>{formatAngle(p.degree)}</td>
              <td>
                <strong>{t(p.stage)}</strong>
                <small>
                  {p.start}°–{p.end}°
                </small>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      {borderline.length > 0 && (
        <p className="caution">
          <TriangleAlert size={16} />
          {t('Within 0.02° of a stage boundary', 'अवस्था की सीमा से 0.02° के भीतर')} ·{' '}
          {borderline.map((p) => t(p.body)).join(', ')}
        </p>
      )}
      <p className="small-note">
        {t(
          'Each sign has five 6° stages. They run from Bala to Mrita in odd signs and in reverse in even signs.',
          'हर राशि में 6° की पाँच अवस्थाएँ हैं। विषम राशि में क्रम बाल से मृत तक है और सम राशि में उलटा।',
        )}
      </p>
    </section>
  )
}

function StarGroups({ lang, moon }: { lang: Lang; moon: Placement }) {
  const { t } = lang
  const [target, setTarget] = useState(moon.star)
  const groups = navatara(moon.longitude)
  const group = groups.find((g) => g.members.some((m) => m.star === target))!
  return (
    <section className="panel star-groups">
      <div className="section-heading">
        <h2 id="tara-heading">{t('Navatara Chakra', 'नवतारा चक्र')}</h2>
        <div className="picker">
          <select
            aria-label={t('Find a Nakshatra', 'नक्षत्र खोजें')}
            value={target}
            onChange={(e) => setTarget(e.target.value)}
          >
            {stars.map((star) => (
              <option key={star} value={star}>
                {t(star)}
              </option>
            ))}
          </select>
          <ChevronDown />
        </div>
      </div>
      <div className="tara-summary" role="status">
        <span>
          {t('Birth star', 'जन्म नक्षत्र')} · <b>{t(moon.star)}</b>
        </span>
        <span>
          {t(target)} → <b>{t(group.tara)}</b>
        </span>
      </div>
      <table aria-labelledby="tara-heading">
        <thead>
          <tr>
            <th>{t('Tara', 'तारा')}</th>
            <th>1–9</th>
            <th>10–18</th>
            <th>19–27</th>
          </tr>
        </thead>
        <tbody>
          {groups.map((g) => (
            <tr key={g.tara} className={g === group ? 'selected' : ''}>
              <th scope="row">{t(g.tara)}</th>
              {g.members.map((m) => (
                <td key={m.count}>
                  <button type="button" aria-pressed={target === m.star} onClick={() => setTarget(m.star)}>
                    {t(m.star)}
                  </button>
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
      <p className="small-note">
        {t(
          'Count from the birth star as 1. Each Tara repeats after nine stars.',
          'जन्म नक्षत्र को 1 मानकर गिनें। हर नौ नक्षत्रों के बाद वही तारा दोहराता है।',
        )}
      </p>
    </section>
  )
}

export function NatalDetails({ client, lang, rows }: { client: Client; lang: Lang; rows: Placement[] }) {
  const { t, dateLabel, timeLabel } = lang
  const [include, setInclude] = useState(false)
  const moon = rows[2]
  return (
    <div className={'natal-details' + (include ? ' include-details' : '')}>
      <label className="print-choice">
        <input type="checkbox" checked={include} onChange={(e) => setInclude(e.target.checked)} />
        {t(
          'Print Baladi Avastha and Navatara on a second page',
          'बाल्यादि अवस्था और नवतारा दूसरे पृष्ठ पर प्रिंट करें',
        )}
      </label>
      <div className="print-only">
        <h2>{client.name}</h2>
        {dateLabel(client.date)} · {timeLabel(client.time!)} · {client.place!.name}
      </div>
      <div className="reports">
        <PlanetStages rows={rows} lang={lang} />
        <StarGroups key={moon.star} moon={moon} lang={lang} />
      </div>
    </div>
  )
}
