import { rashis, stars, tithis, yogas } from '../core/kundli'

const pair = (en: string[], hi: string) => Object.fromEntries(en.map((name, i) => [name, hi.split('|')[i]]))

const names: Record<string, string> = {
  ...pair(rashis, 'मेष|वृषभ|मिथुन|कर्क|सिंह|कन्या|तुला|वृश्चिक|धनु|मकर|कुम्भ|मीन'),
  ...pair(
    stars,
    'अश्विनी|भरणी|कृत्तिका|रोहिणी|मृगशिरा|आर्द्रा|पुनर्वसु|पुष्य|आश्लेषा|मघा|पूर्वा फाल्गुनी|उत्तरा फाल्गुनी|हस्त|चित्रा|स्वाति|विशाखा|अनुराधा|ज्येष्ठा|मूल|पूर्वाषाढ़ा|उत्तराषाढ़ा|श्रवण|धनिष्ठा|शतभिषा|पूर्वाभाद्रपद|उत्तराभाद्रपद|रेवती',
  ),
  ...pair(
    tithis,
    'प्रतिपदा|द्वितीया|तृतीया|चतुर्थी|पंचमी|षष्ठी|सप्तमी|अष्टमी|नवमी|दशमी|एकादशी|द्वादशी|त्रयोदशी|चतुर्दशी|पूर्णिमा|अमावस्या',
  ),
  ...pair(
    yogas,
    'विष्कम्भ|प्रीति|आयुष्मान|सौभाग्य|शोभन|अतिगण्ड|सुकर्मा|धृति|शूल|गण्ड|वृद्धि|ध्रुव|व्याघात|हर्षण|वज्र|सिद्धि|व्यतीपात|वरीयान|परिघ|शिव|सिद्ध|साध्य|शुभ|शुक्ल|ब्रह्म|इन्द्र|वैधृति',
  ),
  Janma: 'जन्म',
  Sampat: 'सम्पत्',
  Vipat: 'विपत्',
  Kshema: 'क्षेम',
  Pratyari: 'प्रत्यारी',
  Sadhaka: 'साधक',
  Vadha: 'वध',
  Mitra: 'मित्र',
  Atimitra: 'अतिमित्र',
  Bala: 'बाल',
  Kumara: 'कुमार',
  Yuva: 'युवा',
  Vriddha: 'वृद्ध',
  Mrita: 'मृत',
  Mind: 'मानसिक',
  Emotional: 'भावनात्मक',
  'Hard work': 'परिश्रम',
  Thought: 'विचार',
  Will: 'इच्छाशक्ति',
  Action: 'कर्म',
  'Silver Yog': 'रजत योग',
  'Golden Yog': 'स्वर्ण योग',
  Complete: 'पूर्ण',
  Partial: 'आंशिक',
  Missing: 'अनुपस्थित',
  'Own sign': 'स्वराशि',
  'Exaltation sign': 'उच्च राशि',
  'Debilitation sign': 'नीच राशि',
  Fire: 'अग्नि',
  Earth: 'पृथ्वी',
  Air: 'वायु',
  Water: 'जल',
  Movable: 'चर',
  Fixed: 'स्थिर',
  Dual: 'द्विस्वभाव',
  Friendly: 'मित्र',
  Neutral: 'सम',
  Challenging: 'चुनौतीपूर्ण',
  Lagna: 'लग्न',
  Sun: 'सूर्य',
  Moon: 'चन्द्र',
  Mars: 'मंगल',
  Mercury: 'बुध',
  Jupiter: 'गुरु',
  Venus: 'शुक्र',
  Saturn: 'शनि',
  Rahu: 'राहु',
  Ketu: 'केतु',
  Sunday: 'रविवार',
  Monday: 'सोमवार',
  Tuesday: 'मंगलवार',
  Wednesday: 'बुधवार',
  Thursday: 'गुरुवार',
  Friday: 'शुक्रवार',
  Saturday: 'शनिवार',
  Krishna: 'कृष्ण',
  Kimstughna: 'किंस्तुघ्न',
  Bava: 'बव',
  Balava: 'बालव',
  Kaulava: 'कौलव',
  Taitila: 'तैतिल',
  Garaja: 'गर',
  Vanija: 'वणिज',
  Vishti: 'विष्टि',
  Shakuni: 'शकुनि',
  Chatushpada: 'चतुष्पद',
  Naga: 'नाग',
  Ruchaka: 'रुचक',
  Bhadra: 'भद्र',
  Hamsa: 'हंस',
  Malavya: 'मालव्य',
  Shasha: 'शश',
}

export const glyphs: Record<string, [string, string, string]> = {
  Lagna: ['Asc', 'ल', 'purple'],
  Sun: ['Su', 'सू', 'amber'],
  Moon: ['Mo', 'चं', 'blue'],
  Mars: ['Ma', 'मं', 'red'],
  Mercury: ['Me', 'बु', 'green'],
  Jupiter: ['Ju', 'गु', 'ochre'],
  Venus: ['Ve', 'शु', 'pink'],
  Saturn: ['Sa', 'श', 'indigo'],
  Rahu: ['Ra', 'रा', 'slate'],
  Ketu: ['Ke', 'के', 'clay'],
}

export function language(hi: boolean) {
  const t = (en: string, hindi?: string) => (hi ? (hindi ?? names[en] ?? en) : en)
  const locale = hi ? 'hi-IN' : 'en-GB'
  const dateLabel = (iso: string) =>
    new Date(iso + 'T00:00:00Z').toLocaleDateString(locale, {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      timeZone: 'UTC',
    })
  const timeLabel = (s: string) => {
    const [hh, mm, ss] = s.split(':')
    return (
      (Number(hh) % 12 || 12) + ':' + mm + (ss && ss !== '00' ? ':' + ss : '') + (+hh >= 12 ? ' PM' : ' AM')
    )
  }
  return { hi, t, locale, dateLabel, timeLabel }
}
export type Lang = ReturnType<typeof language>
