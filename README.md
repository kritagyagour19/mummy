# Jyoti

Jyoti is a mobile-friendly React and TypeScript workspace for an astrologer consulting with one client at a time. The working name can change. The current release supports Kundli, numerology and residential and industrial Vastu in English and Hindi.

## Run locally

Use Node.js 22.12 or newer and npm. From this repository, run the following commands.

```sh
npm ci
npm run dev
```

Open the local address printed by Vite. A fictional sample opens first. Choose **New client** to start a consultation. Enter the recorded local time and select a city, or enter exact coordinates and an IANA time zone. For numerology alone, use **Date only for numerology**. Choose the pencil to edit a record. Switch sections to keep working with the same client. Choose **Print** to print the active report or use the browser's Save as PDF option.

```sh
npm test
npm run build
npm run preview
```

The build goes into `dist/`. Serve it over local HTTP or HTTPS. Opening the HTML file directly will prevent the city lookup and module loading from working.

## What works

- **Astrology** includes Lagna (D1), Navamsha (D9), Dashamsha (D10) and Moon charts in North or South Indian layouts. Choose a planet to highlight its house and see its lords and aspects.
- **Birth Panchang** includes Tithi, Vara, Nakshatra and Pada, Yoga and Karana. The report also checks five Pancha Mahapurusha placement rules and shows the Vimshottari Mahadashas. Expand a period for its Antardashas.
- **Navatara Chakra** groups the 27 Nakshatras from the birth Moon. Select any Nakshatra to find its Tara. **Baladi Avastha** shows the degree range and stage for the seven classical planets. Tick the print option above these tables to add a second Kundli page.
- **Numerology** shows Moolank, Bhagyank, Chaldean name number for a Latin spelling, the Indian digit grid, a year-ending reduction and personal year and month with calculation steps. Eight grid planes show which rows, columns and diagonals are complete, partial or missing.
- **Client book** supports opt-in saving, search, editing and deletion on this browser. The built-in city index also works with several previous city names.

## Vastu

Choose **Vastu** to open the sample apartment. Start with **Upload plan** for a JPG, PNG or WebP floor plan, or **New property** for manual compass readings. Set the centre and north, mark the entrance and rooms, review locally detected room outlines and labels, and compare placement or element colours on the plan. The [Vastu guide](docs/VASTU.md) covers the sixteen zones, 32 entrance sectors, Aaya and Vyaya, and ambiguous rules.

Choose **Edit floor plan** to draw, reshape, split or merge rooms. Set the building or plot boundary to find the Brahmasthan automatically. **Room coverage** shows the percentage of each room in each direction and Devta field. The compass can highlight the central nine padas or the 45 Devtas.

Use **45 Devtas** for the north-up mandala or the interactive grid over your drawing, **Plot** for outlines and corner changes, and **Industrial** to switch the same compass to factory uses. **Recommendations** brings the findings together for the current property.

**Properties** opens a separate, opt-in local property book. No birth details are required. Plan images stay in memory. Saved outlines reopen on their own. Reattach the original image to restore the background. Automatic analysis uses local room-boundary detection and embedded English/Hindi OCR. Confirm suggestions before adding them. Floor-plan OCR and room boundaries vary by scan quality, wall contrast and connected door openings.

## Personalized predictions

Choose **Predictions** beside **Print** in Astrology or Numerology. The two panels separate the selected period from birth patterns. Change the Dasha with the arrows or period selector, or choose a year and month in Numerology. Each reading identifies the calculation behind it. **Hide calculations** also removes these details from print. Choose **Kundli** or **Calculations** to return.

In Astrology, open **Education**, **Relationships**, **Combinations** or **Transits**. The selected Dasha carries across topics. Combinations always use the birth chart. In Transits, choose a natal reference to compare planets and see when their passages overlap. **All dates** opens the full list for a planet. Printing includes all dates for the selected reference.

The [reading rules](docs/READINGS.md) are deterministic and bilingual. A client’s name and birth details stay on the device. These interpretations are conversation prompts drawn from traditional methods. They do not establish future events.

## Handling client information

Calculations run in the browser. There is no account, server database or analytics. The browser loads local app assets, fonts and a bundled city list. It searches the list on the device. A new client stays in memory until the user chooses to save. Reloading returns to the sample. Use **Clients** to reopen a saved record.

Saved names and birth details use unencrypted local storage, accessible to anyone with the same browser profile on this origin. Clearing site data removes saved records. Use a private browser profile or leave saving off on shared machines. Printed copies and exported PDFs remain under the practitioner's control. Keep personal examples and private lessons outside this public repository.

## Methods and limitations

Read the [calculation notes](docs/CALCULATIONS.md) for conventions, checks and accuracy limits. Settings are provisional until practitioner review. Verify borderline placements and Dasha dates independently. Review the assumptions behind the predictions with the practitioner. The app does not recommend remedies or calculate a guaranteed outcome.

## Team workflow

Codex maintains the engines, reviewed data, client editor, chart components, integration and automated tests. [Antigravity's four tasks](docs/ANTIGRAVITY.md) cover a glossary, wording review, print styling and manual checks. Use separate checkouts and pull requests to avoid overlapping edits.

## Data and credits

City data comes from [GeoNames](https://www.geonames.org/) under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). The local index selects names, coordinates and time zones, uses ASCII names when available, adds administrative region labels and sorts by population. It covers a subset of places. For smaller towns use manual entry. To rebuild, download `cities15000.zip` and `admin1CodesASCII.txt` from the [GeoNames export](https://download.geonames.org/export/dump/) and run the command below.

```sh
python3 scripts/build-places.py /path/to/cities15000.zip /path/to/admin1CodesASCII.txt
```

Astronomical positions use [Astronomy Engine](https://github.com/cosinekitty/astronomy) by Don Cross. See its [MIT license](public/astronomy-engine-license.txt). Vite emits other dependency notices in `dist/licenses.md`.
