import { fields as cells, gridFor, fieldAt, percent, type Coverage } from '../core/coverage'
import { SamplePlan } from './VastuDial'
import { FieldOverlay, pointsFor } from './FieldOverlay'
import { centreNotes, gridDescription } from './RoomCoverage'
import { PlotPreview } from './PlotPreview'
import { useState, type ReactNode } from 'react'
import { officeAdvice, fieldValues, siteAdvice, gateAdvice, type Site, type Advice } from '../core/site'
import { alternatives, type Property, type Inspection } from '../core/vastu'
import { changes, corners, observations, shapes, type Observation } from '../data/site'
import { gateRatings, conditionalGates, isIndustrial, slopes } from '../data/industry'
import { entries } from '../data/vastu'
import type { Lang } from '../data/terms'
import { Status, explanation, readingName } from './VastuReport'
import './site.css'

type Props = {
  plan: Property
  image?: string
  areas: (Coverage | undefined)[]
  field: string
  chooseField: (id: string) => void
  site: Site
  lang: Lang
  checks: Inspection[]
  change: (site: Site) => void
}

function Row({ item, lang }: { item: Advice; lang: Lang }) {
  return (
    <article className="site-row">
      <div className="vs-reading-title">
        <strong>{item.title}</strong>
        <Status lang={lang} status={item.status} />
      </div>
      <p>{item.detail}</p>
      <small>{item.source}</small>
    </article>
  )
}

function Fields({
  plan,
  image,
  areas,
  field: id,
  chooseField: select,
  site,
  lang,
  checks,
  change,
  items,
}: Props & { items: Advice[] }) {
  const { t } = lang
  const [onPlan, show] = useState(false)
  const box = { x: 0, y: 0, width: 1000, height: 1000 / plan.aspect }
  const hasPlan = plan.plan === 'illustration' || !!plan.layout || !!image || areas.some(Boolean)
  const grid = gridFor(plan)
  const hits = checks.flatMap((c, i) => {
    const share = areas[i]?.fields.find((f) => f.code === id)
    if (share) return [readingName(c, lang) + ' · ' + percent(share)]
    const at = c.room.at
    return !areas[i] && at && typeof at !== 'number' && fieldAt(at, grid) === id
      ? [readingName(c, lang) + ' · ' + t('Point', 'बिंदु')]
      : []
  })
  const field = cells.find((d) => d.id === id)!
  const results = items.filter(
    (i) => i.key === id || i.key.startsWith(id + '-') || (id === 'BR' && i.key.startsWith('br-')),
  )
  const values = fieldValues(site.fields?.[id])
  const points = checks.filter((c) => c.result && field.sectors.includes(c.result.entry.code))
  function record(next: Observation[]) {
    const fields = { ...site.fields }
    if (next.length) fields[id] = next.length === 1 ? next[0] : next
    else delete fields[id]
    change({ ...site, fields })
  }
  const names = (values: Observation[]) => values.map((v) => t(...observations[v])).join(' · ')
  return (
    <div className="vs-workspace">
      <section className="panel">
        <div className="vs-heading">
          <h2>{t('81-pada mandala', '81 पद मंडल')}</h2>
          <span>{Object.keys(site.fields ?? {}).length} / 45</span>
        </div>
        {hasPlan && (
          <div className="jy-board-switch">
            <button aria-pressed={!onPlan} onClick={() => show(false)}>
              {t('Mandala', 'मंडल')}
            </button>
            <button aria-pressed={onPlan} onClick={() => show(true)}>
              {t('On floor plan', 'नक्शे पर')}
            </button>
          </div>
        )}
        {onPlan && hasPlan ? (
          <div className="jy-board">
            <svg
              viewBox={'0 0 ' + box.width + ' ' + box.height}
              aria-label={t('Devta fields on the floor plan', 'नक्शे पर देवता पद')}
            >
              {image ? (
                <image href={image} {...box} preserveAspectRatio="none" />
              ) : plan.plan === 'illustration' ? (
                <SamplePlan box={box} />
              ) : (
                <rect {...box} fill="#fffefa" />
              )}
              {plan.rooms.map(
                (r, i) =>
                  r.outline && (
                    <polygon
                      key={i}
                      points={pointsFor(r.outline, box)}
                      fill="none"
                      stroke="#4a3850"
                      strokeWidth={Math.min(box.width, box.height) * 0.004}
                    />
                  ),
              )}
              <FieldOverlay plan={plan} box={box} lang={lang} active={id} choose={select} />
            </svg>
            <p>
              {gridDescription(plan, lang)} · {t('North', 'उत्तर')} {Number(plan.north.toFixed(2))}°
            </p>
          </div>
        ) : (
          <div className="site-mandala">
            <div>↑ {t('North', 'उत्तर')}</div>
            <div className="site-board">
              {cells.map((d) => (
                <button
                  key={d.id}
                  style={{ gridArea: d.area }}
                  data-inner={d.sectors.length !== 1}
                  data-recorded={!!site.fields?.[d.id]}
                  aria-pressed={d.id === id}
                  title={t(...d.name)}
                  aria-label={
                    d.id + ' · ' + t(...d.name) + (site.fields?.[d.id] ? ' · ' + t('Recorded', 'दर्ज') : '')
                  }
                  onClick={() => select(d.id)}
                >
                  {d.id === 'BR' ? t(...d.name) : d.id}
                </button>
              ))}
            </div>
            <p>
              {t('Select a field. A dot marks a recorded observation.', 'पद चुनें। बिंदु दर्ज अवलोकन दिखाता है।')}
            </p>
          </div>
        )}
      </section>
      <section className="panel">
        <div className="vs-heading">
          <h2>{t(...field.name)}</h2>
          <span>{t(...field.theme)}</span>
        </div>
        <div className="editor site-edit">
          <label>
            {t('Devta field', 'देवता पद')}
            <select value={id} onChange={(e) => select(e.target.value)}>
              {cells.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.id} · {t(...d.name)}
                </option>
              ))}
            </select>
          </label>
          {hasPlan && (
            <p className="jy-hits">
              <b>{t('Share of each room in this field', 'इस पद में हर कमरे का हिस्सा')}</b>
              {hits.length
                ? hits.map((hit, i) => <strong key={i}>{hit}</strong>)
                : ' · ' + t('No room or point recorded', 'कमरा या बिंदु दर्ज नहीं है')}
            </p>
          )}
          {field.sectors.length > 0 && (
            <p>
              {t('Related sectors · direction only', 'संबंधित पद · केवल दिशा')} · {field.sectors.join(' · ')}
              {points.map((c, i) => (
                <strong key={i}>
                  {readingName(c, lang)} · {c.result!.entry.code}
                </strong>
              ))}
            </p>
          )}
          <p>
            {t(
              'Confirm the field on the plan. A bearing alone cannot determine depth.',
              'नक्शे पर पद की पुष्टि करें। केवल डिग्री से केंद्र की दूरी तय नहीं होती।',
            )}
          </p>
          {field.supports.length > 0 && (
            <p>
              <b>{t('Preferred', 'अनुकूल')}</b> · {names(field.supports)}
            </p>
          )}
          {field.avoids.length > 0 ? (
            <p>
              <b>{t('Review', 'समीक्षा करें')}</b> · {names(field.avoids)}
            </p>
          ) : (
            <p>
              {t('The sheet gives a theme only for this field.', 'इस पद के लिए तालिका में केवल विषय दिया है।')}
            </p>
          )}
          <label>
            {t('Observed here', 'यहाँ क्या है')}
            <select
              value=""
              onChange={(e) => {
                if (e.target.value) record([...values, e.target.value as Observation])
              }}
            >
              <option value="">
                {values.length ? t('Add observation', 'अवलोकन जोड़ें') : t('Not checked', 'जाँच बाकी')}
              </option>
              {Object.entries(observations).map(([k, v]) => (
                <option
                  key={k}
                  value={k}
                  disabled={
                    values.includes(k as Observation) ||
                    values.includes('open') ||
                    (k === 'open' && values.length > 0) ||
                    (k === 'cut' && values.includes('extension')) ||
                    (k === 'extension' && values.includes('cut'))
                  }
                >
                  {t(...v)}
                </option>
              ))}
            </select>
          </label>
          {values.length > 0 && (
            <div className="site-observations">
              {values.map((v) => (
                <button
                  key={v}
                  aria-label={t('Remove ', 'हटाएँ ') + t(...observations[v])}
                  onClick={() => record(values.filter((x) => x !== v))}
                >
                  {t(...observations[v])} <span aria-hidden="true">×</span>
                </button>
              ))}
            </div>
          )}
        </div>
        {results.map((item) => (
          <Row key={item.key} item={item} lang={lang} />
        ))}
      </section>
    </div>
  )
}

function Plot({ site, lang, change, items }: Props & { items: Advice[] }) {
  const { t } = lang
  return (
    <div className="vs-workspace">
      <section className="panel">
        <div className="vs-heading">
          <h2>{t('Plot outline', 'भूखंड का आकार')}</h2>
        </div>
        <div className="editor site-edit">
          <label>
            {t('Base shape', 'मूल आकार')}
            <select
              value={site.shape ?? ''}
              onChange={(e) => change({ ...site, shape: (e.target.value || undefined) as Site['shape'] })}
            >
              <option value="">{t('Choose a shape', 'आकार चुनें')}</option>
              {Object.entries(shapes).map(([k, v]) => (
                <option key={k} value={k}>
                  {t(...v)}
                </option>
              ))}
            </select>
          </label>
          <p>
            {t(
              'Use the surveyed boundary with north at the top. Compare each corner with the base shape.',
              'सर्वेक्षण की सीमा में उत्तर ऊपर रखें। हर कोने की मूल आकार से तुलना करें।',
            )}
          </p>
          <div className="split">
            {corners.map((c) => (
              <label key={c}>
                {c}
                <select
                  value={site.corners?.[c] ?? ''}
                  onChange={(e) => {
                    const next = { ...site.corners }
                    if (e.target.value) next[c] = e.target.value as keyof typeof changes
                    else delete next[c]
                    change({ ...site, corners: next })
                  }}
                >
                  <option value="">{t('Unchecked', 'जाँच बाकी')}</option>
                  {Object.entries(changes).map(([k, v]) => (
                    <option key={k} value={k}>
                      {t(...v)}
                    </option>
                  ))}
                </select>
              </label>
            ))}
          </div>
          {site.industrial && (
            <label className="check">
              <input
                type="checkbox"
                checked={!!site.westCut}
                onChange={(e) => change({ ...site, westCut: e.target.checked })}
              />
              {t('Cut along the west side', 'पश्चिमी सीमा पर कटाव')}
            </label>
          )}
        </div>
      </section>
      <section className="panel">
        <div className="vs-heading">
          <h2>{t('Cuts and extensions', 'कटाव और विस्तार')}</h2>
        </div>
        <PlotPreview site={site} lang={lang} />
        <div className="site-corners">
          {corners.map((c) => {
            const v = site.corners?.[c]
            return (
              <div key={c} data-change={v}>
                {c}
                <small>{v ? t(...changes[v]) : '—'}</small>
              </div>
            )
          })}
        </div>
        {items
          .filter((i) => i.key === 'shape' || i.key === 'westCut' || corners.some((c) => c === i.key))
          .map((i) => (
            <Row key={i.key} item={i} lang={lang} />
          ))}
      </section>
    </div>
  )
}

function Industry({ site, lang, checks, change, items }: Props & { items: Advice[] }) {
  const { t } = lang
  const gate = site.gate ?? []
  const slope = items.find((i) => i.key === 'slope')
  const mid = checks[0].result?.code
  return (
    <div className="vs-workspace">
      <section className="panel">
        <div className="vs-heading">
          <h2>{t('Industrial Vastu', 'औद्योगिक वास्तु')}</h2>
        </div>
        <div className="editor site-edit">
          <label className="check">
            <input
              type="checkbox"
              checked={!!site.industrial}
              onChange={(e) => change({ ...site, industrial: e.target.checked })}
            />
            {t('Use industrial rules for this property', 'इस संपत्ति के लिए औद्योगिक नियम लगाएँ')}
          </label>
          <p>
            {t(
              'Use Layout to mark the gate midpoint and add work areas, from raw materials to dispatch. Existing points stay in place. Reclassify rooms using Edit bearing.',
              'नक्शे पर द्वार का मध्य और कच्चे माल से प्रेषण तक कार्यस्थल जोड़ें। पुराने बिंदु बने रहेंगे। डिग्री बदलें से उपयोग बदलें।',
            )}
          </p>
          {site.industrial && (
            <>
              <label>
                {t('Slope · high to low', 'ढलान · ऊँचाई से निचाई')}
                <select
                  value={site.slope ?? ''}
                  onChange={(e) => change({ ...site, slope: e.target.value || undefined })}
                >
                  <option value="">{t('Not checked', 'जाँच बाकी')}</option>
                  {slopes.map((v) => (
                    <option key={v}>{v}</option>
                  ))}
                </select>
              </label>
              <p>
                {t(
                  'Check the base shape, cuts and extensions in Plot.',
                  'भूखंड में मूल आकार, कटाव और विस्तार जाँचें।',
                )}
              </p>
            </>
          )}
        </div>
        {slope && <Row item={slope} lang={lang} />}
      </section>
      <section className="panel">
        <div className="vs-heading">
          <h2>{t('Gate span', 'द्वार का फैलाव')}</h2>
          {mid && (
            <span>
              {t('Midpoint', 'मध्य')} · {mid}
            </span>
          )}
        </div>
        {site.industrial && (
          <>
            <div className="editor site-edit">
              <p>
                {t('Select all adjacent sectors covered by the same gate.', 'एक ही द्वार के सभी सटे हुए पद चुनें।')}
              </p>
              <div className="site-gate">
                {entries.map(({ code }) => (
                  <button
                    key={code}
                    aria-pressed={gate.includes(code)}
                    onClick={() =>
                      change({
                        ...site,
                        gate: gate.includes(code) ? gate.filter((x) => x !== code) : [...gate, code],
                      })
                    }
                  >
                    {code}
                  </button>
                ))}
              </div>
            </div>
            <Row item={gateAdvice(site, mid, lang)} lang={lang} />
          </>
        )}
        <div className="editor site-edit">
          <details>
            <summary>{t('Gate combinations in the lesson', 'पाठ में दिए द्वार संयोजन')}</summary>
            {Object.entries(gateRatings).map(([k, v]) => (
              <p key={k}>
                {k} · {t(...v)}
              </p>
            ))}
            {Object.entries(conditionalGates).map(([k, v]) => (
              <p key={k}>
                {k} · {t('Verify', 'जाँचें')} {v}
              </p>
            ))}
          </details>
        </div>
      </section>
    </div>
  )
}

export function VastuStudy({ children, ...props }: Props & { children: ReactNode }) {
  const { lang, site, checks } = props
  const { t } = lang
  const [tab, open] = useState(0)
  const tabs = [
    t('Layout', 'नक्शा'),
    t('45 Devtas', '45 देवता'),
    t('Plot', 'भूखंड'),
    t('Industrial', 'औद्योगिक'),
    t('Recommendations', 'सुझाव'),
  ]
  const items = siteAdvice(site, lang, checks[0].result?.code)
  const central = centreNotes(props.plan, checks, props.areas, lang)
  const all = [...items, ...central]
  for (const [i, c] of checks.entries()) {
    if (site.industrial) {
      for (const row of officeAdvice(c.room, lang, i + 1)) {
        all.push({ ...row, title: readingName(c, lang) + ' · ' + row.title })
      }
    }
    if (c.gate || (!c.result && !c.incompatible)) continue
    const { result: r, room } = c
    const status = r?.verdict ?? 'unknown'
    let detail = explanation(c, lang)
    if (site.industrial && room.use === 'accounts' && site.corners?.NE === 'cut') {
      detail +=
        ' ' +
        t(
          'A northeast cut was recorded. Review it with the accounts layout.',
          'ईशान में कटाव दर्ज है। लेखा कार्यालय के साथ इसकी समीक्षा करें।',
        )
    }
    if (!c.incompatible && !isIndustrial(room.use) && status !== 'match') {
      const options = alternatives(room.use)
      if (options.length) detail += ' ' + t('Compare', 'तुलना करें') + ' · ' + options.join(', ')
    }
    if (r?.boundary || r?.nearBoundary)
      detail += ' ' + t('Recheck the boundary with ', 'सीमा फिर जाँचें ') + r.adjacent
    all.push({
      key: 'point' + i,
      title: readingName(c, lang) + (r ? ' · ' + r.code : ''),
      status,
      detail,
      source: t('Layout point ', 'नक्शे का बिंदु ') + (i + 1),
    })
  }
  const order = { review: 0, mixed: 1, unknown: 2, match: 3 }
  all.sort((a, b) => order[a.status] - order[b.status])
  return (
    <>
      <div className="reading-topics vs-screen site-tabs">
        {tabs.map((s, i) => (
          <button key={i} aria-pressed={tab === i} onClick={() => open(i)}>
            {s}
          </button>
        ))}
      </div>
      <div className={tab === 0 ? '' : 'site-hidden'}>{children}</div>
      <div className="vs-screen">
        {tab === 1 && <Fields {...props} items={[...items, ...central]} />}
        {tab === 2 && <Plot {...props} items={items} />}
        {tab === 3 && <Industry {...props} items={items} />}
      </div>
      <section
        className={
          'panel site-summary ' +
          (tab === 4 ? '' : 'site-hidden') +
          (items.length || central.length || site.industrial || tab === 4 ? '' : ' vs-screen')
        }
      >
        <div className="vs-heading">
          <h2>{tabs[4]}</h2>
          <span>{site.industrial ? t('Industrial', 'औद्योगिक') : t('Residential', 'आवासीय')}</span>
        </div>
        <PlotPreview site={site} lang={lang} />
        {!all.length && (
          <p className="site-row">
            {t(
              'Mark a location, record a field or enter the plot shape to begin.',
              'स्थान, देवता पद या भूखंड का आकार दर्ज करें।',
            )}
          </p>
        )}
        {all.map((item) => (
          <Row key={item.key} item={item} lang={lang} />
        ))}
      </section>
    </>
  )
}
