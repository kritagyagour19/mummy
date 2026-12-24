# Calculation notes

These are the working conventions for this version. Traditional choices vary. Preserve the distinction between a calculated position, a rule match and a prediction.

## Time and location

- Enter a Gregorian birth date from 1900 through today. Birth time is the local clock reading at the birthplace. East longitude and north latitude are positive. Exact poles are excluded.
- The Temporal polyfill and the browser's time zone data resolve the instant. A skipped time needs correction. If a time occurred twice, the practitioner chooses which occurrence was recorded.
- City search uses a representative coordinate. A hospital or village can have different coordinates. Verify the location, time zone and historical clock offset before a time-sensitive reading.

## Kundli

- [Astronomy Engine](https://github.com/cosinekitty/astronomy) supplies geocentric apparent solar, lunar and planetary positions. Longitude is measured on the ecliptic of date. The ascendant uses local apparent sidereal time, geographic latitude and true obliquity.
- A Lahiri approximation uses a J2000 mean offset of 23.8570923254552 degrees, precession and nutation. Mean Rahu uses the [IERS lunar node polynomial](https://github.com/liberfa/erfa/blob/master/src/faom03.c). Ketu is 180 degrees opposite. Other retrograde marks use the apparent motion in the hour centred on birth.
- Houses are whole signs. D1 starts with Lagna. The Moon chart starts with the Moon's natal sign. D9 cycles through signs from Aries in steps of 3 degrees 20 minutes. D10 divides a sign into ten parts, starting at that sign for odd signs and the ninth from it for even signs. Chart and table follow the selected view. The summary and Panchang always describe the natal chart.
- The zodiac has 27 equal Nakshatras and 108 Padas. Classification uses unrounded longitudes. Displayed minutes are truncated. The chart flags placements within 0.02 degrees of the active division boundary as a review aid. This threshold is not an error bound.
- Tithi and Karana use Moon minus Sun in 12 and 6 degree segments. Yoga uses their sum in 27 equal segments. Vara starts at the most recent sunrise, at sea level. It can be unavailable at polar latitudes.
- Vimshottari uses a 365.25-day year. The elapsed fraction of the Moon's Nakshatra determines the balance of the first Mahadasha. Antardashas are proportional to the full parent period. The displayed interval runs from birth to 120 years after birth. Dates use the birthplace time zone and are approximate. A small lunar angle difference can shift dates by several days.
- Aspects include the seventh house counted from each planet, with the additional standard Mars, Jupiter and Saturn aspects. The node convention here is fifth, seventh and ninth. Pancha Mahapurusha matches use only own or exaltation signs in a Kendra from D1 Lagna. A match can add a [traditional interpretation](READINGS.md). The combinations report checks a limited Neecha Bhanga rule. It assigns no strength score.

## Transit calendar

The calculation uses the same apparent geocentric longitude and Lahiri approximation as the natal chart, recalculated at each instant. It matches one of 12 signs or 27 Nakshatras. Sampling steps are 15 hours for the Moon and seven days for Sun, Jupiter and Saturn. The search refines local reversals across the zero-degree boundary as well as within signs, then bisects crossings to within one second of the model. Each interval includes its start and excludes its end. The selected Antardasha clips both ends before intersection. Display uses the birth time zone.

An offline Lahiri comparison with Swiss Ephemeris in Moshier mode from January 2026 through December 2028 found the same passage counts for all four bodies in both divisions. Maximum sampled crossing differences were under one minute for Sun and Moon, 14 minutes for Jupiter and 54 minutes for Saturn. The numerical search tolerance describes the model only. These observations are not accuracy guarantees, especially near stations, and the Dasha boundaries carry separate uncertainty.

## Additional natal tables

Navatara starts at the Moon’s birth Nakshatra, counted as 1. Count forward through all 27, returning to Ashwini after Revati. Janma contains counts 1, 10 and 19. Each following Tara advances all three counts by one. The nine labels repeat in the order Janma, Sampat, Vipat, Kshema, Pratyari, Sadhaka, Vadha, Mitra and Atimitra. Selecting a star highlights its group without changing the natal starting point.

Baladi Avastha uses the unrounded D1 longitude within the sign. Split 30° into five equal bands, assigning an exact 6°, 12°, 18° or 24° to the band beginning there. Odd-numbered signs progress from Bala through Kumara, Yuva and Vriddha to Mrita. Reverse that order in even signs. This implementation covers the Sun, Moon, Mars, Mercury, Jupiter, Venus and Saturn. The stages are traditional labels. No strength percentage or forecast is inferred.

## Numerology

Reduce by summing digits until one digit remains. Use the birth day for Moolank and all eight date digits for Bhagyank. The separate year-ending value uses the final two birth-year digits, so 00 gives 0. The Chaldean groups for 1 through 8 are AIJQY, BKR, CGLS, DMT, EHNX, UVW, OZ and FP. Initials give the number of those letters. No automatic transliteration is applied.

The Indian grid counts the original non-zero date digits with north at the top. Its rows are 6–1–8, 7–5–3 and 2–9–4. Calculated numbers do not change the counts. Personal year uses the birth day and month with the selected year. This version follows the lesson that combines the birth day and the selected month for personal month.

### Grid planes

Count the distinct birth-date digits present on each line. A plane is complete when all three digits occur, partial with one or two, and missing when all three are absent. Multiple occurrences of the same digit occupy one cell. The selected month and year have no effect on these results.

| Rows | Columns | Diagonals |
| --- | --- | --- |
| Mind 6–1–8 | Thought 6–7–2 | Silver Yog 8–5–2 |
| Emotional 7–5–3 | Will 1–5–9 | Golden Yog 6–5–4 |
| Hard work 2–9–4 | Action 8–3–4 | |

## Additional rules for readings

Select a D1 planet to see sign element, modality and any own, exaltation or debilitation sign. Elements repeat Fire, Earth, Air and Water from Aries. Modalities repeat Movable, Fixed and Dual. Exaltation signs for the Sun, Moon, Mars, Mercury, Jupiter, Venus and Saturn are Aries, Taurus, Capricorn, Virgo, Cancer, Pisces and Libra respectively. Debilitation uses the opposite sign. Own sign uses the sign ruler. Mercury in Virgo carries both flags. These are whole-sign classifications. The ascendant and nodes have no dignity labels.

The [reading notes](READINGS.md) explain the Dasha windows, professional links, number comparisons and exclusions.

## Checks and remaining review

The tests include a fictional position fixture, daylight-saving transitions, sign and division boundaries, Karana sequence, period continuity, numerology examples, city aliases and client storage. Run them with `npm test`.

An independent local comparison used Swiss Ephemeris 2.10 in Moshier mode with Lahiri, mean nodes and whole signs. Across 250 sampled instants from 1900 through 2098 between latitudes 65° S and 65° N, the largest observed longitude difference was 0.01863° or less, on the Moon. The largest observed ascendant difference was under 0.0013°. Swiss Ephemeris is not a runtime dependency. The sample does not establish accuracy for every chart or validate interpretations.

Before using results professionally, review conventions with the practitioner and check independently timed charts, especially near a boundary, sunrise or historical time change. Keep original lessons and identifying birth data out of tests, issues and pull requests.
