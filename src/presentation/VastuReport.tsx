import { factoryRules, isIndustrial } from '../data/industry'
import { gateAdvice } from '../core/site'
import { useState } from 'react'
import { Check, CircleHelp, Info, Pencil, Ruler, ScanEye, Scale } from 'lucide-react'
import type { Lang } from '../data/terms'
import { activities, elements, verdicts, entries, zones, type Activity } from '../data/vastu'
import {
  aaya,
  alternatives,
  clockForZone,
  checkBearing,
  sectorRange,
  type Inspection,
  type Dimensions,
  type Verdict,
} from '../core/vastu'
import { degrees } from './VastuForms'

export function Status({ status, lang: { t } }: { status?: Verdict; lang: Lang }) {
  const Icon =
    status === 'match' ? Check : status === 'review' ? ScanEye : status === 'mixed' ? Scale : CircleHelp
  return (
    <span className={'vs-status vs-' + (status ?? 'empty')}>
      <Icon size={15} />
      {status ? t(...verdicts[status]) : t('Unplaced', 'स्थान बाकी')}
    </span>
  )
}

export function explanation({ room, result, gate, incompatible }: Inspection, lang: Lang) {
  const { t } = lang
  if (incompatible)
    return t(
      'Edit the room type to match this property use, or switch the review type in Industrial.',
      'संपत्ति के अनुसार कमरे का उपयोग बदलें या औद्योगिक खंड में समीक्षा का प्रकार बदलें।',
    )
  if (gate) return gateAdvice(gate, result?.code, lang).detail
  if (!result)
    return room.at === null
      ? t('Enter the bearing or tap the map to locate this point.', 'इस बिंदु के लिए डिग्री भरें या नक्शे पर टैप करें।')
      : t(
          'This point is at the centre. Move it away from the centre to read its direction.',
          'यह बिंदु केंद्र पर है। दिशा जानने के लिए इसे केंद्र से दूर रखें।',
        )
  if (isIndustrial(room.use)) {
    const rule = factoryRules[room.use]
    const guide = rule.avoid
      ? t('Avoid ', 'इनसे बचें ') + rule.avoid
      : t('Preferred zones ', 'अनुकूल क्षेत्र ') + rule.prefer
    return (
      guide + ' · ' + t('Industrial', 'औद्योगिक') + ' ' + rule.page + (rule.tip ? ' · ' + t(...rule.tip) : '')
    )
  }
  if (room.use === 'entrance') {
    if (result.verdict === 'mixed')
      return t(
        'The door lesson lists this sector as preferred. The entrance worksheet advises against a door here. Review both before drawing a conclusion.',
        'द्वार के पाठ में यह पद अनुकूल है, पर प्रवेश तालिका यहाँ द्वार से मना करती है। निष्कर्ष से पहले दोनों संदर्भ देखें।',
      )
    if (result.verdict === 'match')
      return t(
        'The door lesson includes this sector among the preferred main entrances.',
        'द्वार के पाठ में यह पद मुख्य प्रवेश के लिए अनुकूल माना गया है।',
      )
    return t(
      'The door lesson leaves this sector off its preferred list. Confirm the centre and doorway position before comparing alternatives.',
      'द्वार के पाठ में यह पद अनुकूल सूची में नहीं है। अन्य विकल्प देखने से पहले केंद्र और द्वार के स्थान की पुष्टि करें।',
    )
  }
  switch (result.verdict) {
    case 'match':
      return t('The zone table lists this use here.', 'दिशा तालिका इस क्षेत्र में इस उपयोग को अनुकूल मानती है।')
    case 'review':
      return t(
        'The zone table advises against this use here. Compare the alternatives below with the actual layout.',
        'दिशा तालिका इस क्षेत्र में इस उपयोग से बचने को कहती है। नीचे दिए विकल्पों की तुलना वास्तविक नक्शे से करें।',
      )
    case 'mixed':
      return result.zone.unclear?.includes(room.use)
        ? t(
            'The notes combine drawing room and storage in one ambiguous label. This placement needs a separate review.',
            'तालिका में बैठक और भंडार एक ही अस्पष्ट नाम से लिखे हैं। इस स्थान की अलग समीक्षा करें।',
          )
        : t(
            'The notes list this use as both suitable and unsuitable in the northeast. Check with the practitioner.',
            'नोट्स में उत्तरपूर्व में इस उपयोग को अनुकूल और प्रतिकूल दोनों लिखा है। विशेषज्ञ से जाँचें।',
          )
    case 'unknown':
      return t(
        'The zone table gives no rule for this use. No recommendation has been inferred.',
        'इस उपयोग के लिए तालिका में नियम नहीं है। कोई अनुमान नहीं लगाया गया है।',
      )
  }
}

export function readingName(check: Inspection, { t }: Lang) {
  const { use, name } = check.room
  return name ? name + ' · ' + t(...activities[use]) : t(...activities[use])
}

export function Finding({
  item,
  index,
  lang,
  print = false,
}: {
  item: Inspection
  index: number
  lang: Lang
  print?: boolean
}) {
  const { t } = lang
  const { result: r, room, bearing } = item
  const door = room.use === 'entrance'
  const el = r && elements[r.zone.element]
  return (
    <article className="vs-reading">
      <div className="vs-reading-title">
        <h3>
          {print ? index + 1 + '. ' : ''}
          {readingName(item, lang)}
        </h3>
        {print && <Status lang={lang} status={r?.verdict} />}
      </div>
      {r && el && bearing !== null && (
        <>
          <p className="vs-bearing">
            {door ? r.entry.code + ' · ' + t(...r.entry.devta) + ' · ' : ''}
            {t(...r.zone.name)} · {degrees(bearing)}
          </p>
          <p className="vs-meta">
            {r.start}° – {r.end}° ·{' '}
            {typeof room.at === 'number' ? t('Manual', 'हाथ से माप') : t('Plan point', 'नक्शे का बिंदु')}
            {door ? ' · ' + t(...r.entry.theme) : ''}
          </p>
        </>
      )}
      <p
        className={
          !isIndustrial(room.use) && room.use !== 'entrance' && r && ['match', 'review'].includes(r.verdict)
            ? 'vs-screen'
            : ''
        }
      >
        {explanation(item, lang)}
      </p>
      {r?.boundary && (
        <p className="vs-warning">
          <Info size={16} />
          {t('On the boundary of ', 'सीमा पर ') +
            r.previous +
            ' / ' +
            r.code +
            t(
              '. Check the measurement. The clockwise sector is shown.',
              '। माप जाँचें। घड़ी की दिशा वाला क्षेत्र दिखाया गया है।',
            )}
        </p>
      )}
      {r?.nearBoundary && (
        <p className="vs-warning">
          <Info size={16} />
          {t('Very close to ', 'बहुत पास ') +
            r.adjacent +
            t(
              '. The sector uses the unrounded measurement. Check the original bearing.',
              '। पद बिना पूर्णांकित किए माप से तय हुआ है। मूल डिग्री की जाँच करें।',
            )}
        </p>
      )}
      {!item.incompatible && !item.gate && !isIndustrial(room.use) && r && r.verdict !== 'match' && (
        <p className="vs-options">
          <b>{t('Preferred alternatives', 'अनुकूल विकल्प')}</b> {alternatives(room.use).join(' · ')}
        </p>
      )}
      {r && el && (
        <div className="vs-attributes">
          <div>
            <span>
              {r.zone.code} · {t('Zone theme', 'क्षेत्र का विषय')}
            </span>
            <strong>{t(...r.zone.theme)}</strong>
          </div>
          <div>
            <span>{t('Element and colour', 'तत्व और रंग')}</span>
            <strong>
              {t(...el.name)} · {t(...el.color)}
            </strong>
          </div>
          <div>
            <span>{t('Traditional time', 'पारंपरिक समय')}</span>
            <strong>{clockForZone(r.zoneIndex)}</strong>
          </div>
        </div>
      )}
    </article>
  )
}

export function Measurements({
  size,
  lang: { t, locale },
  edit,
}: {
  size?: Dimensions
  lang: Lang
  edit: () => void
}) {
  const result = size && aaya(size)
  const label = t('Aaya and Vyaya', 'आय और व्यय')
  const format = (n: number) => n.toLocaleString(locale, { maximumFractionDigits: 5 })
  const length = (inches: number) => Math.floor(inches / 12) + '′ ' + (inches % 12) + '″'
  const compare =
    result &&
    (result.aaya === result.vyaya
      ? t('Equal remainders', 'दोनों शेष समान हैं')
      : result.aaya > result.vyaya
        ? t('Aaya is greater', 'आय अधिक है')
        : t('Vyaya is greater', 'व्यय अधिक है'))
  return (
    <section className={'panel vs-measures' + (size ? '' : ' vs-screen')}>
      <div className="vs-heading">
        <h2>
          <Ruler size={20} />
          {label}
        </h2>
        <button className="text-btn" onClick={edit}>
          <Pencil size={15} />
          {size ? t('Edit dimensions', 'माप बदलें') : t('Add dimensions', 'माप जोड़ें')}
        </button>
      </div>
      {result && size ? (
        <div className="vs-measure-content">
          <div className="vs-equation">
            <span>
              {length(size.length)} × {length(size.width)} = {format(result.area)} {t('sq ft', 'वर्ग फ़ुट')}
            </span>
            <span>
              {t('Aaya', 'आय')} · {format(result.area)} mod 8 = <b>{format(result.aaya)}</b>
            </span>
            <span>
              {t('Vyaya', 'व्यय')} · ({format(result.area)} × 3) mod 8 = <b>{format(result.vyaya)}</b>
            </span>
          </div>
          <p>
            {compare} ·{' '}
            {result.number
              ? t('Direction number ', 'दिशा अंक ') + result.number + ' (' + result.direction + ')'
              : t('Fractional remainder. No direction assigned.', 'शेष भिन्न में है। दिशा तय नहीं की गई।')}
          </p>
          <p className="vs-meta">
            {t(
              '“mod” means the remainder after division. Compare the remainders in square feet. Only the 1–8 direction table treats zero as 8.',
              '“mod” भाग देने पर बचा शेष है। तुलना वर्ग फ़ुट में करें। केवल 1–8 की दिशा तालिका में शून्य को 8 माना है।',
            )}
          </p>
        </div>
      ) : (
        <p className="vs-measure-content">
          {t(
            'Optional calculation for a rectangular plot or room, using feet and inches.',
            'आयताकार भूखंड या कमरे के लिए फ़ुट और इंच में वैकल्पिक गणना।',
          )}
        </p>
      )}
    </section>
  )
}

export function Reference({
  lang,
  initial,
  industrial,
}: {
  lang: Lang
  initial: Activity
  industrial: boolean
}) {
  const { t } = lang
  const [use, setUse] = useState<Activity>(
    initial !== 'entrance' && isIndustrial(initial) !== industrial ? 'entrance' : initial,
  )
  const door = use === 'entrance'
  const sectors = door ? entries : zones
  return (
    <div className="vs-reference">
      <label className="vs-expanded-choice">
        {t('Compare positions for', 'स्थान की तुलना करें')}
        <select value={use} onChange={(e) => setUse(e.target.value as Activity)}>
          {Object.entries(activities)
            .filter(([key]) => key === 'entrance' || isIndustrial(key) === industrial)
            .map(([key, pair]) => (
              <option value={key} key={key}>
                {t(...pair)}
              </option>
            ))}
        </select>
      </label>
      <p className="vs-guidance">
        {industrial
          ? t(
              'For the gate, use the full span in Industrial. Room comparisons use the industrial lesson.',
              'द्वार का पूरा फैलाव औद्योगिक खंड में चुनें। कमरे औद्योगिक पाठ के अनुसार जाँचे जाते हैं।',
            )
          : door
            ? t(
                'The door lesson favours 12 sectors. The entrance worksheet disagrees on E5 and S3.',
                'द्वार के पाठ में 12 पद अनुकूल हैं। प्रवेश तालिका में E5 और S3 पर मतभेद है।',
              )
            : t(
                'The 16 zones follow the activity table. A missing or conflicting entry requires separate review.',
                '16 क्षेत्रों के लिए उपयोग तालिका ली गई है। अधूरी या विरोधी जानकारी अलग से जाँचें।',
              )}
      </p>
      <div
        key={use}
        className="vs-guide-list"
        role="region"
        tabIndex={0}
        aria-label={t('Sector list', 'दिशा सूची')}
      >
        {sectors.map((s, i) => {
          const range = sectorRange(i, door)
          const r = checkBearing(use, (range.start + range.end) / 2)
          const el = elements[r.zone.element]
          return (
            <div className="vs-guide-row" key={s.code}>
              <span className="vs-zone" style={{ background: el.tint, color: el.ink }}>
                {s.code}
              </span>
              <div>
                <strong>
                  {door ? t(...r.entry.devta) : t(...r.zone.name)} · {r.start}° – {r.end}°
                </strong>
                <p>
                  {door
                    ? t(...r.entry.theme) + ' · ' + r.zone.code
                    : t(...r.zone.theme) + ' · ' + clockForZone(r.zoneIndex)}
                </p>
                <p>
                  {t(...el.name)} · {t(...el.color)} · {t(...el.metal)}
                </p>
              </div>
              <Status lang={lang} status={industrial && door ? 'unknown' : r.verdict} />
            </div>
          )
        })}
      </div>
    </div>
  )
}
