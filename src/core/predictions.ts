import type { Lang } from '../data/terms'
import { birthTraits, yearThemes, yearPairs, monthPairs, pathQuestions } from '../data/numberReadings'
import { rashiThemes, sunHouses, yogaThemes } from '../data/natalReadings'
import {
  planetThemes,
  houseQuestions,
  yearTitles,
  monthThemes,
  missingPlanePrompts,
  type TextPair,
} from '../data/readingText'
import { type Kundli, rashis } from './kundli'
import { numberLords } from './numbers'
import {
  birthdayCycle,
  natalSignals,
  numberSignals,
  professionalLinks,
  type DashaWindow,
  type Numbers,
} from './forecast'

export interface Insight {
  id: string
  title: string
  text: string
  basis: string
}

export interface Reading {
  timed: Insight[]
  natal: Insight[]
  notes: string[]
  comparisonsNote?: string
}

const join = (...facts: string[]) => facts.filter(Boolean).join(' · ')

export function astrologyReading(k: Kundli, window: DashaWindow | undefined, lang: Lang): Reading {
  const { t, hi } = lang
  const copy = (pair: TextPair) => pair[hi ? 1 : 0]
  const { moon, planets, ruler, asc, yogas, nearSign } = natalSignals(k)
  const sun = planets.find((p) => p.body === 'Sun')!
  const house = (n: number) => t('House', 'भाव') + ' ' + n
  const placement = (p: typeof moon) =>
    join('D1', t(p.body), t(rashis[p.sign]), house(p.house), ...p.dignities.map((d) => t(d)))
  const timed: Insight[] = []
  const notes: string[] = []
  if (window) {
    const { major, lord } = window
    const repeated = major === lord
    const bodies = repeated ? [major] : [major, lord]
    for (const [idx, body] of bodies.entries()) {
      const p = planets.find((row) => row.body === body)!
      const role = repeated
        ? t('Mahadasha & Antardasha', 'महादशा और अन्तर्दशा')
        : idx
          ? t('Antardasha', 'अन्तर्दशा')
          : t('Mahadasha', 'महादशा')
      timed.push({
        id: 'dasha-' + body,
        title: join(t(body), role),
        text: copy(planetThemes[body]),
        basis: placement(p),
      })
    }
    const links = professionalLinks(k, window)
    if (links.length) {
      const responsibility = links.some((l) => l.house === 10)
      const network = links.some((l) => l.house === 11)
      const reasons = links.flatMap((l) =>
        l.links.map((link) => {
          const verb =
            link.rules && link.occupies
              ? t('rules and occupies', 'स्वामी और स्थित')
              : link.rules
                ? t('rules', 'स्वामी')
                : t('occupies', 'स्थित')
          return hi
            ? link.division + ' ' + t(l.body) + ' · ' + house(l.house) + ' (' + verb + ')'
            : link.division + ' ' + l.body + ' ' + verb + ' ' + house(l.house)
        }),
      )
      timed.push({
        id: 'profession',
        title: t('Work and collaboration', 'काम और सहयोग'),
        text: [
          responsibility
            ? t(
                'You may be asked to take more ownership of a project. Clarify what you can decide independently.',
                'किसी काम की ज़िम्मेदारी बढ़ सकती है। स्पष्ट करें कि कौन से फ़ैसले आप खुद ले सकते हैं।',
              )
            : '',
          network
            ? t(
                'An existing contact may bring an opportunity to collaborate. Share a concrete example of what you can contribute.',
                'पुराने परिचित से मिलकर काम करने का अवसर मिल सकता है। अपने योगदान का एक ठोस उदाहरण साझा करें।',
              )
            : '',
        ]
          .filter(Boolean)
          .join(' '),
        basis: reasons.join(' • '),
      })
    }
    const sub = planets.find((p) => p.body === lord)!
    if (yogas.length || sub.house !== ruler.house)
      timed.push({
        id: 'reflection',
        title: t('A question for this period', 'इस अवधि का सवाल'),
        text: copy(houseQuestions[sub.house]),
        basis: join(t('Antardasha', 'अन्तर्दशा'), placement(sub)),
      })
  }
  const natal: Insight[] = [
    {
      id: 'moon-sign',
      title: join(t('Moon sign', 'चन्द्र राशि'), t(rashis[moon.sign])),
      text: copy(rashiThemes[moon.sign]),
      basis: join(placement(moon), t(moon.element), t(moon.mode)),
    },
    {
      id: 'sun-house',
      title: join(t('Sun', 'सूर्य'), house(sun.house)),
      text: copy(sunHouses[sun.house]),
      basis: join(placement(sun), t('From Lagna', 'लग्न से')),
    },
    ...yogas.map((y) => ({
      id: 'yoga-' + y.name,
      title: t(y.name) + ' ' + t('Yoga', 'योग'),
      text: copy(yogaThemes[y.name]),
      basis: join(placement(planets.find((p) => p.body === y.body)!), t('Kendra', 'केन्द्र')),
    })),
  ]
  if (!yogas.length) {
    natal.push({
      id: 'lagna-lord',
      title: join(t('Lagna lord', 'लग्नेश'), t(ruler.body)),
      text: copy(houseQuestions[ruler.house]),
      basis: join(t(rashis[asc.sign]) + ' ' + t('Lagna', 'लग्न'), placement(ruler)),
    })
  }
  if (nearSign.length)
    notes.push(
      t('Check signs close to a boundary', 'सीमा के पास की राशियाँ जाँचें') +
        ' · ' +
        nearSign.map((body) => t(body)).join(', '),
    )
  notes.push(
    t(
      'Dasha dates are approximate. These themes use natal placements and period rulers. No transit or exact event date is inferred.',
      'दशा तिथियाँ अनुमानित हैं। ये संकेत जन्म कुंडली और दशा स्वामियों पर आधारित हैं। इनमें गोचर या घटना की निश्चित तारीख शामिल नहीं है।',
    ),
  )
  return { timed, natal, notes }
}

export function numerologyReading(
  n: Numbers,
  date: string,
  period: { month: number; year: number },
  lang: Lang,
): Reading {
  const { t, hi, dateLabel } = lang
  const copy = (pair: TextPair) => pair[hi ? 1 : 0]
  const { base, year, month, name, destiny, allowYearTheme, repeats } = numberSignals(n)
  const cycle = birthdayCycle(date, period.year)
  const moolank = t('Moolank', 'मूलांक') + ' ' + base
  const notes: string[] = []
  const timed: Insight[] = []
  const relationship = (rel: typeof year) =>
    rel.disputed ? t('Mixed references', 'संदर्भों में अंतर') : t(rel.affinity)
  const evidence = (rel: typeof year, label: string) =>
    join(moolank + ' → ' + label + ' ' + rel.digit, relationship(rel))
  const monthName = new Date(2000, period.month - 1, 1).toLocaleDateString(lang.locale, { month: 'long' })
  if (!cycle.beforeBirth) {
    const pair = yearPairs[year.pair]
    const annual = allowYearTheme
      ? copy(yearThemes[year.digit])
      : t(
          'The usual new-start reading does not apply to this pairing. Allow extra time to check a plan before taking on more.',
          'इस अंक मेल में नई शुरुआत का सामान्य संकेत लागू नहीं होता। अतिरिक्त काम लेने से पहले योजना जाँचने के लिए समय रखें।',
        )
    timed.push({
      id: 'year',
      title: join(
        t('Personal year', 'व्यक्तिगत वर्ष') + ' ' + year.digit,
        allowYearTheme ? copy(yearTitles[year.digit]) : t('Reviewing plans', 'योजना की समीक्षा'),
      ),
      text: annual + (pair ? ' ' + copy(pair) : ''),
      basis: join(evidence(year, t('Year', 'वर्ष')), n.year.steps.join(' → ')),
    })
    const specific = monthPairs[month.pair]
    timed.push({
      id: 'month',
      title: join(monthName, t('Personal month', 'व्यक्तिगत माह') + ' ' + month.digit),
      text: month.disputed
        ? t(
            'The comparison table and a worked example differ on this pair. No monthly outlook is assigned.',
            'अंक तालिका और उदाहरण में इस जोड़ी पर मतभेद है। इस माह का फल नहीं दिया गया है।',
          )
        : copy(specific ?? monthThemes[month.affinity]),
      basis: join(evidence(month, t('Month', 'माह')), n.month.steps.join(' → ')),
    })
    if (year.disputed || month.disputed)
      notes.push(
        t(
          'For 9 → 5 the table says neutral and an example says friendly. No prediction uses that relationship.',
          '9 → 5 को तालिका में सम और उदाहरण में मित्र बताया है। इस संबंध पर फलादेश नहीं दिया गया है।',
        ),
      )
  }
  const natal: Insight[] = [
    {
      id: 'moolank',
      title: join(moolank, t(numberLords[base - 1])),
      text: copy(birthTraits[base]),
      basis: join(t('Birth day', 'जन्म दिन'), n.birth.steps.join(' → ')),
    },
    {
      id: 'bhagyank',
      title: join(t('Bhagyank', 'भाग्यांक') + ' ' + destiny.digit, t(numberLords[destiny.digit - 1])),
      text: copy(pathQuestions[destiny.digit]),
      basis: join(t('Full birth date', 'पूरी जन्म तिथि'), n.destiny.steps.join(' → ')),
    },
  ]
  const missing = n.planes.filter((p) => p.status === 'Missing')
  for (const plane of missing) {
    natal.push({
      id: 'absence-' + plane.name,
      title: join(t(plane.name), t('Missing plane', 'अनुपस्थित प्लेन')),
      text: copy(missingPlanePrompts[plane.name]),
      basis: join(plane.digits.join(' · '), t('All three digits absent', 'तीनों अंक अनुपस्थित')),
    })
  }
  const repeated = repeats.find((r) => ['1-2', '1-3', '1-4', '2-2', '5-2', '9-2'].includes(r.key))
  if (repeated) {
    const text =
      repeated.key === '1-3'
        ? t(
            'You may sometimes prefer to say less. A short written note can carry the point you want to make.',
            'कभी कम बोलना सहज लग सकता है। छोटा सा नोट आपकी बात सामने रख सकता है।',
          )
        : repeated.number === 1
          ? t(
              'A lively conversation may come easily to you. Try leaving a little space for the quieter person to join in.',
              'बातचीत में आप जल्दी घुल सकते हैं। कम बोलने वाले व्यक्ति को भी अपनी बात रखने का अवसर दें।',
            )
          : repeated.number === 2
            ? t(
                'Time away from crowds may help you gather your thoughts before sharing them.',
                'भीड़ से दूर कुछ समय मिलने पर अपनी बात साफ़ करना आसान लग सकता है।',
              )
            : repeated.number === 5
              ? t(
                  'You may say the first thing that comes to mind. A brief pause can help you choose your words.',
                  'मन की बात तुरंत ज़ुबान पर आ सकती है। थोड़ा रुकने से सही शब्द चुनना आसान होगा।',
                )
              : t(
                  'In a disagreement your first response may be quick. Ask one question before giving your view.',
                  'असहमति में आप जल्दी जवाब दे सकते हैं। अपनी राय देने से पहले एक सवाल पूछकर देखें।',
                )
    natal.push({
      id: 'repeat-' + repeated.key,
      title: join(t('Repeated digit', 'दोहराया अंक'), repeated.number + ' × ' + repeated.count),
      text,
      basis: join(t('Birth date only', 'केवल जन्म तिथि'), dateLabel(date)),
    })
  }
  const comparisons = [evidence(destiny, t('Bhagyank', 'भाग्यांक'))]
  if (name) comparisons.push(evidence(name, t('Name', 'नामांक')))
  const comparisonsNote = comparisons.join('  •  ')
  notes.push(
    t(
      'The year begins on the birthday in the selected year. The month uses the birth day and selected month alone.',
      'वर्ष चुने हुए साल के जन्मदिन से शुरू होता है। माह के लिए केवल जन्म का दिन और चुना हुआ महीना जुड़ते हैं।',
    ),
  )
  return { timed, natal, notes, comparisonsNote }
}
