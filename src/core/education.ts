import { learningSettings, studyCombinations, studyQuestions } from '../data/educationText'
import type { Lang } from '../data/terms'
import { houseRelation, type DashaWindow } from './forecast'
import { chart, lordOf, rashis, type Kundli, type Placement } from './kundli'
import type { Insight, Reading } from './predictions'

export function educationReading(k: Kundli, window: DashaWindow | undefined, { t, hi }: Lang): Reading {
  const rows = chart(k, 'D1')
  const house = (n: number) => t('House', 'भाव') + ' ' + n
  const where = (p: Placement) => [t(p.body), t(rashis[p.sign]), house(p.house)].join(' · ')
  const ruler = (h: number) => house(h) + ' ' + t('lord', 'का स्वामी') + ' · ' + where(lordOf(rows, h))
  const natal: Insight[] = []
  const timed: Insight[] = []
  const notes = [
    t(
      'D1 links two houses when the lord of one occupies the other or their distinct lords share a sign. Subject suggestions are for exploration.',
      'D1 में एक भाव का स्वामी दूसरे भाव में हो या दोनों के अलग स्वामी एक ही राशि में हों तो संबंध माना है। विषयों के सुझाव रुचि समझने के लिए हैं।',
    ),
  ]

  // Keep the actual placement as evidence even when no combination matches.
  for (const h of [4, 9]) {
    const p = lordOf(rows, h)
    const school = h === 4
    natal.push({
      id: school ? 'education-school' : 'education-higher',
      title:
        (school ? t('School and study habits', 'स्कूल और पढ़ाई की आदतें') : t('Higher education', 'उच्च शिक्षा')) +
        ' · ' +
        t(p.body),
      text:
        !school && p.house === lordOf(rows, 4).house
          ? t(
              'School and higher study share a theme here. Which study habits would you carry into an advanced course?',
              'स्कूल और उच्च शिक्षा में एक साझा संकेत है। आगे की पढ़ाई में कौन सी पुरानी आदत काम आ सकती है?',
            )
          : t(...learningSettings[p.house]),
      basis: 'D1 · ' + ruler(h),
    })
  }

  function link(a: number, b: number) {
    const left = lordOf(rows, a),
      right = lordOf(rows, b)
    if (left.house === b) return ruler(a)
    if (right.house === a) return ruler(b)
    if (left.body !== right.body && left.sign === right.sign)
      return [
        house(a) + ' + ' + house(b),
        t(left.body) + ' + ' + t(right.body),
        t(rashis[left.sign]),
        house(left.house),
      ].join(' · ')
    return ''
  }
  const exams = link(6, 11)
  if (exams)
    natal.push({
      id: 'education-exams',
      title: t('Competitive exams', 'प्रतियोगी परीक्षा'),
      text: t(
        'Compare two practice papers. Which type of question would benefit most from a different approach?',
        'दो अभ्यास प्रश्नपत्रों की तुलना करें। किस तरह के प्रश्न को दूसरे तरीके से हल करना मददगार होगा?',
      ),
      basis: 'D1 · ' + exams,
    })
  const research = [...new Set([9, 11, 12].map((h) => link(8, h)).filter(Boolean))]
  if (research.length)
    natal.push({
      id: 'education-research',
      title: t('Research interests', 'शोध में रुचि'),
      text: t(
        'A project with room for investigation may hold your interest. What would you like to test in a small study?',
        'खोज की गुंजाइश वाला काम आपकी रुचि बनाए रख सकता है। छोटे से अध्ययन में आप क्या परखना चाहेंगे?',
      ),
      basis: 'D1 · ' + research.join(' • '),
    })

  const matched = studyCombinations.filter(
    ({ bodies }) => new Set(bodies.map((body) => rows.find((p) => p.body === body)!.sign)).size === 1,
  )
  for (const rule of matched) {
    if (
      matched.some(
        (other) =>
          other.bodies.length > rule.bodies.length &&
          rule.bodies.every((body) => other.bodies.includes(body)),
      )
    )
      continue
    const p = rows.find((row) => row.body === rule.bodies[0])!
    natal.push({
      id: 'education-' + rule.id,
      title: t(...rule.title),
      text: t(...rule.text),
      basis: ['D1', rule.bodies.map((b) => t(b)).join(' + '), t(rashis[p.sign]), house(p.house)].join(' · '),
    })
  }
  if (['Mars', 'Saturn'].every((b) => rows.some((p) => p.body === b && p.house === 9)))
    natal.push({
      id: 'education-technical',
      title: t('Technical studies', 'तकनीकी शिक्षा'),
      text: t(
        'Try assembling a simple working model. Do you enjoy planning the parts or finding out why they work?',
        'एक छोटा मॉडल बनाकर चलाएँ। उसके हिस्सों की योजना बनाने या उनके काम करने का कारण जानने में ज़्यादा रुचि है?',
      ),
      basis: ['D1', t('Mars') + ' + ' + t('Saturn'), house(9)].join(' · '),
    })
  if (!window) return { timed, natal, notes }

  const bodies = [...new Set([window.major, window.lord])]
  function evidence(body: string, h: number) {
    const rel = houseRelation(rows, body, h)
    if (!rel) return ''
    const verb =
      rel.occupies && rel.rules
        ? t('rules and occupies', 'स्वामी और स्थित')
        : rel.rules
          ? t('rules', 'स्वामी')
          : t('occupies', 'स्थित')
    return hi ? house(h) + ' (' + verb + ')' : verb + ' ' + house(h)
  }
  const groups = [
    {
      id: 'milestone',
      houses: [4, 9, 11],
      title: t('An academic milestone', 'पढ़ाई का अगला पड़ाव'),
      text: t(
        'This period may bring a study goal into focus. What would you like to complete before taking the next course?',
        'इस अवधि में पढ़ाई का कोई लक्ष्य प्रमुख हो सकता है। अगले पाठ्यक्रम से पहले आप क्या पूरा करना चाहेंगे?',
      ),
    },
    {
      id: 'away',
      houses: [3, 4, 12],
      natal: link(4, 12),
      title: t('School away from home', 'घर से दूर स्कूली शिक्षा'),
      text: t(
        'If a change of school is under discussion, compare the daily routine and support at each location.',
        'स्कूल बदलने की चर्चा हो तो हर जगह की दिनचर्या और मिलने वाली मदद की तुलना करें।',
      ),
    },
    {
      id: 'abroad',
      houses: [3, 9, 12],
      natal: link(9, 12),
      title: t('Studying abroad', 'विदेश में पढ़ाई'),
      text: t(
        'A course away from home may draw your attention. Which local and overseas programmes offer the teaching you need?',
        'घर से दूर पढ़ने का विचार आकर्षित कर सकता है। देश और विदेश में कौन से पाठ्यक्रम आपकी ज़रूरत के अनुसार पढ़ाते हैं?',
      ),
    },
  ]
  for (const group of groups) {
    if (group.natal === '') continue
    const reasons = bodies.flatMap((body) => {
      const links = group.houses.map((h) => evidence(body, h))
      return links.every(Boolean) ? [t(body) + ' · ' + links.join(' · ')] : []
    })
    if (reasons.length)
      timed.push({
        id: 'education-' + group.id,
        title: group.title,
        text: group.text,
        basis: ['D1', ...reasons, group.natal].filter(Boolean).join(' • '),
      })
  }
  if (!timed.length) {
    for (const h of [2, 4, 5, 8, 9]) {
      const reasons = bodies.flatMap((body) => {
        const e = evidence(body, h)
        return e ? [t(body) + ' · ' + e] : []
      })
      if (!reasons.length) continue
      const prompt = studyQuestions[h]
      timed.push({
        id: 'education-house-' + h,
        title: t(...prompt.title),
        text: t(...prompt.text),
        basis: 'D1 · ' + reasons.join(' • '),
      })
    }
    if (!timed.length)
      timed.push({
        id: 'education-review',
        title: t('Study plans', 'पढ़ाई की योजना'),
        text: t(
          'No study period pattern matched. Which setting helps you concentrate, and what would you like to learn next?',
          'इस दशा में पढ़ाई का कोई विशेष संकेत नहीं मिला। किस माहौल में आपका ध्यान लगता है और आगे क्या सीखना चाहेंगे?',
        ),
        basis: 'D1 · ' + bodies.map((b) => where(rows.find((p) => p.body === b)!)).join(' • '),
      })
  }
  notes.push(
    t(
      'One period lord must rule or occupy all three houses in a timing pattern. Single-house questions are for discussion.',
      'समय के संकेत के लिए एक ही दशा स्वामी का तीनों भावों से स्वामित्व या स्थिति का संबंध होना चाहिए। एक भाव के सवाल चर्चा के लिए हैं।',
    ),
  )
  return { natal, timed, notes }
}
