import type { TextPair } from './readingText'

// Indexed by the Moon's zero-based D1 sign, independent of the displayed chart.
export const rashiThemes: Record<number, TextPair> = {
  0: [
    'You may feel most comfortable taking the first step yourself. A pause before committing can give others time to catch up.',
    'आपको खुद पहल करना सहज लग सकता है। फ़ैसले से पहले थोड़ा रुकने से दूसरों को भी साथ आने का समय मिलता है।',
  ],
  1: [
    'A familiar rhythm may help you settle into a new task. Once you choose a direction, you may prefer to stay with it.',
    'जानी-पहचानी दिनचर्या से नए काम में मन लग सकता है। एक बार दिशा चुनकर आप उस पर टिके रहना पसंद कर सकते हैं।',
  ],
  2: [
    'You may work out what you think by exchanging ideas. A quick message or an online discussion can get a project moving.',
    'विचारों का आदान-प्रदान आपकी सोच साफ़ कर सकता है। एक संदेश या ऑनलाइन चर्चा काम को आगे बढ़ा सकती है।',
  ],
  3: [
    'Changes at home may prompt you to take the lead. Check what each person needs before reorganising a shared routine.',
    'घर में बदलाव होने पर आप पहल कर सकते हैं। साझा दिनचर्या बदलने से पहले सबकी ज़रूरत जान लें।',
  ],
  4: [
    'You may enjoy bringing others along on a project you believe in. It can take time to let go of a plan you have championed.',
    'जिस काम पर भरोसा हो उसमें सबको साथ लेकर चलना आपको पसंद आ सकता है। अपनी योजना बदलने में थोड़ा समय लग सकता है।',
  ],
  5: [
    'Breaking a problem into smaller parts may help you adapt when plans change. The detail others miss could be the one you notice first.',
    'योजना बदलने पर समस्या को छोटे हिस्सों में बाँटना मदद कर सकता है। जो बारीकी दूसरों से छूट जाए, वह आपको पहले दिख सकती है।',
  ],
  6: [
    'You may find common ground through conversation or a shared interest in design. Inviting a different view can help a group get started.',
    'बातचीत या कला में साझा रुचि से तालमेल बन सकता है। अलग राय को जगह देने से समूह को शुरुआत करने में मदद मिल सकती है।',
  ],
  7: [
    'You may notice a change in someone’s mood before you talk about your own feelings. A private setting could make that exchange easier.',
    'अपनी बात कहने से पहले ही आप दूसरे के मन का बदलाव भाँप सकते हैं। एकांत में बात करना सहज लग सकता है।',
  ],
  8: [
    'A new challenge may be most appealing when it teaches you something. Explaining a discovery to someone else could deepen your interest.',
    'नई चुनौती में सीखने का अवसर आपको खींच सकता है। अपनी खोज किसी और को समझाने से रुचि और गहरी हो सकती है।',
  ],
  9: [
    'A practical plan may give you confidence to start something new. You might be the person who turns an idea into a workable schedule.',
    'व्यावहारिक योजना आपको नई शुरुआत का भरोसा दे सकती है। किसी विचार को समय-सारणी में ढालना आपकी भूमिका हो सकती है।',
  ],
  10: [
    'You may feel at home exchanging unusual ideas with friends. A group that welcomes independent thinking could bring out your most original work.',
    'दोस्तों से नए विचार बाँटना आपको सहज लग सकता है। स्वतंत्र सोच का स्वागत करने वाले समूह में आपकी मौलिकता उभर सकती है।',
  ],
  11: [
    'You may pick up how a room feels and adapt your approach quickly. Check whether your first impression matches what people actually need.',
    'आप माहौल को जल्दी समझकर अपना तरीका बदल सकते हैं। अपनी पहली धारणा को लोगों की असली ज़रूरत से मिलाकर देखें।',
  ],
}

// House numbers are whole signs counted from Lagna, never zodiac sign IDs.
export const sunHouses: Record<number, TextPair> = {
  1: [
    'People may look to you to gather a team and set its direction. Ask what each person wants to contribute.',
    'लोग समूह बनाने और दिशा तय करने में आपकी पहल चाह सकते हैं। सबसे पूछें कि वे क्या योगदान देना चाहेंगे।',
  ],
  2: [
    'You may take the lead in family discussions. How you make a point could matter as much as the point itself.',
    'परिवार की चर्चा में आप आगे रह सकते हैं। बात के साथ उसे कहने का अंदाज़ भी मायने रख सकता है।',
  ],
  3: [
    'Taking the initiative close to home may suit you. A short visit could teach you more than a long exchange of messages.',
    'आसपास के काम में पहल करना आपको भा सकता है। लंबी बातचीत से अधिक एक छोटी मुलाकात सिखा सकती है।',
  ],
  4: [
    'A change of workspace may help you separate focused work from household routines.',
    'काम की जगह बदलने से घर की दिनचर्या और ध्यान से किए जाने वाले काम को अलग रखना आसान हो सकता है।',
  ],
  5: [
    'You may want your creative contribution to be recognised. Naming what others added can make collaboration easier.',
    'आप अपने रचनात्मक योगदान की पहचान चाह सकते हैं। साथियों के काम को भी श्रेय देने से सहयोग आसान हो सकता है।',
  ],
  6: [
    'A clear standard to work towards may motivate you. Practising under realistic conditions can help you prepare for a challenge.',
    'साफ़ मानक आपको मेहनत करने की प्रेरणा दे सकते हैं। असली परिस्थितियों जैसा अभ्यास चुनौती की तैयारी में मदद कर सकता है।',
  ],
  7: [
    'Mutual respect may matter most when partners disagree. Give each person time to describe the outcome they want.',
    'असहमति में आपसी सम्मान खास मायने रख सकता है। दोनों पक्षों को अपना लक्ष्य बताने का समय दें।',
  ],
  8: [
    'An unanswered question may hold your interest longer than a familiar task. Keep track of the evidence that changes your view.',
    'अनसुलझा सवाल आपका ध्यान अधिक देर खींच सकता है। जिन तथ्यों से राय बदलती है उन्हें दर्ज करें।',
  ],
  9: [
    'You may look to a mentor when a question of fairness arises. Explaining your own principle can clarify a difficult choice.',
    'न्याय से जुड़े सवाल पर आप किसी मार्गदर्शक की ओर देख सकते हैं। अपने सिद्धांत बोलकर समझाने से चुनाव आसान हो सकता है।',
  ],
  10: [
    'You may welcome visible responsibility at work. Agree in advance on what a completed piece of work looks like.',
    'काम में सामने आकर ज़िम्मेदारी लेना आपको पसंद हो सकता है। पहले तय कर लें कि काम पूरा होने का मानक क्या होगा।',
  ],
  11: [
    'You may be the one who turns an ambition shared by friends into a group project. Give each person a clear part to play.',
    'दोस्तों के साझा सपने को समूह के काम में बदलने की पहल आप कर सकते हैं। हर व्यक्ति की भूमिका स्पष्ट रखें।',
  ],
  12: [
    'Quiet work behind the scenes may feel rewarding. A connection with another culture could give you a fresh perspective.',
    'पर्दे के पीछे शांत मन से काम करना संतोष दे सकता है। किसी और संस्कृति से जुड़ने पर नया नज़रिया मिल सकता है।',
  ],
}

export const yogaThemes: Record<string, TextPair> = {
  Ruchaka: [
    'This combination is associated with courage and quick action, especially when someone needs to speak up for the group.',
    'इस योग को साहस और तुरंत पहल से जोड़ते हैं, खासकर जब समूह की ओर से आवाज़ उठानी हो।',
  ],
  Bhadra: [
    'This combination favours explaining a complicated idea in a way others can use.',
    'इस योग को जटिल बात सरल भाषा में समझाने की क्षमता से जोड़ते हैं।',
  ],
  Hamsa: [
    'Study, teaching and reflection on personal values may be recurring interests.',
    'पढ़ना, सिखाना और अपने मूल्यों पर विचार करना बार-बार रुचि जगा सकता है।',
  ],
  Malavya: [
    'An eye for beauty may find expression through design, music or creating a welcoming space.',
    'सौंदर्यबोध डिज़ाइन, संगीत या किसी जगह को सहज बनाने में दिख सकता है।',
  ],
  Shasha: [
    'Patient organisation may be a strength when a group needs structure over a long period.',
    'लंबे समय तक समूह का काम व्यवस्थित रखने में धैर्य आपकी ताकत हो सकता है।',
  ],
}
