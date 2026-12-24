import { changes, corners, devtas, fieldExamples, observations, shapes, type Observation } from '../data/site'
import {
  conditionalGates,
  gateRatings,
  slopes,
  officeChecks,
  isIndustrial,
  factoryRules,
} from '../data/industry'
import { entries } from '../data/vastu'
import type { Lang } from '../data/terms'
import type { Verdict, Placement } from './vastu'

export type Site = {
  industrial?: boolean
  shape?: keyof typeof shapes
  corners?: Partial<Record<(typeof corners)[number], keyof typeof changes>>
  fields?: Record<string, Observation | Observation[]>
  westCut?: boolean
  gate?: string[]
  slope?: string
}
export type Advice = { key: string; title: string; status: Verdict; detail: string; source: string }
const dict = (v: unknown) => !!v && typeof v === 'object' && !Array.isArray(v)
// Preserve records saved before a field could have several observations.
export function fieldValues(value: Observation | Observation[] | undefined): Observation[] {
  return Array.isArray(value) ? value : value === undefined ? [] : [value]
}

function validField(value: Observation | Observation[]) {
  const values = fieldValues(value)
  return (
    values.length > 0 &&
    new Set(values).size === values.length &&
    values.every((v) => typeof v === 'string' && Object.hasOwn(observations, v)) &&
    !(values.length > 1 && values.includes('open')) &&
    !(values.includes('cut') && values.includes('extension'))
  )
}

export function validSite(s: Site) {
  return (
    dict(s) &&
    Object.keys(s).every((k) =>
      ['industrial', 'shape', 'corners', 'fields', 'gate', 'slope', 'westCut'].includes(k),
    ) &&
    (s.westCut === undefined || typeof s.westCut === 'boolean') &&
    (s.industrial === undefined || typeof s.industrial === 'boolean') &&
    (s.shape === undefined || (typeof s.shape === 'string' && Object.hasOwn(shapes, s.shape))) &&
    (s.corners === undefined ||
      (dict(s.corners) &&
        Object.entries(s.corners).every(
          ([k, v]) => corners.some((c) => c === k) && typeof v === 'string' && Object.hasOwn(changes, v),
        ))) &&
    (s.fields === undefined ||
      (dict(s.fields) &&
        Object.entries(s.fields).every(([k, v]) => devtas.some((d) => d.id === k) && validField(v)))) &&
    (s.slope === undefined || slopes.includes(s.slope)) &&
    (s.gate === undefined ||
      (Array.isArray(s.gate) &&
        new Set(s.gate).size === s.gate.length &&
        s.gate.every((c) => entries.some((e) => e.code === c))))
  )
}

export function gateCheck(site: Site, middle?: string) {
  const span = entries
    .filter((e) => site.gate?.includes(e.code))
    .map((e) => e.code)
    .join(' ')
  const outside = !!middle && !site.gate?.includes(middle)
  const selected = new Set(site.gate)
  // One continuous gate has one clockwise start, even across N8 / E1.
  const starts = entries.filter(
    (e, i) => selected.has(e.code) && !selected.has(entries[(i + entries.length - 1) % entries.length].code),
  )
  const disconnected = !!span && starts.length !== 1
  const corner = !disconnected && new Set(site.gate?.map((c) => c[0])).size > 1
  const condition = conditionalGates[span]
  const rating = gateRatings[span]
  const status: Verdict =
    !span || disconnected
      ? 'unknown'
      : outside || corner || condition
        ? 'review'
        : !rating
          ? 'unknown'
          : rating[0] === 'Moderate'
            ? 'review'
            : 'match'
  return { span, outside, corner, disconnected, condition, rating, status }
}
export function gateAdvice(site: Site, middle: string | undefined, { t }: Lang): Advice {
  const { span, outside, corner, disconnected, condition, rating, status } = gateCheck(site, middle)
  const base = {
    key: 'gate',
    status,
    title: t('Industrial gate', 'औद्योगिक द्वार') + (span ? ' · ' + span : ''),
    source: t('Industrial', 'औद्योगिक') + ' · 12–14, 31',
  }
  if (!span)
    return {
      ...base,
      detail: t('Select every sector covered by the gate in Industrial.', 'औद्योगिक खंड में द्वार के सभी पद चुनें।'),
    }
  if (disconnected)
    return {
      ...base,
      detail: t(
        'Select one continuous gate span. Check for skipped sectors or separate gates.',
        'एक द्वार के लगातार पद चुनें। छूटे हुए पद या अलग द्वार की जाँच करें।',
      ),
    }
  if (outside)
    return {
      ...base,
      detail:
        t(
          'Check the gate span. The marked midpoint lies outside it.',
          'द्वार का फैलाव जाँचें। चिह्नित मध्य बिंदु इसके बाहर है।',
        ) +
        ' (' +
        middle +
        ')',
    }
  if (corner)
    return {
      ...base,
      detail: t(
        'Check the corner. The lesson flags corner gates. Verify that the sectors are adjacent.',
        'कोने पर द्वार की समीक्षा करें। सभी पद सटे होने चाहिए।',
      ),
    }

  if (condition)
    return {
      ...base,
      detail:
        t(
          'Verify the proportion in the lesson before rating this gate.',
          'निष्कर्ष से पहले पाठ में दिया अनुपात जाँचें।',
        ) +
        ' ' +
        condition,
    }

  if (!rating)
    return {
      ...base,
      detail: t(
        'No grade for this span. Compare the listed spans for this side.',
        'इस फैलाव का मूल्यांकन उपलब्ध नहीं है। इस ओर के सूचीबद्ध पदों से तुलना करें।',
      ),
    }
  return {
    ...base,
    detail: t(...rating) + ' · ' + t('Based on the full gate width.', 'द्वार की पूरी चौड़ाई के अनुसार।'),
  }
}

export function siteAdvice(site: Site, lang: Lang, middle?: string) {
  const { t } = lang
  const list: Advice[] = []
  const { shape, industrial, slope } = site
  const plot = t('Plot', 'भूखंड') + ' · '
  const factory = t('Industrial', 'औद्योगिक') + ' · '
  const rectangle = t(
    'The industrial lesson favours a rectangle with intact corners.',
    'औद्योगिक पाठ में बिना कटाव या विस्तार वाला आयत अनुकूल है।',
  )
  if (shape) {
    const ne = site.corners?.NE
    const status: Verdict = industrial
      ? ['ns', 'ew'].includes(shape) &&
        !site.westCut &&
        !corners.some((c) => site.corners?.[c] && site.corners[c] !== 'intact')
        ? 'match'
        : 'review'
      : shape === 'cow'
        ? !ne
          ? 'unknown'
          : ne === 'cut'
            ? 'review'
            : 'match'
        : shape === 'unequal'
          ? 'unknown'
          : ['square', 'ns', 'hex', 'nNE', 'eNE'].includes(shape)
            ? 'match'
            : 'review'
    const detail = industrial
      ? rectangle
      : shape === 'cow'
        ? t(
            'Confirm the northeast corner. Gaumukhi is preferred only without a northeast cut.',
            'ईशान कोना जाँचें। गौमुखी में ईशान का कटाव नहीं होना चाहिए।',
          )
        : shape === 'unequal'
          ? t('The favourable hexagon rule requires equal sides.', 'अनुकूल षट्भुज की सभी भुजाएँ बराबर होनी चाहिए।')
          : shape === 'ns' || shape === 'ew'
            ? t(
                'For a home, compare the long axis with the preferred north–south direction.',
                'घर के लिए लंबी भुजा की तुलना अनुकूल उत्तर–दक्षिण दिशा से करें।',
              )
            : status === 'match'
              ? t(
                  'The plot lesson favours this outline. Check the corners separately.',
                  'पाठ में यह आकार अनुकूल है। कोनों की अलग जाँच करें।',
                )
              : t(
                  'Verify the outline against the survey. The lesson favours a square or a north–south rectangle.',
                  'सर्वेक्षण से आकार मिलाएँ। वर्ग या उत्तर–दक्षिण लंबा आयत अनुकूल है।',
                )
    list.push({
      key: 'shape',
      title: t('Base shape', 'मूल आकार') + ' · ' + t(...shapes[shape]),
      status,
      detail,
      source: industrial ? factory + '42' : plot + (shape === 'cow' ? '15' : '2–8'),
    })
  }
  for (const c of corners) {
    const value = site.corners?.[c]
    if (!value || value === 'intact') continue
    const positive = !industrial && c === 'NE' && value === 'extension'
    list.push({
      key: c,
      title: c + ' · ' + t(...changes[value]),
      status: positive ? 'match' : 'review',
      detail: industrial
        ? rectangle
        : positive
          ? t('The home lesson favours an extension here.', 'घर में यहाँ विस्तार अनुकूल माना गया है।')
          : t(
              'Check this corner against the original boundary and verify north.',
              'इस कोने को मूल सीमा से मिलाएँ और उत्तर की पुष्टि करें।',
            ),
      source: industrial ? factory + '42' : plot + (value === 'cut' ? '11–12' : '9–10, 13–15'),
    })
  }
  for (const d of devtas) {
    const values = fieldValues(site.fields?.[d.id])
    for (const value of values) {
      const key = values.length === 1 ? d.id : d.id + '-' + value
      if (industrial && d.id === 'BR' && value === 'pit') {
        list.push({
          key,
          title: t('Brahma · Centre pit', 'ब्रह्मा · केंद्र में गड्ढा'),
          status: 'review',
          detail: t(
            'Verify the pit against the marked centre. The lesson flags a pit in the Brahmasthan.',
            'चिह्नित केंद्र से गड्ढे का स्थान मिलाएँ। पाठ में ब्रह्मस्थान के गड्ढे की समीक्षा दी है।',
          ),
          source: factory + '16–17',
        })
        continue
      }
      const status: Verdict = d.supports.includes(value)
        ? 'match'
        : d.avoids.includes(value)
          ? value === 'door' && !industrial && entries.some((e) => e.code === d.id && e.conflict)
            ? 'mixed'
            : 'review'
          : 'unknown'
      const detail =
        status === 'unknown'
          ? t('No placement rule for this observation.', 'इस स्थिति का नियम उपलब्ध नहीं है।')
          : status === 'mixed'
            ? t(
                'The residential door lesson and the field worksheet disagree. Verify the doorway.',
                'आवासीय द्वार पाठ और पद तालिका में मतभेद है। द्वार की पुष्टि करें।',
              )
            : status === 'match'
              ? t('The worksheet favours this use.', 'तालिका में यह उपयोग अनुकूल है।')
              : d.supports.includes('open')
                ? t(
                    'The worksheet favours free space. Verify the obstruction on the plan.',
                    'तालिका में खुला स्थान अनुकूल है। नक्शे पर अवरोध की पुष्टि करें।',
                  )
                : t(
                    'The worksheet advises against this use here. Confirm the field on the plan.',
                    'तालिका में यह उपयोग वर्जित है। नक्शे से पद की पुष्टि करें।',
                  )
      const example = status === 'review' && fieldExamples[d.id]
      const option = example
        ? t(' Worksheet example for discussion · ', ' चर्चा के लिए तालिका का उदाहरण · ') + t(...example)
        : ''
      list.push({
        key,
        title: t(...d.name) + ' · ' + t(...observations[value]),
        detail: t(...d.theme) + ' · ' + detail + option,
        status,
        source: t('Entrance sheet', 'प्रवेश तालिका') + ' · ' + d.id,
      })
    }
  }
  if (industrial) {
    if (site.westCut)
      list.push({
        key: 'westCut',
        title: t('West side · Cut', 'पश्चिम दिशा · कटाव'),
        status: 'review',
        detail: t(
          'Verify the west boundary against the survey. The industrial lesson flags a west-side cut separately from the corners.',
          'पश्चिम सीमा को सर्वेक्षण से मिलाएँ। औद्योगिक पाठ में पश्चिम के कटाव की कोनों से अलग समीक्षा है।',
        ),
        source: factory + '16, 42',
      })
    if (middle || site.gate?.length) list.push(gateAdvice(site, middle, lang))
    if (slope)
      list.push({
        key: 'slope',
        title: t('Slope', 'ढलान') + ' · ' + slope,
        status: slopes.indexOf(slope) < 3 ? 'match' : 'review',
        detail:
          t(
            'Check the fall from high to low against the listed directions.',
            'ऊँचाई से निचाई की ओर ढलान इन दिशाओं से मिलाएँ।',
          ) +
          ' ' +
          slopes.slice(0, 3).join(' / '),
        source: factory + '3–5',
      })
  }
  return list
}

export function officeAdvice(room: Placement, lang: Lang, point: number): Advice[] {
  const { t } = lang
  if (!isIndustrial(room.use) || !room.office) return []
  const page = factoryRules[room.use].page
  const rows: Advice[] = []
  for (const [id, rule] of officeChecks(room.use)) {
    const answer = room.office[id]
    if (!answer) continue
    const match = rule.preferred.includes(answer)
    rows.push({
      key: 'office-' + point + '-' + id,
      title: t(...rule.label) + ' · ' + t(...rule.options[answer]),
      status: match ? 'match' : 'review',
      detail: match
        ? t('This observation matches the office lesson.', 'यह अवलोकन कार्यालय के पाठ के अनुरूप है।')
        : t(...rule.recommendation),
      source: t('Layout point ', 'नक्शे का बिंदु ') + point + ' · ' + t('Industrial', 'औद्योगिक') + ' ' + page,
    })
  }
  return rows
}
