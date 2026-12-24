import { useState, type ReactNode } from 'react'
import {
  BookOpen,
  CalendarDays,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ListChecks,
  Orbit,
  Network,
  GraduationCap,
  HeartHandshake,
  LayoutList,
} from 'lucide-react'
import { combinationReading } from '../core/combinations'
import { educationReading } from '../core/education'
import { relationshipReading } from '../core/relationships'
import { TransitCalendar } from './TransitCalendar'
import type { Kundli } from '../core/kundli'
import type { Lang } from '../data/terms'
import { birthdayCycle, dashaWindows, windowAt, type Numbers } from '../core/forecast'
import { astrologyReading, numerologyReading, type Reading, type Insight } from '../core/predictions'

function Entries({ items, show }: { items: Insight[]; show: boolean }) {
  return items.map((item) => (
    <article key={item.id} data-rule={item.id}>
      <h3>{item.title}</h3>
      <p>{item.text}</p>
      <div className="insight-basis" hidden={!show}>
        {item.basis}
      </div>
    </article>
  ))
}

interface ReportProps {
  reading: Reading
  lang: Lang
  title: string
  during: string
  controls: ReactNode
  subtitle: string
  empty: string
  topics?: ReactNode
  combinations?: boolean
  calendar?: (show: boolean) => ReactNode
}

function ReadingReport({
  reading,
  lang,
  title,
  during,
  controls,
  subtitle,
  empty,
  topics,
  combinations,
  calendar,
}: ReportProps) {
  const [show, setShow] = useState(true)
  const { t } = lang
  return (
    <section className="reading" aria-label={title}>
      <div className="reading-top">
        <div>
          <h2>{title}</h2>
          <p>
            {t(
              'Traditional interpretations for discussion. Outcomes can vary.',
              'चर्चा के लिए पारंपरिक संकेत। वास्तविक परिणाम अलग हो सकते हैं।',
            )}
          </p>
        </div>
        <button className="text-btn evidence-toggle" aria-pressed={show} onClick={() => setShow(!show)}>
          <ListChecks size={17} />
          {show ? t('Hide calculations', 'आधार छिपाएँ') : t('Show calculations', 'आधार दिखाएँ')}
        </button>
      </div>
      {topics}
      <div
        className={
          calendar ? 'calendar-view' : combinations ? 'reading-columns combination-view' : 'reading-columns'
        }
      >
        <section className="panel timed-reading">
          <div className="reading-head">
            <h2>
              {combinations ? <Network size={20} /> : <CalendarDays size={20} />}
              {during}
            </h2>
            {!combinations && controls}
          </div>
          {subtitle && (
            <p className="reading-range" role="status">
              {subtitle}
            </p>
          )}
          {calendar ? (
            calendar(show)
          ) : reading.timed.length ? (
            <Entries items={reading.timed} show={show} />
          ) : (
            <p className="unavailable">{empty}</p>
          )}
        </section>
        {!calendar && (
          <section className="panel birth-reading">
            <div className="reading-head">
              <h2>
                <BookOpen size={20} />
                {combinations ? t('Planetary links', 'ग्रह संबंध') : t('Birth patterns', 'जन्म के संकेत')}
              </h2>
            </div>
            {reading.natal.length ? (
              <Entries items={reading.natal} show={show} />
            ) : (
              <p className="unavailable">
                {t('No pairs meet the link rules in D1.', 'D1 में कोई ग्रह युग्म इन नियमों से नहीं जुड़ता।')}
              </p>
            )}
          </section>
        )}
      </div>
      <div className="settings">
        {show && reading.comparisonsNote && <p>{reading.comparisonsNote}</p>}
        {reading.notes.map((note) => (
          <p key={note}>{note}</p>
        ))}
      </div>
    </section>
  )
}

export function AstrologyPredictions({ k, lang, zone }: { k: Kundli; lang: Lang; zone: string }) {
  const { t, locale } = lang
  const topics = [
    ['overview', t('Overview', 'सारांश'), LayoutList],
    ['education', t('Education', 'शिक्षा'), GraduationCap],
    ['relationships', t('Relationships', 'रिश्ते'), HeartHandshake],
    ['combinations', t('Combinations', 'ग्रह योग'), Network],
    ['transits', t('Transits', 'गोचर'), Orbit],
  ] as const
  const [topic, setTopic] = useState<(typeof topics)[number][0]>('overview')
  const combinations = topic === 'combinations'
  const windows = dashaWindows(k)
  const current = windowAt(windows, Date.now())
  const [target, setTarget] = useState<number>()
  const index = target ?? current
  const selected = windows[index]
  const dates = new Intl.DateTimeFormat(locale, {
    timeZone: zone,
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  })
  const startYear = new Intl.DateTimeFormat(locale, { timeZone: zone, year: 'numeric' })
  const label = (p: typeof selected) => t(p.major) + ' / ' + t(p.lord)
  const range = selected
    ? label(selected) +
      ' · ' +
      dates.format(selected.start) +
      ' – ' +
      dates.format(selected.end) +
      ' · ' +
      zone
    : ''
  const previous = t('Previous Antardasha', 'पिछली अन्तर्दशा')
  const next = t('Next Antardasha', 'अगली अन्तर्दशा')
  const empty = t(
    'Today is outside the 120-year Dasha table. Choose a period to read its themes.',
    'आज का दिन 120 वर्ष की दशा तालिका से बाहर है। पढ़ने के लिए कोई अवधि चुनें।',
  )
  function getReading(): Reading {
    switch (topic) {
      case 'education':
        return educationReading(k, selected, lang)
      case 'relationships':
        return relationshipReading(k, selected, lang)
      case 'combinations':
        return combinationReading(k, lang)
      case 'transits':
        return {
          timed: [],
          natal: [],
          notes: [
            t(
              'Times are approximate and limited to the selected Antardasha. A transit marks a planetary position. It cannot establish an event date.',
              'समय अनुमानित हैं और चुनी गई अन्तर्दशा तक सीमित हैं। गोचर ग्रह की स्थिति दिखाता है। इससे घटना की तारीख तय नहीं होती।',
            ),
          ],
        }
      default:
        return astrologyReading(k, selected, lang)
    }
  }
  return (
    <ReadingReport
      lang={lang}
      reading={getReading()}
      title={t('Astrology predictions', 'ज्योतिष फलादेश')}
      topics={
        <div className="reading-topics" role="group" aria-label={t('Reading topic', 'फलादेश का विषय')}>
          {topics.map(([id, name, Icon]) => (
            <button type="button" key={id} onClick={() => setTopic(id)} aria-pressed={topic === id}>
              <Icon size={18} />
              {name}
            </button>
          ))}
        </div>
      }
      combinations={combinations}
      calendar={
        topic === 'transits'
          ? (show) =>
              selected ? (
                <TransitCalendar k={k} period={selected} zone={zone} lang={lang} show={show} />
              ) : (
                <p className="unavailable">{empty}</p>
              )
          : undefined
      }
      during={
        combinations
          ? t('Yogas and combinations', 'ग्रह योग और युति')
          : topic === 'transits'
            ? t('Transit calendar', 'गोचर की अवधि')
            : t('Dasha outlook', 'दशा के संकेत')
      }
      subtitle={combinations ? '' : range}
      empty={
        combinations
          ? t(
              'No named combination matched the D1 rules checked here.',
              'D1 में जाँचे गए नामित योगों का मेल नहीं मिला।',
            )
          : empty
      }
      controls={
        <div className="window-controls">
          {index !== current && current >= 0 && (
            <button className="text-btn" onClick={() => setTarget(undefined)}>
              {t('Current', 'वर्तमान')}
            </button>
          )}
          <button
            className="icon-btn"
            aria-label={previous}
            title={previous}
            disabled={index <= 0}
            onClick={() => setTarget(index - 1)}
          >
            <ChevronLeft size={18} />
          </button>
          <div className="picker">
            <select
              aria-label={t('Mahadasha and Antardasha', 'महादशा और अन्तर्दशा')}
              value={index}
              onChange={(e) => setTarget(Number(e.target.value))}
            >
              {current < 0 && (
                <option disabled value={-1}>
                  {t('Choose a period', 'अवधि चुनें')}
                </option>
              )}
              {windows.map((p, i) => (
                <option key={p.start} value={i}>
                  {label(p)} · {startYear.format(p.start)}
                  {i === current ? ' ✓' : ''}
                </option>
              ))}
            </select>
            <ChevronDown />
          </div>
          <button
            className="icon-btn"
            aria-label={next}
            title={next}
            disabled={index >= windows.length - 1}
            onClick={() => setTarget(index + 1)}
          >
            <ChevronRight size={18} />
          </button>
        </div>
      }
    />
  )
}

export function NumberPredictions({
  n,
  date,
  period,
  lang,
  controls,
}: {
  n: Numbers
  date: string
  period: { year: number; month: number }
  lang: Lang
  controls: ReactNode
}) {
  const { t, locale } = lang
  const month = new Date(2000, period.month - 1, 1).toLocaleDateString(locale, { month: 'long' })
  const cycle = birthdayCycle(date, period.year)
  const dates = lang.dateLabel(cycle.start) + ' – ' + lang.dateLabel(cycle.end)
  return (
    <ReadingReport
      lang={lang}
      reading={numerologyReading(n, date, period, lang)}
      title={t('Numerology predictions', 'अंक ज्योतिष फलादेश')}
      during={t('Year and month', 'वर्ष और माह')}
      subtitle={dates + ' · ' + t('Selected month', 'चुना माह') + ' ' + month}
      controls={controls}
      empty={t(
        'This year is before the birth date. Choose the birth year or a later year.',
        'यह वर्ष जन्म से पहले का है। जन्म का वर्ष या बाद का वर्ष चुनें।',
      )}
    />
  )
}
