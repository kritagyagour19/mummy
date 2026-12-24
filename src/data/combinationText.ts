import type { TextPair } from './readingText'

// The pair names follow the course workbook, MAIN rows 52–58.
// The consultation themes and questions below are original prompts.
export const namedPairs: Record<string, { name: TextPair; text: TextPair }> = {
  'Sun-Saturn': {
    name: ['Pitra Dosha', 'पितृ दोष'],
    text: [
      'An older relative’s idea of duty may influence a choice. Consider which family responsibilities you can realistically share.',
      'फ़र्ज़ को लेकर घर के किसी बड़े की सोच आपके फ़ैसले पर असर डाल सकती है। देखें कि परिवार की कौन सी ज़िम्मेदारियाँ आप बाँट सकते हैं।',
    ],
  },
  'Sun-Rahu': {
    name: ['Pitra Dosha', 'पितृ दोष'],
    text: [
      'A personal ambition may take you beyond a familiar family path. Try explaining what draws you to it in your own words.',
      'अपनी महत्वाकांक्षा के चलते आप परिवार से अलग राह चुन सकते हैं। अपने शब्दों में समझाएँ कि इस राह में आपको क्या आकर्षित करता है।',
    ],
  },
  'Moon-Rahu': {
    name: ['Pitra Dosha', 'पितृ दोष'],
    text: [
      'A family story may carry a strong emotional pull. Hearing the same memory from another relative could add perspective.',
      'परिवार की किसी पुरानी बात से गहरा लगाव हो सकता है। वही किस्सा किसी दूसरे रिश्तेदार से सुनकर नया पहलू समझ आ सकता है।',
    ],
  },
  'Mars-Saturn': {
    name: ['Angarak Yoga', 'अंगारक योग'],
    text: [
      'Your urge to act may run ahead of what a project allows. Pick a small task you can finish while the bigger decision is pending.',
      'किसी काम में आप जल्दी आगे बढ़ना चाह सकते हैं। बड़ा फ़ैसला होने तक ऐसा छोटा काम चुनें जिसे आप पूरा कर सकें।',
    ],
  },
  'Mars-Rahu': {
    name: ['Angarak Yoga', 'अंगारक योग'],
    text: [
      'An unfamiliar challenge may bring out your competitive side. Decide in advance when to pause and review your approach.',
      'नई चुनौती से प्रतिस्पर्धा की भावना जाग सकती है। पहले ही तय करें कि कब रुककर अपना तरीका जाँचेंगे।',
    ],
  },
  'Jupiter-Rahu': {
    name: ['Chandal Yoga', 'चाण्डाल योग'],
    text: [
      'A persuasive teacher may challenge a belief you grew up with. Look for an example you can check for yourself.',
      'किसी शिक्षक की बात आपकी पुरानी मान्यता पर सवाल उठा सकती है। ऐसा उदाहरण खोजें जिसे आप खुद जाँच सकें।',
    ],
  },
  'Venus-Rahu': {
    name: ['Chandal Yoga', 'चाण्डाल योग'],
    text: [
      'An unusual style or social circle may appeal to you. Notice which parts still suit you once the novelty wears off.',
      'कोई अलग अंदाज़ या नया समूह आपको आकर्षित कर सकता है। कुछ समय बाद देखें कि उसमें क्या आपको अब भी पसंद है।',
    ],
  },
  'Saturn-Rahu': {
    name: ['Shrapit Dosha', 'श्रापित दोष'],
    text: [
      'An ambitious plan can add to existing duties. Before committing, decide which responsibility someone else could take on.',
      'किसी बड़े लक्ष्य से काम का बोझ बढ़ सकता है। हामी भरने से पहले तय करें कि कौन सी ज़िम्मेदारी किसी और को दे सकते हैं।',
    ],
  },
}

export const recoveryThemes: Record<string, TextPair> = {
  Sun: [
    'If taking the lead felt awkward at first, representing a small group may help you find your voice.',
    'अगर शुरुआत में नेतृत्व करना कठिन लगा हो तो छोटे समूह की बात सामने रखने से आत्मविश्वास बढ़ सकता है।',
  ],
  Moon: [
    'After an unsettled start, a familiar routine or a regular call with someone close may give you a sense of stability.',
    'बेचैनी भरी शुरुआत के बाद परिचित दिनचर्या या किसी अपने से नियमित बातचीत से स्थिरता मिल सकती है।',
  ],
  Mars: [
    'If a first attempt stalled, practice with a partner may help you decide when to act and when to wait.',
    'पहला प्रयास अटक गया हो तो किसी के साथ अभ्यास करके समझ आ सकता है कि कब पहल करें और कब रुकें।',
  ],
  Mercury: [
    'A subject that felt confusing at first may become clearer when you explain one example aloud.',
    'शुरू में कोई विषय उलझा हुआ लगा हो तो एक उदाहरण बोलकर समझाने से बात साफ़ हो सकती है।',
  ],
  Jupiter: [
    'If a lesson once seemed out of reach, a mentor who shows how to apply it may help you return to it.',
    'जो पाठ पहले कठिन लगा हो, उसे फिर से समझने में ऐसा मार्गदर्शक मदद कर सकता है जो उसका उपयोग करके दिखाए।',
  ],
  Venus: [
    'If expectations were unclear at first, sharing a small preference may make it easier to discuss what you value together.',
    'शुरुआत में अपेक्षाएँ साफ़ न रही हों तो किसी छोटी पसंद पर बात करके साझा प्राथमिकताएँ समझना आसान हो सकता है।',
  ],
  Saturn: [
    'A responsibility that once felt too large may become manageable with a regular check-in and a smaller weekly goal.',
    'जो ज़िम्मेदारी पहले भारी लगी हो वह नियमित समीक्षा और हफ़्ते के छोटे लक्ष्य से संभल सकती है।',
  ],
}

// Rahu's D1 house, in order from house 1 through house 12.
export const sarpNames: TextPair[] = [
  ['Anant', 'अनंत'],
  ['Kulik', 'कुलिक'],
  ['Vasuki', 'वासुकि'],
  ['Shankhpal', 'शंखपाल'],
  ['Padma', 'पद्म'],
  ['Mahapadma', 'महापद्म'],
  ['Takshak', 'तक्षक'],
  ['Karkotak', 'कर्कटक'],
  ['Shankhchud', 'शंखचूड़'],
  ['Patak', 'पातक'],
  ['Vishdhar', 'विषधर'],
  ['Sheshnag', 'शेषनाग'],
]

// Each opposite pair of houses shares a topic for reflection.
export const axisThemes: TextPair[] = [
  [
    'Which choices do you want to make alone, and which would you like to make with a partner?',
    'कौन से फ़ैसले आप अकेले करना चाहते हैं और कौन से किसी साथी के साथ?',
  ],
  [
    'Which family expectations would be easier to discuss in a private conversation?',
    'परिवार की किन अपेक्षाओं पर एकांत में बात करना आसान रहेगा?',
  ],
  [
    'How could an everyday skill help you explore a bigger question?',
    'रोज़मर्रा का कोई हुनर किसी बड़े सवाल को समझने में कैसे मदद कर सकता है?',
  ],
  [
    'Where would a clearer boundary between work and home make your day easier?',
    'काम और घर के बीच किस बात की सीमा तय करने से आपका दिन आसान होगा?',
  ],
  [
    'How much time would you like for a personal project alongside your commitments to a group?',
    'समूह की ज़िम्मेदारियों के साथ अपने रचनात्मक काम के लिए आप कितना समय चाहेंगे?',
  ],
  [
    'Where could you leave room for rest in a week full of duties?',
    'ज़िम्मेदारियों से भरे हफ़्ते में आप आराम के लिए कब समय निकाल सकते हैं?',
  ],
]

// One question per unordered link in sky() order, including the nodes
// except for their permanent opposition to one another.
export const linkQuestions: Record<string, TextPair> = {
  'Sun-Moon': [
    'Which public role feels most like the person you are at home?',
    'घर में जैसे आप हैं, वैसा ही आप बाहर किस भूमिका में महसूस करते हैं?',
  ],
  'Sun-Mars': [
    'When have you taken the lead by acting first?',
    'कब आपने खुद पहला क़दम उठाकर दूसरों को राह दिखाई?',
  ],
  'Sun-Mercury': [
    'Which idea would you like to present in your own name?',
    'किस विचार को आप अपने नाम से सामने रखना चाहेंगे?',
  ],
  'Sun-Jupiter': [
    'Whose example has shaped the way you lead?',
    'किसके उदाहरण ने आपके नेतृत्व के तरीके को प्रभावित किया है?',
  ],
  'Sun-Venus': [
    'What would you like people to notice about something you made?',
    'अपनी रचना में आप किस बात पर लोगों का ध्यान चाहेंगे?',
  ],
  'Sun-Saturn': [
    'Which responsibility has helped you earn someone’s trust?',
    'किस ज़िम्मेदारी को निभाकर आपने किसी का भरोसा जीता है?',
  ],
  'Sun-Rahu': [
    'Whose recognition matters to you when you try something new?',
    'कुछ नया करते समय किसकी सराहना आपके लिए मायने रखती है?',
  ],
  'Sun-Ketu': [
    'What work would you still enjoy without any public credit?',
    'कौन सा काम आप बिना नाम या श्रेय मिले भी खुशी से करेंगे?',
  ],
  'Moon-Mars': [
    'What helps you respond calmly when someone close needs you?',
    'किसी अपने को आपकी ज़रूरत हो तो शांत रहकर मदद करने में क्या काम आता है?',
  ],
  'Moon-Mercury': [
    'Which feeling is easier for you to describe in writing?',
    'कौन सी भावना लिखकर बताना आपको आसान लगता है?',
  ],
  'Moon-Jupiter': [
    'What did someone teach you that still brings you comfort?',
    'किसी की सिखाई कौन सी बात आपको आज भी सुकून देती है?',
  ],
  'Moon-Venus': [
    'What small gesture makes you feel cared for?',
    'किस छोटे से व्यवहार से आपको अपनापन महसूस होता है?',
  ],
  'Moon-Saturn': [
    'Which steady habit helps you through a demanding week?',
    'व्यस्त हफ़्ते में कौन सी नियमित आदत आपको संभालती है?',
  ],
  'Moon-Rahu': ['What helps a new place start to feel like home?', 'किस बात से नई जगह भी घर जैसी लगने लगती है?'],
  'Moon-Ketu': [
    'When does time alone help you understand a feeling?',
    'कब अकेले समय बिताने से अपनी भावनाएँ समझने में मदद मिलती है?',
  ],
  'Mars-Mercury': [
    'What question helps you turn a disagreement into a practical next step?',
    'कौन सा सवाल मतभेद के बीच आगे का रास्ता निकालने में मदद करता है?',
  ],
  'Mars-Jupiter': [
    'Which belief have you put into practice recently?',
    'हाल में आपने किस मान्यता को व्यवहार में उतारा?',
  ],
  'Mars-Venus': [
    'How do you ask for what you want while leaving room for another person’s preference?',
    'दूसरे की पसंद का ध्यान रखते हुए आप अपनी इच्छा कैसे बताते हैं?',
  ],
  'Mars-Saturn': [
    'Which skill has rewarded slow, deliberate practice?',
    'किस हुनर में धैर्य से अभ्यास करने का आपको फ़ायदा मिला?',
  ],
  'Mars-Rahu': [
    'Which unfamiliar task would you like to try with an experienced partner?',
    'कौन सा नया काम आप किसी अनुभवी साथी के साथ आज़माना चाहेंगे?',
  ],
  'Mars-Ketu': [
    'What can you set aside to finish one task well?',
    'एक काम अच्छी तरह पूरा करने के लिए आप क्या कुछ समय के लिए छोड़ सकते हैं?',
  ],
  'Mercury-Jupiter': [
    'Which lesson could you explain to a beginner using one example?',
    'कौन सा पाठ आप एक उदाहरण से किसी नए विद्यार्थी को समझा सकते हैं?',
  ],
  'Mercury-Venus': [
    'What kind of words help you express appreciation?',
    'आप किन शब्दों में किसी की सराहना करना पसंद करते हैं?',
  ],
  'Mercury-Saturn': [
    'Which detail do you like to check before you give your word?',
    'वादा करने से पहले आप कौन सी बात जाँचना पसंद करते हैं?',
  ],
  'Mercury-Rahu': [
    'How do you check a surprising claim before passing it on?',
    'किसी चौंकाने वाली बात को आगे बताने से पहले आप उसे कैसे जाँचते हैं?',
  ],
  'Mercury-Ketu': [
    'Which message could you make clearer by saying less?',
    'कौन सी बात आप कम शब्दों में ज़्यादा साफ़ कह सकते हैं?',
  ],
  'Jupiter-Venus': [
    'What shared interest has helped you learn from someone close?',
    'किस साझा रुचि की वजह से आपने किसी अपने से कुछ सीखा?',
  ],
  'Jupiter-Saturn': [
    'Which long course of study would be worth a regular place in your week?',
    'किस विषय की लंबी पढ़ाई के लिए आप हर हफ़्ते समय देना चाहेंगे?',
  ],
  'Jupiter-Rahu': [
    'Which unfamiliar viewpoint would you like to understand better?',
    'किस नए नज़रिए को आप और अच्छी तरह समझना चाहते हैं?',
  ],
  'Jupiter-Ketu': [
    'Which teaching still feels useful after years of reflection?',
    'वर्षों के चिंतन के बाद भी कौन सी सीख आपको उपयोगी लगती है?',
  ],
  'Venus-Saturn': [
    'What small promise helps a relationship feel dependable?',
    'किस छोटे से वादे को निभाने से रिश्ते में भरोसा बढ़ता है?',
  ],
  'Venus-Rahu': [
    'How have new friendships changed your taste in art or design?',
    'नई दोस्तियों से कला या डिज़ाइन में आपकी पसंद कैसे बदली है?',
  ],
  'Venus-Ketu': [
    'Which simple pleasure would you keep even on a quiet day alone?',
    'अकेले बिताए शांत दिन में भी आप कौन सी छोटी खुशी चाहेंगे?',
  ],
  'Saturn-Rahu': [
    'What would help you test a new way of doing a familiar job?',
    'किसी परिचित काम में नया तरीका आज़माने के लिए आपको क्या चाहिए?',
  ],
  'Saturn-Ketu': ['Which old routine has served its purpose?', 'किस पुरानी दिनचर्या का मकसद अब पूरा हो चुका है?'],
}
