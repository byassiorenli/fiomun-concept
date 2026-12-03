# FioMUN 2027 website

Public information website for FioMUN 2027 (Fioretti College Model United Nations), hosted with GitHub Pages at https://fiomun.fioretti.nl/.

## Structure

```
index.html            Home (hero, conference details, committee overview)
about.html            About FioMUN
committees.html       Committees & Topics (clickable cards, level filter)
committee.html        One committee: topics + study guide PDFs (committee.html?c=sc)
programme.html        Four-day programme (Thursday-Sunday)
registrations.html    Google Form registration links
contact.html          Contact cards

assets/css/           tokens.css (COLOURS + fonts), base.css, layout.css, components.css, pages.css
assets/js/            data.js (loads content), ui.js (menu, reveal), one script per page
assets/img/           logo images, globe pattern
assets/fonts/         Source Serif 4 + Inter, self-hosted (no Google Fonts requests)
assets/pdf/           Study guide PDFs go here
data/guides.json      Which PDF belongs to which committee
data/site-data.json   Public content (synced from the FioMUN Content sheet)
data/site-data.js     Same content as a script, used when the files are opened without a web server
scripts/ + .github/   Content sync from the Google Sheet (unchanged workflow)
```

## Changing the look

All colours are ten named values at the top of `assets/css/tokens.css` (the "ROLES" block: primary, accent, tint, ink, text...). Change them there and the whole site follows. Fonts are in the same file.

## Adding study guide PDFs

1. Put the PDF in `assets/pdf/`, for example `sc-issue-1.pdf`.
2. Open `data/guides.json` and add an entry under the committee code:

```json
{
  "SC": [
    { "title": "Study guide: Issue 1", "issue": 1, "file": "assets/pdf/sc-issue-1.pdf", "description": "Background and key questions" },
    { "title": "Study guide: Issue 2", "issue": 2, "file": "assets/pdf/sc-issue-2.pdf" }
  ],
  "GA1": [ ... ]
}
```

The guides then appear on that committee's page (committee.html?c=sc) with an "Open PDF" button. Committee codes are the ones used in the content sheet (GA1, GA3, GA4, ECOSOC, SC, HRC, UNODC, WHA, ASEAN, CSW). You can delete the two keys starting with an underscore.

## Changing the content

Keep editing the public **FioMUN Content** spreadsheet. The GitHub Action refreshes `data/site-data.json` and `data/site-data.js` about every two hours (or start it manually). Do not edit those two files by hand.

The committee pages are generated from the sheet automatically, so a new committee in the sheet gets its own page.

The menu is written directly in each `.html` file. To add or rename a menu item, change the `<nav>` in every page and in the footer.

## Testing locally

Opening `index.html` directly works. For the most accurate result run a small server in this folder:

```
python3 -m http.server 8000
```

and open http://localhost:8000.

## Important

Everything in this repository is public. Never commit school logins, private Google Sheets, registration data or API tokens.
