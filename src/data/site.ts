import { entries } from './vastu'
import type { TextPair } from './readingText'

export const corners = ['NW', 'NE', 'SW', 'SE'] as const
export const changes = {
  intact: ['Intact', 'अखंड'],
  cut: ['Cut', 'कटाव'],
  extension: ['Extension', 'विस्तार'],
} satisfies Record<string, TextPair>
export const shapes = {
  square: ['Square', 'वर्ग'],
  ns: ['Rectangle · longer N–S', 'आयत · उत्तर–दक्षिण लंबा'],
  ew: ['Rectangle · longer E–W', 'आयत · पूर्व–पश्चिम लंबा'],
  triangle: ['Triangle', 'त्रिकोण'],
  circle: ['Circle', 'वृत्त'],
  pentagon: ['Pentagon', 'पंचभुज'],
  hex: ['Equal-sided hexagon', 'समबाहु षट्भुज'],
  unequal: ['Unequal-sided hexagon', 'असमान षट्भुज'],
  nNE: ['Trapezoid · N side extends to NE', 'समलंब · उत्तर से ईशान'],
  eNE: ['Trapezoid · E side extends to NE', 'समलंब · पूर्व से ईशान'],
  sSE: ['Trapezoid · S side extends to SE', 'समलंब · दक्षिण से आग्नेय'],
  sSW: ['Trapezoid · S side extends to SW', 'समलंब · दक्षिण से नैऋत्य'],
  wNW: ['Trapezoid · W side extends to NW', 'समलंब · पश्चिम से वायव्य'],
  nNW: ['Trapezoid · N side extends to NW', 'समलंब · उत्तर से वायव्य'],
  cow: ['Gaumukhi · narrow road frontage', 'गौमुखी · सड़क पर संकरा मुख'],
} satisfies Record<string, TextPair>

// Entrance sheet, rows 2–46. A blank condition means the sheet gives no use test.
export const observations = {
  open: ['Free space', 'खुला स्थान'],
  pit: ['Pit', 'गड्ढा'],
  pillar: ['Pillar', 'स्तंभ'],
  wall: ['Wall', 'दीवार'],
  toilet: ['Toilet', 'शौचालय'],
  heavy: ['Heavy items', 'भारी सामान'],
  store: ['Storage', 'भंडार'],
  officeDoor: ['Office entrance', 'कार्यालय का प्रवेश'],
  bin: ['Dustbin', 'कूड़ादान'],
  washer: ['Washing machine', 'वॉशिंग मशीन'],
  black: ['Black colour', 'काला रंग'],
  sleep: ['Sleeping', 'सोने का स्थान'],
  kitchen: ['Kitchen', 'रसोई'],
  door: ['Entrance', 'प्रवेश द्वार'],
  mirror: ['Mirror', 'दर्पण'],
  blue: ['Blue colour', 'नीला रंग'],
  sewer: ['Drainage', 'जल निकासी'],
  sewing: ['Sewing machine', 'सिलाई मशीन'],
  yellow: ['Yellow colour', 'पीला रंग'],
  water: ['Water body', 'जल स्रोत'],
  tank: ['Water storage', 'जल भंडारण'],
  cut: changes.cut,
  extension: changes.extension,
  tools: ['Tools', 'औज़ार'],
  red: ['Red colour', 'लाल रंग'],
  shoes: ['Shoe rack', 'जूता रैक'],
  iron: ['Ironing table', 'इस्त्री की मेज़'],
  study: ['Study table', 'अध्ययन की मेज़'],
  living: ['Living room', 'बैठक कक्ष'],
  dining: ['Dining table', 'भोजन की मेज़'],
  music: ['Musical instrument', 'वाद्य यंत्र'],
  bed: ['Bed', 'पलंग'],
} satisfies Record<string, TextPair>
export type Observation = keyof typeof observations
export type Devta = {
  id: string
  name: TextPair
  theme: TextPair
  supports: Observation[]
  avoids: Observation[]
  sectors: string[]
}
const exclusions: Record<string, Observation[]> = {
  E1: ['heavy', 'store', 'officeDoor', 'toilet'],
  E2: ['bin', 'toilet', 'washer'],
  E3: ['toilet', 'black'],
  E4: ['black', 'toilet', 'sleep'],
  E5: ['kitchen', 'door', 'toilet'],
  E6: ['mirror', 'blue'],
  E7: ['sewer', 'blue', 'sewing'],
  E8: ['door', 'store'],
  S1: ['door', 'sleep', 'yellow'],
  S2: ['blue', 'toilet'],
  S3: ['door', 'sleep', 'toilet'],
  S4: ['blue', 'water'],
  S5: ['toilet', 'tank'],
  S6: ['cut', 'extension', 'sleep'],
  S7: ['door', 'extension'],
  S8: ['toilet'],
  W1: ['heavy', 'tools', 'toilet', 'sewer'],
  W2: ['toilet'],
  W3: ['red', 'toilet'],
  W4: ['toilet', 'red'],
  W5: ['toilet', 'red'],
  W6: ['cut', 'extension', 'door'],
  W7: ['toilet'],
  W8: ['toilet'],
  N1: ['door', 'toilet'],
  N2: ['shoes', 'iron'],
  N3: ['toilet'],
  N4: ['toilet'],
  N5: ['toilet'],
  N6: ['bin', 'heavy', 'water', 'kitchen', 'store', 'door', 'toilet'],
  N7: ['cut', 'extension', 'toilet'],
  N8: ['cut', 'extension', 'toilet'],
}
const supports: Record<string, Observation[]> = {
  S4: ['door'],
  S6: ['music', 'dining'],
  S8: ['tools'],
  W2: ['bed'],
  W3: ['study'],
  W4: ['living'],
  W5: ['sleep'],
  W7: ['bin'],
}
const inner = (id: string, name: TextPair, theme: TextPair, range: string): Devta => {
  const free = range.length <= 1
  return {
    id,
    name,
    theme,
    sectors: free
      ? entries.filter((e) => range && e.code.startsWith(range)).map((e) => e.code)
      : range.split(' '),
    supports: free ? ['open'] : [],
    avoids: free ? ['pillar', 'wall', 'toilet'] : [],
  }
}
export const devtas: Devta[] = [
  ...entries.map((e) => ({
    id: e.code,
    name: e.devta,
    theme: e.theme,
    sectors: [e.code],
    supports: supports[e.code] ?? [],
    avoids: exclusions[e.code],
  })),
  inner('AP', ['Apah', 'आपः'], ['Distribution', 'वितरण'], 'N7 N8'),
  inner('AV', ['Apavatsa', 'आपवत्स'], ['Nourishment and career', 'पोषण और करियर'], 'E1 E2'),
  inner('SA', ['Savita', 'सविता'], ['Inspiration', 'प्रेरणा'], 'E7 E8'),
  inner('ST', ['Savitra', 'सवित्र'], ['Momentum', 'गति'], 'S1 S2'),
  inner('IN', ['Indra', 'इन्द्र'], ['Protection and growth', 'रक्षा और विकास'], 'S7 S8'),
  inner('JA', ['Jaya', 'जय'], ['Tools and victory', 'साधन और विजय'], 'W1 W2'),
  inner('RU', ['Rudra', 'रुद्र'], ['Direction and control', 'दिशा और नियंत्रण'], 'W7 W8'),
  inner('RA', ['Rajyakshma', 'राजयक्ष्मा'], ['Holding and enforcement', 'धारण और अनुशासन'], 'N1 N2'),
  inner('BH', ['Bhudhar', 'भूधर'], ['Routine and tasks', 'दिनचर्या और कार्य'], 'N'),
  inner('AR', ['Aryama', 'अर्यमा'], ['Connections', 'संपर्क'], 'E'),
  inner('VI', ['Vivaswan', 'विवस्वान'], ['Managing change', 'बदलाव का प्रबंधन'], 'S'),
  inner('MI', ['Mitra', 'मित्र'], ['Friendship and motivation', 'मित्रता और प्रेरणा'], 'W'),
  inner('BR', ['Brahma', 'ब्रह्मा'], ['Purpose and creation', 'उद्देश्य और सृजन'], ''),
]
// North-up transcription of the 81-pada diagram. Repeated cells share a single control.
export const mandala = [
  'N1 N2 N3 N4 N5 N6 N7 N8 E1',
  'W8 RU N3 N4 N5 N6 N7 AV E2',
  'W7 W7 RA BH BH BH AP E3 E3',
  'W6 W6 MI BR BR BR AR E4 E4',
  'W5 W5 MI BR BR BR AR E5 E5',
  'W4 W4 MI BR BR BR AR E6 E6',
  'W3 W3 IN VI VI VI SA E7 E7',
  'W2 JA S7 S6 S5 S4 S3 ST E8',
  'W1 S8 S7 S6 S5 S4 S3 S2 S1',
].map((row) => row.split(' '))

// One non-structural example per applicable Entrance row, for discussion.
export const fieldExamples: Record<string, TextPair> = {
  E1: ['hanging bell', 'लटकती घंटी'],
  E2: ['fruit basket', 'फलों की टोकरी'],
  E3: ['colourful flowers in a green pot', 'हरे गमले में रंगीन फूल'],
  E4: ['orange colour', 'नारंगी रंग'],
  E5: ['clean, tidy space', 'साफ़-सुथरी जगह'],
  E6: ['black and white rabbit figure', 'काले और सफ़ेद खरगोश की आकृति'],
  E7: ['Kamadhenu figure', 'कामधेनु की आकृति'],
  E8: ['Shri Yantra', 'श्री यंत्र'],
  S1: ['pair of red horses', 'लाल घोड़ों का जोड़ा'],
  S2: ['family photo', 'परिवार की तस्वीर'],
  S3: ['red elephant figure', 'लाल हाथी की आकृति'],
  S5: ['picture of twelve running horses', 'बारह दौड़ते घोड़ों का चित्र'],
  S6: observations.music,
  S7: ['yellow clay vase', 'पीला मिट्टी का फूलदान'],
  S8: ['certificate', 'प्रमाण पत्र'],
  W1: ['ancestor photo in a golden frame', 'सुनहरे फ्रेम में पूर्वजों की तस्वीर'],
  W2: ['account books', 'बहीखाता'],
  W3: ['pen stand', 'पेन स्टैंड'],
  W4: ['white flowers', 'सफ़ेद फूल'],
  W5: ['black circle', 'काला वृत्त'],
  W6: ['Ashoka pillar symbol', 'अशोक स्तंभ का प्रतीक'],
  W7: ['brass deer', 'पीतल का हिरण'],
  W8: ['flowing water', 'बहता जल'],
  N1: ['pair of white horses', 'सफ़ेद घोड़ों का जोड़ा'],
  N2: ['Lakshmi figure', 'लक्ष्मी की प्रतिमा'],
  N3: ['white horses', 'सफ़ेद घोड़े'],
  N4: ['pyramid', 'पिरामिड'],
  N5: ['picture of an aeroplane', 'हवाई जहाज़ की तस्वीर'],
  N6: ['brass lion', 'पीतल का सिंह'],
  N7: ['teacher’s photo', 'गुरु की तस्वीर'],
  N8: ['Buddha figure', 'बुद्ध की प्रतिमा'],
}
