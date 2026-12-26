# Antigravity handoff

Work on the [UI support branch](https://github.com/kritagyagour19/mummy/tree/antigravity/ui-support) in a separate checkout. Codex will continue building the calculation engines, reviewing the private lessons, developing the charts and handling integration and automated tests. Residential and industrial Vastu are available. Codex owns its components and calculation rules.

## Get started

Use Node.js 22.12 or newer. The following commands set up a new checkout for Antigravity.

```sh
git clone --branch antigravity/ui-support https://github.com/kritagyagour19/mummy.git mummy-antigravity
cd mummy-antigravity
git fetch origin
git merge origin/main
npm ci
npm run dev -- --port 5174
```

The separate port lets Codex run the main app on 5173 at the same time. Only use fictional clients.

## Four tasks

| Task | Your file | Done when |
| --- | --- | --- |
| Write a short glossary | `docs/glossary.md` | Give a plain English and Hindi definition for Lagna, Rashi, Nakshatra, Pada, Navatara, Baladi Avastha, Moolank, Bhagyank, the digit grid and grid planes. Leave out predictions. |
| Review English and Hindi labels | `docs/label-review.md` | List screen, current wording and suggested wording. Include both client entry modes and the new tables. Codex will integrate approved wording. |
| Check and refine printing | `src/presentation/print.css` | With the sample, keep the standard Kundli and Numerology reports to one A4 page each. Check the optional second Kundli page. Keep all digits, stage ranges, headings and charts legible in grayscale in both languages. |
| Test navigation and forms | `docs/ui-checks.md` | Record browser, width, steps, expected and actual results. Try 360, 390, 768 and 1440 pixels. Check keyboard access, city search, date-only entry, editing, the chart switcher and the Nakshatra selector. |

Use only those four files. Report any issue that needs other changes. Keep source material, client details, reports and credentials out of the public repository. Leave calculation code, datasets, components, packages and deployment settings to Codex.

## Predictions follow-up

Before testing, merge the latest `origin/main` into your support branch from a clean checkout. Preserve any existing work. Check the five views under **Astrology → Predictions** in English and Hindi.

- Extend the glossary with Mahadasha, Antardasha, Gochar, conjunction, mutual aspect, sign exchange, Nakshatra exchange and Yogakaraka.
- Review the wording of partial matches, missing houses, approximate times and empty transit windows. Keep changes to recommendations in the review file.
- Test the selected period across topics, Current, all six natal references, All dates, calculations visibility and keyboard navigation. Combinations should stay fixed.
- Check A4 output for each topic with calculations on and off. Keep the topic, date range where applicable, time zone and every transit interval readable. Allow long lists to span pages. Report styling conflicts outside your file.

## Previous assignment · Vastu

Focus on the five Vastu views. Use the four files above. Leave earlier unrelated issues for a later pass.

- Check English and Hindi labels and glossary entries for the mandala, plot, corner changes, industrial gate and slope. Record wording suggestions in the review file.
- At 360, 390, 768 and 1440 pixels, test keyboard access and touch. Record a Brahma pillar, a northeast extension and a southwest cut. Compare the home and industrial results. Try E3 + E4, then S3 + S4 with the correct gate midpoint. Verify the manual proportion warning.
- Add an industrial room, save, reopen and switch languages. Check A4 page breaks and grayscale contrast for a long recommendation list. Keep any print fixes scoped to Vastu in print.css.
- Record reproducible findings in the UI checks document. Use fictional properties only.

## Current assignment · Vastu Phase 4

Review the editor and reports on `antigravity/ui-support` in your separate checkout. Preserve existing work, fetch origin, merge `origin/main`, then run `npm ci`. Choose an unused development port. Use the [Vastu guide](VASTU.md) and fictional data only.

1. Check English and Hindi at 360, 390, 768 and 1440 pixels with touch, mouse and keyboard. Try the sample, a blank property and a synthetic uploaded plan. Edit a detected room, draw a polygon, move a corner, split, merge, undo, cancel, apply, save and reopen.
2. Switch between building and plot. Check the automatic centre, manual override and reset. Rotate north 90° and verify that the north fields move to the right. Compare the compass overlay, the 45 Devtas view and the room shares. On the untouched sample, the kitchen has 3.3% Brahmasthan overlap and the bedroom 5.7%. An outline covering the full unrotated rectangular canvas has 11.1% Brahma coverage. A bearing alone has no percentage.
3. Review labels for boundary, centre, field, area and point reading. Add short English and Hindi entries to `docs/glossary.md` and suggestions to `docs/label-review.md`. Record browser, width, steps, expected outcome and actual behaviour in `docs/ui-checks.md`.
4. Check A4 and grayscale output in both languages. Confirm that collapsed field lists print, room names wrap and text labels retain their meaning without colour. Limit any styling fixes to Vastu print rules in `src/presentation/print.css`. Report other issues in the review files.

Keep the diff to those four files. Leave app components, dependencies, calculation rules and data to Codex. Never commit plans, client details, private notes, generated PDFs or screenshots.

## Submit

Run `npm test`, `npm run build` and `git diff --check`. Commit your changes to `antigravity/ui-support`, push that branch and open a pull request into `main`. Include test results and remaining issues. Codex will review and integrate.
