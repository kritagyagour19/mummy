# UI, Responsive, Functional, and Print Checks

UI, responsive, functional, and A4 PDF print verification for **Jyoti** on branch `antigravity/ui-support` (merged with `origin/main` commit `96b0535`).

## 1. Test Scope & Fictional Clients

All checks were performed in English and Hindi against the local Vite dev server using fictional client records only:

- **Sample client:** `Ananya Sharma` (`14 Aug 1992`, `10:35 AM`, `Jaipur, Rajasthan, India`)
- **Created full-details client:** `Rohan Verma` (`12 Apr 1995`, `14:20:00`, `Jaipur, Rajasthan, India`)
- **Date-only client (missing time and place):** `Meera Kapoor` (`2 Mar 2000`, time and birthplace omitted)

---

## 2. Responsive Layout Matrix (`320`–`1440` px, English & Hindi)

Tested at six viewport widths across `Astrology` (`Calculations` + all 5 `Predictions` tabs) and `Numerology` (`Calculations` + `Grid planes` + `Predictions`) plus dialogs (`New client`, `Edit birth details`, `Clients`):

| Viewport | Overflow (EN & HI) | Layout & Readability Notes |
| --- | --- | --- |
| `320 × 568` | `0px` | Single-column flow across Kundli, Birth Panchang, Dasha, Predictions cards, Transits, Digit grid, Grid planes, and Calculations. `Navatara Chakra` star columns (`1–9`, `10–18`, `19–27`) narrow to `70px / 70px / 67px` (`4px` gap), wrapping longer names (`Purva Bhadrapada`, `पूर्वाभाद्रपद`) inside `42px` rows. |
| `360 × 800` | `0px` | Clean stacking; readable typography; `.passage-dates` expands cleanly without clipping. |
| `390 × 844` | `0px` | Balanced spacing across Kundli SVG, tables, Predictions, and Numerology; second-row topic pills (`Combinations`, `Transits`) sit at `40px` height vs `60.3–61.2px` on row 1. |
| `768 × 1024` | `0px` | Tablet multi-column panels align cleanly; `Dasha outlook` `<select>` current option checkmark wraps onto a second line inside its `36px` control box; `.window-controls .text-btn` (`Current` / `वर्तमान`) stays at `h=34px` (`w=48.6px` EN / `w=35px` HI). |
| `1024 × 768` | `0px` | Desktop 2-column grids render cleanly across Calculations, Grid planes, and Predictions; `Dasha outlook` `<select>` checkmark line-wrap persists. |
| `1440 × 900` | `0px` | Wide desktop layout centered cleanly with balanced whitespace; `Mahadasha` `Starts` / `आरम्भ` header misalignment remains visible on screen (`12 Apr 1995` at `x=980.9..1138.9` with `Starts` positioned to the left of the column). |

Across all six widths (`320`, `360`, `390`, `768`, `1024`, `1440`) and both languages, expanded `.passage-dates` transit lists, dialog modals, and multi-column grids maintained `0px` horizontal document overflow.

---

## 3. Functional Flow Verification

| Flow | Result | Observed Behaviour |
| --- | --- | --- |
| **New client (full data)** | Pass (mouse) / Bug (Enter) | Created `Rohan Verma` (`1995-04-12`, `14:20:00`, `Jaipur, Rajasthan, India`). Recalculated chart (`Gemini` Ascendant, `Leo` Moon, `Purva Phalguni`, `Venus` Mahadasha) and Numerology (`Moolank 3 · Jupiter`, `Bhagyank 4 · Rahu`, `Name number 7`). See Bug #1 for `ArrowDown + Enter` submission. |
| **Date-only client fallback** | Pass | Created `Meera Kapoor` (`2000-03-02`) without time/place. Kundli rendered the missing-time/place notice with working `Add time and place` CTA; Numerology still calculated `Moolank 2 · Moon`, `Bhagyank 7 · Ketu`, digit grid, and `Grid planes`. |
| **Edit, Search, Save & Delete client** | Partial | Edited `Rohan Verma` time/place, saved in browser storage, filtered in `Clients`, switched back, and deleted cleanly. Sample `Ananya Sharma` disappears from `Clients` while another client is saved/active (Bug #7). |
| **Birthplace search** | Partial | Typing `Jaipur` returned matching cities and mouse selection populated coordinates and timezone accurately; keyboard `ArrowDown + Enter` auto-submitted the modal (Bug #1). |
| **Astrology charts & styles** | Pass | Switched between `Lagna (D1)`, `Navamsha (D9)`, `Dashamsha (D10)`, and `Moon`, and toggled `North Indian` ↔ `South Indian`; positions/tables updated without visual regressions. |
| **Dasha navigation** | Pass | Tested `<`, `>`, `Dasha outlook` `<select>`, `Current`, and expanding Mahadasha rows to inspect Antardasha subperiods. Switching Dasha periods updated `Overview`, `Education`, `Relationships`, and `Transits`, while keeping `Combinations` fixed to natal D1 placements as expected. |
| **Transit Natal references & dates** | Pass | Switched all 6 options (`Ruler’s sign`, `Ruler’s Nakshatra`, `5th house`, `5th lord’s sign`, `9th house`, `9th lord’s sign`) and toggled `All dates` / `Show less` on multi-date rows. Target signs/Nakshatras and passage timestamps updated cleanly. |
| **Hide / Show calculations** | Pass | Verified across Astrology `Overview`, `Education`, `Relationships`, `Combinations`, `Transits`, and Numerology `Predictions`: `.insight-basis` calculation traces hid immediately while period date ranges, timezone (`Asia/Kolkata`), active topic context, transit reference (`.print-only` in print), and all transit dates remained intact. |
| **Numerology predictions & pickers** | Pass | Tested Numerology `Predictions` (`Year and month` + `Birth patterns`) and updated `Target month` / `Target year` selectors; personal year/month headings and card compatibility explanations updated cleanly. |
| **Language switch (`EN` ↔ `HI`)** | Pass | Toggled `English` ↔ `हिन्दी` across Astrology Calculations, `Baladi Avastha`, `Navatara Chakra`, all 5 Astrology Predictions tabs, Numerology Calculations + `Grid planes`, Numerology Predictions, and modals; numerals, labels, and chart tokens switched consistently. |

---

## 4. A4 PDF & Print Formatting Verification (`src/presentation/print.css`)

Verified by exporting real A4 portrait PDFs via headless Chrome (`Page.printToPDF` with `preferCSSPageSize: true` and `printBackground: true`):

- **Kundli Calculations (EN & HI):** Prints on a single clean A4 page retaining the purple, cream, and gold visual identity (soft purple-cream `.highlights` banner with gold vertical dividers, `#fffaf1`/`#b8763e` cream-gold SVG chart, purple badges). App header, footer, modal UI, chart toolbars, and Antardasha expansions are hidden for print. `Starts` / `आरम्भ` aligns properly above the start-date column in print.
- **Kundli + Second-Page Details (`Include in print`):** Clean 2-page A4 report; `Baladi Avastha` (D1) and `Navatara Chakra` move onto Page 2 with `Janma` row highlight intact and legible degree/stage notes.
- **Astrology Predictions (all 5 topics):**
  - `Overview`, `Education`, `Relationships`, `Combinations`, and `Transits` each render cleanly on A4 in color while staying high-contrast if printed in grayscale.
  - Active topic button renders as a clean underlined section heading (gold accent border); cream/gold `.reading-range` banner remains visible even when `Hide calculations` is active.
  - `.insight-basis` calculation trails remain readable with gold left rules when calculations are shown, and are cleanly omitted when `Hide calculations` is active.
  - **Transits:** Shows active topic (`Transits`), period & timezone, transit reference (including `.print-only` reference when `Hide calculations` is active), and full expanded `.passage-dates` lists even if collapsed on screen. Tightening transit row spacing and adding `break-inside: avoid` on `.transit-row:not(:has(.passage-dates))` eliminated an earlier Page 2 overflow where `All three together` separated from `No shared interval in this period` across a page break; `Transits` now fits on a single crisp A4 page for the sample chart while still allowing long multi-year `.passage-dates` lists to break row-by-row when needed.
- **Numerology (`Calculations` + `Grid planes`) & `Predictions` (EN & HI):** Both print on a single clean A4 page with warm cream/peach digit cells, purple count badges, 2-column `Grid planes`, and period interpretations.

---

## 5. Bugs & Recommended Improvements (Outside Assigned Files)

All items below live outside Antigravity's assigned files (`src/presentation/print.css`, `docs/glossary.md`, `docs/label-review.md`, `docs/ui-checks.md`) and are documented for Codex / core maintainers:

### Bug 1 — `CitySearch` `ArrowDown + Enter` immediately submits `New client` modal as `Unsaved`
- **Location:** [src/presentation/ClientEditor.tsx#L80-L83](src/presentation/ClientEditor.tsx#L80-L83)
- **Steps to reproduce:**
  1. Open `New client`, enter a name and birth date, and type `Jaipur` in the birthplace search box.
  2. Press `ArrowDown` to highlight an option in `#cityOptions`, then press `Enter`.
- **Observed behaviour:** `onKeyDown` calls `e.preventDefault()` and selects the city, yet the `<form>` still submits and closes the modal immediately without saving (`Unsaved` client created, bypassing the `"Save this client in this browser"` checkbox and `Save` flow). Selecting via mouse click behaves properly without submitting.
- **Expected behaviour:** Pressing `Enter` while choosing from the open `#cityOptions` listbox should select the highlighted city, close `#cityOptions`, and keep the `New client` dialog open so the user can review details and explicitly save.

### Bug 2 — `Mahadasha` `Starts` / `आरम्भ` column header misaligned on screen
- **Location:** [src/presentation/Astrology.tsx#L53-L58](src/presentation/Astrology.tsx#L53-L58)
- **Steps to reproduce:**
  1. View `Astrology` → `Calculations` → `Vimshottari Dasha` on any viewport (`320px` through `1440px`), in English or Hindi.
- **Observed behaviour:** `.period.header-row` is a 4-column grid (`span`, `span`, bare text node `{t('Starts', 'आरम्भ')}`, `span`), leaving `Starts` / `आरम्भ` as an unstyled bare text node aligned left of the `12 Apr 1995` start-date column (e.g., at `320px`, `12 Apr 1995` spans `x=145.5..221.7` while `Starts` sits between `99.6` and `226.4`; at `1440px`, `12 Apr 1995` spans `x=980.9..1138.9` with `Starts` to its left).
- **Expected behaviour:** Wrap `{t('Starts', 'आरम्भ')}` in a `<span>` matching `{t('Ends', 'समाप्ति')}` so the 4 grid cells align consistently on both screen and print (`print.css` includes a print-only alignment workaround via `text-align: right` and `span:first-of-type`).

### Bug 3 — Stylesheet import order and conflicting `@media print` block in `predictions.css`
- **Location:** [src/main.tsx#L6-L9](src/main.tsx#L6-L9), [src/presentation/predictions.css#L184-L230](src/presentation/predictions.css#L184-L230), [src/presentation/predictions.css#L527-L606](src/presentation/predictions.css#L527-L606)
- **Observed behaviour:** `src/main.tsx` imports `print.css` before `predictions.css`, while `predictions.css` defines duplicate `@media print` blocks forcing `color: black` / `#333` / `#555`. Equal-specificity rules in `print.css` lose the cascade to `predictions.css`.
- **Workaround & recommendation:** `src/presentation/print.css` currently prefixes prediction and transit selectors with `main ...` (and pairs `main .passage-dates` with `main .passage-dates[hidden]`) to override `predictions.css` cleanly. Recommend moving `import './presentation/print.css'` last in `src/main.tsx` and consolidating all `@media print` styling into `src/presentation/print.css`.

### Bug 4 — `Dasha outlook` `<select>` current option checkmark wraps onto a second line on tablet/desktop
- **Location:** `src/presentation/Predictions.tsx` / `src/presentation/predictions.css`
- **Steps to reproduce:** Open `Astrology` → `Predictions` at `768px`, `1024px`, or `1440px` and inspect the `Dasha outlook` `<select>` box showing the current period (`Saturn / Saturn · 2026 ✓` / `शनि / शनि · 2026 ✓`).
- **Observed behaviour:** The `✓` wraps onto a second line inside the `36px`-tall select box.
- **Expected behaviour:** Keep the active `<select>` label on a single line (or use a cleaner indicator such as `(Current)` / flexible height) without clipping.

### Bug 5 — Double dropdown arrows and top-aligned text inside `<select>` controls
- **Location:** Global form `<select>` styling in `src/presentation/app.css`, `details.css`, `predictions.css`
- **Steps to reproduce:** Inspect `Language`, `Chart type`, `Dasha outlook`, `Find a Nakshatra`, `Transit reference`, and Numerology `Target month` / `Target year` in Chromium across viewports.
- **Observed behaviour:** Native OS dropdown chevrons overlap custom CSS background arrows or appear doubled, and text sits slightly top-aligned inside the control box.
- **Expected behaviour:** Normalize `appearance: none` / `-webkit-appearance: none` cleanly where custom arrows are used, or rely on native styling consistently with vertical centering.

### Bug 6 — Touch targets below `44 × 44 px` on mobile and tablet
- **Location:** `src/presentation/app.css`, `src/presentation/predictions.css`
- **Observed measurements:**
  - `.window-controls .icon-btn`: `35 × 35 px`
  - `.window-controls .text-btn` (`Current` / `वर्तमान`): `h=34px` (`w=48.6px` EN / `w=35px` HI at `768px`)
  - `.actions button`: `h=40px` (`<=390px`), `h=43px` (`>=768px`)
  - `.reading-topics button` (`Combinations`, `Transits` on row 2 at `<=390px`): `h=40px` (while row 1 buttons wrap to `60.3–61.2px`)
- **Expected behaviour:** Ensure all interactive mobile/tablet controls meet a minimum `44 × 44 px` hit target (`min-height: 44px; min-width: 44px;`).

### Bug 7 — Sample client `Ananya Sharma` is inaccessible in `Clients` once another client is active
- **Steps to reproduce:** Create or activate another client (`Rohan Verma`), then open the `Clients` modal and search for `Ananya` or `Sample`.
- **Observed behaviour:** `Clients` shows `"No matching clients."`, leaving no way to switch back to the built-in sample client unless the user deletes saved client state.
- **Expected behaviour:** Keep a pinned `Load sample client` option or list `Ananya Sharma` (`Sample`) inside `Clients` for quick demonstration and comparison.

### Bug 8 — `Edit birth details` focuses the `Close` (`×`) button instead of the first form field
- **Steps to reproduce:** Open a date-only client (`Meera Kapoor`) and click `Add time and place` (or `Edit` from any view).
- **Observed behaviour:** Initial keyboard focus lands on the dialog `Close` (`×`) button rather than the first input (`Name` or missing `Birth time` field).
- **Expected behaviour:** Move initial modal focus to the relevant editable field (or missing field when triggered via `Add time and place`).

### Bug 9 — Switching `Astrology` ↔ `Numerology` preserves `Predictions` sub-tab unexpectedly
- **Steps to reproduce:** Switch to `Astrology` → `Predictions`, then click `Numerology` in the top navigation.
- **Observed behaviour:** Clicking `Numerology` opens directly into `Numerology predictions` instead of `Calculations`.
- **Expected behaviour:** Decide whether `Calculations` / `Predictions` view mode is intentionally shared across modules or should default to `Calculations` when changing primary sections, and make it consistent.

### Bug 10 — `Navatara Chakra` 3-column star table wraps tightly at `320px`
- **Steps to reproduce:** Open `Astrology` → `Calculations` → `Navatara Chakra` at `320 × 568 px`.
- **Observed behaviour:** Columns `1–9`, `10–18`, and `19–27` narrow to `70px`, `70px`, and `67px` (`4px` gap), forcing long Nakshatra names (`Purva Bhadrapada`, `पूर्वाभाद्रपद`) to wrap awkwardly across two lines inside `42px` rows.
- **Recommended improvement:** Adjust `Tara` column width slightly, allow `overflow-x: auto` on narrowest `<360px` viewports, or stack star groups cleanly below `360px`.
