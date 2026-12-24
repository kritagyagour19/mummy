# Practitioner review guide

Choose **Predictions** in either section. Birth patterns stay fixed while you compare periods for the same client. The violet headings name the themes. The line below each interpretation shows the relevant placement, digit calculation or rule match. The optional calculation display applies to the printed reading too.

A reading is a traditional interpretation with an original discussion prompt. A test can verify how a rule matched. It cannot verify that a future event will occur. The app makes no external model call, stores no reading history and assigns no probability. Original course documents and personal examples stay outside this public project.

## Astrology

- The birth reading uses the D1 Moon sign, the Sun's house counted from Lagna and matching Pancha Mahapurusha yogas. If no such yoga matches, a question based on the Lagna lord's house takes its place. Selecting another divisional chart does not reinterpret the birth data.
- The first period displayed contains the current instant. Each Antardasha includes its start and excludes its end. Dates are approximate and shown in the birth time zone. Outside the 120-year table the user can choose a period manually. The top summary always labels the current Mahadasha.
- Read the two period rulers as traditional themes. A repeated ruler appears once. A question uses the Antardasha ruler's natal house unless the same question already appears in the birth reading.
- A work theme requires a period ruler to occupy or rule house 10 or 11 in D1 or D9. The app checks both planets and both houses. The same planet and house in D10 can support an existing match. A D10 match alone is insufficient. This is a narrow interpretation of a house link. Aspects and conjunctions do not trigger it.
- Verify birth times, borderline signs and period changes separately. Dasha timings are not calculated event dates. The following views share the selected period. Their conventions are provisional and can be reviewed independently.

### Education

The D1 fourth and ninth lords anchor school and higher education. A house link requires the lord of one to occupy the other, or distinct lords to share a sign. Houses 6 and 11 suggest competitive practice. House 8 linked to 9, 11 or 12 suggests research. A shared ruler alone is insufficient.

Same-sign subject prompts include Mercury and Mars for commerce, adding Venus for digital work, Jupiter for management or Saturn for international trade. A matched trio takes precedence over its component pairs. Mars with Venus suggests design, with Sun life sciences and with Jupiter practical study. Jupiter with Saturn suggests revision and with Mercury course choices. The technical prompt requires both Mars and Saturn in house 9.

For a milestone one ruler of either period must cover 4, 9 and 11 by D1 occupation or rulership. School away from home requires a natal 4–12 link plus one ruler covering 3, 4 and 12. Higher study abroad uses a 9–12 link plus 3, 9 and 12. Otherwise the app offers single-house questions or a neutral prompt. No marks or admission outcomes are inferred.

### Relationships

Each of D1 and D9 uses its own seventh lord and its house. In D1 the app also checks an incoming Jupiter aspect when that lord is in 6, distinct fifth and seventh lords sharing a sign, and Sun, Mars, Saturn or either node occupying house 7. These are conversation topics for one client.

For this topic the two period rulers may cover the D1 houses together. Commitment requires 2, 7 and 11. Affection with commitment also requires 5. The broader match appears once. Partial results identify missing houses. No compatibility score or marriage date is inferred.

### Combinations

The D1 view checks joint rulership of 4, 7 or 10 with 5 or 9 for Yogakaraka. The course fallback is explicitly labelled fifth lord. Each distinct pair except the always-opposite nodes can show a same-sign conjunction with separation, reciprocal sign or Nakshatra lordship, or a mutual aspect. No closeness cutoff applies.

- The workbook names Saturn with Rahu as Shrapit, Mars with Saturn or Rahu as Angarak, Jupiter or Venus with Rahu as Chandal, and Sun with Saturn or Rahu or Moon with Rahu as Pitra. These are course variants.
- Neecha Bhanga requires debility and a listed helper in the same sign or casting an incoming aspect. For Sun the helpers are Saturn or Venus, for Moon Mars, for Mars Jupiter or Moon, for Mercury Venus or Jupiter, for Jupiter Mars or Saturn, for Venus Mercury and for Saturn Sun or Mars. D9 exaltation alone does not trigger this rule.
- Kaal Sarp requires all seven classical planets strictly on one side of the mean node axis, in either direction. An exact node tie prevents a match. Rahu’s house supplies the subtype.

### Transits

Choose the Antardasha ruler’s D1 sign or birth Nakshatra to track Jupiter, Sun and Moon. The relationship options track Jupiter and Saturn through the fifth or ninth house sign or the corresponding lord’s natal sign. The fifth relates to affection and the ninth to commitment in this worksheet. Each row shows its own passages and a separate row shows the shared interval, if any. These are position comparisons only. The lesson’s lunar timing wording is inconsistent, so the display uses actual calculated passages without assigning an event day.

## Numerology

- The Moolank describes a birth-day pattern. Bhagyank supplies a longer-term question using the planet associated with the reduced date. A grid line prompts a reading only when all three digits are absent. Partial lines do not qualify.
- The first supported repeated digit is shown by count descending, then digit ascending. Current coverage includes two, three or four ones, two twos, two fives and two nines. The full grid still displays every count.
- Compare each digit from the Moolank row of the relationship table. The reverse lookup can give a different result. This applies to personal year, month, Bhagyank and a valid name number. No transliteration or substitute name is assumed.
- Select the calendar year in which a birthday cycle begins. The cycle ends the day before the next anniversary. A 29 February birthday uses 28 February in a common year. The personal month combines the birthday digits and selected month only, independent of the year. A target year earlier than birth has no period reading.
- Year 1 has a separate caution when it is challenging for the birth number. Pair-specific notes cover matching digits 1 through 8 and the combinations 4→7, 7→4 and 8→4. For personal months, the specific 1→1 through 5→5 readings take precedence over the general relationship.
- A worked example describes 9→5 differently from the dedicated table. The app flags this as mixed. It withholds the relationship-based month prediction and retains the independent year theme. There is no score or prediction of illness, harm, financial returns or a relationship ending.

## Checking changes

Run `npm test` and `npm run build`. The engine is in `src/core/forecast.ts`, `src/core/affinity.ts` and `src/core/predictions.ts`. The bilingual text is in `src/data/`. A new rule needs a positive fixture, an exclusion case and both language versions. Keep client data and source excerpts out of fixtures.
