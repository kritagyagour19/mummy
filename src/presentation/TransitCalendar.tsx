import { useMemo, useState } from 'react'
import { ChevronDown, CircleDot, Moon, Orbit, Sun, Layers } from 'lucide-react'
import type { Kundli } from '../core/kundli'
import type { DashaWindow } from '../core/forecast'
import { transitTargets, transitSchedule, type Span } from '../core/transits'
import type { Lang } from '../data/terms'

type Props = { k: Kundli; period: DashaWindow; zone: string; lang: Lang; show: boolean }
const symbols = { Jupiter: CircleDot, Sun, Moon, Saturn: Orbit, overlap: Layers }

export function TransitCalendar({ k, period, zone, lang, show }: Props) {
  const { t, locale } = lang
  const [focus, setFocus] = useState('sign')
  const targets = transitTargets(k, period.lord)
  const target = targets.find((b) => b.id === focus)!
  const { start, end } = period
  const { count, index } = target
  const relationship = focus !== 'sign' && focus !== 'star'
  const { individual, simultaneous } = useMemo(
    () => transitSchedule({ start, end }, { count, index }, relationship),
    [start, end, count, index, relationship],
  )
  const rows = [...individual, { body: 'overlap' as const, windows: simultaneous }]
  const headings: Record<string, string> = {
    sign: t('Ruler’s sign', 'दशा स्वामी की राशि'),
    star: t('Ruler’s Nakshatra', 'दशा स्वामी का नक्षत्र'),
    house5: t('5th house', 'पंचम भाव'),
    lord5: t('5th lord’s sign', 'पंचमेश की राशि'),
    house9: t('9th house', 'नवम भाव'),
    lord9: t('9th lord’s sign', 'नवमेश की राशि'),
  }
  const topic = relationship
    ? focus.endsWith('5')
      ? t('Affection', 'प्रेम')
      : t('Commitment', 'प्रतिबद्धता')
    : t('Antardasha', 'अन्तर्दशा')
  const reference = [topic, headings[focus], target.body && t(target.body), t(target.name)]
    .filter(Boolean)
    .join(' · ')
  const date = new Intl.DateTimeFormat(locale, {
    timeZone: zone,
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  })
  const time = new Intl.DateTimeFormat(locale, {
    timeZone: zone,
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  })
  const stamp = (ms: number) => date.format(ms) + ' · ' + time.format(ms)
  const now = Date.now()
  const position = (ms: number) => ((ms - start) / (end - start)) * 100 + '%'
  return (
    <div className="transit-calendar">
      <div className="transit-header">
        <div>
          <h3>
            {t('Passages through ', 'गोचर · ')}
            {t(target.name)}
          </h3>
          <p>
            {t('Approximate local times', 'अनुमानित स्थानीय समय')} · {zone}
          </p>
        </div>
        <label className="transit-picker">
          {t('Natal reference', 'जन्म कुंडली का आधार')}
          <span className="picker">
            <select value={focus} onChange={(e) => setFocus(e.target.value)}>
              {(
                [
                  [t('Antardasha ruler', 'अन्तर्दशा स्वामी'), targets.slice(0, 2)],
                  [t('Relationships', 'रिश्ते'), targets.slice(2)],
                ] as const
              ).map(([name, choices]) => (
                <optgroup key={name} label={name}>
                  {choices.map((choice) => (
                    <option key={choice.id} value={choice.id}>
                      {headings[choice.id]} · {t(choice.name)}
                    </option>
                  ))}
                </optgroup>
              ))}
            </select>
            <ChevronDown />
          </span>
        </label>
        {!show && <span className="print-only">{headings[focus]}</span>}
      </div>
      <div className="insight-basis" hidden={!show}>
        D1 · {reference} ·{' '}
        {count === 27 ? t('27 equal Nakshatras', '27 समान नक्षत्र') : t('Whole signs', 'पूर्ण राशि')} ·{' '}
        {t('Lahiri', 'लाहिड़ी')}
      </div>
      <div className="transit-axis" aria-hidden="true">
        <span>{date.format(start)}</span>
        <span>{date.format((start + end) / 2)}</span>
        <span>{date.format(end)}</span>
      </div>
      {rows.map(({ body, windows }) => {
        const Icon = symbols[body]
        const overlap = body === 'overlap'
        const label = overlap
          ? relationship
            ? t('Both together', 'दोनों एक साथ')
            : t('All three together', 'तीनों एक साथ')
          : t(body)
        const next = windows.find((w) => w.end > now) ?? windows[windows.length - 1]
        const status =
          next && next.start <= now
            ? next.end > now
              ? t('Active', 'अभी जारी')
              : t('Last', 'अंतिम')
            : t('Next', 'अगला')
        return (
          <section className="transit-row" data-body={body} key={focus + start + body} aria-label={label}>
            <h4>
              <Icon size={18} />
              {label}
            </h4>
            <div className="transit-track" aria-hidden="true">
              {windows.map((w) => (
                <span
                  key={w.start}
                  title={stamp(w.start) + ' – ' + stamp(w.end)}
                  style={{ left: position(w.start), width: ((w.end - w.start) / (end - start)) * 100 + '%' }}
                />
              ))}
            </div>
            {next ? (
              <div className="passage-summary">
                <span>{status}</span>
                <span>
                  {stamp(next.start)} – {stamp(next.end)}
                </span>
              </div>
            ) : (
              <p className="no-passage">
                {overlap
                  ? t('No shared interval in this period', 'इस अवधि में एक साथ गोचर नहीं है')
                  : t('No passage in this period', 'इस अवधि में गोचर नहीं है')}
              </p>
            )}
            {windows.length > 1 && <PassageList windows={windows} label={label} lang={lang} stamp={stamp} />}
          </section>
        )
      })}
    </div>
  )
}

function PassageList({
  windows,
  label,
  lang: { t },
  stamp,
}: {
  windows: Span[]
  label: string
  lang: Lang
  stamp: (ms: number) => string
}) {
  const [open, setOpen] = useState(false)
  const action = open ? t('Show less', 'कम देखें') : t('All dates', 'सभी तिथियाँ')
  return (
    <>
      <button
        className="text-btn passage-toggle"
        aria-label={label + ' · ' + action + ' (' + windows.length + ')'}
        aria-expanded={open}
        onClick={() => setOpen(!open)}
      >
        {action} ({windows.length}) <ChevronDown size={16} />
      </button>
      <ol className="passage-dates" hidden={!open}>
        {windows.map((w) => (
          <li key={w.start}>
            <time dateTime={new Date(w.start).toISOString()}>{stamp(w.start)}</time>
            <span> – </span>
            <time dateTime={new Date(w.end).toISOString()}>{stamp(w.end)}</time>
          </li>
        ))}
      </ol>
    </>
  )
}
