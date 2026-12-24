# Antigravity handoff

Work on the [UI support branch](https://github.com/kritagyagour19/mummy/tree/antigravity/ui-support) in a separate checkout. Codex will continue building the calculation engines, reviewing the private lessons, developing the charts and handling integration and automated tests. Vastu stays locked for this phase.

## Get started

Use Node.js 22.12 or newer. The following commands set up a new checkout for Antigravity.

```sh
git clone --branch antigravity/ui-support https://github.com/kritagyagour19/mummy.git mummy-antigravity
cd mummy-antigravity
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

## Submit

Run `npm test`, `npm run build` and `git diff --check`. Commit your changes to `antigravity/ui-support`, push that branch and open a pull request into `main`. Include test results and remaining issues. Codex will review and integrate.
