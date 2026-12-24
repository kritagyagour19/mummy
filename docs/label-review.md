# English & Hindi Label Review

Manual review of visible English and Hindi labels across **Astrology** (including the **Baladi Avastha** and **Navatara Chakra** tables), **Numerology** (including **Grid planes**), shared navigation/profile/footer chrome, and both **client entry modes** (Full birth details via City search or Manual coordinates, plus Date-only for numerology) across `src/App.tsx`, `src/presentation/Astrology.tsx`, `src/presentation/NatalDetails.tsx`, `src/presentation/Numerology.tsx`, `src/presentation/GridPlanes.tsx`, `src/presentation/ClientEditor.tsx`, and `src/data/terms.ts`.

---

## High-Priority Suggestions (Consistency, Clarity & Locale Leaks)

| Screen | Location | Language | Current Wording | Suggested Wording | Notes |
| --- | --- | --- | --- | --- | --- |
| **Both (Shared)** | Profile bar & Page 2 print header → Birth time (`terms.ts`) | Hindi | `10:35 AM` / `2:20 PM` | `10:35 पूर्वाह्न` / `2:20 अपराह्न` *(or localized `hi-IN` time formatting)* | Hindi dates (`14 अग॰ 1992`) mix with hardcoded English `AM` / `PM` strings. |
| **Astrology (Baladi Avastha)** | Section heading & print checkbox (`NatalDetails.tsx`) | English / Hindi | `Baladi Avastha` / `बाल्यादि अवस्था` | `Baladi Avastha` / `बालादि अवस्था` *(or `Balyadi Avastha` / `बाल्यादि अवस्था`)* | English uses `Baladi` (*Bala + adi*), while Hindi uses `बाल्यादि` (*Balya + adi*). Align both transliteration and Hindi spelling. |
| **Astrology (Panchang)** | Birth Panchang → `Tithi` (`terms.ts`) | Hindi | `शुक्ल द्वादशी` *(currently resolves `Shukla` via `yogas[23]`, whereas `Krishna: 'कृष्ण'` is added separately)* | Add explicit `Shukla: 'शुक्ल'` next to `Krishna: 'कृष्ण'` in `names` (`terms.ts`) | Prevents accidental breakage if the Yoga dictionary is ever edited or split. |
| **Numerology** | Calculations → Row 6 (`Numerology.tsx`) | English / Hindi | `Year ending` / `वर्ष के अंतिम अंक` | `Birth-year ending` / `जन्म वर्ष के अंतिम दो अंक` *(or `वर्षांक`)* | `"Year ending"` reads like a calendar year-end date rather than the last two digits of the birth year. |
| **Client Entry (City Search)** | Birthplace placeholder (`ClientEditor.tsx`) | English | `Search city or town` | `Search city or town (in English)` | Hindi placeholder specifies `शहर का नाम अंग्रेज़ी में`, while English does not warn that `places.tsv` only matches Latin script. |

---

## Astrology Screen (Kundli, Panchang, Dasha, Baladi Avastha & Navatara)

| Screen | Location | Language | Current Wording | Suggested Wording | Notes |
| --- | --- | --- | --- | --- | --- |
| **Astrology** | Kundli header → `Chart type` options | Hindi | `लग्न (D1)`, `नवांश (D9)`, `दशमांश (D10)`, `चन्द्र कुंडली` | `लग्न कुंडली (D1)`, `नवांश (D9)`, `दशमांश (D10)`, `चन्द्र कुंडली` | Makes `कुंडली` parallel across Lagna and Moon options while retaining standard `D1/D9/D10` codes. |
| **Astrology** | Kundli header → Expand icon `aria-label` | Hindi | `बड़ी कुंडली` | `कुंडली बड़ा करें` | Matches the English action verb `"Expand chart"`. |
| **Astrology** | Kundli footer & modal title → `Chart key` | Hindi | `संकेत` | `कुंडली संकेत` | Generic `संकेत` could mean any indicator; `कुंडली संकेत` matches `"Chart key"`. |
| **Astrology** | Planetary positions → Retrograde badge & SVG chart | Hindi | `R वक्री` / `शनि R` / `शᴿ` | Legend: `R = वक्री` *(or use `व` in Hindi)* | Explains why Latin `R` appears in Hindi chart & table. |
| **Astrology** | Planetary positions → Row button `title` | English / Hindi | `Show placement details` / `ग्रह विवरण देखें` | `Show row details` / `विवरण देखें` | The first row is `Lagna` (`लग्न`), which is the ascendant point rather than a planet (`ग्रह`). |
| **Astrology** | Planetary positions → Expanded `.detail-row` | English | `Natal star lord` | `Natal Nakshatra lord` *(or `Nakshatra lord`)* | Matches the column header `Nakshatra` (`नक्षत्र`) and Hindi `जन्म नक्षत्र स्वामी`. |
| **Astrology** | Birth Panchang → Empty yoga state | English / Hindi | `No matching placements.` / `कोई मेल नहीं मिला।` | `No matching yogas.` / `कोई पंच महापुरुष योग नहीं।` | `कोई मेल नहीं मिला` sounds like an empty search result rather than zero matching yogas. |
| **Astrology** | Vimshottari Dasha → Footer note | Hindi | `अनुमानित तिथियाँ जन्म से, जन्म स्थान के समय में।` | `तिथियाँ अनुमानित हैं और जन्म स्थान के समय-क्षेत्र में दिखाई गई हैं।` | More natural phrasing in Hindi. |
| **Astrology** | Chart key modal → Node aspects note | English / Hindi | `This reading uses 5th, 7th and 9th aspects for the lunar nodes. Degrees and Nakshatras always refer to birth longitudes.` / `राहु और केतु की दृष्टि 5, 7 और 9 मानी गई है। अंश और नक्षत्र जन्म के हैं।` | `Rahu and Ketu use 5th, 7th and 9th aspects here. Degrees and Nakshatras always refer to natal (D1) longitudes.` / `यहाँ राहु और केतु की 5वीं, 7वीं और 9वीं दृष्टि मानी गई है। अंश और नक्षत्र सदैव जन्म (D1) स्थिति के होते हैं।` | Consistent planet names in English and full meaning parity in Hindi. |
| **Astrology (Navatara)** | Nakshatra dropdown `aria-label` (`NatalDetails.tsx`) | English / Hindi | `Find a Nakshatra` / `नक्षत्र खोजें` | `Select a Nakshatra` / `नक्षत्र चुनें` | The control is a `<select>` dropdown rather than a text search box (`खोजें`). |
| **Astrology (Navatara)** | Summary & helper note (`NatalDetails.tsx`) | English | `Birth star` / `Count from the birth star as 1. Each Tara repeats after nine stars.` | `Birth Nakshatra` / `Count from the birth Nakshatra as 1. Each Tara repeats after nine Nakshatras.` | Mixes `"star"` with `"Nakshatra"`, whereas Hindi consistently uses `नक्षत्र`. |
| **Astrology (Baladi Avastha)** | Stage names (`terms.ts`) | Hindi | `बाल`, `कुमार`, `युवा`, `वृद्ध`, `मृत` | Keep as-is *(matches `Baladi` / `बालादि`)* | Clear and standard across odd/even sign explanations (`बाल से मृत तक`). |
| **Astrology (Baladi & Navatara)** | Print checkbox (`NatalDetails.tsx`) | Hindi | `बाल्यादि अवस्था और नवतारा दूसरे पृष्ठ पर प्रिंट करें` | `बालादि अवस्था और नवतारा दूसरे पृष्ठ पर प्रिंट करें` *(or `अतिरिक्त तालिकाएँ दूसरे पृष्ठ पर प्रिंट करें`)* | Aligns `बालादि` spelling with `Baladi` if updated above. |

---

## Numerology Screen (Digit Grid, Calculations & Grid Planes)

| Screen | Location | Language | Current Wording | Suggested Wording | Notes |
| --- | --- | --- | --- | --- | --- |
| **Numerology** | Highlights band → `Personal year` / `Personal month` | English / Hindi | `Personal year` / `व्यक्तिगत वर्ष` | Include active period as `note` (e.g., `2026` / `December`) | Highlights band does not show which target month/year is active until scrolling to Calculations. |
| **Numerology** | Indian numerology grid → Caption | Hindi | `कुंडली में केवल जन्म तिथि के 1 से 9 तक के अंक गिने जाते हैं। शून्य और गणना से आए अंक शामिल नहीं हैं।` | `इस अंक कुंडली में केवल जन्म तिथि के 1 से 9 तक के अंक गिने जाते हैं। शून्य और गणना से आए अंक शामिल नहीं हैं।` | Distinguishes `अंक कुंडली` clearly from the astrological `जन्म कुंडली`. |
| **Numerology** | Calculations → Month/Year `aria-label` | English / Hindi | `Target month`, `Target year` / `माह चुनें`, `वर्ष चुनें` | `Selected month`, `Selected year` / `लक्षित माह`, `लक्षित वर्ष` *(or `माह चुनें`, `वर्ष चुनें`)* | Aligns noun vs verb style between English and Hindi. |
| **Numerology** | Calculations → Name number fallback | English | `Use a Latin spelling to calculate this value.` | `Enter the name in English (Latin letters) to calculate this value.` | Plain-language phrasing matching Hindi (`इस गणना के लिए नाम अंग्रेज़ी में भरें।`). |
| **Numerology** | Settings note at bottom | Hindi | `व्यक्तिगत माह में जन्म का दिन और चुना हुआ माह जुड़ता है। नामांक दिए गए अक्षरों से निकलता है।` | `व्यक्तिगत माह में जन्म का दिन और चुना हुआ माह जुड़ता है। नामांक दर्ज अक्षरों (शुरुआती अक्षरों सहित) से निकलता है।` | Restores `"including initials"` present in the English note. |
| **Numerology (Grid Planes)** | Plane names (`terms.ts`) | English / Hindi | `Mind`, `Emotional`, `Hard work`, `Thought`, `Will`, `Action`, `Silver Yog`, `Golden Yog` / `मानसिक`, `भावनात्मक`, `परिश्रम`, `विचार`, `इच्छाशक्ति`, `कर्म`, `रजत योग`, `स्वर्ण योग` | `Emotional` → `Emotion` *(or keep `* plane` suffix uniformly)*; `Silver Yog` / `Golden Yog` → `Silver Yoga` / `Golden Yoga` *(or keep `Yog` consistently)* | Note that `Yoga` uses `-a` elsewhere (`Pancha Mahapurusha yogas`, `Yoga`), while Grid Planes uses `Yog`; `Emotional` is an adjective among nouns. |
| **Numerology (Grid Planes)** | Partial plane missing digits (`GridPlanes.tsx`) | English / Hindi | `Missing 6` / `अनुपस्थित 6` | `Missing: 6` / `छूटे अंक: 6` *(or `अनुपस्थित: 6`)* | Separates the `Missing 6` detail from the `Missing · 0/3` (`अनुपस्थित · 0/3`) plane status label. |
| **Numerology (Grid Planes)** | Panel footer note (`GridPlanes.tsx`) | Hindi | `हर अंक केवल एक बार गिना जाता है।` | `दोहराए गए अंक केवल एक बार गिने जाते हैं।` | Matches English `"Repeated digits count once."` more precisely. |

---

## Shared Header, Footer & Client Entry Modes (`New`, `Edit`, `Clients`)

| Screen | Location | Language | Current Wording | Suggested Wording | Notes |
| --- | --- | --- | --- | --- | --- |
| **Shared** | Header → Clients button & modal title | Hindi | `क्लाइंट` | Button: `क्लाइंट`, Modal title: `क्लाइंट सूची` *(or `सहेजे गए क्लाइंट`)* | Distinguishes the saved list modal heading from the header button. |
| **Shared** | Profile bar → `Sample` / `Unsaved` tags | Hindi | `उदाहरण` / `सहेजा नहीं` | `नमूना` / `असहेजा` *(or `सहेजा नहीं गया`)* | `नमूना` fits a sample profile badge better than `उदाहरण`; `असहेजा` avoids a clipped fragment. |
| **Shared** | Footer → GeoNames attribution | Hindi | `शहरों के आँकड़े GeoNames · CC BY 4.0` | `शहरों का डेटा GeoNames द्वारा · CC BY 4.0` | `आँकड़े` sounds like statistics; `डेटा ... द्वारा` preserves `"Adapted city data by GeoNames"`. |
| **Client Entry (Both Modes)** | `Client name or initials` | Hindi | `नाम या नाम के अक्षर` | `क्लाइंट का नाम या आद्याक्षर` *(or `नाम या शुरुआती अक्षर`)* | `"नाम के अक्षर"` can sound like all letters of a name rather than initials. |
| **Client Entry (City Search)** | Birthplace search placeholder | Hindi | `शहर का नाम अंग्रेज़ी में` | `शहर या कस्बे का नाम (अंग्रेज़ी में)` | Preserves `"city or town"` from English. |
| **Client Entry (City Search)** | No match & unavailable list messages | Hindi | `कोई स्थान नहीं मिला। निर्देशांक भरें।` / `सूची उपलब्ध नहीं। निर्देशांक भरें।` | `कोई स्थान नहीं मिला। दूसरी वर्तनी लिखें या निर्देशांक भरें।` / `स्थान सूची उपलब्ध नहीं है। नीचे निर्देशांक भरें।` | Restores `"Try another spelling"` and `"below"` guidance from English. |
| **Client Entry (Manual Coordinates)** | `IANA time zone` label | Hindi | `समय क्षेत्र` | `IANA समय क्षेत्र` | Preserves the required IANA format (`Asia/Kolkata`). |
| **Client Entry (Manual Coordinates)** | `Enter coordinates` / `Search cities` toggle | English / Hindi | `Enter coordinates` / `निर्देशांक भरें` | Clear as-is | Tested smoothly across both modes. |
| **Client Entry (Date-only Mode)** | `Date only for numerology` checkbox | English / Hindi | `Date only for numerology` / `अंक ज्योतिष के लिए केवल तिथि` | Clear as-is *(or `केवल अंक ज्योतिष (सिर्फ़ जन्म तिथि)`)* | Accurately explains why time and birthplace inputs hide when checked. |
| **Client Entry (Both Modes)** | `Save this client in this browser` | Hindi | `इस ब्राउज़र में सहेजें` | `इस क्लाइंट को इस ब्राउज़र में सहेजें` | Clarifies what is being saved. |
| **Client Entry (Both Modes)** | Submit button when opened from Numerology | English / Hindi | `Open chart` / `कुंडली खोलें` *(when `dateOnly` is unchecked)* | `Open report` / `रिपोर्ट खोलें` *(or context-aware per active tab)* | Submitting a full record from the Numerology tab keeps the user on Numerology rather than opening the Kundli chart. |
| **Clients Modal** | Delete confirmation & storage error | Hindi | `रद्द` / `पूरी तरह हटाएँ` / `ब्राउज़र संग्रह उपलब्ध नहीं है।` | `रद्द करें` / `स्थायी रूप से हटाएँ` / `ब्राउज़र स्टोरेज उपलब्ध नहीं है। अपनी ब्राउज़र सेटिंग जाँचें।` | Consistent action-verb style and restores `"Check your browser settings."`. |
