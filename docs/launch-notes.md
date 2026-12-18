# Savoie Construction: build and launch notes

Built Nov 29, 2026 from the approved home page, `docs/BUILD-BRIEF.md` and the Site Plan (https://claude.ai/artifact/A3CaFdZgew2zcdzXxEcfps).

## Pages built

Home, Services overview, Custom Homes, Renovations, Design/Build, Outdoor Living, Commercial, Portfolio (/gallery/), Our Story (/about-us/), Reviews (/testimonials/), Contact (/contact-us/), plus a thank-you page (noindex), a privacy policy (SWM template, A2P wording) and a 404 page. Every old address is kept; removed pages redirect (see `netlify.toml`).

## Open items (placeholders on the site until answered)

1. ~~Office hours~~: done (Mon to Fri, 8:30 a.m. to 5 p.m., from Andre Nov 29).
2. ~~Carol's last name~~: done (D'Arcourt, corrected Dec 18; Nov 30 spelling D'Acourt was wrong).
3. ~~Ross's photo~~: done (Nov 30), on Home and Our Story.
4. **Featured home copy:** hidden until filled. The team wants to feature the Thompson project (Nov 30); details and its photos to come. Use the street or area, never the homeowner name, on the site.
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

## SEO review (Nov 30, 2026)

### Old WordPress site: what exists and where it goes

Inventory from WordPress itself (wp-json), the old sitemaps and a Google site search. Every address below 301s on the new site (`netlify.toml`), checked on the Netlify preview.

| Old address | New address | Why |
|---|---|---|
| /, /construction-services/ and the five service pages, /gallery/, /about-us/, /testimonials/, /contact-us/ | Same address | Kept (the old site's indexed pages) |
| /construction-services/chinese-sheetrock-drywall/ | /construction-services/renovations-repairs/ | Merged (Site Plan) |
| /construction-services/general-contractor-svcs/ | /construction-services/ | Merged (Site Plan) |
| /blog/, /welcome-to-our-new-website/ (the only post), /feed/, /category/, /tag/, /author/ | / | No blog on the new site |
| /thank-you-home/, /thank-you-interior/ | / | Old form thank-you pages, indexable on WordPress |
| /sitemap/, /sitemap.html, /page-sitemap.html, /post-sitemap.html, /sitemap-misc.html, /sitemap.rss, /sitemap_index.xml, /wp-sitemap.xml | /sitemap.xml or / | Old plugin sitemaps |
| 208 media attachment pages (/m1-2/, /gallery-2/, /about-us/tn1_savoie_34/ and so on) | /gallery/ (or /about-us/ for the 4 under it) | Thin one-photo pages WordPress creates for every upload |
| /wp-content/*, /wp-admin/*, /wp-login.php, /readme.html | /gallery/ or / | WordPress system paths |

### Cleanup the old site needs (for Andre's ticket)

1. **/gallery/ is hacked.** It serves an Indonesian gambling spam page to every visitor and to Google: title "Macanasia88 | Terbukti Link Login Alternatif Situs Starlight Wins Thailand Aman Terjamin", a spam meta description, and an AMP link to `starlightwins-macan.pages.dev`. The WordPress page itself is clean, so the hack lives in the server files (theme, plugin or .htaccess), not the page content. Other pages checked as visitors and as Googlebot showed no spam.
2. **After launch, in Search Console:** inspect /gallery/ and request indexing so Google replaces the spam with the new Portfolio page; check Security Issues and Manual Actions; check Pages for any spam URLs Google found (hacks like this often create more); remove the old sitemaps and submit /sitemap.xml.
3. **Until DNS moves**, the spam stays live on the old host. Moving DNS to Netlify is the fastest real fix. Don't restore anything from the old server's files.
4. The old footer links every page to `mywsiconsultant.com` (WSI, the old developer). Gone on the new site.
5. The old site loads Microsoft Clarity, a hard-coded GA4 tag, Bing (`bat.bing.com`) and Cloudflare Insights. Only GTM is on the new site; add GA4 and Bing UET inside GTM if the client still uses them.
6. An old Houzz profile URL (`houzz.com/pro/patsavoieconstruction/...`) appears on the old site; the new site uses the current Houzz profile.

### New site findings

- Titles, meta descriptions (140 to 155 characters), one H1 per page, heading order, canonicals, alt text, structured data (GeneralContractor on Home, BreadcrumbList on service pages) and the XML sitemap all pass `npm run check` and a schema parse.
- Service pages now link to each other ("Other ways we can help") as well as through the menu and footer.
- **Thin service pages.** New service pages run 135 to 333 words; the old ones ran about 420 to 540. That is deliberate (no filler), but it is the main ranking risk for the service pages. Ross's real FAQs (four to six per page) are the fix and the top content task after launch. Commercial (135 words, no photos) is the weakest; decide whether it stays a page.
- Home H1 changed from "on the Northshore" to "in Metro New Orleans" (Andre, Nov 30). The old site's title led with "Slidell's Best Custom Home Builder"; the new title is "Custom Home Builder in Slidell, LA".
- Search Console access is still needed to confirm clicks before launch and to watch 404s for two weeks after.

## Checks run before sharing

- `npm run check` (SWM site check): zero failures.
- Screenshots of every page at 390px, 1280px and 1366 by 650: no horizontal scroll, no broken images, header button visible on phones.
- Home page compared with the approved source at phone and desktop width: same layout and page height (within 2px).
- Lighthouse on the Netlify preview (savoie-construction.netlify.app), Nov 30:

| Page | Phone | Desktop | Accessibility | Best Practices | SEO |
|---|---|---|---|---|---|
| Home | 99 | 100 | 100 | 100 | 69 (noindex on preview) |
| Custom Homes | 100 | 100 | 100 | 100 | 69 (noindex on preview) |

SEO reads 69 only because preview pages are noindex; it becomes 100 on the live domain. Run PageSpeed Insights again on the live domain after launch.

## Launch: DNS (checked Nov 30, 2026)

- Registrar: GoDaddy (expires Oct 29, 2028). Nameservers: ns1/ns2.hltsrv1.peopleshostdedicated.com (the old WordPress host, PeoplesHost). DNS must move off PeoplesHost before that hosting is cancelled, or the domain and email go dark.
- Email is Microsoft 365. Records to carry over exactly:
  - MX `@` → `savoieconstruction-com.mail.protection.outlook.com` (priority 0)
  - TXT `@` → `v=spf1 +a +mx +ip4:144.208.108.29 +ip4:144.208.108.226 +include:spf.protection.outlook.com -all`
  - TXT `@` → `MS=ms67256491`
  - TXT `@` → `MS=ms60141949`
- Website records today: A `@` → 144.208.108.226 (old host), `www` → CNAME to `@`. Google indexes the non-www version (www and http 301 to https://savoieconstruction.com/), so non-www stays primary.

### Full DNS scan (Nov 30, 2026, public lookups of about 100 common names)

Carry over to GoDaddy:
- MX `@` → `savoieconstruction-com.mail.protection.outlook.com`, priority 0
- TXT `@` → `MS=ms67256491` and TXT `@` → `MS=ms60141949` (Microsoft 365 domain verification)
- CNAME `autodiscover` → `autodiscover.outlook.com` (Outlook setup on phones and new computers; missing from the first list)
- TXT `@` SPF, simplified: `v=spf1 include:spf.protection.outlook.com -all` (the old one also allowed the old server's IPs; they stop sending mail once the old host is gone. Netlify Forms emails come from Netlify, not from this domain.)

New for Netlify (add savoieconstruction.com in Netlify Domain management first, as the primary domain):
- A `@` → `75.2.60.5`
- CNAME `www` → `savoie-construction.netlify.app`

Leave behind (old host leftovers, nothing uses them after the move): `webmail`, `ftp`, `cpanel`, `whm`, `webdisk`, `cpcalendars`, `cpcontacts`, `autoconfig` (all A → 144.208.108.226); SRV `_autodiscover._tcp` → cpanelemaildiscovery.cpanel.net (can confuse Outlook if kept); SRV and TXT `_caldav._tcp` and `_carddav._tcp`; TXT `_acme-challenge` (old SSL); CNAMEs `mail`, `calendar`, `docs`, `sites` → ghs.google.com (old Google custom addresses; email is Microsoft 365, so they go nowhere today).

Not set today, optional later: DKIM for Microsoft 365 (CNAMEs `selector1._domainkey` and `selector2._domainkey`, values from the Microsoft 365 Defender portal) and a DMARC record. These help mail land in inboxes; not needed for the move.

**Rechecked Nov 30, 2026 (later):** DNS is not on Cloudflare. The registry (GoDaddy) lists ns1/ns2.hlthink1.peopleshostvps.com, the same PeoplesHost server (144.208.108.29) as the nameservers the zone reports; the site answers from Apache on PeoplesHost with no Cloudflare in front. The "Cloudflare" seen on the old site is only the Cloudflare Insights analytics script, not DNS. Email confirmed Microsoft 365 (MX, autodiscover and both MS= records unchanged). No DKIM or DMARC yet. If the team decides to put DNS on Cloudflare instead of GoDaddy, add the same records there, every one set to DNS only (grey cloud), then switch the nameservers at GoDaddy.

A public scan can only find names it guesses. Before switching, export the zone from the PeoplesHost cPanel (Zone Editor) to confirm nothing else is there.
- Placeholders are launch-safe: the Featured home section stays hidden until `featuredHome.title` and `featuredHome.intro` are filled in `src/_data/site.json`; Carol shows as "Carol" until `team.carolLastName` is set.

## After launch (Nov 30, 2026)

1. ~~Portfolio menu photos~~: done Nov 30 (desktop dropdown now uses the home page Our work photos).
2. **Portfolio page (/gallery/) photos.** Apply Ross's taste here too: the banner is the navy tile bath (`src/gallery.njk` hero), and each section opens with the photos he passed on. Lead each section with the strongest bright, white and cream shots (the home page picks), move the blue house, wood kitchens, dark baths, empty bedrooms and the boat dock lower, and pick a brighter banner.
3. ~~Featured project~~: done Nov 30. "Luxury Goes to the Country" is the home page Featured project and the first blog post (/blog/luxury-goes-to-the-country/). Internal only: this is the Thompson job folder in Drive; never name the homeowners on the site. Five photos from that folder that weren't in the portfolio are in `src/images/blog/`.
4. **FAQ page (/faq/), added Nov 30 as a starter.** Every answer comes from facts already on the site. Ross to confirm the answers and add real questions he hears; questions live in `src/_data/faq.json` (the page and its FAQPage schema build from that file).
5. **Ideas for the featured project post, from Ross:** a sentence or two in the owners' words (a Houzz review if they left one), anything special he'd point out (a detail that was hard to build, a material they chose), the size of the home or the number of bedrooms, and how long the build took.

## Launched Nov 30, 2026

DNS moved from PeoplesHost to GoDaddy (ns53/ns54.domaincontrol.com) with the records above; savoieconstruction.com added in Netlify as primary; the Let's Encrypt certificate went live within about 15 minutes. Checked on the live domain: https works, www and http 301 to https://savoieconstruction.com/, old URLs redirect, noindex is gone, Google Search Console verification tag on every page (`googleSiteVerification` in `src/_data/site.json`). Keep PeoplesHost until about Dec 14 (two weeks), then cancel after a full backup.
