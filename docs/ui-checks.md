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

---

## 6. Vastu Phase 2 Verification (`antigravity/ui-support` merged with `origin/main` `d7aa11a`)

Tested all five Vastu tabs (`Layout`, `45 Devtas`, `Plot`, `Industrial`, `Recommendations`) in English and Hindi using fictional property data only (`Garden apartment` sample, `Deccan Forge Unit` / `Vikramaditya Rao`, `Emerald Workshop`).

### 6.1 Responsive Layout & Touch Targets (`360`, `390`, `768`, `1440` px, EN & HI)

Populated all tabs (`BR = Pillar` + `N4 = Toilet`, `Plot = Rectangle · longer N–S`, `NE = Extension`, `SW = Cut`, `Industrial` ON + `Slope = SW → NE` + `Gate = S3 + S4`, `Accounts office` + `Raw materials` + `60 ft × 40 ft` dimensions) plus `Expand compass`, `Vastu reference`, and `Properties` modals:

| Viewport | Horizontal Overflow (EN & HI) | Layout & Measured Touch-Target Summary |
| --- | --- | --- |
| `360 × 800` | `0px` (`scrollWidth = 360px`) | All 5 tabs, `<select>` inputs (`312×44px`), `PlotPreview`, `Cuts and extensions` 2×2 grid, and modals (`Expand compass` `338.4×604.8`, `Vastu reference` `338.4×629.8`, `Properties` `338.4×163.5`) fit without clipping. `.site-tabs` wraps cleanly 3+2 (`109.3×36.3` / `166.5×36.3`). `.site-board` `1×1` cells measure `32.9×32.9px`; `.site-gate` buttons measure `36.4×40px`. |
| `390 × 844` | `0px` (`scrollWidth = 390px`) | `.site-tabs` wraps 3+2 (`116×37.2` / `176.5×37.2`); `.site-board` `1×1` cells measure `35.1×35.1px`; `.site-gate` buttons measure `38.9×40px`. Under English `Recommendations`, `Base shape · Rectangle · longer N–S` pushes the `Review` pill onto line 2 (fits inline in Hindi). |
| `768 × 1024` | `0px` (`scrollWidth = 768px`) | `.site-tabs` sits on a single row (`45.2px` tall; `Plot` width `42.1px` EN / `46.3px` HI). `.site-board` `1×1` cells reach `46.2×46.2px`; `.site-gate` buttons stay `80.4×40px`; `.actions button` height is `43px`. |
| `1440 × 900` | `0px` (`mainW = 1216px`) | Dual-column workspaces render cleanly across all 5 tabs with crisp readability and synced pin/row selection. |

### 6.2 Interactive Functional Flows

| Flow | Result | Observed Behaviour |
| --- | --- | --- |
| **`Layout` sample (`Garden apartment`)** | Pass | Verified 5 placements (`Main entrance E3 · 72.429°`, `Kitchen SE · 130.675°`, `Bedroom SW · 230.194°`, `Study WNW · 300.92°`, `Toilet N · 350.538°`), row/SVG pin sync, `Expand compass` zoom (`100%` → `200%` → `300%` → `Fit`), `Vastu reference` (11 residential uses; 16 zones / 32 entrance sectors), `Set centre`, `Set north`, `Align plan` (`15°` test), and `Aaya and Vyaya` (`40′ 6″ × 30′ 0″ = 1,215 sq ft`, `Aaya 7`, `Vyaya 5`; `60′ 0″ × 40′ 0″ = 2,400 sq ft`, `0 / 0`, `Direction number 8 (NE)`). |
| **`45 Devtas` (`81-pada mandala`)** | Pass | Verified `0 / 45` → `1 / 45` (`BR = Pillar`) and multi-observation recording (`BR = Pillar` + `Pit` with `.site-observations` removal pills `Pillar ×`, `Pit ×`, disabled `Free space`, and `"Brahma · Centre pit"` / `"ब्रह्मा · केंद्र में गड्ढा"`). Verified symmetric `Cut` / `Extension` mutual exclusion on `E1 · Shikhi`, and keyboard cell sync (`Enter` on `E1`, `Space` on `N4`) with `Devta field` `<select>`. |
| **`Plot` (`Shape`, `Corners`, `westCut`)** | Pass | Verified `Gaumukhi` (`Not listed` when `NE` unchecked), `Rectangle · longer N–S` + `NE = Extension` (`Preferred` in Residential → switches to `Review` in Industrial), `SW = Cut` (`Review`), `PlotPreview` west notch & dashed base outline on checking `"Cut along the west side"` (`West side · Cut` / `पश्चिम दिशा · कटाव`). |
| **`Industrial` (`Gates`, `Slope`, `Rooms`)** | Pass | Verified `Slope` (`SW → NE` `Preferred`, `E → W` `Review`), `E3 + E4` (`Excellent` when midpoint in `E3`/`E4`, `Review` midpoint-outside warning when in `S4`), `S3 + S4` (`"Verify the proportion in the lesson before rating this gate. 75%"`), corner gate `N8 + E1` (`"Check the corner..."` when midpoint inside), 13 industrial uses + `"not listed"` warning on existing residential rooms, `Accounts office` + `NE Cut` joint note, and `Office checks` (`Accountant faces`, `Table touches wall`, `Circular office`, `Speaker faces`, `Longer room axis`). |
| **Plan upload, Save, Reopen & EN↔HI switch** | Pass | Uploaded `200×100` wide PNG (`Emerald Workshop`), verified overlay + `"Check the centre and north before marking rooms."`, saved, loaded sample, reopened `Emerald Workshop` (`"Saved bearings shown. Reattach the original plan to see the room points."`), triggered `"The proportions changed. Choose the original image or untick the option to use a different plan."` with `100×200` tall PNG, unticked to replace plan, detached via `"Remove plan and keep bearings"`, switched EN ↔ HI across all 5 views, and deleted test properties cleanly. |
| **Keyboard navigation** | Partial | `.site-board` visits all `45` cells via `Tab` and activates with `Enter`/`Space`; `.site-gate` visits all `32` sector buttons; modals trap `Tab` focus; `Expand compass` exposes scrollable region in `Tab` order. See Bug #11 (`Escape` focus restore) and Bug #12 (compass SVG pins). |

### 6.3 Vastu A4 Printing & Grayscale Readability (`src/presentation/print.css`)

Exported and visually inspected A4 PDFs (`Page.printToPDF` with `preferCSSPageSize: true`) on both the 5-room Residential sample (`Garden apartment`) and a 10-room + 14-field + plot-sketch Industrial consultation (`Deccan Forge Industrial Plot`) in English, Hindi, and simulated grayscale (`filter: grayscale(1)`):

- **Baseline issue caught & resolved:** Without `print.css` Vastu overrides, pastel status pills (`vs-match`, `vs-review`, `vs-mixed`, `vs-empty`) washed out into nearly identical pale gray badges in B&W grayscale, secondary bearing/attribute text appeared faint, and long multi-page `Recommendations` `.site-summary` panels rendered sliced open rounded borders across page breaks. Initial increased padding also spilled 2 lines of `Garden apartment`'s `Aaya and Vyaya` note onto Page 2.
- **After `src/presentation/print.css` Vastu updates:**
  - `Garden apartment` (`Sample`) fits on **1 single A4 page** including Compass, 5 Placements, Placement details, `Aaya and Vyaya`, and footer.
  - Long `Deccan Forge Industrial Plot` report spans **5 A4 pages** cleanly in EN, HI, and simulated B&W grayscale with `box-decoration-break: clone` closing `.site-summary` cleanly on every page, `break-after: avoid` protecting headings (`Placement details`, `Aaya and Vyaya`, `Recommendations`, `Consultation notes`), and `break-inside: avoid` keeping every finding, recommendation row, and `PlotPreview` schematic unbroken.
  - High-contrast darkened inks and distinct status pill borders (`1px solid` for `Preferred`, `1.5px solid` for `Review`, `1.25px dashed` for `Mixed notes`, `1px dotted` for `Not listed`) remain unmistakable in monochrome even with background graphics disabled.

### 6.4 Vastu Phase 2 Bugs & Improvements (Outside Assigned Files)

#### Bug 11 — Modal focus is not restored after `Escape` on `Vastu reference` and `New property`
- **Location:** `src/presentation/Modal.tsx` / `src/presentation/Vastu.tsx`
- **Steps to reproduce:** Focus the `Vastu reference` or `New property` trigger button, press `Enter`/`Space` to open the dialog, then press `Escape` to close it.
- **Expected behaviour:** Keyboard focus should return to the trigger button that opened the dialog (`document.activeElement` preserved).
- **Actual behaviour:** The modal closes, but `document.activeElement` falls back to `<body>` (`0` focused controls / `null` restored trigger focus). (`Properties` restored focus cleanly.)

#### Bug 12 — `Vastu compass` SVG placement pins are not keyboard-focusable
- **Location:** `src/presentation/VastuDial.tsx`
- **Steps to reproduce:** Open `Vastu` → `Layout` and press `Tab` through the `Vastu compass` card.
- **Expected behaviour:** Either clickable SVG pins (`1`, `2`, ...) expose `tabIndex={0}` / `role="button"` + `Enter`/`Space`, or keyboard users rely solely on the adjacent `Placements` buttons (note: `.vs-pin` visually advertises clickability via `cursor: pointer`).
- **Actual behaviour:** SVG pins cannot receive keyboard focus.

#### Bug 13 — Undersized Vastu touch targets (`< 44 × 44 px`) on mobile and tablet
- **Location:** `src/presentation/site.css`, `src/presentation/vastu.css`, `src/presentation/app.css`
- **Observed measurements (`360×800` / `390×844` / `768×1024`):**
  - `45 Devtas` `1×1` mandala cells (`.site-board button`): `32.9 × 32.9 px` at `360px`, `35.1 × 35.1 px` at `390px` (also narrow axis on `1×2` / `2×1` outer sectors).
  - `Industrial` gate selector (`.site-gate button`): `36.4 × 40 px` at `360px`, `38.9 × 40 px` at `390px`, `80.4 × 40 px` at `768px`.
  - `.vs-heading .icon-btn` (`Expand compass`) & modal close `×`: `35 × 35 px`.
  - Property edit pencil button: `30 × 30 px` at `360px`.
  - `.vs-more .text-btn` (`Vastu reference`): `h = 34 px` across `360`, `390`, `768`.
  - `.site-tabs button`: `h = 36.3 px` at `360px`, `h = 37.2 px` at `390px`; `Plot` tab button width `42.1 px` at `768px` EN.
  - `.actions button` (`Save`, `Print`, `New property`): `h = 40 px` at `360`/`390px`, `43 px` at `768px`; header `Language` `<select>`: `h = 36 px`.
- **Expected behaviour:** Enforce `>= 44 × 44 px` touch hit areas (for example, wrapping `.site-gate` to 4 columns on `< 480 px` and giving mobile `.site-tabs` / `.text-btn` / `.icon-btn` `min-height: 44px`).

#### Bug 14 — `Base shape · Rectangle · longer N–S` pushes `Review` badge to a second line at `360px` & `390px`
- **Location:** `src/data/site.ts`, `src/presentation/site.css`
- **Steps to reproduce:** Set `Plot` `Base shape` = `Rectangle · longer N–S` with `Industrial` ON, switch language to `English`, open `Recommendations` at `360×800` or `390×844`.
- **Expected behaviour:** Keep the `Review` badge aligned on the heading's right edge like sibling cards.
- **Actual behaviour:** Because `.site-row .vs-reading-title` allows `flex-wrap: wrap`, the long English title forces the `72.4 × 27.4 px` `Review` pill down to the left edge on row 2 (`x=24` at `360px`, `x=29` at `390px`).

#### Bug 15 — Stylesheet load order requires high-specificity Vastu print selectors
- **Location:** [src/main.tsx#L6-L10](src/main.tsx#L6-L10), `src/presentation/vastu.css`, `src/presentation/site.css`
- **Observed behaviour:** `src/main.tsx` imports `print.css` before `predictions.css` and `vastu.css`, and `VastuStudy.tsx` imports `site.css` afterward. Equal-specificity `@media print` rules in `print.css` lose the cascade to `vastu.css` and `site.css`.
- **Workaround & recommendation:** All Vastu print and grayscale overrides in `src/presentation/print.css` are scoped with `main .vastu ...` so they take precedence over `vastu.css` and `site.css`. Recommend moving `print.css` last in `src/main.tsx` and consolidating print rules cleanly.
