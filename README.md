# EUEI · CLGEU — Standalone Website (https://euei-su.eu)

Static multilingual prospectus for Sofia University St. Kliment Ohridski’s two English-taught European Studies programmes at the Faculty of Classical and Modern Philology:

- **BA in European Union and European Integration (EUEI)** — 8 semesters, full-time
- **MA in Cultural Liaisons and Geopolitics of the European Union (CLGEU)** — 2 semesters, paid, full-time and part-time

## Languages & Visual Features
- Identical structure and content across **English (EN)**, **Bulgarian (BG)**, **French (FR)**, and **Turkish (TR)**.
- Light and dark themes (`localStorage` key `euei-theme`) with FOUC prevention and language-specific Sofia University banners (`img/su-banner-*.png`).
- EU flag header mark and `favicon.svg`.

## Deployment
Upload the flat contents of this repository (excluding `.git` and `README.md`) directly into the document root of `https://euei-su.eu`.

## Routes
- `/` and `/index.html`
- `/bachelor.html` (also `/ba.html`)
- `/master.html` (also `/ma.html`)
- `/timetable.html` (BA 3rd-year and MA CLGEU winter 2026/2027 timetables, room index, `timetable-passport.pdf`, and university non-teaching days)
- `/map.html` (interactive Rectorate first-floor plan: room search, quick picks, zoom, and the wayfinding mark)
- `/lecturers.html` (inter-faculty Programme Council and administration)
- `/apply.html` (also `/official.html`)
- `/en/`, `/bg/`, `/fr/`, `/tr/` language entry redirects

Plain HTML, CSS, and JavaScript. No build step and no Node server.
