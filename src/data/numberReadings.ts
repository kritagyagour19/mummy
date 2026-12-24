import type { TextPair } from './readingText'

export const birthTraits: Record<number, TextPair> = {
  1: [
    'You may be quick to take the lead. Before deciding for a group, ask for one idea you have not considered.',
    'आप जल्दी ज़िम्मेदारी ले सकते हैं। समूह का फ़ैसला करने से पहले ऐसी राय पूछें जिस पर आपने विचार नहीं किया है।',
  ],
  2: [
    'You may notice how a decision affects both people in a partnership. A quiet check-in can bring an unspoken concern to light.',
    'आप साझे फ़ैसले का दोनों पर असर भाँप सकते हैं। शांति से हाल पूछने पर कोई अनकही बात सामने आ सकती है।',
  ],
  3: [
    'You may learn by imagining possibilities and teaching others. Try explaining a new subject with an example from daily life.',
    'कल्पना और दूसरों को सिखाकर आप बेहतर सीख सकते हैं। नया विषय रोज़मर्रा के उदाहरण से समझाकर देखें।',
  ],
  4: [
    'A practical puzzle may hold your attention. Finding the fault in a device or refining a digital process could be satisfying.',
    'व्यावहारिक पहेली में आपकी रुचि हो सकती है। उपकरण की गड़बड़ी ढूँढ़ने या डिजिटल काम सुधारने में आनंद मिल सकता है।',
  ],
  5: [
    'You may enjoy finding the logic behind a conversation. Summarising both sides could help people hear each other.',
    'बातचीत में तर्क खोजना आपको पसंद हो सकता है। दोनों पक्षों की बात का सार बताने से आपसी समझ बढ़ सकती है।',
  ],
  6: [
    'You may notice the small touches that make a room or gathering feel welcoming. Give that eye for detail a creative outlet.',
    'आप उन छोटी चीज़ों पर ध्यान दे सकते हैं जिनसे किसी जगह पर अपनापन लगता है। इस बारीकी को रचनात्मक काम में आज़माएँ।',
  ],
  7: [
    'You may prefer to think a question through privately before discussing it. A little quiet time can help you find the words.',
    'किसी सवाल पर चर्चा से पहले आप अकेले विचार करना पसंद कर सकते हैं। थोड़ा शांत समय सही शब्द खोजने में मदद कर सकता है।',
  ],
  8: [
    'Steady practice may suit you better than a last-minute push. Tracking progress over weeks can make your effort easier to see.',
    'नियमित अभ्यास आपको रास आ सकता है। हफ़्तेवार प्रगति लिखने से अपनी मेहनत का असर देखना आसान होगा।',
  ],
  9: [
    'You may bring energy to a task that needs courage or physical effort. A steady pace can carry that energy through to the finish.',
    'साहस या शारीरिक मेहनत वाले काम में आप जोश ला सकते हैं। सधी हुई गति उस ऊर्जा को अंत तक बनाए रखने में मदद कर सकती है।',
  ],
}

export const yearThemes: Record<number, TextPair> = {
  1: [
    'A new contact may help restart a paused project. Reach out to someone who saw potential in the original idea.',
    'नया संपर्क रुके काम को आगे बढ़ा सकता है। उस व्यक्ति से बात करें जिसे पहले इस विचार में संभावना दिखी थी।',
  ],
  2: [
    'A shared decision may take more than one conversation. Write down what both sides have agreed to before moving on.',
    'साझा फ़ैसला लेने में कई बार चर्चा हो सकती है। आगे बढ़ने से पहले सहमति की बातें लिख लें।',
  ],
  3: [
    'A book, course or spiritual tradition could become a sustained interest. Teaching someone one small part may help you absorb it.',
    'कोई किताब, पाठ्यक्रम या आध्यात्मिक परंपरा लंबे समय तक रुचि जगा सकती है। थोड़ा सा दूसरों को सिखाने से समझ गहरी हो सकती है।',
  ],
  4: [
    'You may want more order in your days. Try building a weekly routine around one long-term goal.',
    'दिनचर्या को व्यवस्थित करने की इच्छा बढ़ सकती है। किसी लंबे लक्ष्य के लिए साप्ताहिक योजना बनाकर देखें।',
  ],
  5: [
    'New conversations and hobbies may compete for your time. Leave space for play while keeping an unfinished task in sight.',
    'नई बातों और शौक में समय बँट सकता है। मनोरंजन के साथ किसी अधूरे काम के लिए भी समय रखें।',
  ],
  6: [
    'You may notice a stronger wish to feel appreciated. A shared project at home could give you a way to show appreciation in return.',
    'सराहना पाने की इच्छा बढ़ सकती है। घर के साझा काम में आप भी दूसरों के योगदान की कद्र जता सकते हैं।',
  ],
  7: [
    'You may want to explore one subject in depth. A mentor could help you turn a broad interest into a question worth studying.',
    'किसी विषय में गहराई तक जाने की इच्छा हो सकती है। मार्गदर्शक आपकी रुचि को अध्ययन के स्पष्ट सवाल में बदलने में मदद कर सकता है।',
  ],
  8: [
    'A demanding project could make steady effort especially important. Check progress at regular intervals and adjust the workload.',
    'किसी बड़े काम में लगातार मेहनत की ज़रूरत पड़ सकती है। नियमित अंतराल पर प्रगति देखकर काम का भार तय करें।',
  ],
  9: [
    'You may reconsider which goals still deserve time. Finishing an old commitment can free you to help someone else.',
    'आप अपने लक्ष्यों की अहमियत पर फिर विचार कर सकते हैं। पुराना काम पूरा करने से किसी की मदद के लिए समय मिल सकता है।',
  ],
}

export const yearPairs: Record<string, TextPair> = {
  '1-1': ['Taking a lead role may feel more natural this year.', 'इस वर्ष नेतृत्व की भूमिका सहज लग सकती है।'],
  '2-2': [
    'Give yourself time before committing to either of two appealing options.',
    'दो आकर्षक विकल्पों के बीच फ़ैसले के लिए समय लें।',
  ],
  '3-3': [
    'Capture new ideas in sketches or notes while your imagination is active.',
    'नई कल्पनाओं को चित्र या नोट में दर्ज करें।',
  ],
  '4-4': [
    'Check whether the effort a visible goal requires fits your routine.',
    'देखें कि बड़े लक्ष्य की मेहनत आपकी दिनचर्या में समा सकती है या नहीं।',
  ],
  '5-5': [
    'Travel or a conversation outside your usual circle may open a new possibility.',
    'यात्रा या अपने दायरे से बाहर की बातचीत नई संभावना खोल सकती है।',
  ],
  '6-6': [
    'Time with someone close may feel especially satisfying.',
    'किसी अपने के साथ समय बिताना विशेष संतोष दे सकता है।',
  ],
  '7-7': ['Mixed results may prompt you to pause and reflect.', 'मिले-जुले अनुभव रुककर सोचने को प्रेरित कर सकते हैं।'],
  '8-8': [
    'Persistence may matter most when progress is uneven.',
    'प्रगति एक जैसी न हो तो निरंतरता खास मायने रख सकती है।',
  ],
  '4-7': ['A stalled effort may be worth another attempt.', 'रुके हुए काम पर दोबारा कोशिश सार्थक हो सकती है।'],
  '7-4': ['A stalled effort may be worth another attempt.', 'रुके हुए काम पर दोबारा कोशिश सार्थक हो सकती है।'],
  '8-4': [
    'Leave room in your schedule for delays and differences of opinion.',
    'समय-सारणी में देरी और मतभेद सुलझाने की गुंजाइश रखें।',
  ],
}

export const monthPairs: Record<string, TextPair> = {
  '1-1': [
    'A new introduction could revive an old idea this month. Agree on a first step before committing to the whole project.',
    'इस माह नई पहचान पुराना विचार फिर जगा सकती है। पूरे काम का वादा करने से पहले पहला कदम तय करें।',
  ],
  '2-2': [
    'You may see a familiar project from a different angle this month. Check the time available before restarting it.',
    'इस माह पुराना काम नए नज़रिए से दिख सकता है। दोबारा शुरू करने से पहले उपलब्ध समय देखें।',
  ],
  '3-3': [
    'A new subject may stir your imagination this month. Follow a reading list or visit a place connected to it.',
    'इस माह नया विषय आपकी कल्पना जगा सकता है। उससे जुड़ी किताबें पढ़ें या कोई स्थान देखें।',
  ],
  '4-4': [
    'This month may suit a more predictable routine. Keep one small promise to yourself on the same day each week.',
    'इस माह नियमित दिनचर्या भा सकती है। हर हफ़्ते एक तय दिन अपने लिए छोटा सा काम करें।',
  ],
  '5-5': [
    'A change of scene may give you fresh energy for a task you put aside. Try a different setting or a new way to begin.',
    'माहौल बदलने से छूटे काम के लिए नई ऊर्जा मिल सकती है। जगह या शुरुआत का तरीका बदलकर देखें।',
  ],
}

// Bhagyank is a learning prompt. Use the number's associated planet as
// the theme, without treating a life path as a predetermined outcome.
export const pathQuestions: Record<number, TextPair> = {
  1: [
    'Where could you take responsibility for a decision while still making space for another opinion?',
    'किस फ़ैसले की ज़िम्मेदारी लेते हुए आप दूसरों की राय के लिए भी जगह बना सकते हैं?',
  ],
  2: [
    'Which partnership would benefit from a conversation about what each person needs?',
    'किस साझेदारी में एक-दूसरे की ज़रूरत पर बात करना उपयोगी होगा?',
  ],
  3: [
    'What could you learn more deeply by explaining it to a beginner?',
    'किस विषय को किसी नए विद्यार्थी को समझाकर आप खुद और गहराई से सीख सकते हैं?',
  ],
  4: [
    'Which everyday problem would you like to solve by learning a new tool or technique?',
    'रोज़मर्रा की कौन सी समस्या आप नया साधन या तरीका सीखकर हल करना चाहेंगे?',
  ],
  5: [
    'When have you helped two people understand the same idea in different ways?',
    'कब आपने दो लोगों को अलग-अलग तरीके से एक ही बात समझने में मदद की है?',
  ],
  6: [
    'How could you use your sense of design to make a shared space more welcoming?',
    'अपनी कलात्मक समझ से आप किसी साझा जगह को और सहज कैसे बना सकते हैं?',
  ],
  7: [
    'Which question would you like to explore on your own before asking anyone else for an answer?',
    'दूसरों से जवाब माँगने से पहले किस सवाल को आप खुद समझना चाहेंगे?',
  ],
  8: [
    'What skill could you develop by setting aside the same short stretch of time each week?',
    'हर हफ़्ते थोड़ा सा समय तय करके आप कौन सा हुनर सीख सकते हैं?',
  ],
  9: [
    'Where would steady courage help you stay involved after the initial excitement fades?',
    'शुरुआती उत्साह कम होने पर भी किस काम में हिम्मत बनाए रखने से मदद मिलेगी?',
  ],
}
