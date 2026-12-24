import type { TextPair } from './readingText'

// Consultation questions for the house occupied by each chart's seventh lord.
// The Navamsha question explores the same topic in a longer commitment.
type PartnershipTopic = { title: TextPair; D1: TextPair; D9: TextPair }

export const partnershipTopics: Record<number, PartnershipTopic> = {
  1: {
    title: ['Independence', 'अपनी पहचान'],
    D1: [
      'Which part of your life would you like to keep just for yourself in a relationship?',
      'रिश्ते में भी आप अपनी ज़िंदगी का कौन सा हिस्सा सिर्फ़ अपने लिए रखना चाहेंगे?',
    ],
    D9: [
      'How could each person keep a personal goal alive as shared plans grow?',
      'साझा योजनाएँ बढ़ने पर भी दोनों अपने निजी लक्ष्यों के लिए समय कैसे निकाल सकते हैं?',
    ],
  },
  2: {
    title: ['Family expectations', 'परिवार की उम्मीदें'],
    D1: [
      'Which family custom would you enjoy sharing with a partner?',
      'परिवार की कौन सी परंपरा आप साथी के साथ निभाना चाहेंगे?',
    ],
    D9: [
      'Which decisions would you want to make together before involving family?',
      'परिवार को शामिल करने से पहले कौन से फ़ैसले आप दोनों मिलकर लेना चाहेंगे?',
    ],
  },
  3: {
    title: ['Everyday conversation', 'रोज़ की बातचीत'],
    D1: [
      'What helps you bring up a small concern while it is still easy to discuss?',
      'कोई छोटी सी बात मन में खटके तो उसे जल्दी कहने में आपको किससे मदद मिलती है?',
    ],
    D9: [
      'Regular conversations may help you stay close. On busy days, would a short call or a quiet conversation in the evening work better for both people?',
      'नियमित बातचीत से निकटता बनी रह सकती है। व्यस्त दिनों में दोनों के लिए क्या बेहतर रहेगा, दिन में थोड़ी देर फ़ोन पर बात या शाम को सुकून से बातचीत?',
    ],
  },
  4: {
    title: ['Feeling at home', 'घर में अपनापन'],
    D1: [
      'What makes a shared space feel like home to you?',
      'साथ रहने की जगह में आपको घर जैसा अपनापन किस बात से मिलता है?',
    ],
    D9: [
      'How could a home routine make room for both rest and time together?',
      'घर की दिनचर्या में आराम और साथ बिताए समय, दोनों के लिए जगह कैसे बन सकती है?',
    ],
  },
  5: {
    title: ['Affection and shared interests', 'प्यार और साझा रुचियाँ'],
    D1: [
      'Shared interests may be a natural way to show affection. What would you enjoy learning or making together?',
      'साझा रुचियाँ प्यार जताने का सहज तरीका बन सकती हैं। साथ में क्या सीखना या बनाना अच्छा लगेगा?',
    ],
    D9: [
      'Which small gesture would you still enjoy repeating years from now?',
      'प्यार जताने का कौन सा छोटा सा तरीका आप बरसों बाद भी दोहराना चाहेंगे?',
    ],
  },
  6: {
    title: ['Sharing daily tasks', 'रोज़ के कामों का बँटवारा'],
    D1: [
      'Different routines may call for a clearer division of work. Which daily task is easy to overlook?',
      'अलग-अलग दिनचर्या हो तो काम का बँटवारा साफ़ रखना मददगार हो सकता है। रोज़ का कौन सा काम अक्सर नज़र से छूट जाता है?',
    ],
    D9: [
      'When one person has a busy week, how could the other step in?',
      'जब एक का हफ़्ता बहुत व्यस्त हो तो दूसरा किस तरह हाथ बँटा सकता है?',
    ],
  },
  7: {
    title: ['Mutual commitments', 'आपसी वादे'],
    D1: [
      'What does being an equal partner look like in an everyday decision?',
      'रोज़मर्रा के किसी फ़ैसले में बराबर की भागीदारी आपके लिए कैसी दिखती है?',
    ],
    D9: [
      'How would you revisit a promise if one person’s circumstances changed?',
      'किसी एक के हालात बदल जाएँ तो पुराने वादे पर दोबारा कैसे बात करेंगे?',
    ],
  },
  8: {
    title: ['Trust and privacy', 'भरोसा और निजता'],
    D1: [
      'What helps you feel ready to share something personal?',
      'निजी बात साझा करने से पहले किस बात से आपको भरोसा मिलता है?',
    ],
    D9: [
      'What would you both want to keep private when talking to friends or family?',
      'दोस्तों या परिवार से बात करते समय किन बातों को आप दोनों अपने बीच रखना चाहेंगे?',
    ],
  },
  9: {
    title: ['Values and traditions', 'मूल्य और परंपराएँ'],
    D1: [
      'Which belief would you like a partner to understand, even if their view differs?',
      'कौन सी मान्यता आप साथी को समझाना चाहेंगे, भले ही उनकी राय अलग हो?',
    ],
    D9: [
      'What new tradition could you build together from two different backgrounds?',
      'अलग-अलग पृष्ठभूमि से आई किन बातों को जोड़कर आप नई परंपरा बना सकते हैं?',
    ],
  },
  10: {
    title: ['Work and partnership', 'काम और रिश्ता'],
    D1: [
      'Which work responsibility most affects the time you can spend together?',
      'काम की किस ज़िम्मेदारी का असर साथ बिताने वाले समय पर सबसे ज़्यादा पड़ता है?',
    ],
    D9: [
      'Work and partnership may overlap. If you share a profession or workplace, when would you both put work talk aside?',
      'काम और रिश्ते का मेल हो सकता है। पेशा या कार्यस्थल साझा हो तो काम की बातें कब अलग रखना चाहेंगे?',
    ],
  },
  11: {
    title: ['Shared hopes', 'साझा उम्मीदें'],
    D1: [
      'Which hope for the future would you like to share with a partner?',
      'भविष्य की कौन सी उम्मीद आप साथी से साझा करना चाहेंगे?',
    ],
    D9: [
      'What could you do together this month to move one shared goal forward?',
      'इस महीने किसी साझा लक्ष्य की दिशा में आप दोनों क्या कर सकते हैं?',
    ],
  },
  12: {
    title: ['Time to recharge', 'अपने लिए समय'],
    D1: [
      'Time alone may help you reconnect with a partner. When you need quiet time, how do you like to let a partner know?',
      'थोड़ा समय अपने लिए निकालने से साथी के साथ जुड़ाव बढ़ सकता है। आपको कुछ समय अकेले चाहिए हो तो साथी को यह बात कैसे बताना पसंद करेंगे?',
    ],
    D9: [
      'How could you stay in touch during time apart while respecting each person’s need for space?',
      'कुछ समय अलग रहते हुए एक-दूसरे की निजी ज़रूरतों का ध्यान रखकर कैसे जुड़े रह सकते हैं?',
    ],
  },
}
