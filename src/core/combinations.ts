import { axisThemes, linkQuestions, namedPairs, recoveryThemes, sarpNames } from '../data/combinationText'
import { yogaThemes } from '../data/natalReadings'
import { houseQuestions, type TextPair } from '../data/readingText'
import type { Lang } from '../data/terms'
import { aspects, formatAngle, lords, rashis, type Kundli, type Placement } from './kundli'
import { natalSignals } from './forecast'
import type { Insight, Reading } from './predictions'

// Lesson on Neecha Bhanga, p. 2. Only a listed planet joining or aspecting
// the debilitated planet qualifies here. The optional D9 rule is separate.
const helpers: Record<string, string[]> = {
  Sun: ['Saturn', 'Venus'],
  Moon: ['Mars'],
  Mars: ['Jupiter', 'Moon'],
  Mercury: ['Venus', 'Jupiter'],
  Jupiter: ['Mars', 'Saturn'],
  Venus: ['Mercury'],
  Saturn: ['Sun', 'Mars'],
}

function sarpAxis(planets: Placement[]) {
  const rahu = planets.find((p) => p.body === 'Rahu')!
  const ketu = planets.find((p) => p.body === 'Ketu')!
  const seven = planets.filter((p) => p !== rahu && p !== ketu)
  // Open intervals avoid assigning either side to an exact node contact.
  const low = Math.min(rahu.longitude, ketu.longitude)
  const high = Math.max(rahu.longitude, ketu.longitude)
  const enclosed =
    seven.every((p) => low < p.longitude && p.longitude < high) ||
    seven.every((p) => p.longitude < low || p.longitude > high)
  return seven.length === 7 && enclosed ? { rahu, ketu } : null
}

export function combinationReading(k: Kundli, lang: Lang): Reading {
  const { t, hi } = lang
  const copy = (pair: TextPair) => pair[hi ? 1 : 0]
  const { asc, planets, yogas } = natalSignals(k)
  const location = (p: Pick<Placement, 'sign' | 'house'>) =>
    t(rashis[p.sign]) + ' · ' + t('House', 'भाव') + ' ' + p.house
  const timed: Insight[] = yogas.map((y) => {
    const p = planets.find((planet) => planet.body === y.body)!
    return {
      id: 'kendra-' + y.name,
      title: t(y.name) + ' ' + t('Yoga', 'योग'),
      text: copy(yogaThemes[y.name]),
      basis: ['D1', t(p.body), location(p), t('Kendra', 'केन्द्र'), ...p.dignities.map((d) => t(d))].join(' · '),
    }
  })
  // The course table uses the fifth lord when no single planet rules
  // both a separate Kendra and Trikona. Label that convention explicitly.
  const rules = (house: number) => lords[(asc.sign + house - 1) % 12]
  const joint = [4, 7, 10].flatMap((kendra) =>
    [5, 9].filter((trine) => rules(kendra) === rules(trine)).map((trine) => ({ kendra, trine })),
  )[0]
  const supporting = planets.find((p) => p.body === rules(joint?.trine ?? 5))!
  timed.push({
    id: 'supporting-lord',
    title: (joint ? t('Yogakaraka', 'योगकारक') : t('Fifth lord', 'पंचमेश')) + ' · ' + t(supporting.body),
    text:
      (joint
        ? t(
            'One planet connects a Kendra and a Trikona. Its placement suggests where effort and opportunity may meet.',
            'एक ही ग्रह केन्द्र और त्रिकोण का स्वामी है। उसकी स्थिति बताती है कि किस क्षेत्र में प्रयास और अवसर साथ आ सकते हैं।',
          )
        : t(
            'With no single ruler of both a Kendra and a Trikona, this reading uses the fifth lord to explore personal strengths.',
            'केन्द्र और त्रिकोण का एक ही स्वामी नहीं है। इस पद्धति में अपनी खूबियाँ समझने के लिए पंचमेश देखते हैं।',
          )) +
      ' ' +
      copy(houseQuestions[supporting.house]),
    basis: [
      'D1',
      t(rashis[asc.sign]) + ' ' + t('Lagna', 'लग्न'),
      t(supporting.body),
      joint
        ? t('Rules houses ', 'भावों का स्वामी ') + joint.kendra + ' + ' + joint.trine
        : t('Rules house 5', 'भाव 5 का स्वामी'),
      location(supporting),
    ].join(' · '),
  })
  const natal: Insight[] = []

  // One record per unordered pair in the chart's fixed graha order.
  for (const [index, a] of planets.entries()) {
    for (const b of planets.slice(index + 1)) {
      const key = a.body + '-' + b.body
      if (key === 'Rahu-Ketu') continue
      const pair = t(a.body) + ' + ' + t(b.body)
      const links: string[] = []
      if (a.sign === b.sign) {
        const distance = formatAngle(Math.abs(a.longitude - b.longitude))
        links.push(t('Conjunction', 'युति') + ' · ' + distance)
        const rule = namedPairs[key]
        if (rule) {
          timed.push({
            id: 'pair-' + key,
            title: copy(rule.name) + ' · ' + pair,
            text: copy(rule.text),
            basis: ['D1', location(a), links[0]].join(' · '),
          })
        }
      }
      if (lords[a.sign] === b.body && lords[b.sign] === a.body) links.push(t('Sign exchange', 'राशि परिवर्तन'))
      if (a.starLord === b.body && b.starLord === a.body)
        links.push(t('Nakshatra exchange', 'नक्षत्र परिवर्तन') + ' · ' + t(a.star) + ' ↔ ' + t(b.star))
      if (aspects(a).includes(b.house) && aspects(b).includes(a.house))
        links.push(t('Mutual aspect', 'परस्पर दृष्टि'))
      if (!links.length) continue
      const places = a.sign === b.sign ? location(a) : location(a) + ' ↔ ' + location(b)
      natal.push({
        id: 'link-' + key,
        title: pair,
        text: copy(linkQuestions[key]),
        basis: ['D1', places, ...links].join(' · '),
      })
    }
  }

  for (const target of planets) {
    if (!target.dignities.includes('Debilitation sign')) continue
    const reasons: string[] = []
    for (const p of planets) {
      if (!helpers[target.body].includes(p.body)) continue
      if (p.sign === target.sign) reasons.push(t(p.body) + ' · ' + t('Conjunction', 'युति'))
      else if (aspects(p).includes(target.house)) {
        const from = t(p.body) + ' (' + t('House', 'भाव') + ' ' + p.house + ')'
        reasons.push(hi ? from + ' की दृष्टि' : 'Aspect from ' + from)
      }
    }
    if (reasons.length)
      timed.push({
        id: 'neecha-' + target.body,
        title: t('Neecha Bhanga', 'नीच भंग') + ' · ' + t(target.body),
        text: copy(recoveryThemes[target.body]),
        basis: ['D1', location(target), t('Debilitation sign'), ...reasons].join(' · '),
      })
  }

  const axis = sarpAxis(planets)
  if (axis) {
    const index = axis.rahu.house - 1
    timed.push({
      id: 'kaal-sarp',
      title: t('Kaal Sarp', 'कालसर्प') + ' · ' + copy(sarpNames[index]),
      text: copy(axisThemes[index % 6]),
      basis: [
        'D1',
        t('Rahu') + ' · ' + location(axis.rahu),
        t('Ketu') + ' · ' + location(axis.ketu),
        t('All seven planets on one side of the axis', 'सातों ग्रह इस अक्ष के एक ही ओर'),
      ].join(' · '),
    })
  }

  return {
    timed,
    natal,
    notes: [
      t(
        'D1 only. Planets in the same sign count as a conjunction. The angle shows their separation.',
        'केवल D1 में एक ही राशि में स्थित ग्रहों को युति माना है। कोण दोनों ग्रहों की दूरी दिखाता है।',
      ),
      t(
        'The names follow the course notes. Use the themes as questions to explore with your client.',
        'योगों के नाम पाठ्य सामग्री के अनुसार हैं। इन संकेतों पर अपने परामर्श में चर्चा करें।',
      ),
    ],
  }
}
