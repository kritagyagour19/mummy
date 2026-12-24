import { partnershipTopics } from '../data/relationshipText'
import type { Lang } from '../data/terms'
import { houseRelation, type DashaWindow } from './forecast'
import { aspects, chart, lordOf, rashis, type Kundli, type Placement } from './kundli'
import type { Insight, Reading } from './predictions'

function seventhLord(rows: Placement[], division: 'D1' | 'D9', { t }: Lang): Insight {
  const ruler = lordOf(rows, 7)
  const topic = partnershipTopics[ruler.house]
  const basis = [
    division,
    t('7th lord', 'सप्तमेश') + ' ' + t(ruler.body),
    t(rashis[ruler.sign]),
    t('House', 'भाव') + ' ' + ruler.house,
  ]
  let text = t(...topic[division])
  if (division === 'D1' && ruler.house === 6) {
    const jupiter = rows.find((p) => p.body === 'Jupiter')!
    if (aspects(jupiter).includes(ruler.house)) {
      text += t(' A shared plan may ease the strain.', ' मिलकर योजना बनाने से बोझ हल्का हो सकता है।')
      basis.push(
        t(
          'Jupiter aspects House 6 from House ' + jupiter.house,
          'भाव ' + jupiter.house + ' से भाव 6 पर गुरु की दृष्टि',
        ),
      )
    }
  }
  return {
    id: 'partnership-' + division,
    title: division === 'D9' ? t('Navamsha', 'नवांश') + ' · ' + t(...topic.title) : t(...topic.title),
    text,
    basis: basis.join(' · '),
  }
}

// Combine direct rulership and occupancy by the two period lords in D1 only.
// The broader romance pattern includes the commitment pattern. Report it once.
function periodTheme(rows: Placement[], window: DashaWindow, { t, hi }: Lang): Insight {
  const bodies = [...new Set([window.major, window.lord])]
  const evidence: string[] = []
  const linked = new Set<number>()
  const houses = [2, 5, 7, 11]
  for (const body of bodies) {
    for (const house of houses) {
      const link = houseRelation(rows, body, house)
      if (!link) continue
      linked.add(house)
      const verb =
        link.rules && link.occupies
          ? t('rules and occupies', 'स्वामी और स्थित')
          : link.rules
            ? t('rules', 'स्वामी')
            : t('occupies', 'स्थित')
      evidence.push(
        hi ? t(body) + ' · भाव ' + house + ' (' + verb + ')' : body + ' ' + verb + ' House ' + house,
      )
    }
  }
  if (!linked.size) evidence.push(bodies.map((body) => t(body)).join(' / '))
  const missing = houses.filter((house) => !linked.has(house))
  if (missing.length) evidence.push(t('Unlinked', 'बिना संबंध वाले भाव') + ' · ' + missing.join(', '))
  const basis = 'D1 · ' + evidence.join(' • ')

  if (!missing.length)
    return {
      id: 'relationship-romance',
      title: t('Affection and commitment', 'प्यार और प्रतिबद्धता'),
      text: t(
        'Affection, family and shared plans may come up in the same conversation. What would a next step mean to each person?',
        'इस अवधि में प्यार, परिवार और साझा योजनाओं पर एक साथ बात हो सकती है। रिश्ते में अगला कदम दोनों के लिए क्या मायने रखता है?',
      ),
      basis,
    }
  if ([2, 7, 11].every((n) => linked.has(n)))
    return {
      id: 'relationship-commitment',
      title: t('Family and commitment', 'परिवार और प्रतिबद्धता'),
      text: t(
        'Family expectations may come up when discussing future plans. Which commitment would both people choose for themselves?',
        'भविष्य की बात करते समय परिवार की उम्मीदों का ज़िक्र आ सकता है। दोनों अपनी इच्छा से कौन सा वादा करना चाहेंगे?',
      ),
      basis,
    }
  if (!linked.size)
    return {
      id: 'relationship-unlinked',
      title: t('No timing pattern', 'दशा का संकेत नहीं मिला'),
      text: t(
        'Neither period lord connects to the four houses used here. The birth patterns can still guide a conversation.',
        'इस अवधि के दशा स्वामियों का इन चार भावों से संबंध नहीं मिला। बातचीत के लिए जन्म कुंडली के संकेत देख सकते हैं।',
      ),
      basis,
    }

  const topics: Record<number, string> = {
    2: t('Family', 'परिवार'),
    5: t('Affection', 'प्यार'),
    7: t('Partnership', 'साझेदारी'),
    11: t('Shared hopes', 'साझा उम्मीदें'),
  }
  const question =
    linked.has(5) && linked.has(7) && linked.has(11)
      ? t(
          'What do you both enjoy now that you hope to keep doing together in the future?',
          'आज साथ में क्या करना अच्छा लगता है जिसे आप आगे भी जारी रखना चाहेंगे?',
        )
      : linked.has(7)
        ? t(
            'Which decision would you like to discuss together during this period?',
            'इस अवधि में आप किस फ़ैसले पर साथ बैठकर बात करना चाहेंगे?',
          )
        : linked.has(5)
          ? t(
              'Which small gesture could show someone you were thinking of them this week?',
              'इस हफ़्ते किसी को कैसे जता सकते हैं कि आपने उन्हें याद किया?',
            )
          : linked.has(11)
            ? t(
                'Which hope for the future would you like to discuss first?',
                'भविष्य की किस उम्मीद पर आप पहले बात करना चाहेंगे?',
              )
            : t(
                'Which family expectation would you like to clarify?',
                'परिवार की कौन सी उम्मीद आप बेहतर समझना चाहेंगे?',
              )
  return {
    id: 'relationship-partial',
    title:
      t('Partial pattern', 'आंशिक संकेत') +
      ' · ' +
      houses
        .filter((n) => linked.has(n))
        .map((n) => topics[n])
        .join(', '),
    text: question,
    basis,
  }
}

export function relationshipReading(k: Kundli, window: DashaWindow | undefined, lang: Lang): Reading {
  const { t } = lang
  const rows = chart(k, 'D1')
  const natal = [seventhLord(rows, 'D1', lang), seventhLord(chart(k, 'D9'), 'D9', lang)]

  const fifth = lordOf(rows, 5)
  const seventh = lordOf(rows, 7)
  if (fifth.body !== seventh.body && fifth.sign === seventh.sign) {
    natal.push({
      id: 'affection-link',
      title: t('Showing affection', 'प्यार जताना'),
      text: t(
        'How do you like to show someone you care? Ask what helps them feel loved in return.',
        'आप अपना प्यार किस तरह जताना पसंद करते हैं? दूसरे व्यक्ति से भी पूछें कि उन्हें किस बात से प्यार महसूस होता है।',
      ),
      basis: [
        'D1',
        t('5th lord', 'पंचमेश') + ' ' + t(fifth.body),
        t('7th lord', 'सप्तमेश') + ' ' + t(seventh.body),
        t(rashis[fifth.sign]),
        t('House', 'भाव') + ' ' + fifth.house,
      ].join(' · '),
    })
  }
  const occupants = rows.filter(
    (p) => p.house === 7 && ['Sun', 'Mars', 'Saturn', 'Rahu', 'Ketu'].includes(p.body),
  )
  if (occupants.length)
    natal.push({
      id: 'different-priorities',
      title: t('Different priorities', 'अलग प्राथमिकताएँ'),
      text: t(
        'If opinions differ, what would each person want the other to understand before making a decision?',
        'राय अलग हो तो फ़ैसला लेने से पहले दोनों एक-दूसरे को कौन सी बात समझाना चाहेंगे?',
      ),
      basis: ['D1', t('House 7', 'भाव 7'), occupants.map((p) => t(p.body)).join(', ')].join(' · '),
    })

  const notes = [
    t(
      'Each chart uses its own seventh lord. D9 adds a question about long-term partnership.',
      'दोनों कुंडलियों में सप्तमेश अलग से देखते हैं। नवांश का सवाल लंबे समय के रिश्ते से जुड़ा है।',
    ),
  ]
  if (window)
    notes.push(
      t(
        'D1 combines houses ruled or occupied by the Mahadasha and Antardasha lords. Commitment uses 2, 7 and 11. Romance adds 5. No event date is predicted.',
        'D1 में महादशा और अन्तर्दशा स्वामियों के स्वामित्व और स्थिति से जुड़े भाव साथ देखते हैं। प्रतिबद्धता के लिए 2, 7 और 11, प्रेम के लिए इनके साथ 5 भी देखते हैं। इससे घटना की तारीख तय नहीं होती।',
      ),
    )
  return { natal, timed: window ? [periodTheme(rows, window, lang)] : [], notes }
}
