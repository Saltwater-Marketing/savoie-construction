# Savoie Construction website — instructions for Claude

Before any work in this repo, load the swm-website-page-standards and swm-site-launch skills
(or swm-site-maintenance for changes to a live site) and follow them.

- Site Plan: https://claude.ai/artifact/A3CaFdZgew2zcdzXxEcfps. Job type: redesign (ARS client, custom home builder).
- Home page approved Nov 29, 2026 by Andre. Approved source: approved-home/index.src.html (images in approved-home/img; {{img:name}} placeholders). Port it to Eleventy as-is.
- Look: white base, copper #A85A2A (logo lantern), deep bronze #2E241E text, copper hairline #EFE4DC. No tints, no mint, no navy, no black blocks. Headlines Cormorant Garamond 600; labels, buttons, nav Jost 500; body Source Sans 3. Real logos only, no clip-art icons. Positive, emotional copy (StoryBrand, upscale buyer); real homeowner quotes from Houzz, word for word.
- Action label "Schedule a Consultation" → /contact-us/ form (Netlify Forms to ross@savoieconstruction.com). Phone (985) 643-9546.
- Service area: say "metro New Orleans" (Orleans, Jefferson, St. Tammany and Washington parishes) plus South Mississippi (Hancock and Pearl River counties, up to Poplarville): within about an hour of the office (Nov 30, after Ross's call). No "home base" wording and no town list; Slidell only as the office address. Map: `python3 scripts/build-area-map.py <census data folder>` rebuilds the SVG in src/_includes/areas.njk.
- Voice: the company and its team ("we", "our team"), not Ross personally. Ross is named as the second generation owner and in the family story (Andre, Nov 30).
- License number: footer only, never a selling point in page sections.
- Team on site, always in this order (Dec 19): Ross Savoie (2nd generation owner), Amanda Savoie (realtor, sales and marketing), Carol D'Arcourt (office manager), Jennifer Tedesco-Savoie (office admin, added Dec 1). No other names. "Since 1975", never year counts.
- Keep existing URLs; redirects per the Site Plan (check Search Console first). Old WordPress gallery page is infected; don't copy anything from it.
- Photos: Drive "Savoie Construction" folder (Cutter Cove duplicates Munster). Never show homeowner/folder names.
- Log every correction in docs/feedback-log.md. Run the SWM site check and page-standards self-review before sharing any preview.
- Featured project and first blog post: "Luxury Goes to the Country", the lake home in Poplarville (Nov 30). Drive folder name stays internal; never name the homeowners. FAQ answers live in src/_data/faq.json and come only from facts the client gave.
