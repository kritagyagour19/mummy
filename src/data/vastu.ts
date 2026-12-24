import { industrialUses } from './industry'
import type { TextPair } from './readingText'

export const activities = {
  entrance: ['Main entrance', 'मुख्य द्वार'],
  kitchen: ['Kitchen', 'रसोई'],
  bedroom: ['Bedroom', 'शयनकक्ष'],
  toilet: ['Toilet', 'शौचालय'],
  study: ['Study', 'अध्ययन कक्ष'],
  puja: ['Puja room', 'पूजा कक्ष'],
  dining: ['Dining room', 'भोजन कक्ष'],
  hall: ['Hall', 'हॉल'],
  drawing: ['Drawing room', 'बैठक'],
  guest: ['Guest room', 'अतिथि कक्ष'],
  store: ['Storeroom', 'भंडार कक्ष'],
  ...industrialUses,
} satisfies Record<string, TextPair>

export type Activity = keyof typeof activities
type Use = Exclude<Activity, 'entrance'>
export const elements = {
  water: {
    name: ['Water', 'जल'],
    color: ['Blue', 'नीला'],
    metal: ['Aluminium', 'एल्युमिनियम'],
    ink: '#265d89',
    tint: '#e2f0fb',
  },
  air: {
    name: ['Air', 'वायु'],
    color: ['Green', 'हरा'],
    metal: ['Stainless steel', 'स्टेनलेस स्टील'],
    ink: '#266959',
    tint: '#ddf3e9',
  },
  fire: {
    name: ['Fire', 'अग्नि'],
    color: ['Red', 'लाल'],
    metal: ['Brass', 'पीतल'],
    ink: '#9f4330',
    tint: '#fce5db',
  },
  earth: {
    name: ['Earth', 'पृथ्वी'],
    color: ['Yellow', 'पीला'],
    metal: ['Copper', 'ताँबा'],
    ink: '#885619',
    tint: '#faedce',
  },
  space: {
    name: ['Space', 'आकाश'],
    color: ['White', 'सफ़ेद'],
    metal: ['Iron', 'लोहा'],
    ink: '#5b5088',
    tint: '#eeeafa',
  },
} satisfies Record<string, { name: TextPair; color: TextPair; metal: TextPair; ink: string; tint: string }>

type Zone = {
  code: string
  name: TextPair
  element: keyof typeof elements
  theme: TextPair
  accepts: Use[]
  avoids: Use[]
  unclear?: Use[]
}

// Clockwise from north. Activities follow the Zone sheet, independent of the
// narrower entrance rules. Keep conflicting and incomplete cells visible.
export const zones: Zone[] = [
  {
    code: 'N',
    name: ['North', 'उत्तर'],
    element: 'water',
    theme: ['New opportunities', 'नए अवसर'],
    accepts: ['puja', 'dining', 'bedroom', 'hall', 'study', 'drawing'],
    avoids: ['kitchen', 'toilet', 'guest', 'store'],
  },
  {
    code: 'NNE',
    name: ['North-northeast', 'उत्तर-उत्तरपूर्व'],
    element: 'water',
    theme: ['Wellbeing', 'स्वस्थ दिनचर्या'],
    accepts: ['puja', 'dining', 'hall', 'study', 'bedroom'],
    avoids: ['kitchen', 'toilet'],
    unclear: ['drawing', 'store'],
  },
  {
    code: 'NE',
    name: ['Northeast', 'उत्तरपूर्व'],
    element: 'water',
    theme: ['Clarity of thought', 'विचारों की स्पष्टता'],
    accepts: ['kitchen', 'toilet'],
    avoids: ['kitchen', 'toilet', 'bedroom', 'store'],
    unclear: ['drawing', 'store'],
  },
  {
    code: 'ENE',
    name: ['East-northeast', 'पूर्व-उत्तरपूर्व'],
    element: 'air',
    theme: ['Play and renewal', 'मनोरंजन और ताज़गी'],
    accepts: ['puja', 'dining', 'drawing', 'hall', 'bedroom'],
    avoids: ['kitchen', 'toilet', 'study', 'store'],
  },
  {
    code: 'E',
    name: ['East', 'पूर्व'],
    element: 'air',
    theme: ['Social connection', 'सामाजिक मेलजोल'],
    accepts: ['puja', 'dining', 'drawing', 'hall', 'study', 'bedroom'],
    avoids: ['kitchen', 'toilet', 'store'],
  },
  {
    code: 'ESE',
    name: ['East-southeast', 'पूर्व-दक्षिणपूर्व'],
    element: 'air',
    theme: ['Reflection and analysis', 'मंथन और विश्लेषण'],
    accepts: ['toilet', 'store'],
    avoids: ['puja', 'kitchen', 'dining', 'hall', 'bedroom', 'study'],
  },
  {
    code: 'SE',
    name: ['Southeast', 'दक्षिणपूर्व'],
    element: 'fire',
    theme: ['Fire and circulation', 'अग्नि और धन प्रवाह'],
    accepts: ['kitchen', 'dining', 'drawing', 'hall', 'study', 'store'],
    avoids: ['puja', 'toilet'],
  },
  {
    code: 'SSE',
    name: ['South-southeast', 'दक्षिण-दक्षिणपूर्व'],
    element: 'fire',
    theme: ['Strength and confidence', 'शक्ति और आत्मविश्वास'],
    accepts: ['kitchen', 'dining', 'drawing', 'hall', 'study'],
    avoids: ['puja', 'toilet', 'bedroom', 'store'],
  },
  {
    code: 'S',
    name: ['South', 'दक्षिण'],
    element: 'fire',
    theme: ['Rest and recognition', 'विश्राम और प्रतिष्ठा'],
    accepts: ['kitchen', 'dining', 'hall', 'bedroom', 'store'],
    avoids: ['puja', 'toilet', 'study'],
  },
  {
    code: 'SSW',
    name: ['South-southwest', 'दक्षिण-दक्षिणपश्चिम'],
    element: 'earth',
    theme: ['Release and disposal', 'व्यय और विसर्जन'],
    accepts: ['toilet', 'store'],
    avoids: ['puja', 'kitchen', 'dining', 'bedroom', 'study', 'hall'],
  },
  {
    code: 'SW',
    name: ['Southwest', 'दक्षिणपश्चिम'],
    element: 'earth',
    theme: ['Relationships and skills', 'संबंध और कौशल'],
    accepts: ['hall', 'drawing', 'bedroom', 'study'],
    avoids: ['puja', 'kitchen', 'dining', 'toilet', 'store'],
  },
  {
    code: 'WSW',
    name: ['West-southwest', 'पश्चिम-दक्षिणपश्चिम'],
    element: 'space',
    theme: ['Study and saving', 'शिक्षा और बचत'],
    accepts: ['puja', 'dining', 'drawing', 'hall', 'study', 'bedroom'],
    avoids: ['kitchen', 'toilet'],
  },
  {
    code: 'W',
    name: ['West', 'पश्चिम'],
    element: 'space',
    theme: ['Gains and rewards', 'लाभ और उपलब्धियाँ'],
    accepts: ['puja', 'kitchen', 'dining', 'hall', 'bedroom', 'store'],
    avoids: ['toilet', 'guest'],
  },
  {
    code: 'WNW',
    name: ['West-northwest', 'पश्चिम-उत्तरपश्चिम'],
    element: 'space',
    theme: ['Clearing space', 'जगह खाली करना'],
    accepts: ['toilet', 'store', 'guest'],
    avoids: ['puja', 'dining', 'kitchen', 'hall', 'bedroom', 'study'],
  },
  {
    code: 'NW',
    name: ['Northwest', 'उत्तरपश्चिम'],
    element: 'space',
    theme: ['Support networks', 'सहयोग के स्रोत'],
    accepts: ['store', 'bedroom', 'dining', 'hall', 'study'],
    avoids: ['puja', 'kitchen', 'toilet', 'guest'],
  },
  {
    code: 'NNW',
    name: ['North-northwest', 'उत्तर-उत्तरपश्चिम'],
    element: 'water',
    theme: ['Closeness and attraction', 'निकटता और आकर्षण'],
    accepts: [],
    avoids: [],
  },
]

type Entry = {
  code: string
  devta: TextPair
  theme: TextPair
  preferred?: true
  conflict?: true
}

// Each arc begins at its clockwise lower limit. E1 starts at 45°.
// Preferred entries come from the explicit shortlist in the door lesson.
// E5 and S3 also appear under door exclusions in the Entrance worksheet.
export const entries: Entry[] = [
  { code: 'E1', devta: ['Shikhi', 'शिखी'], theme: ['Focus', 'एकाग्रता'] },
  { code: 'E2', devta: ['Parjanya', 'पर्जन्य'], theme: ['Growth', 'विकास'] },
  { code: 'E3', devta: ['Jayant', 'जयन्त'], theme: ['Courage', 'साहस'], preferred: true },
  { code: 'E4', devta: ['Mahendra', 'महेन्द्र'], theme: ['Organisation', 'व्यवस्था'], preferred: true },
  { code: 'E5', devta: ['Surya', 'सूर्य'], theme: ['Observation', 'अवलोकन'], preferred: true, conflict: true },
  { code: 'E6', devta: ['Satya', 'सत्य'], theme: ['Commitment', 'वचनबद्धता'] },
  { code: 'E7', devta: ['Bhrisha', 'भृश'], theme: ['Refinement', 'सुधार'] },
  { code: 'E8', devta: ['Akash', 'आकाश'], theme: ['Space', 'अवकाश'] },
  { code: 'S1', devta: ['Anil', 'अनिल'], theme: ['Awareness', 'जागरूकता'] },
  { code: 'S2', devta: ['Pusha', 'पूषा'], theme: ['Care', 'देखभाल'] },
  { code: 'S3', devta: ['Vitatha', 'वितथ'], theme: ['Action', 'कर्म'], preferred: true, conflict: true },
  { code: 'S4', devta: ['Grihakshat', 'गृहक्षत'], theme: ['Boundaries', 'सीमाएँ'], preferred: true },
  { code: 'S5', devta: ['Yama', 'यम'], theme: ['Principles', 'सिद्धांत'] },
  { code: 'S6', devta: ['Gandharva', 'गन्धर्व'], theme: ['Music and rest', 'संगीत और विश्राम'] },
  { code: 'S7', devta: ['Bhringaraj', 'भृंगराज'], theme: ['Letting go', 'त्याग'] },
  { code: 'S8', devta: ['Mriga', 'मृग'], theme: ['Curiosity', 'जिज्ञासा'] },
  { code: 'W1', devta: ['Pitra', 'पितृ'], theme: ['Family ties', 'पारिवारिक जुड़ाव'] },
  { code: 'W2', devta: ['Dwarik', 'दौवारिक'], theme: ['Connection', 'संपर्क'] },
  {
    code: 'W3',
    devta: ['Sugreev', 'सुग्रीव'],
    theme: ['Openness to learning', 'सीखने की इच्छा'],
    preferred: true,
  },
  { code: 'W4', devta: ['Pushpadant', 'पुष्पदन्त'], theme: ['Discovery', 'खोज'], preferred: true },
  { code: 'W5', devta: ['Varun', 'वरुण'], theme: ['Responsibility', 'ज़िम्मेदारी'], preferred: true },
  { code: 'W6', devta: ['Asur', 'असुर'], theme: ['Expectations', 'अपेक्षाएँ'] },
  { code: 'W7', devta: ['Shosha', 'शोष'], theme: ['Transparency', 'पारदर्शिता'] },
  { code: 'W8', devta: ['Papayakshma', 'पापयक्ष्मा'], theme: ['Habits', 'आदतें'] },
  { code: 'N1', devta: ['Roga', 'रोग'], theme: ['Energy use', 'ऊर्जा का उपयोग'] },
  { code: 'N2', devta: ['Naga', 'नाग'], theme: ['Desire', 'इच्छा'] },
  { code: 'N3', devta: ['Mukhya', 'मुख्य'], theme: ['Resources', 'संसाधन'], preferred: true },
  { code: 'N4', devta: ['Bhallat', 'भल्लाट'], theme: ['Expansion', 'विस्तार'], preferred: true },
  { code: 'N5', devta: ['Soma', 'सोम'], theme: ['Calm', 'शान्ति'], preferred: true },
  { code: 'N6', devta: ['Bhujang', 'भुजंग'], theme: ['Listening', 'सुनना'] },
  { code: 'N7', devta: ['Aditi', 'अदिति'], theme: ['Independence', 'स्वतंत्रता'] },
  { code: 'N8', devta: ['Diti', 'दिति'], theme: ['Accumulation', 'संचय'], preferred: true },
]

export const verdicts = {
  match: ['Preferred', 'अनुकूल'],
  review: ['Review', 'समीक्षा करें'],
  mixed: ['Mixed notes', 'मतभेद'],
  unknown: ['Not listed', 'उल्लेख नहीं'],
} satisfies Record<string, TextPair>
