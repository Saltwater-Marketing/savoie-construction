# savoieconstruction.com

The Savoie Construction website: Eleventy, stored in GitHub, hosted on Netlify. Read `CLAUDE.md` first; it holds every decision about the look, the team and the copy.

## Where things live

| What | Where |
|---|---|
| Phone, email, address, office hours, Houzz rating, towns, menu, GTM ID, Carol's last name | `src/_data/site.json` (change once, updates every page) |
| Houzz reviews on the Reviews page (word for word) | `src/_data/reviews.json` |
| Portfolio photos and their alt text | `src/images/portfolio/<category>/` and `src/_data/portfolio.json` |
| Approved home page (Nov 29, 2026) and its photos | `approved-home/` (source of truth for the home page look) |
| Pages | `src/*.njk`, service pages in `src/services/` |
| Shared header, footer, banner, process band, office/map, closing band | `src/_includes/` |
| All styles (inlined into each page at build time) | `src/assets/css/site.css` |
| Redirects from old WordPress addresses | `netlify.toml` |
| Andre's corrections | `docs/feedback-log.md` |
| Open items and launch steps | `docs/launch-notes.md` |

## Common changes

- **Office hours:** set `"hours"` in `src/_data/site.json` (for example `"Mon to Fri, 8 a.m. to 4 p.m."`). The placeholder disappears everywhere.
- **Carol's last name:** set `"team": { "carolLastName": "..." }` in `src/_data/site.json`.
- **Ross's photo:** add it to `approved-home/img/` (or `src/images/team/`) and replace the `portrait-slot` blocks in `src/index.njk` and `src/about-us.njk` with an `{% img %}` line like the ones for Carol and Amanda.
- **A new portfolio photo:** save it in the right `src/images/portfolio/<category>/` folder with a descriptive file name (never a homeowner's name), then add an entry to `src/_data/portfolio.json`. A replaced photo gets a new file name (images are cached for a year).

## Build and check

```bash
npm install
npm run build      # builds the site into _site/
npm run check      # SWM site check; must pass before any preview link is shared
npm start          # local preview at http://localhost:8080
```

`npm run check` reads `SWM_PRIVATE_NAMES` (comma separated) and fails if any of those words appear on a page or in a file name. Set it to the photo folder names from Drive when checking.

Pages are `noindex` until Netlify's primary address is https://savoieconstruction.com, so the netlify.app preview never gets indexed. Canonical tags always point at the real domain.

Website by [Saltwater Marketing](https://www.saltwatermarketing.net/).
