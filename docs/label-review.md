# English & Hindi Label Review

Manual review of visible English and Hindi labels across **Astrology** (Kundli, Panchang, Dasha, **Baladi Avastha**, **Navatara Chakra**, and all 5 **Predictions** sections including **Transits**), **Numerology** (Grid, Calculations, **Grid planes**, and **Numerology Predictions**), shared navigation/profile/footer chrome, and both **client entry modes** (`New`, `Edit`, `Clients`).

---

## High-Priority Suggestions (Predictions, Transits, Locale & Clarity)

| Screen | Location | Language | Current Wording | Suggested Wording | Notes |
| --- | --- | --- | --- | --- | --- |
| **Astrology Predictions (Relationships)** | Partial match & missing houses (`relationships.ts`) | English | `Partial pattern · Family, Affection` with basis `Unlinked · 7, 11` | `Partial match · Family, Affection` with basis `Missing houses · 7, 11` | `"Unlinked · 7, 11"` does not state `"Missing houses"`, and bare house numbers (`7, 11`) lack context at a glance. |
| **Astrology Predictions (Relationships)** | Partial match & missing houses (`relationships.ts`) | Hindi | `आंशिक संकेत · परिवार, प्यार` with basis `बिना संबंध वाले भाव · 7, 11` | `आंशिक मेल · परिवार, प्यार` with basis `असंबद्ध भाव · 7, 11` *(or `छूटे भाव · 7, 11`)* | Slightly tighter phrasing than `बिना संबंध वाले भाव`. |
| **Astrology Predictions (Transits)** | Empty transit windows (`TransitCalendar.tsx`) | English / Hindi | `No shared interval in this period` / `इस अवधि में एक साथ गोचर नहीं है` and `No passage in this period` / `इस अवधि में गोचर नहीं है` | Keep `No shared interval in this period` / `इस अवधि में एक साथ कोई गोचर नहीं` and `No passage in this period` / `इस अवधि में कोई गोचर नहीं` | Adding `कोई` makes empty-state Hindi phrasing clearer and slightly gentler. |
| **Astrology Predictions (Transits)** | Approximate time subheading (`TransitCalendar.tsx`) | English / Hindi | `Approximate local times · Asia/Kolkata` / `अनुमानित स्थानीय समय · Asia/Kolkata` | `Approximate local times · Asia/Kolkata` / `अनुमानित स्थानीय समय (एशिया/कोलकाता या समय-क्षेत्र)` *(or `अनुमानित समय`)* | Plural `"times"` vs singular `"समय"` is fine; clarifying `"24-hour local times"` (`24 घंटे का अनुमानित स्थानीय समय`) also explains why Transits uses `07:54` (`h23`) while Profile uses `10:35 AM`. |
| **Predictions (Both Sections)** | Calculation toggle (`Predictions.tsx`) | Hindi | `आधार छिपाएँ` / `आधार दिखाएँ` | `गणना आधार छिपाएँ` / `गणना आधार दिखाएँ` *(or keep `आधार छिपाएँ` if short space is preferred)* | English calls this `Hide calculations` / `Show calculations`; adding `गणना` connects it to the `गणना` tab. |
| **Both (Shared)** | Profile bar & Page 2 print header → Birth time (`terms.ts`) | Hindi | `10:35 AM` / `2:20 PM` | `10:35 पूर्वाह्न` / `2:20 अपराह्न` *(or localized `hi-IN` time formatting)* | Hindi dates (`14 अग॰ 1992`) mix with hardcoded English `AM` / `PM` strings. |
| **Astrology (Baladi Avastha)** | Section heading & print checkbox (`NatalDetails.tsx`) | English / Hindi | `Baladi Avastha` / `बाल्यादि अवस्था` | `Baladi Avastha` / `बालादि अवस्था` *(or `Balyadi Avastha` / `बाल्यादि अवस्था`)* | English uses `Baladi`, while Hindi uses `बाल्यादि`. |
| **Numerology** | Calculations → Row 6 (`Numerology.tsx`) | English / Hindi | `Year ending` / `वर्ष के अंतिम अंक` | `Birth-year ending` / `जन्म वर्ष के अंतिम दो अंक` *(or `वर्षांक`)* | `"Year ending"` reads like calendar year-end rather than the birth year's final two digits. |
| **Client Entry (City Search)** | Birthplace placeholder (`ClientEditor.tsx`) | English | `Search city or town` | `Search city or town (in English)` | Hindi specifies `शहर का नाम अंग्रेज़ी में`, while English gives no hint that `places.tsv` only matches Latin script. |

---

## Astrology Predictions (Overview, Education, Relationships, Combinations & Transits)

| Screen | Location | Language | Current Wording | Suggested Wording | Notes |
| --- | --- | --- | --- | --- | --- |
| **Astrology Predictions** | Topic tab vs section head (`Predictions.tsx`) | English / Hindi | Tab: `Combinations` / `ग्रह योग`; Heading: `Yogas and combinations` / `ग्रह योग और युति` | Align heading/tab, e.g., `Combinations` / `ग्रह योग व युति` *(or keep tab short `ग्रह योग`)* | Notice `Combinations` translates as `ग्रह योग` on the tab button while the heading adds `और युति`. |
| **Astrology Predictions (Combinations)** | Yogakaraka basis (`combinations.ts`) | Hindi | `भावों का स्वामी 4 + 9` | `भाव 4 और 9 का स्वामी` | Natural Hindi word order instead of `भावों का स्वामी 4 + 9`. |
| **Astrology Predictions (Combinations)** | Footer note (`combinations.ts`) | English / Hindi | `D1 only. Planets in the same sign count as a conjunction. The angle shows their separation.` / `केवल D1 में एक ही राशि में स्थित ग्रहों को युति माना है। कोण दोनों ग्रहों की दूरी दिखाता है।` | Keep English; Hindi: `केवल D1 में एक ही राशि के ग्रह युति माने गए हैं। कोण दोनों ग्रहों के बीच का अंश अंतर दिखाता है।` | `अंश अंतर` is more accurate than `दूरी` (physical distance) for angular separation. |
| **Astrology Predictions (Combinations)** | Empty link panel (`Predictions.tsx`) | Hindi | `D1 में कोई ग्रह युग्म इन नियमों से नहीं जुड़ता।` | `D1 में कोई ग्रह युग्म इन नियमों से नहीं जुड़ता है।` *(or keep as-is — clear)* | Accurate and clear. |
| **Astrology Predictions (Overview/Educ/Rel)** | Empty timed reading (`Predictions.tsx`) | English / Hindi | `Today is outside the 120-year Dasha table. Choose a period to read its themes.` / `आज का दिन 120 वर्ष की दशा तालिका से बाहर है। पढ़ने के लिए कोई अवधि चुनें।` | Clear as-is | Explains why no default period is auto-selected past age 120. |
| **Astrology Predictions (Overview)** | Footer disclaimer (`predictions.ts`) | Hindi | `दशा तिथियाँ अनुमानित हैं। ये संकेत जन्म कुंडली और दशा स्वामियों पर आधारित हैं। इनमें गोचर या घटना की निश्चित तारीख शामिल नहीं है।` | Clear as-is | Accurately scopes Dasha vs Gochar. |
| **Astrology Predictions (Transits)** | Heading (`TransitCalendar.tsx`) | English / Hindi | `Passages through Capricorn` / `गोचर · मकर` | `Passages through Capricorn` / `मकर में गोचर` *(or `गोचर · मकर`)* | Both are legible; `गोचर · मकर` stays concise at `320px`. |
| **Astrology Predictions (Transits)** | `All dates` / `Show less` button (`TransitCalendar.tsx`) | Hindi | `सभी तिथियाँ (41)` / `कम देखें (41)` | `सभी तिथियाँ (41)` / `कम दिखाएँ (41)` *(or `तिथियाँ छुपाएँ (41)`)* | `कम देखें` is slightly abrupt compared to `कम दिखाएँ`. |
| **Astrology Predictions (Transits)** | `Last` badge (`TransitCalendar.tsx`) | English / Hindi | `Last` / `अंतिम` | `Latest` or `Last passage` / `पिछला` *(or `अंतिम गोचर`)* | `"Last"` can mean "most recent" or "final overall"; `पिछला` / `Latest` avoids ambiguity when a period ends. |

---

## Astrology Kundli, Baladi Avastha & Navatara Chakra

| Screen | Location | Language | Current Wording | Suggested Wording | Notes |
| --- | --- | --- | --- | --- | --- |
| **Astrology** | Birth Panchang → `Tithi` (`terms.ts`) | Hindi | `शुक्ल द्वादशी` *(resolves `Shukla` implicitly via `yogas[23]`, while `Krishna: 'कृष्ण'` is explicit)* | Add explicit `Shukla: 'शुक्ल'` alongside `Krishna: 'कृष्ण'` | Prevents accidental breakage if Yoga keys change. |
| **Astrology** | Kundli header → `Chart type` options | Hindi | `लग्न (D1)`, `नवांश (D9)`, `दशमांश (D10)`, `चन्द्र कुंडली` | `लग्न कुंडली (D1)`, `नवांश (D9)`, `दशमांश (D10)`, `चन्द्र कुंडली` | Keeps `कुंडली` parallel across options. |
| **Astrology** | Kundli header → Expand icon `aria-label` | Hindi | `बड़ी कुंडली` | `कुंडली बड़ा करें` | Matches English action `"Expand chart"`. |
| **Astrology** | Kundli footer & modal title → `Chart key` | Hindi | `संकेत` | `कुंडली संकेत` | More specific than bare `संकेत`. |
| **Astrology** | Planetary positions → Retrograde badge & SVG chart | Hindi | `R वक्री` / `शनि R` / `शᴿ` | Legend: `R = वक्री` *(or use `व` in Hindi)* | Explains why Latin `R` appears in Hindi chart & table. |
| **Astrology** | Planetary positions → Row button `title` | English / Hindi | `Show placement details` / `ग्रह विवरण देखें` | `Show row details` / `विवरण देखें` | First row is `Lagna` (`लग्न`), not a planet (`ग्रह`). |
| **Astrology** | Planetary positions → Expanded `.detail-row` | English | `Natal star lord` | `Natal Nakshatra lord` *(or `Nakshatra lord`)* | Matches table header `Nakshatra`. |
| **Astrology** | Birth Panchang → Empty yoga state | English / Hindi | `No matching placements.` / `कोई मेल नहीं मिला।` | `No matching yogas.` / `कोई पंच महापुरुष योग नहीं।` | Clearer than `"No matching placements"`. |
| **Astrology (Navatara)** | Nakshatra dropdown `aria-label` (`NatalDetails.tsx`) | English / Hindi | `Find a Nakshatra` / `नक्षत्र खोजें` | `Select a Nakshatra` / `नक्षत्र चुनें` | Control is a `<select>` dropdown rather than a search input. |
| **Astrology (Navatara)** | Summary & helper note (`NatalDetails.tsx`) | English | `Birth star` / `Count from the birth star as 1. Each Tara repeats after nine stars.` | `Birth Nakshatra` / `Count from the birth Nakshatra as 1. Each Tara repeats after nine Nakshatras.` | Matches Hindi `नक्षत्र` terminology consistently. |

---

## Numerology (Digit Grid, Calculations, Grid Planes & Numerology Predictions)

| Screen | Location | Language | Current Wording | Suggested Wording | Notes |
| --- | --- | --- | --- | --- | --- |
| **Numerology** | Highlights band → `Personal year` / `Personal month` | English / Hindi | `Personal year` / `व्यक्तिगत वर्ष` | Include active period as subtitle `note` (e.g., `2026` / `December`) | Shows which target period is active in the top summary band. |
| **Numerology** | Indian numerology grid → Caption | Hindi | `कुंडली में केवल जन्म तिथि के 1 से 9 तक के अंक गिने जाते हैं।` | `इस अंक कुंडली में केवल जन्म तिथि के 1 से 9 तक के अंक गिने जाते हैं।` | Distinguishes `अंक कुंडली` from `जन्म कुंडली`. |
| **Numerology** | Calculations → Name number fallback | English | `Use a Latin spelling to calculate this value.` | `Enter the name in English (Latin letters) to calculate this value.` | Matches plain Hindi phrasing (`नाम अंग्रेज़ी में भरें`). |
| **Numerology (Grid Planes)** | Plane names (`terms.ts`) | English / Hindi | `Emotional`, `Silver Yog`, `Golden Yog` | `Emotion` *(noun parity)*; `Silver Yoga` / `Golden Yoga` *(or keep `Yog` consistently)* | `Yoga` uses `-a` elsewhere (`Pancha Mahapurusha yogas`). |
| **Numerology (Grid Planes)** | Partial plane missing digits (`GridPlanes.tsx`) | English / Hindi | `Missing 6` / `अनुपस्थित 6` | `Missing: 6` / `छूटे अंक: 6` *(or `अनुपस्थित: 6`)* | Separates missing-digit detail from the `Missing · 0/3` status. |
| **Numerology (Grid Planes)** | Panel footer note (`GridPlanes.tsx`) | Hindi | `हर अंक केवल एक बार गिना जाता है।` | `दोहराए गए अंक केवल एक बार गिने जाते हैं।` | Matches `"Repeated digits count once."`. |
| **Numerology Predictions** | `Mixed references` / `9 → 5` note (`predictions.ts`) | English / Hindi | `Mixed references` / `संदर्भों में अंतर` | Clear as-is | Accurately explains why `9 → 5` month prediction is withheld. |

---

## Shared Header, Footer & Client Entry Modes (`New`, `Edit`, `Clients`)

| Screen | Location | Language | Current Wording | Suggested Wording | Notes |
| --- | --- | --- | --- | --- | --- |
| **Shared** | Header → Clients button & modal title | Hindi | `क्लाइंट` | Button: `क्लाइंट`, Modal title: `क्लाइंट सूची` *(or `सहेजे गए क्लाइंट`)* | Differentiates button from modal heading. |
| **Shared** | Profile bar → `Sample` / `Unsaved` tags | Hindi | `उदाहरण` / `सहेजा नहीं` | `नमूना` / `असहेजा` *(or `सहेजा नहीं गया`)* | `नमूना` fits a sample profile badge cleanly. |
| **Shared** | Footer → GeoNames attribution | Hindi | `शहरों के आँकड़े GeoNames · CC BY 4.0` | `शहरों का डेटा GeoNames द्वारा · CC BY 4.0` | Preserves `"Adapted city data by GeoNames"`. |
| **Client Entry (Both Modes)** | `Client name or initials` | Hindi | `नाम या नाम के अक्षर` | `क्लाइंट का नाम या आद्याक्षर` *(or `नाम या शुरुआती अक्षर`)* | Avoids sounding like all letters of the name. |
| **Client Entry (City Search)** | Birthplace placeholder & empty messages | Hindi | `शहर का नाम अंग्रेज़ी में` / `कोई स्थान नहीं मिला। निर्देशांक भरें।` | `शहर या कस्बे का नाम (अंग्रेज़ी में)` / `कोई स्थान नहीं मिला। दूसरी वर्तनी लिखें या निर्देशांक भरें।` | Preserves `"city or town"` and `"Try another spelling"`. |
| **Client Entry (Manual Coordinates)** | `IANA time zone` label | Hindi | `समय क्षेत्र` | `IANA समय क्षेत्र` | Preserves the IANA identifier format cue. |
| **Client Entry (Both Modes)** | `Save this client in this browser` | Hindi | `इस ब्राउज़र में सहेजें` | `इस क्लाइंट को इस ब्राउज़र में सहेजें` | Clarifies what is saved. |
| **Client Entry (Both Modes)** | Submit CTA from Numerology tab | English / Hindi | `Open chart` / `कुंडली खोलें` *(when `dateOnly` is unchecked)* | `Open report` / `रिपोर्ट खोलें` | Submitting from Numerology stays on Numerology rather than opening Kundli. |
| **Clients Modal** | Delete actions & storage error | Hindi | `रद्द` / `पूरी तरह हटाएँ` / `ब्राउज़र संग्रह उपलब्ध नहीं है।` | `रद्द करें` / `स्थायी रूप से हटाएँ` / `ब्राउज़र स्टोरेज उपलब्ध नहीं है। अपनी ब्राउज़र सेटिंग जाँचें।` | Consistent verb style and restores settings check guidance. |

---

## Vastu Phase 2 (Layout, 45 Devtas, Plot, Industrial & Recommendations)

| Screen | Location | Language | Current Wording | Suggested Wording | Notes |
| --- | --- | --- | --- | --- | --- |
| **Vastu (45 Devtas)** | Field label & related sectors (`VastuStudy.tsx`) | Hindi | `देवता पद` (`Devta field`) and `संबंधित पद` (`Related sectors`) | `देवता पद` / `संबंधित प्रवेश पद` *(or `संबंधित द्वार पद`)* | Both 45 Mandala fields (`Devta field`) and 32 entrance sectors (`Entrance sector`) reuse bare `पद`; clarifying `प्रवेश पद` distinguishes them. |
| **Vastu (45 Devtas)** | Neutral theme note (`VastuStudy.tsx`) | English / Hindi | `The sheet gives a theme only for this field.` / `इस पद के लिए तालिका में केवल विषय दिया है।` | `The entrance worksheet gives a theme only for this field.` / `प्रवेश तालिका में इस पद का केवल विषय दिया है।` | Names which sheet is referenced, matching the recommendation footer (`Entrance sheet` / `प्रवेश तालिका`). |
| **Vastu (Plot)** | Empty corner select (`VastuStudy.tsx`) | English | `Unchecked` | `Not checked` | Matches `Not checked` used in `45 Devtas` and `Industrial` (`जाँच बाकी` is already consistent in Hindi). |
| **Vastu (Plot)** | Trapezoid shape labels (`data/site.ts`) | Hindi | `समलंब · उत्तर से ईशान` (`Trapezoid · N side extends to NE`) | `समलंब · उत्तर भुजा ईशान की ओर` *(or `समलंब · उत्तर से ईशान विस्तार`)* | Hindi abbreviates which side widens, whereas English states `"N side extends to NE"`. |
| **Vastu (Recommendations)** | Long base-shape heading on mobile (`data/site.ts`, `core/site.ts`) | English | `Base shape · Rectangle · longer N–S` + `Review` badge | `Base shape · N–S rectangle` *(or `Rectangle (N–S longer)`)* | Keeps heading + `Review` pill on a single row at `360px` and `390px` (currently the `Review` badge wraps onto line 2 in English). |
| **Vastu (Industrial)** | Conditional gate warnings & accordion (`data/industry.ts`, `VastuStudy.tsx`, `core/site.ts`) | English / Hindi | `Verify the proportion in the lesson before rating this gate. 75%` / `S3 S4 · Verify 75%` / `W3 W4 W5 · Verify W3 · 20%` | `Verify the proportion in the lesson (≥75% rule)` / `Verify W3 share (20% limit) in lesson` | Bare percentages (`75%`, `W3 · 20%`) do not explain what proportion threshold applies when opened directly in the UI. |
| **Vastu (Industrial)** | Slope recommendation (`core/site.ts`) | English / Hindi | `Check the fall from high to low against the listed directions. SW → NE / W → E / S → N` / `ऊँचाई से निचाई की ओर ढलान इन दिशाओं से मिलाएँ। ...` | `Favourable fall (high to low): SW → NE / W → E / S → N` / `अनुकूल ढलान (ऊँचाई से निचाई): SW → NE / W → E / S → N` | Clarifies that the three listed arrows are the preferred slopes rather than alternate options for the current value. |
| **Vastu (Industrial Offices)** | Accountant facing guidance (`data/industry.ts`) | English / Hindi | `Compare the desk with north, east or west facing.` / `मेज़ की दिशा उत्तर, पूर्व या पश्चिम से मिलाएँ।` | `Check whether the accountant faces north, east or west.` / `जाँचें कि लेखाकार का मुख उत्तर, पूर्व या पश्चिम की ओर हो।` | Matches the active phrasing of `Employees face` (`जाँचें कि कर्मचारी उत्तर की ओर बैठते हैं`). |
| **Vastu (Layout / Measures)** | `Aaya and Vyaya` equation note (`VastuReport.tsx`) | English / Hindi | `“mod” means the remainder after division.` / `“mod” भाग देने पर बचा शेष है।` | `mod (remainder after division by 8)` / `शेष (8 से भाग देने पर बचा शेष)` | Translating `mod` inline avoids technical jargon on client-facing printouts. |
| **Vastu (Layout / Industrial)** | Industrial room use (`data/industry.ts`) | Hindi | `स्क्रैप` (`Scrap`) | `स्क्रैप (रद्दी माल)` | Helpful plain Hindi gloss alongside the English loanword `स्क्रैप`. |
| **Vastu (Shared)** | Profile `Sample` subtitle (`Vastu.tsx`) vs `New property` | English / Hindi | Sample shows `Ananya Sharma`; switching from Astrology sample pre-fills blank client | Keep `Ananya Sharma (Sample)` or keep `Sample` explicit | Clear as-is; avoids mixing birth records while clearly marking sample client data. |
