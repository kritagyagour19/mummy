import type { TextPair } from './readingText'

interface Prompt {
  title: TextPair
  text: TextPair
}

// A single house offers a question even when no full period rule applies.
export const studyQuestions: Record<number, Prompt> = {
  2: {
    title: ['Foundations', 'बुनियादी पढ़ाई'],
    text: [
      'Which basic skill would make the next lesson easier?',
      'किस बुनियादी कौशल पर काम करने से अगला पाठ आसान होगा?',
    ],
  },
  4: {
    title: ['Study routine', 'पढ़ाई की दिनचर्या'],
    text: [
      'When do you find it easiest to concentrate? Set aside that time for one difficult chapter.',
      'किस समय पढ़ाई में सबसे ज़्यादा मन लगता है? वह समय किसी कठिन अध्याय के लिए रखें।',
    ],
  },
  5: {
    title: ['Understanding an idea', 'विचार की समझ'],
    text: [
      'Explain a new idea in your own words. Where would another example help?',
      'कोई नई बात अपने शब्दों में समझाएँ। कहाँ एक और उदाहरण काम आएगा?',
    ],
  },
  8: {
    title: ['A question to investigate', 'खोज का सवाल'],
    text: [
      'What question did your last lesson leave open? Compare how two sources answer it.',
      'पिछले पाठ के बाद कौन सा सवाल बाकी रहा? दो स्रोतों के जवाब मिलाकर देखें।',
    ],
  },
  9: {
    title: ['Further study', 'आगे की पढ़ाई'],
    text: [
      'Choose a course that interests you. What preparation does its first term require?',
      'अपनी रुचि का कोई पाठ्यक्रम चुनें। पहले सत्र के लिए क्या तैयारी चाहिए?',
    ],
  },
}

// More specific trios take precedence over the pairs they contain.
export const studyCombinations: (Prompt & { id: string; bodies: string[] })[] = [
  {
    id: 'digital',
    bodies: ['Mercury', 'Mars', 'Venus'],
    title: ['Digital projects', 'डिजिटल प्रोजेक्ट'],
    text: [
      'Try designing an online shop page. Do you enjoy the layout, the writing or the business questions most?',
      'ऑनलाइन दुकान का एक पन्ना बनाकर देखें। डिज़ाइन, लेखन और व्यापार के सवालों में से क्या सबसे ज़्यादा भाता है?',
    ],
  },
  {
    id: 'management',
    bodies: ['Mercury', 'Mars', 'Jupiter'],
    title: ['Management studies', 'प्रबंधन की पढ़ाई'],
    text: [
      'Plan a small group project. How would you divide the work and check progress?',
      'समूह के साथ एक छोटे प्रोजेक्ट की योजना बनाएँ। आप काम कैसे बाँटेंगे और प्रगति कैसे जाँचेंगे?',
    ],
  },
  {
    id: 'international',
    bodies: ['Mercury', 'Mars', 'Saturn'],
    title: ['International commerce', 'अंतरराष्ट्रीय व्यापार'],
    text: [
      'Compare how the same product reaches buyers in two countries. Which difference would you like to investigate?',
      'देखें कि एक ही सामान दो देशों में ग्राहकों तक कैसे पहुँचता है। किस अंतर की वजह जानना चाहेंगे?',
    ],
  },
  {
    id: 'commerce',
    bodies: ['Mercury', 'Mars'],
    title: ['Commerce and communication', 'व्यापार और संवाद'],
    text: [
      'Before changing subjects, try a short business case. Do you enjoy working through the figures or presenting the idea?',
      'विषय बदलने से पहले व्यापार का एक उदाहरण समझें। आँकड़ों पर काम करना ज़्यादा पसंद है या अपना विचार समझाना?',
    ],
  },
  {
    id: 'creative',
    bodies: ['Mars', 'Venus'],
    title: ['Creative work', 'रचनात्मक काम'],
    text: [
      'Try illustrating a lesson. Does choosing shapes and colours make you want to explore design further?',
      'किसी पाठ को चित्रों से समझाकर देखें। आकार और रंग चुनते हुए क्या डिज़ाइन के बारे में और सीखने का मन करता है?',
    ],
  },
  {
    id: 'science',
    bodies: ['Sun', 'Mars'],
    title: ['Life sciences', 'जीव विज्ञान'],
    text: [
      'Which question about the human body would you like to explore in a biology class?',
      'जीव विज्ञान की कक्षा में आप मानव शरीर से जुड़ा कौन सा सवाल समझना चाहेंगे?',
    ],
  },
  {
    id: 'practice',
    bodies: ['Jupiter', 'Mars'],
    title: ['Learning by doing', 'अभ्यास से सीखना'],
    text: [
      'Apply a new idea to a practical problem. What became clearer when you tried it?',
      'कोई नई बात एक व्यावहारिक समस्या में आज़माएँ। ऐसा करने से क्या बेहतर समझ आया?',
    ],
  },
  {
    id: 'routine',
    bodies: ['Jupiter', 'Saturn'],
    title: ['Steady revision', 'नियमित दोहराव'],
    text: [
      'Return to a difficult topic at regular intervals. Which step can you now do without your notes?',
      'किसी कठिन विषय को नियमित रूप से दोहराएँ। अब कौन सा हिस्सा बिना नोट्स देखे कर सकते हैं?',
    ],
  },
  {
    id: 'course',
    bodies: ['Mercury', 'Jupiter'],
    title: ['Course choices', 'पाठ्यक्रम का चुनाव'],
    text: [
      'If you are considering a change, try a different teacher’s explanation first. How does that affect your interest?',
      'बदलाव का विचार हो तो पहले यही विषय किसी दूसरे शिक्षक से समझें। आपकी रुचि पर क्या असर पड़ता है?',
    ],
  },
]

export const learningSettings: Record<number, TextPair> = {
  1: [
    'Which subject would you explore on your own, even without an assignment?',
    'बिना किसी गृहकार्य के आप कौन सा विषय अपने आप पढ़ना चाहेंगे?',
  ],
  2: [
    'Which basic skill would help you follow the next lesson?',
    'किस बुनियादी कौशल से अगला पाठ समझना आसान होगा?',
  ],
  3: [
    'Compare an online lesson with a session with a tutor. Which gives you more chances to ask questions?',
    'ऑनलाइन पाठ और शिक्षक के साथ पढ़ने में कहाँ सवाल पूछने के अधिक मौके मिलते हैं?',
  ],
  4: ['What helps you settle into a study routine at home?', 'घर पर नियमित पढ़ाई में किस बात से मदद मिलती है?'],
  5: [
    'Which concept would be easier to grasp through a demonstration?',
    'कौन सी बात उदाहरण देकर दिखाने से आसानी से समझ आएगी?',
  ],
  6: [
    'Try a practice exercise under a time limit. Which step deserves more attention?',
    'समय तय करके अभ्यास करें। किस चरण पर और ध्यान देना चाहेंगे?',
  ],
  7: [
    'How does your understanding change when you work with a classmate?',
    'सहपाठी के साथ पढ़ने पर किसी विषय की समझ कैसे बदलती है?',
  ],
  8: [
    'Choose a question the textbook leaves open. What evidence would help you answer it?',
    'पाठ में अधूरा रह गया कोई सवाल चुनें। उसके जवाब के लिए कौन से प्रमाण काम आएँगे?',
  ],
  9: [
    'Which teacher could help you choose what to study next?',
    'आगे क्या पढ़ना है, यह चुनने में कौन से शिक्षक मदद कर सकते हैं?',
  ],
  10: ['Which skill from class could you practise at work?', 'कक्षा में सीखी कौन सी बात आप काम में आज़मा सकते हैं?'],
  11: [
    'Who would you invite to a study group, and what would you learn together?',
    'अपने अध्ययन समूह में किसे बुलाएँगे और साथ मिलकर क्या सीखेंगे?',
  ],
  12: [
    'Studying away from home may suit you. What helps you concentrate in an unfamiliar place?',
    'घर से दूर पढ़ाई आपके अनुकूल हो सकती है। किसी नई जगह पढ़ते समय ध्यान लगाने में क्या मदद करता है?',
  ],
}
