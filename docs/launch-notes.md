# Savoie Construction: build and launch notes

Built Nov 29, 2026 from the approved home page, `docs/BUILD-BRIEF.md` and the Site Plan (https://claude.ai/artifact/A3CaFdZgew2zcdzXxEcfps).

## Pages built

Home, Services overview, Custom Homes, Renovations, Design/Build, Outdoor Living, Commercial, Portfolio (/gallery/), Our Story (/about-us/), Reviews (/testimonials/), Contact (/contact-us/), plus a thank-you page (noindex), a privacy policy (SWM template, A2P wording) and a 404 page. Every old address is kept; removed pages redirect (see `netlify.toml`).

## Open items (placeholders on the site until answered)

1. **Office hours:** `[Office hours]` on Home, Our Story and Contact. Set `hours` in `src/_data/site.json`.
2. **Carol's last name:** `[LAST NAME]` on Home and Our Story. Set `team.carolLastName` in `src/_data/site.json`.
3. **Ross's photo:** dashed `[Photo of Ross Savoie]` slot on Home and Our Story.
4. **Featured home copy:** name or location plus two or three sentences (Home, Featured home section). To be written by the SWM Team.
5. **Service FAQs:** four to six real questions per service page from Ross. The FAQ sections are left out entirely until then (never invented); add them as an accordion with FAQPage schema.
6. **High-res logo:** the current logo is a 224 by 112 PNG and looks soft on sharp screens. Ask for a vector or a large PNG (copper lantern, dark bronze type per the Site Plan).
7. **Search Console access:** needed to confirm no traffic-earning page is lost before the redirects go live, and to check the home H1 against current search terms.
8. **Commercial photos:** none in Drive. The Commercial page uses a neutral lakeside lawn banner. Ross to confirm commercial work is current enough for its own page (Site Plan: otherwise fold into Services after a Search Console check).

## Facts to confirm with Ross

These come from the old WordPress site (written 2014) and appear on the new pages:
- Builds from the client's architect's plans, and adapts plans from homes Savoie has built (Custom Homes, Design/Build).
- Works with the client's pool builder and can recommend one (Outdoor Living). **Conflict:** the approved home tile says "Pools, pool houses, outdoor kitchens and porches", which reads as if Savoie builds pools. Andre to decide; the home tile is unchanged.
- Old site said Savoie "does not create home designs"; the approved home tile says "House plans, site planning and construction under one roof". The Design/Build page avoids claiming in-house plan drawing until Ross confirms.
- Storm repair and problem drywall removal; helped hundreds of families rebuild after Katrina (Renovations, Our Story).
- Commercial scope: office buildings, shopping centers, strip malls, apartment complexes, condominiums, industrial warehouses; permit help and plan review (Commercial).
- The eight service towns (Site Plan open item).

## Rule conflicts for the account owner

- **Review names:** the approved home page credits reviewers by full name (as Houzz shows them). The SWM rule is first name and last initial. The Reviews page follows the approved home page for consistency. Andre to decide.
- **Rating schema:** the skill asks for AggregateRating from the Google rating. The site shows only Houzz numbers (the Site Plan does not feature the seven Google reviews), so no rating schema was added. Add it once Google numbers are shown on the page.
- **Menu dropdown:** the approved home header has a plain "Services" link; the Site Plan calls for "Services ▾". A hover/focus dropdown was added without changing the header's look.

## Photos

102 photos from the Drive folder, sorted into Exteriors 14, Kitchens 16, Baths 21, Living Spaces 34, Outdoor Living 17. The duplicate job folder was skipped. File names and alt text describe the photo only; no folder or homeowner names anywhere (checked by `npm run check` with `SWM_PRIVATE_NAMES`). Location data and other metadata were stripped from every photo.

37 photos were left out: near duplicates, scenery with nothing built, closets and garages, and photos showing family names, monograms, family portraits, a house number or a boat registration number. Several of those are strong shots that could be used after retouching; the list is in the hand-off message.

## Tracking (for the client's GTM team)

The site code holds only GTM-N8M9BH, loaded on first interaction or 4 seconds after load.
- **Add inside GTM:** GA4 (G-7F8SG9Q8EB was hard-coded on the old site), and a form submission event for the consultation form (thank-you page view at /thank-you/).
- **Delete:** Microsoft Clarity (was hard-coded on the old site).
- Visit counts can dip slightly with the delayed loader; tell whoever reads the reports.

## SEO content list (carried-over pages)

Search Console was not available during the build, so clicks and appearances are unknown. Check before launch.

| Old page | Decision | Search Console |
|---|---|---|
| /construction-services/chinese-sheetrock-drywall/ | Redirect to Renovations (Site Plan) | check clicks |
| /construction-services/general-contractor-svcs/ | Redirect to Services (Site Plan) | check clicks |
| /blog/ and /welcome-to-our-new-website/ | Redirect to Home (one post, no content) | check clicks |
| /sitemap/ | Redirect to Home | n/a |
| All service pages, About, Testimonials, Contact | Kept at the same address, rewritten | check clicks |
| /gallery/ | Kept at the same address, rebuilt from new photos (old page infected) | check clicks |

## Checks run before sharing

- `npm run check` (SWM site check): zero failures.
- Screenshots of every page at 390px, 1280px and 1366 by 650: no horizontal scroll, no broken images, header button visible on phones.
- Home page compared with the approved source at phone and desktop width: same layout and page height (within 2px).
- Lighthouse on a local compressed server:

| Page | Phone | Desktop | Accessibility | Best Practices | SEO |
|---|---|---|---|---|---|
| Home | 96 | 100 | 100 | 100 | 69 (noindex on preview) |
| Custom Homes | 100 | 100 | 100 | 100 | 69 (noindex on preview) |

SEO reads 69 only because preview pages are noindex; it becomes 100 on the live domain. Home phone is 96 because the approved layout puts several portfolio photos within the first two phone screens, so they load alongside the banner. Re-run PageSpeed on the netlify.app preview; if it stays under 99, the fix is a layout decision for Andre, not a code change.
