# UI, Responsive & Keyboard Verification Report

Manual and automated browser checks across **Astrology** (Kundli, Planetary positions, Panchang, Vimshottari Dasha, Baladi Avastha, Navatara Chakra), **Numerology** (Digit grid, Calculations, Grid planes), navigation, and both client entry modes at **360px, 390px, 768px, and 1440px** widths in **English** and **Hindi (`हिन्दी`)**.

---

## Test Environment & Fictional Entries

* **Browsers:**
  * Chromium / Blink `Chrome/152.0.7977.167` (`Antigravity/2.39.0` on macOS 10.15.7) — interactive checks across all four viewport widths, English & Hindi UI, keyboard flows, and form tests.
  * Google Chrome (macOS headless `--print-to-pdf`, A4 portrait) — verified rendered Save-as-PDF output (`src/presentation/print.css`).
* **Fictional Entries Used:**
  * `Ananya Sharma` (built-in sample: `1992-08-14`, `10:35`, `Jaipur, Rajasthan, India`)
  * `Rohan Verma` (`1995-04-12`, `14:20:00`, `Jaipur, Rajasthan, India` / `Bijaipur, Madhya Pradesh, India`)
  * `Meera Kapoor` (`2000-03-02`, date-only numerology entry)
  * `Aarav Sharma` (`1999-11-11`, multi-digit repeat entry: `11111`, `999`)

---

## Responsive Viewport Matrix (`360`, `390`, `768`, `1440` px)

| Width | Screens & Tables Checked | Overflow (`scrollWidth > innerWidth`) | Actual Layout Result |
| --- | --- | --- | --- |
| **360 × 800** *(Small Mobile)* | Astrology (EN/HI: Kundli, 5-col Positions, Panchang, Dasha, Baladi Avastha, 4-col Navatara Chakra), Numerology (EN/HI: 3×3 Grid with `11111`, Calculations, 1-col Grid planes), `New client`, `Clients` | **0px overflow** | Nav wraps cleanly to row 2; `Print` + `New client` fit side-by-side; Highlights stack 2×2; `Baladi Avastha` and `Navatara Chakra` stack cleanly; long Hindi Nakshatra buttons (`पूर्वा फाल्गुनी`, `उत्तराषाढ़ा`, `पूर्वाभाद्रपद`) fit inside `77–80px` cells at `42px` height without overlap; `Grid planes` renders 1 column cleanly; dialogs fit at `338.4px`. |
| **390 × 844** *(Mobile)* | Both sections (EN/HI), `New client`, `Clients` | **0px overflow** | 2×2 Highlights, full-width Kundli SVG, 5-col Positions, 4-col Dasha, stacked Baladi + Navatara (`85px` cells), 1-col Grid planes, and period pickers (`179.3px`) fit cleanly; dialogs fit at `366.6px`. |
| **768 × 1024** *(Tablet)* | Both sections (EN/HI), `New client`, `Clients` | **0px overflow** | Nav wraps cleanly to row 2; Highlights render as 4 columns; single-column `.reports` stacks Kundli (`480×480`) over Positions, Panchang over Dasha, and Baladi over Navatara; `Grid planes` shifts to 2 columns; dialogs fit at `490px`. |
| **1440 × 900** *(Desktop)* | Both sections (EN/HI), `Expand chart`, `Chart key`, `New client`, `Edit birth details`, `Clients` | **0px overflow** | Single-row header; 4-col Highlights; 2-col `.reports`, `.reports.lower`, `.natal-details .reports`, and 2-col `Grid planes` align cleanly without clipping. |

---

## Functional & Keyboard Flow Checks (Steps, Expected, Actual)

| Area | Steps Tested | Expected Result | Actual Result |
| --- | --- | --- | --- |
| **Top Navigation & Language** | `Tab` through header (`Astrology`, `Numerology`, disabled `Vastu`, `Clients`, `Language`), activate via `Enter`/`Space`; switch `English` ↔ `हिन्दी`. | `Tab` skips disabled `Vastu`; `Enter`/`Space` switches active section; UI language updates immediately. | **Pass.** `Tab` skips disabled `Vastu`; `Enter`/`Space` updates `aria-current="page"`; English and Hindi switch across all panels and new tables. |
| **Chart Switcher & Diagram Toggle** | On Astrology, switch `<select>` across `Lagna (D1)`, `Navamsha (D9)`, `Dashamsha (D10)`, and `Moon chart`; toggle `North Indian` / `South Indian` via click and `Space`; click/keyboard `Enter` on planet rows; open/close `Expand chart` & `Chart key` (`Escape`). | Chart SVG and `Planetary positions` update per view while `Baladi Avastha` stays D1; row highlight toggles `.detail-row`; `Escape` closes modals and restores focus. | **Pass** *(with minor Chromium select note: `ArrowDown` alone on closed `<select>` requires `Enter`/selection in macOS Chromium)*. `Baladi Avastha` stayed locked to `D1` (`Sun Cancer 27° 54′ Bala`). Caution banner (`Within 0.02° of a stage boundary · Jupiter`) verified on `Ananya Sharma` (`Leo 24° 00′`). |
| **Nakshatra Selector & Navatara Chakra** | Change `<select aria-label="Find a Nakshatra">` (`Purva Phalguni`, `Purva Bhadrapada`, `Rohini`); click and `Tab` + `Enter`/`Space` on star buttons (`Swati`, `पूर्वाभाद्रपद`, `उत्तराषाढ़ा`); toggle `"Print Baladi Avastha and Navatara on a second page"` via click and `Space`. | `.tara-summary`, active button `aria-pressed`, and Tara row highlight update without changing the natal starting star; checkbox toggles print inclusion class. | **Pass.** Both the dropdown and table star buttons synchronized `.tara-summary` and row highlight cleanly in English and Hindi across `360–1440` px. |
| **City Search (`New client` / `Edit`)** | Open `New client`, enter `Rohan Verma`, `1995-04-12`, `14:20:00`, focus `#city`, type `"Jaipur"`, wait for `#cityOptions`, press `ArrowDown` once, then press `Enter` once. Also test `Escape` on open `#cityOptions`. | `Escape` closes only the listbox; `Enter` selects the highlighted city (`Bijaipur, Madhya Pradesh, India`) and keeps the modal open for review/save toggle. | **Bug Found (`#1` below).** `Escape` closed only the listbox, **but pressing `Enter` selected the highlighted city AND immediately submitted and closed the modal**. |
| **Date-Only Entry & Editing** | Open `New client`, check `Date only for numerology` (`Space`), submit `Meera Kapoor` (`2000-03-02`), inspect Numerology (`Moolank 2`, `Bhagyank 7`, `0 / 8 complete`), switch to `Astrology` tab, click `Add time and place`, add time + city or toggle `Enter coordinates`, and save. | Date-only entry hides time/place, opens Numerology, and shows `Complete the birth details` on Astrology; `Edit birth details` restores full Kundli once time/place are added. | **Pass** *(minor focus note `#4` below)*. Manual `Enter coordinates` toggle also verified (`Place name`, `Latitude`, `Longitude`, `IANA time zone`). |
| **Numerology, Period Pickers & Grid Planes** | Switch target month (`December` → `March`) and year (`2026` → `2027`); check 3×3 grid, Calculations, and 8 `Grid planes` (`Mind` through `Golden Yog`) in EN and HI; test `Clients` search & 2-step delete on `Meera Kapoor`. | `Personal year` and `Personal month` recalculate; `Grid planes` remains unaffected by month/year changes; client delete removes record cleanly. | **Pass.** `Personal year` & `Personal month` updated (`5→6`, `→8`), `Grid planes` stayed `1 / 8 complete` on sample, and `Clients` search/delete worked cleanly. |
| **A4 Print / Save-as-PDF** | Render A4 portrait PDF via Google Chrome (`--print-to-pdf`) on default sample, and inspect `src/presentation/print.css` rules across `NatalDetails`, `GridPlanes`, and open `dialog`. | Only active report prints on 1 A4 page (optional Page 2 for `Baladi Avastha` + `Navatara Chakra` when checked); vector grayscale legibility across charts, digits, stage ranges, and settings. | **Pass.** Chrome Save-as-PDF (`refined_astro_v2.pdf`) outputs 1 crisp grayscale A4 page with vector Kundli SVG, 4-col Highlights dividers, aligned `Starts`/`Ends` Dasha header, and clean settings footer. |

---

## Issues Reported for Codex Integration

1. **[Functional / Keyboard Bug] `Enter` in `CitySearch` submits the parent modal form (`src/presentation/ClientEditor.tsx`)**
   * **Observed:** Pressing `ArrowDown` then `Enter` while `#cityOptions` is open selects the highlighted place (`Bijaipur, Madhya Pradesh, India`) **and immediately submits/closes the modal**, before the user can review coordinates or check `Save this client in this browser`.
   * **Expected:** `Enter` while the listbox is open should select the city and close `#cityOptions` without submitting the `<form>`.

2. **[Layout / Alignment Bug] `"Starts"` / `"आरम्भ"` column header is misaligned on screen (`src/presentation/Astrology.tsx`)**
   * **Observed:** In `.period.header-row`, `{t('Starts', 'आरम्भ')}` is a bare text node (`<span>Mahadasha</span><span />{t('Starts', 'आरम्भ')}<span>Ends</span>`). Because `.period > :nth-child(n + 3) { text-align: right; }` only matches element nodes, `"Starts"` / `"आरम्भ"` stays left-aligned on screen above right-aligned dates.
   * **Note:** `src/presentation/print.css` aligns `"Starts"` / `"आरम्भ"` for A4 print (`text-align: right` on `.period.header-row`), while `Astrology.tsx` still needs a `<span>` wrapper for interactive screen view.

3. **[Visual Bug] Double dropdown arrows on `<select>` controls in Chromium `152` (`src/presentation/app.css`)**
   * **Observed:** In Chromium `152`, the Language selector, `Chart type` selector, `Target month`/`Target year` pickers, and `Find a Nakshatra` selector render both a native `▼` triangle and the custom `<ChevronDown />` icon side by side despite `appearance: none;`.

4. **[Accessibility / Focus Polish] Initial focus mismatch in `Edit birth details` (`src/presentation/Modal.tsx` / `ClientEditor.tsx`)**
   * **Observed:** Clicking `Add time and place` from the missing-details screen opens `Edit birth details` with initial focus on the `Close` (`×`) button instead of the first input or modal heading.

5. **[Internationalization / Label Polish] Remaining minor strings (`src/data/terms.ts`, `src/presentation/NatalDetails.tsx`)**
   * Profile birth time prints English `AM` / `PM` in Hindi mode (`10:35 AM`).
   * `Baladi Avastha` translates as `बाल्यादि अवस्था` (`Balyadi`) in Hindi, and `Shukla` resolves via `yogas[23]` rather than an explicit Paksha key next to `Krishna`. See `docs/label-review.md` for the full copy table.
