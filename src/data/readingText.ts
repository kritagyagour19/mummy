import type { Affinity } from '../core/affinity'

export type TextPair = [string, string]

// Original consultation prompts for the traditional planetary topics.
export const planetThemes: Record<string, TextPair> = {
  Sun: [
    'A chance to lead may put your work in view. Decide which part you want to take responsibility for.',
    'नेतृत्व का अवसर आपके काम को सामने ला सकता है। तय करें कि किस हिस्से की ज़िम्मेदारी आप लेना चाहेंगे।',
  ],
  Moon: [
    'Conversations about care and belonging may carry more weight. A familiar place or a shared memory could help start one.',
    'अपनापन और देखभाल बातचीत के मुख्य विषय बन सकते हैं। कोई पुरानी याद या जानी-पहचानी जगह बात शुरू करने में मदद कर सकती है।',
  ],
  Mars: [
    'A task that needs a quick start may draw your attention. Agree on the first step before gathering people to help.',
    'कोई काम जल्दी शुरू करने की इच्छा हो सकती है। दूसरों को साथ लेने से पहले पहला कदम तय करें।',
  ],
  Mercury: [
    'Writing, study or negotiation may take more of your time. A short written summary could bring different views together.',
    'लिखने, सीखने या बातचीत में अधिक समय लग सकता है। छोटी सी लिखित रूपरेखा अलग विचारों को जोड़ सकती है।',
  ],
  Jupiter: [
    'A teacher or a student may change how you approach a subject. Look for a chance to exchange what each of you knows.',
    'किसी शिक्षक या विद्यार्थी से बातचीत विषय को देखने का आपका तरीका बदल सकती है। एक-दूसरे से सीखने का मौका तलाशें।',
  ],
  Venus: [
    'Creative work or time with people you care about may take priority. Making something together could be a way to reconnect.',
    'रचनात्मक काम या अपनों के साथ समय बिताने की इच्छा बढ़ सकती है। मिलकर कुछ बनाना दोबारा जुड़ने का ज़रिया हो सकता है।',
  ],
  Saturn: [
    'A long commitment may need steady attention. Look for a responsibility you can share or a routine you can sustain.',
    'लंबे समय की किसी ज़िम्मेदारी पर लगातार ध्यान देना पड़ सकता है। देखें कि क्या बाँटा जा सकता है और कौन सी दिनचर्या निभा सकते हैं।',
  ],
  Rahu: [
    'A new environment or an unfamiliar tool may catch your interest. Try it on a small project and check what actually changes.',
    'नया माहौल या अनजान साधन आपकी रुचि जगा सकता है। छोटे काम में आज़माकर देखें कि उससे क्या बदलाव आता है।',
  ],
  Ketu: [
    'Some commitments may feel less important than they once did. A little time alone can help you decide what to keep.',
    'कुछ पुरानी प्रतिबद्धताएँ अब कम ज़रूरी लग सकती हैं। अपने लिए थोड़ा समय निकालकर तय करें कि क्या जारी रखना है।',
  ],
}

// Use the natal house as a topic for reflection, never as an event claim.
export const houseQuestions: Record<number, TextPair> = {
  1: ['How would you like to introduce yourself in a new setting?', 'नई जगह आप अपना परिचय कैसे देना चाहेंगे?'],
  2: ['What would you like to say more clearly at home?', 'घर में कौन सी बात आप ज़्यादा साफ़ रखना चाहेंगे?'],
  3: [
    'Which conversation or small project could you start yourself?',
    'कौन सी बातचीत या छोटा काम आप खुद शुरू कर सकते हैं?',
  ],
  4: [
    'What would make your home a better place to rest or study?',
    'घर में क्या बदलने से आराम या पढ़ाई आसान होगी?',
  ],
  5: [
    'Which idea would you like to turn into a lesson or a creative project?',
    'किस विचार को आप पाठ या रचनात्मक काम का रूप देना चाहेंगे?',
  ],
  6: [
    'Which recurring task could be made easier for everyone involved?',
    'बार-बार होने वाला कौन सा काम सबके लिए आसान बनाया जा सकता है?',
  ],
  7: [
    'What agreement with a partner or collaborator deserves another look?',
    'साथी या सहकर्मी के साथ किस सहमति पर दोबारा बात करना उपयोगी होगा?',
  ],
  8: [
    'What would help you discuss a private concern with someone you trust?',
    'किसी भरोसेमंद व्यक्ति से निजी बात कहने में क्या मदद करेगा?',
  ],
  9: [
    'What unfamiliar subject or place might change your perspective?',
    'कौन सा नया विषय या स्थान आपका नज़रिया बदल सकता है?',
  ],
  10: [
    'Which responsibility would you like to be known for at work?',
    'काम में आप किस ज़िम्मेदारी के लिए पहचाने जाना चाहेंगे?',
  ],
  11: ['Who in your circle shares a goal you want to pursue?', 'आपके परिचितों में कौन आपके लक्ष्य में रुचि रखता है?'],
  12: [
    'What would you explore if you had an uninterrupted hour alone?',
    'एक घंटा बिना किसी रुकावट के मिले तो आप क्या जानना चाहेंगे?',
  ],
}

export const yearTitles: Record<number, TextPair> = {
  1: ['New connections', 'नए संपर्क'],
  2: ['Shared decisions', 'साझा फ़ैसले'],
  3: ['Learning and discovery', 'अध्ययन और खोज'],
  4: ['Plans and routines', 'योजना और दिनचर्या'],
  5: ['Conversation and variety', 'बातचीत और नए अनुभव'],
  6: ['Home and appreciation', 'घर और सराहना'],
  7: ['Time for reflection', 'चिंतन का समय'],
  8: ['Sustained effort', 'निरंतर प्रयास'],
  9: ['Reviewing priorities', 'प्राथमिकताओं की समीक्षा'],
}

export const monthThemes: Record<Affinity, TextPair> = {
  Friendly: [
    'A plan already in motion may find support this month. Pick one step that needs someone else’s help and ask early.',
    'इस माह चल रहे काम को सहयोग मिल सकता है। ऐसा एक कदम चुनें जिसमें किसी की मदद चाहिए और समय रहते बात करें।',
  ],
  Neutral: [
    'Familiar routines may continue at their usual pace. Use the month to finish a small commitment and review what is working.',
    'इस माह दिनचर्या सामान्य गति से चल सकती है। कोई पुराना छोटा काम पूरा करें और देखें कि क्या ठीक चल रहा है।',
  ],
  Challenging: [
    'Plans may need more revision this month. Leave room between commitments and confirm details before relying on them.',
    'इस माह योजनाओं में बदलाव करने पड़ सकते हैं। कामों के बीच समय रखें और पहले ज़रूरी बातें पक्की कर लें।',
  ],
}

export const missingPlanePrompts: Record<string, TextPair> = {
  Mind: [
    'When details get lost, a brief note after each conversation may help you recall the next step.',
    'बातों का ब्योरा छूटता हो तो बातचीत के बाद अगला कदम लिखना मददगार हो सकता है।',
  ],
  Emotional: [
    'You may need time to trust someone new. A quiet conversation with one person may feel easier than sharing in a group.',
    'नए व्यक्ति पर भरोसा करने में समय लग सकता है। समूह में कहने की जगह किसी एक से शांत माहौल में बात करना आसान लग सकता है।',
  ],
  'Hard work': [
    'An ambitious plan may feel more exciting than its daily tasks. Set one small milestone you can finish this week.',
    'बड़ी योजना के मुकाबले रोज़ के काम कम आकर्षक लग सकते हैं। इस हफ़्ते पूरा होने वाला एक छोटा लक्ष्य तय करें।',
  ],
  Thought: [
    'Several ideas may compete for your attention. Write down a longer-term aim before choosing the next task.',
    'कई विचार एक साथ ध्यान खींच सकते हैं। अगला काम चुनने से पहले आगे का लक्ष्य लिख लें।',
  ],
  Will: [
    'Starting again after a setback may take effort. Choose a smaller version of the task for your next attempt.',
    'रुकावट के बाद फिर शुरू करना कठिन लग सकता है। अगली बार काम का एक छोटा हिस्सा चुनें।',
  ],
  Action: [
    'A good idea can stay on paper without a starting point. Set aside a few minutes to try the first step.',
    'शुरुआत तय न हो तो अच्छा विचार भी कागज़ पर रह सकता है। पहले कदम के लिए कुछ मिनट निकालें।',
  ],
  'Silver Yog': [
    'Before committing to a plan, walk through a practical example and check what it needs.',
    'योजना अपनाने से पहले किसी उदाहरण से समझें कि उसे पूरा करने के लिए क्या चाहिए।',
  ],
  'Golden Yog': [
    'Trust may grow through small, consistent actions. Clarify expectations before taking on a shared task.',
    'छोटे और नियमित प्रयास भरोसा बढ़ा सकते हैं। साझा काम लेने से पहले अपेक्षाएँ स्पष्ट कर लें।',
  ],
}
