import type { TextPair } from './readingText'

// Industrial Vastu, pp. 20–28. Door directions refer to their function.
export const industrialUses = {
  raw: ['Raw materials', 'कच्चा माल'],
  rawDoor: ['Raw material room door', 'कच्चे माल के कक्ष का द्वार'],
  finished: ['Finished goods', 'तैयार माल'],
  inward: ['Goods receiving door', 'माल आने का द्वार'],
  dispatch: ['Dispatch door', 'माल भेजने का द्वार'],
  scrap: ['Scrap', 'स्क्रैप'],
  quarters: ['Staff quarters', 'कर्मचारी आवास'],
  accounts: ['Accounts office', 'लेखा कार्यालय'],
  director: ['Director’s office', 'निदेशक कक्ष'],
  manager: ['Manager’s office', 'प्रबंधक कक्ष'],
  staff: ['Staff office', 'कर्मचारी कार्यालय'],
  conference: ['Conference room', 'सम्मेलन कक्ष'],
  temple: ['Factory temple', 'कारखाने का मंदिर'],
} satisfies Record<string, TextPair>

export type IndustrialUse = keyof typeof industrialUses
export const isIndustrial = (use: string): use is IndustrialUse => Object.hasOwn(industrialUses, use)
type Rule = { page: number; prefer?: string; avoid?: string; tip?: TextPair }
export const factoryRules: Record<IndustrialUse, Rule> = {
  raw: { page: 20, prefer: 'SSE S SW WSW W NW' },
  rawDoor: { page: 20, avoid: 'SW' },
  finished: {
    page: 21,
    prefer: 'NNW NW',
    tip: ['Consider light colours, white or off-white.', 'हल्के, सफ़ेद या ऑफ़-व्हाइट रंग पर विचार करें।'],
  },
  inward: { page: 21, avoid: 'S SW' },
  dispatch: { page: 21, prefer: 'N NNE' },
  scrap: { page: 22, prefer: 'NW SSW WNW' },
  quarters: { page: 23, prefer: 'SE SSE S' },
  accounts: {
    page: 24,
    prefer: 'N NE NNE WSW',
    tip: [
      'Check seating toward N, E or W and look for a northeast cut.',
      'उत्तर, पूर्व या पश्चिम की ओर बैठने और ईशान में कटाव की जाँच करें।',
    ],
  },
  director: { page: 26, prefer: 'WSW SW E W' },
  manager: { page: 27, prefer: 'E W WSW N' },
  staff: {
    page: 27,
    prefer: 'WSW SW E W',
    tip: ['Check whether employees face north.', 'जाँचें कि कर्मचारी उत्तर की ओर बैठते हैं या नहीं।'],
  },
  conference: {
    page: 28,
    prefer: 'ENE E WSW SW N',
    tip: ['Check whether the speaker faces north.', 'वक्ता के लिए उत्तर की ओर मुख देखें।'],
  },
  temple: {
    page: 28,
    prefer: 'W NE',
    tip: ['The lesson gives W first and NE as an alternative.', 'पाठ में पश्चिम पहली पसंद है और ईशान विकल्प है।'],
  },
}

export function factoryMatch(use: IndustrialUse, zone: string) {
  const rule = factoryRules[use]
  return rule.avoid ? !rule.avoid.split(' ').includes(zone) : rule.prefer!.split(' ').includes(zone)
}

// Industrial Vastu, pp. 12–14. A gate spans a set of sectors.
// Do not assign an unconditional rating to a proportion-dependent span.
export const gateRatings: Record<string, TextPair> = {
  'N3 N4': ['Excellent', 'उत्तम'],
  'N3 N4 N5': ['Very good', 'बहुत अच्छा'],
  'N4 N5': ['Very good', 'बहुत अच्छा'],
  'N2 N3 N4': ['Moderate', 'मध्यम'],
  'N3 N4 N5 N6': ['Moderate', 'मध्यम'],
  'E3 E4': ['Excellent', 'उत्तम'],
  'E3 E4 E5': ['Very good', 'बहुत अच्छा'],
  'E2 E3': ['Good', 'अच्छा'],
  'E4 E5': ['Good', 'अच्छा'],
  'E2 E3 E4 E5': ['Good', 'अच्छा'],
  S4: ['Excellent', 'उत्तम'],
  'S4 S5': ['Good', 'अच्छा'],
  'W4 W5': ['Excellent', 'उत्तम'],
}
export const conditionalGates: Record<string, string> = {
  'S3 S4': '75%',
  'W3 W4 W5': 'W3 · 20%',
  'W4 W5 W6': 'W6 · 20%',
}
export const slopes = ['SW → NE', 'W → E', 'S → N', 'E → W', 'N → S', 'NW → SE']

// The facing of a person is measured independently of a room's location.
const compass = {
  N: ['North', 'उत्तर'],
  E: ['East', 'पूर्व'],
  S: ['South', 'दक्षिण'],
  W: ['West', 'पश्चिम'],
} satisfies Record<string, TextPair>
const yesNo = { yes: ['Yes', 'हाँ'], no: ['No', 'नहीं'] } satisfies Record<string, TextPair>
const longAxis = { ns: ['North–south', 'उत्तर–दक्षिण'], ew: ['East–west', 'पूर्व–पश्चिम'] } satisfies Record<
  string,
  TextPair
>
type OfficeRule = {
  uses: IndustrialUse[]
  label: TextPair
  options: Record<string, TextPair>
  preferred: string[]
  recommendation: TextPair
}
const officeRules: Record<string, OfficeRule> = {
  accountsFacing: {
    uses: ['accounts'],
    label: ['Accountant faces', 'लेखाकार का मुख'],
    options: compass,
    preferred: ['N', 'E', 'W'],
    recommendation: [
      'Compare the desk with north, east or west facing.',
      'मेज़ की दिशा उत्तर, पूर्व या पश्चिम से मिलाएँ।',
    ],
  },
  tableWall: {
    uses: ['accounts'],
    label: ['Table touches wall', 'मेज़ दीवार से सटी है'],
    options: yesNo,
    preferred: ['no'],
    recommendation: ['Check for a gap between the desk and the wall.', 'मेज़ और दीवार के बीच जगह जाँचें।'],
  },
  staffFacing: {
    uses: ['staff'],
    label: ['Employees face', 'कर्मचारियों का मुख'],
    options: compass,
    preferred: ['N'],
    recommendation: [
      'Compare the seating with a north-facing arrangement.',
      'बैठने की व्यवस्था की तुलना उत्तरमुखी व्यवस्था से करें।',
    ],
  },
  speakerFacing: {
    uses: ['conference'],
    label: ['Speaker faces', 'वक्ता का मुख'],
    options: compass,
    preferred: ['N'],
    recommendation: ['Check the speaker’s position relative to north.', 'उत्तर की ओर वक्ता का स्थान जाँचें।'],
  },
  longAxis: {
    uses: ['conference'],
    label: ['Longer room axis', 'कमरे का लंबा अक्ष'],
    options: longAxis,
    preferred: ['ns'],
    recommendation: [
      'The lesson favours a longer north–south axis.',
      'पाठ में उत्तर–दक्षिण अक्ष लंबा होना अनुकूल है।',
    ],
  },
  circular: {
    uses: ['director'],
    label: ['Circular office', 'गोल कार्यालय'],
    options: yesNo,
    preferred: ['no'],
    recommendation: [
      'The office lesson advises against a circular layout.',
      'पाठ में गोल कार्यालय से बचने को कहा है।',
    ],
  },
}
export const officeChecks = (use: string) =>
  Object.entries(officeRules).filter(([, rule]) => isIndustrial(use) && rule.uses.includes(use))
export type OfficeAnswers = Record<string, string>
export function validOffice(use: string, answers: OfficeAnswers) {
  return (
    !!answers &&
    typeof answers === 'object' &&
    !Array.isArray(answers) &&
    Object.entries(answers).every(
      ([key, v]) =>
        typeof v === 'string' &&
        officeChecks(use).some(([id, rule]) => id === key && Object.hasOwn(rule.options, v)),
    )
  )
}
