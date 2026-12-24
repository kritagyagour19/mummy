# Practitioner review guide

Choose **Predictions** in either section. Birth patterns stay fixed while you compare periods for the same client. The violet headings name the themes. The line below each interpretation shows the relevant placement, digit calculation or rule match. The optional calculation display applies to the printed reading too.

A reading is a traditional interpretation with an original discussion prompt. A test can verify how a rule matched. It cannot verify that a future event will occur. The app makes no external model call, stores no reading history and assigns no probability. Original course documents and personal examples stay outside this public project.

## Astrology

- The birth reading uses the D1 Moon sign, the Sun's house counted from Lagna and matching Pancha Mahapurusha yogas. If no such yoga matches, a question based on the Lagna lord's house takes its place. Selecting another divisional chart does not reinterpret the birth data.
- The first period displayed contains the current instant. Each Antardasha includes its start and excludes its end. Dates are approximate and shown in the birth time zone. Outside the 120-year table the user can choose a period manually. The top summary always labels the current Mahadasha.
- Read the two period rulers as traditional themes. A repeated ruler appears once. A question uses the Antardasha ruler's natal house unless the same question already appears in the birth reading.
- A work theme requires a period ruler to occupy or rule house 10 or 11 in D1 or D9. The app checks both planets and both houses. The same planet and house in D10 can support an existing match. A D10 match alone is insufficient. This is a narrow interpretation of a house link. Aspects and conjunctions do not trigger it.
- Verify birth times, borderline signs and period changes separately. Dasha timings are not calculated event dates. There is no transit prediction, promised promotion or strength percentage.

## Numerology

- The Moolank describes a birth-day pattern. Bhagyank supplies a longer-term question using the planet associated with the reduced date. A grid line prompts a reading only when all three digits are absent. Partial lines do not qualify.
- The first supported repeated digit is shown by count descending, then digit ascending. Current coverage includes two, three or four ones, two twos, two fives and two nines. The full grid still displays every count.
- Compare each digit from the Moolank row of the relationship table. The reverse lookup can give a different result. This applies to personal year, month, Bhagyank and a valid name number. No transliteration or substitute name is assumed.
- Select the calendar year in which a birthday cycle begins. The cycle ends the day before the next anniversary. A 29 February birthday uses 28 February in a common year. The personal month combines the birthday digits and selected month only, independent of the year. A target year earlier than birth has no period reading.
- Year 1 has a separate caution when it is challenging for the birth number. Pair-specific notes cover matching digits 1 through 8 and the combinations 4→7, 7→4 and 8→4. For personal months, the specific 1→1 through 5→5 readings take precedence over the general relationship.
- A worked example describes 9→5 differently from the dedicated table. The app flags this as mixed. It withholds the relationship-based month prediction and retains the independent year theme. There is no score or prediction of illness, harm, financial returns or a relationship ending.

## Checking changes

Run `npm test` and `npm run build`. The engine is in `src/core/forecast.ts`, `src/core/affinity.ts` and `src/core/predictions.ts`. The bilingual text is in `src/data/`. A new rule needs a positive fixture, an exclusion case and both language versions. Keep client data and source excerpts out of fixtures.
