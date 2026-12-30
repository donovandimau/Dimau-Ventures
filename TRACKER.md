## 2026-12-23 - Claude - Top deck: arrow keys keep working
- Owner: "red team this, and fix it". After one arrow key the shared deck dropped keyboard focus, so only one more card could be reached. Focus now follows the front card. Shared `dimau-deck.js` v3.3 from the master (dimau-platform-standard), tag `?v=20261223-deck33`.
- Red team, same day: the site's own scripts and styles were never saved, so the page was broken offline. They are now saved (network first), and the site works offline after two visits.
## 2026-12-24 - Claude - Home page holds still while it loads (owner: "fix the jumps on the other apps too")
- The page jumped on computers while loading (layout shift 0.88 at 1440 px, 0.82 at 768 px, 0.98 at 2560 px; phones were steady). Three causes, all fixed in `index.html` and `ventures-front.css`:
  1. `ventures-front.css` and `dimau-glow.css` loaded at the end of the page, after it was drawn. They now load in the head (same order, nothing else changed).
  2. On very wide screens the scale was applied after the page was drawn. A one-line head script now sets `--dv-zoom` first; the "Very wide screens" script keeps it right on resize.
  3. The photo deck, its dots and Volau's guide are built by scripts and pushed the page down. A small script after `#dv-deck` gives the empty deck the height `dimau-deck.js` will give it, and the stylesheet holds room for the dots and the guide (`html.dv-hold`). If the deck or the guide cannot come, the room is let go (`dv-no-deck`, `dv-no-guide`). With scripts off nothing is held.
- New `scripts/check-still.mjs` (runs at the end of `check-trust.mjs`): fails if the styles leave the head, if the held deck height stops matching `sizeDeck` in `dimau-deck.js`, or if the held guide heights change without being measured again. **If the guide's wording or the deck's size rule changes, measure again** and update `ventures-front.css` and that check.
- `dimau-deck.js`, `sw.js` and every word, link and picture are unchanged. Cache tag `ventures-front.css?v=20261224-still`.

## 2026-12-25 - Claude - The site works on phones and computers from before 2022
- Seen in a real Chrome 88 beside a current one. The globe's script stopped on a wait outside a function and on the import map, so there was a still picture with no labels or live figures. The planner used `.at()`, which those browsers lack: it only worked because a script on another Dimau site fills it in, and without that script the planner and the photo deck were missing. The home page also slid sideways by up to 48px.
- `index.html`: the globe starts inside a function, with full file addresses and no import map; any failure shows the still picture at once. The 3D parts moved to `vendor/three-0.170.0/addons-2/` because browsers keep `/vendor/` files for a year; only their `from 'three'` lines changed.
- `ventures.js?v=calc5`, `ventures.css?v=old1`, on the home page and both calculators. `trust.html`: the company table fits at 320px.
- New `scripts/check-old-browsers.mjs`, run by `check-trust.mjs`: fails on a wait outside a function, an import map, a part imported by name or missing, and newer functions such as `.at()`.
- Checked at 320, 390, 820 and 1440px, all 12 pages, with other sites' scripts on and off. Not tried on a real old phone or in Safari.

## 2026-12-22 - Claude - Top deck: the big size
- Shared `dimau-deck.js` v3.2 from the master (dimau-platform-standard). The front photo fills most of the first screen on phones and computers, and its title grows with it. Swiping, tapping a photo and everything below are unchanged. Cache tag `?v=20261222-deck32`.

## 2026-12-21 - Claude - Top deck: tap any photo to open its own page
- Shared `dimau-deck.js` refreshed from the master (dimau-platform-standard #70): side photos open their own link; swipes never open; one 4:3 size. Cache tag `?v=20261221-deck31-open3`.

## 2026-12-21 - Claude - Top deck: one size and one slower swipe speed in every app (owner: "Slow down the swipability of all the top deck images... same speed, same size")
- Shared `dimau-deck.js` v3.1 (master: dimau-platform-standard/shell/dimau-deck.js), byte copy here, `?v=20261221-deck31`. Swipe glide about twice as slow; one swipe moves one photo. Size fixed by the deck (4:3, 420px desktop / 296px phone) and set inline, so local CSS and `ratio` no longer change it.

## 2026-12-20 — Red-team fixes for the four new apps (Claude)

- Owner request: "fix them all" after the red-team round (Ops Room `docs/RED_TEAM_LOG.md`).
- `ventures.js`: dropped the older "Closer to home" and "See the way out" deck cards, which went to the same two sites as the new FHTB Calculator and My Debt Calculator cards. The deck has 6 cards. The two photos are still used on the pages.
- My Debt Calculator line: "compare ways to clear what you owe" in place of "the fastest way".
- `ventures.js?v=calc4` in index.html and both calc pages (regenerated with `build-calc-pages.py`).
- Checks: check-trust, check-icons, check-sw-version pass; deck checked at 1280 and 390 px with no page errors.

## 2026-12-19 — Four apps in the All apps menu (Claude)

- Added FHTB Calculator, My Debt Calculator, Dimau Ventures and Dimau Group to the end of the "All apps" header menu on all 10 pages.
- One line changed per page. `build-calc-pages.py` and `build-services-page.py` regenerate the same menu.
- Checks: check-trust, check-icons and check-sw-version pass. Browser check at 1280 and 390 px: the four links show with the right addresses and there are no page errors.

## 2026-12-19 — Four app cards in the home deck (Claude)

Owner request: add the four cards now on the dimau-fintech.com and dimaugroup.com decks (FHTB Calculator, My Debt Calculator, Dimau Ventures, Dimau Group) to this site too.
- `ventures.js`: the four join the end of the home deck (cards 5 to 8 of 8), with the same names and lines as the other sites. The four existing cards are unchanged. Dimau Ventures links to /about; the others to their own sites.
- `media/apps/`: four 1200 x 800 photos, the deck's photo shape. The Ventures card uses the city-walk picture from lower on this page, because the paperwork photo is already "Yours to keep".
- `ventures.js?v=calc3` on the home page and both calculator pages (regenerated with `scripts/build-calc-pages.py`, no other change).
- Checked: `node --check`, check-trust, check-icons and check-sw-version pass; local Chrome at 1280 and 390 px shows 8 cards, all photos load, no page errors.

## 2026-12-18 — Icon checks after the homepage redesign (Codex, Ops 3393)

- Combined the icon family from #111 with the new homepage. The planner and menu retain the new layout.
- The calculator generator now includes the organization logo. The icon check runs after the trust checks and validates both a URL and an ImageObject, including missing or stale references.

## 2026-12-17 — Home page redesign, looks only (Claude, Ops task 3343)

Owner, 17 Dec 2026: the sites "still look amateur"; he asked for Dimau Group and Dimau Ventures to be redesigned as well.
- New `ventures-front.css`, loaded last and only by `index.html`. One dark sky from top to bottom, full width, one heading font, larger photo deck, the debt-free date as the biggest thing in the planner, edge-to-edge kitchen and city photos. Every word, link, tool and calculator is unchanged.
- Sizes are written for a 1440px window; the existing "Very wide screens" script scales them up.
- Also fixed: the page scrolled 55px sideways on 320px phones because of the menu bar.
- The two calculator pages and the other pages don't load the new file and look the same.
- Checked in Chrome at 320, 375, 820 (reduced motion), 1366, 1920 and 2555px: no sideways scroll, no page errors, both planner modes and the apps menu work. `node scripts/check-trust.mjs` passes.
## 2026-12-16 — Dimau Ventures icon family (Codex)

- Exported 16, 32, 48, 180, 192 and 512 px PNG icons, a 512 px maskable icon and multi-size favicon from the matching 1024 × 982 Group artwork (D mark only). Original 160 px header asset and 1200 × 630 social artwork remain unchanged.
- Linked a single web manifest and the appropriate favicon and Apple touch assets on all 12 branded pages. Organization logo references now use 512 px. Rebuilt the generated calculator and services pages. Kept the shared PWA install offer disabled on the company site and bumped the service-worker version for returning devices.
- Added the icon regression check to the existing trust check. Local file/dimension, maskable safe-area, generator, trust, service-worker and static-asset checks; browser execution and Cloudflare publication verified separately. Source and export details in `docs/icon-family-20261216.md`.

## 2026-12-16 — Link previews, page details, site links, logo addresses and speed refreshed (Claude)

Owner request, 16 Dec 2026: "Force update link previews, metadata and site links, and logos, and app download speeds." No page wording, legal text or company details changed.
- **Link previews:** the preview picture address on all 12 pages now ends `?v=20261216` (og:image and twitter:image), so social apps fetch it again. The picture itself (`og-dimau-ventures-premium-20261103.jpg`, 1200x630) is unchanged. To force another refresh later, change that date on every page. `/defence-demo` and `/training-demo` had only three preview tags; they now have the full set (address, type, site name, picture size and alt, X card). `/payments` preview title was just "Dimau Ventures Ltd"; it is now the page's own title. `/privacy`, `/terms` and `/trust` previews now use each page's own description instead of the general tagline.
- **Site links:** home page data for Google is now one block with the site (WebSite), the company (Organization, same details as before) and the six main links (two calculators, Services, About, Trust, Payments). `scripts/build-calc-pages.py` still swaps that block for each calculator page's own data. `sitemap.xml` has today's date on all nine pages (all changed). `robots.txt` was already right.
- **Logo:** every use of `/dimau-logo.png` (tab icon, header, company data) carries `?v=20261216`, and each page now names it as the iPhone home-screen icon (`apple-touch-icon`), which was missing. Not done, needs the owner: the only logo file is 160x160. There is no 180, 192 or 512 icon and no web manifest, so an installed copy shows a soft icon. A larger original of the logo is needed to make them.
- **Speed:** below-the-screen photos decode off the main thread (`decoding="async"`); the first-screen photo on `/about` and `/defence` is fetched first (`fetchpriority="high"`). No scripts, styles, cache rules or the service worker changed (it does not store the logo or preview picture). No very large photos: the biggest is 170 KB.
- Rebuilt `/debt-free-date`, `/forces-help-to-buy-deposit` and `/services` with their scripts (both scripts reproduced the live files exactly before the change).
- Checked in a local browser at 390x844 and 1440x900, old against new, all 12 pages: same page height and same position and size for every picture, no page errors, every preview tag present and matching, one title, description and canonical each, all data blocks parse. `node scripts/check-trust.mjs` passes. Not checked: the live site and the social apps' own preview checkers (not reachable from here).

## 2026-12-16 — Services catalogue: 44 business services on 43 open-source tools (Claude)

Owner request: "build all these products for both dimau group and dimau ventures" (Corey Ganim video of 43 GitHub repos sold as set-up-and-run services). New `/services` page: business AI check, seven groups, 44 service cards with the result, who it is for, set-up and monthly price, and the tool it runs on. Text on photos, filter buttons, swipe rails on phones. Shared list in `services.json` (same file in Dimau-Ventures and dimau-fintech). Prices are starting prices for Donovan to confirm before merge. Checked at 390x844 and 1440x900: no sideways scroll, no page errors, filter works. Held as a pull request: publishing needs his yes. (UK prices in GBP; page rebuilt with python scripts/build-services-page.py . scripts/services.json)

## 2026-12-15 — Discover deck v3.0: Google Arts & Culture smooth physics (Antigravity)

- Updated shared `dimau-deck.js` to byte-identical v3.0 (blob `0ecbda0`): 60/120fps critically-damped spring swipe engine, GPU-only rendering (zero `filter: brightness()` repaints), Google Arts & Culture scale curve and `#202124` depth veil, 5-card symmetric fan, desktop hover-to-front and 1s active zoom.

## 15 December 2026 — Claude — No personal details on the site; "All apps" menu

Owner order (14 Dec 2026): no personal information on any site, company and business email only, and every app in the menu. Removed the director's name from every footer ("Director: …"), the defence page's supplier contact (now "Dimau Ventures Ltd" + hello@dimauventures.com) and the /trust "Who runs it" row (now the company and its number). Legal pages already name Dimau Ventures Ltd as data controller. New "All apps" dropdown in the header of every page (26 Dimau apps, two columns, "Apps" on phones, closes on outside tap or Escape); calculator pages rebuilt. `scripts/check-trust.mjs` now fails if a page names a person or loses the menu. Checked at 375x812 and 1280x800: no sideways scroll.

## 2026-12-14 — Shared PWA kit: the same file as every other app (Claude)

No Ops card for this repo. `dimau-pwa.js` is now a byte copy of the canonical kit (donovandimau/dimau-account `tools/pwa-kit/dimau-pwa.js`, PR 38); the 29 app copies had drifted into 23 versions. This app keeps its behaviour through settings on its script tag: data-vendor="cdn" data-update="tap" (vendor files: cdn; updates: tap). New for this app where it lacked them: no reload on a first visit, no worker or install offer inside an Ops Room frame, no automatic install offer for automated browsers, the install dialog shows the app's real name and icon. Service worker VERSION `2026-12-14-pwa-kit` (it precaches the kit). A nightly check in dimau-account compares the live copy with the canonical file. Never edit this copy; change the canonical one and copy it. Checks: no repo tests reference the kit or its worker.

## 14 December 2026 — Claude — Globe engine only downloads when the globe is near

Donovan: "do the phone speed fix for the globe next". The globe itself already waited until it was 350px from the screen, but a `<link rel="modulepreload">` in the head made every visit download the 690 KB three.js engine (about 170 KB compressed), and the still-picture fallback was drawn after 6 seconds even on phones that never scrolled to the globe. Now the engine download starts when the globe is within 900px of the screen (the preload link is added then), the globe is built at 350px as before, and the still-picture 6-second wait only starts once the globe is near. Checked in Chrome: no three.js request before scrolling (globe 1,132px below the fold); after scrolling, all 12 files load and the globe starts with its 150 labels. Rebuilt the calculator pages (they never loaded the globe).

## 14 December 2026 — Claude — Calculator use events and two calculator pages for Google

Donovan: "Yes, build both" (after a usage check). Ops visit data for 30 days showed about 37 visitors, 9 from Google, and almost nothing about the calculator itself: slider moves are never recorded by the visit script, and only two mode-button taps were. Built:
- **Usage events** in `ventures.js` through the Ops visit script's `window.dimauTrack`: `planner_mode`, `planner_preset` (which button, 1–3), `planner_adjust` (which slider, once per field per page view, on release), `planner_handoff` (to debt/fhtb, from planner/card), `planner_download` + goal `download_complete`, `planner_calendar` + goal `export_complete`, `planner_note` (email/whatsapp), `planner_print`. Each carries `page` (home/debt/home-deposit lock) and `mode`. Never an amount, rate or anything typed.
- **Two calculator pages**: `/debt-free-date` and `/forces-help-to-buy-deposit`, each with its own title, description, canonical, WebApplication + FAQPage + BreadcrumbList data, the same planner fixed to one goal (`data-lock` on `#planner`), three steps, questions and independent help links. FHTB facts checked on GOV.UK (page last updated 9 Jan 2026): up to 50% of salary, max £25,000, interest free, enduring policy since 1 Jan 2023, regular personnel only, apply on JPA. Built by `python scripts/build-calc-pages.py` from `index.html` (header, planner, footer); rerun it after changing those. Styles in `calc-pages.css`. Added to the sitemap and the home-page footer.
- `ventures.js` now skips home-page-only elements when they are missing, and reminder notes link back to the page they came from.
Checked at 1440×900 and 375×812: no sideways scroll, heading first on phones, events fire with names only (stub), home page unchanged in behaviour.

## 14 December 2026 — Claude — Desktop and phone polish (Gemini review, checked first)

Donovan pasted a Gemini review of the home page. Checked against the page before building. Built: the "Money tools" section (kitchen photo + three text links) and the separate "Your financial tools" cards pointed at the same three places, so they are now one section (`#brands`, so every "Tools"/"Brands" link still lands there): photo and heading, then the three cards with their live figures, now light cards with a border. The "Dimau tools / See all tools" banner stays (it goes to the product list, a different place). Chart caption shows one line per timeline (was wrapping "38 / months"). On phones, the calculator links, preset buttons, summaries, "Download plan file" and footer links are at least 44px tall (some were 21–37px). Not built, with reasons: a "topic tag wall" (it is the 3D globe's labels, not a text list), moving the calculator above the deck (owner approved the deck first on 13 Dec), Pulse frame changes (already framed, 78svh on phones), topic telemetry Worker (no topic chips exist; visits are already counted). `ventures.css`/`ventures.js` v=polish1, sw.js VERSION 2026-12-14-polish1. Checked at 1440x900 and 390x844: no sideways scroll, page 121px shorter on phones before the tap-size change.

## 13 December 2026 — Claude — Discover deck at the top of the home page

Donovan approved the "Discover" deck on 13 Dec 2026 and asked for it in every app (pilot FijiLearn #504). The "Built for real life" grid of three photos is now that deck and sits first on the page, straight under the header: one big photo in front, smaller ones overlapping behind it, swipe, arrows, dots or arrow keys to move. Four of the site's own Midjourney photos (home, kitchen, commute, paperwork; all 1200x800, so the card shape is the photo shape and nothing is cropped), each linking to a real place: FHTB Calculator, My Debt Calculator, the planner, /trust. `dimau-deck.js` is the shared byte-identical file (do not edit it here). The deck opts out of the glow kit (`data-no-glow`) so its photos don't drift-zoom inside the card. `main{overflow-x:clip}` stops the staircase photo's glow drift from making the page scroll sideways at 1280 px (it did before this change). The planner chart stays as the interactive infographic. `ventures.css`/`ventures.js` v=deck1, sw.js VERSION 2026-12-13-deck1, deck file precached.

## 12 December 2026 — Codex — Calculator handoff consistency (2526)

Follow-up to PR 81. Shared monthly interest convention, next-month start, 600-month forecast horizon and trust-page explanation. The full calculator requires the visitor to supply their actual statement minimum.

## 2026-12-12 — Codex — UK calculator entry (2526)

Debt and home planner first, optional FHTB advance passed to the full comparison, zero APR, calendar export and private email/WhatsApp drafts. Guidance links carry no referral IDs. Pulse and the existing directory remain below. Group linked in footer.

## 2026-12-08 — Claude — One shared Dimau Group footer (Ops task 2421)

Owner wants the same Dimau Group footer on every site, drawn by the shared `https://volau.dimau-fintech.com/dimau-consistency.js`. Every page hid it with `.dimau-group-foot{display:none!important}` and carried its own "Dimau Group" logo link (`.gp`) in the footer. Both removed on index, about, defence, payments, privacy, terms and trust; the pages now load the volau script, and the old local copy `dimau-consistency.js` is deleted. The legal line ("Dimau Ventures Ltd, under common ownership with Dimau Group …") and the footer links are unchanged. sw.js VERSION `2026-12-08-shared-footer`. Checked at 1280x900 and 375x812: one footer, centred, logo loads, nothing covers it, no sideways scroll.

## 2026-12-06 — Claude — Trust page and dates on every rate (Ops task 2195)

Owner go-ahead 6 Dec 2026 (gaps review, Money group). New page `/trust` (`trust.html`): company facts (Dimau Ventures Ltd, company 17555886, England & Wales, active, incorporated 2 Nov 2026, registered office, director Donovan Dimau, appointed 2 Nov 2026; all checked on Companies House 6 Dec 2026), how the planner's maths works and is tested, and a table of every rate and figure the site shows with its source and date. Home page: every live figure in the globe pop-ups (Bank Rate, inflation, £/$, £/€, oil, FTSE, gold, gauge, savings-vs-prices) now shows the date of its latest Pulse reading (`upd()`), and each fixed fact tile shows "checked 1 Dec 2026". "Trust" added to the top menu and footer of every page and to `sitemap.xml`. New check `scripts/check-trust.mjs` (workflow `trust-check.yml`): page exists with the company facts, linked from 7 pages, every rate dated, every home-page fact listed on /trust with a date, and the planner's `payoff()` matches 3 hand-worked answers. When a fixed fact is rechecked, change its date in both `index.html` (var T) and `trust.html`.

## 2026-12-02 — Claude — Home-page photos shown whole (Ops task 1874)

Owner rule, 2 Dec 2026: "no cutoff images and no cartoon-like images". Three photo boxes cut their Midjourney photos with `object-fit:cover`: the staircase backdrop `media/mj/below.webp` (1680x720) was stretched behind the heading and planner (42% cut on desktop, 87% on phones); the `future.webp` banner (1680x720) sat in a `min-height` box (34% / 61% cut); the three 3:2 "Built for real life" panels were 4:5 on phones (47% cut). Now: the staircase photo is shown whole at the top of the section, with the heading and planner below it on the dark background; the banner box has the photo's own 1680/720 shape; on phones the panel and banner words sit below the photo on a dark panel instead of over it. Desktop panels keep their 3:2 caption overlay. CSS block at the end of `ventures.css` (v=pw1), `sw.js` VERSION 2026-12-02-1. Checked in a local browser at 1280 and 375 px: every box ratio within 0.01 of its photo, no sideways scroll. Not changed: the shared glow kit's slow drift/zoom on photos (`dimau-glow.css`, all apps).

## 2026-12-01 — Claude — Faster loading

Donovan: "go" (after the speed plan). Globe engine (three.js r170 and the 7 add-ons it uses) now served from this site (`vendor/three-0.170.0/`) instead of jsdelivr, with an early preload. Manrope and Lexend were named in the CSS but never loaded (the page fell back to system fonts); they are now self-hosted in `fonts/` (6 small woff2 files, swap so text shows straight away). Phones get smaller copies of the six big photos (`media/mj/*-m.webp`, 17–45KB instead of 51–124KB) via srcset. `cloudflare/_headers`: browsers keep vendor, fonts, ventures.css and ventures.js for a year (always bump `?v=` when those two change) and photos for a week. Files: `index.html` (css/js v=sp1), `cloudflare/_headers`, `vendor/`, `fonts/`, `media/mj/*-m.webp`.

## 2026-12-01 — Claude — Live Pulse on the home page; old topic box removed

Donovan (screenshot of the Pulse card and the blurred Money/Home/Bills/Planning box): "remove this, and bring the pulse page". Removed the Pulse link card and the old "atlas" box (its canvas, topic buttons and pop-out card) and their script in `ventures.js`, keeping the planner code. Added a "Dimau Ventures Pulse" section after Your financial tools with the live Pulse page shown in a rounded 16:9 frame (78% of screen height on phones) and an "Open full screen" button. Pulse had to allow this: donovandimau/dimau-pulse `frontend/_headers` now lists https://dimauventures.com and www in frame-ancestors (separate PR there). Files: `index.html`, `ventures.js`, `ventures.css` (v=pl1).

## 2026-12-01 — Claude — Phone fixes

Donovan: "do it" (phone check first). Checked the whole home page in a 390px phone frame. Fixed: brand name wrapped onto three lines (now one line, tagline hidden, smaller logo, Explore button kept on screen down to ~330px); grey scrollbar with arrows under the photo-card rail (hidden, swipe still works); globe pop-up ran off the right edge, was hard to read over the bright globe and had no close (on phones it is now a solid frosted bottom sheet, up to 80% of the screen, scrollable, with a 44px close button; top row figures sized to fit). Files: `index.html`, `ventures.css` (v=ph1).

## 2026-12-01 — Claude — Section under the globe: Midjourney backdrop

Donovan (screenshot of the heading box and planner under the globe): "Tidy this up and make it visually exciting, through midjourney". New full-bleed Midjourney backdrop `media/mj/below.webp` (his account): a glowing staircase of light rising out of a dark maze of floating paper bills towards a dawn city, a couple walking up it. Dark fade on the left and top/bottom so it blends into the globe and the page. Heading is no longer in a box: larger, "simple." in a sky-blue gradient, with three glass chips (Free to use, No sign-up, 100% in your browser) replacing the line under the planner. Planner is a stronger frosted glass card over the image. Phones: image behind with a darker wash. Files: `index.html`, `ventures.css` (v=gb1), `media/mj/below.webp`.

## 2026-12-01 — Claude — Globe pop-ups: Midjourney photos and checked facts

Donovan: "Put in more relevant information, and create images with midjourney." Each pop-up now opens with a photorealistic Midjourney photo header for its topic (his account; UK settings, mixed casts, no text) in `media/mj/pop/`: home, money, saving, energy, travel, bills, safety, health, paperwork, tech, work, family (economy topics reuse `media/mj/future.webp`). Under the live figures and chart, each topic shows one or two fact tiles, checked on 1 Dec 2026: stamp duty first-time buyer threshold £300,000 (GOV.UK); ISA allowance £20,000 for 2026/27 and State Pension age 66 to 67 between April 2026 and 2028 (GOV.UK); energy price cap £2,166 from 1 Jan 2027, up from £1,723 (Ofgem); £1.28bn payment fraud in 2025 across 4.06m cases and 66% of push-payment scams starting online (UK Finance Annual Fraud Report 2026); NHS 111; 31 Jan 2027 Self Assessment deadline; personal allowance £12,570 (HMRC); Junior ISA £9,000; 2% inflation target; £190 a year interest per £1,000 at 19% APR (simple maths); travel shows what £1,000 buys in dollars and euros from the live rate. Files: `index.html`, `ventures.css` (v=gp4), `media/mj/pop/`.

## 2026-12-01 — Claude — Globe pop-ups as glass mini-dashboards; footer link fix

Donovan: "I told you to make pop up boxes glassmorphic, with visual data, graphs and information on them." Each pop-up is now a 420px frosted glass dashboard: topic chip with a live dot, title, a row of three live figures (Bank Rate, inflation, £1 in dollars with change), a large area chart of the topic's main figure with grid, end point, low/high and source, then either a second large chart (for topics with two figures) or a gauge of inflation against the 2% target beside bars comparing Bank Rate with inflation, a plain line and the tool button. All figures live from Pulse. Also fixed: the pop-up's style name clashed with the footer "Dimau Group" link (class gp), which was being drawn as a glass box stuck over the top-left of the globe; the pop-up styles now target its own id. Files: `index.html`, `ventures.css` (v=gp3).

## 2026-12-01 — Claude — Globe pop-up fixes

Donovan (screenshot of a pop-up cut off by the bottom of the globe): "go and fix it all". The pop-up now sits on top of the whole page (fixed to the screen) and is kept fully inside the visible window, flipping above or left of the pointer when needed; it closes when the page scrolls and refreshes once the live figures arrive. Topics with no live figure (Safety, Health, Paperwork, Technology, Family and their labels) now get a short relevant line instead of an unrelated Bank of England notice. Under the globe, the heading card now sits level with the middle of the planner instead of leaving an empty gap. Checked the whole page on his screen. Files: `index.html`, `ventures.css` (v=gp2).

## 2026-12-01 — Claude — Nothing over the globe; pop-ups on hover

Donovan: "nothing should cover the globe. Pop up boxes with all the information only pop up when hovering over the all the data points labels on the globe". Replaces the glass cards entry below (same day, same PR). The globe now fills the top screen on its own. Hovering any globe label (tap on phones) opens a frosted glass pop-up beside the pointer with live UK figures from Dimau Ventures Pulse picked for that topic (Bank Rate line, inflation 12-month bars, £/$ and £/€, Brent oil, FTSE 100, gold), a one-line plain explanation and a button to the matching tool (My Debt Calculator, FHTB, the planner or Pulse). Labels are matched to topics by keywords; ones with no matching figure show the latest Bank of England headline. The pop-up scales with the page on wide screens. Heading and planner moved to their own section straight under the globe, as frosted glass cards on the same night sky. Also removed the "See all Dimau tools" link (Donovan). Files: `index.html`, `ventures.css` (v=gp1).

## 2026-12-01 — Claude — Glass cards with live data on the globe

Donovan: "it blocks the globe view. make it all glassmorphic pop up boxes with data, graphs and information on them" (sent four glass dashboard references). The top section is now three columns over the globe with the middle left clear: left, a frosted glass heading card and four live data cards (Bank Rate with line, UK inflation with 12-month bars, £1 in US dollars with change and line, FTSE 100 with change and area line); right, the planner as a compact frosted glass card (chart legend and the how-it-is-calculated box hidden on the globe) and a card with the latest Bank of England headline. Figures come live from Dimau Ventures Pulse (pulse.dimauventures.com/api/pulse, open to any site); if it cannot be reached the data cards simply do not show. Phones: heading, a clear globe gap, the data cards as a swipe row, then the planner. Files: `index.html`, `ventures.css` (v=gl1).

## 2026-12-01 — Claude — Globe is the top section, planner on it

Donovan (screenshot): "remove the top box header and move the contents on the globe box". The dark planner box at the top is gone as a separate section: the globe now draws behind the heading and planner in the top section (id gx), the planner panel is see-through frosted, and the separate globe section and its caption are removed. The heading and planner now scale up on very wide screens like the rest of the page, and the section grows to fit them. Files: `index.html`, `ventures.css` (v=gx3).

## 2026-12-01 — Claude — Globe section sized in step with the page

Donovan: "the globe is outsized". On very wide screens the page scales up by width; the globe section used a share of the window height instead, so it filled the screen. It is now 520 design pixels tall scaled with the page (at most two thirds of the window), and its caption scales with the page. Files: `index.html`, `ventures.css` (v=gx2).

## 2026-12-01 — Claude — Original data globe brought back

Donovan: "where are the original globe information database". The live 3D globe of life topics (Money, Home, Bills, Energy... with items like Council tax, Energy bills, Tax code) was removed on 25 Nov when the planner took over the top of the page (#33). Brought back unchanged (same labels and drawing code, taken from the version before #33) as its own section under the planner, with a "See it live in Pulse" button to pulse.dimauventures.com. Hooks renamed kx→gx so it does not clash with the planner section. Files: `index.html`, `ventures.css` (v=gx1).

## 2026-12-01 — Claude — Pulse linked from the home page

Donovan: "where is pulse". Dimau Ventures Pulse (pulse.dimauventures.com) was never linked from this site. Added it to the top menu, the footer, and as a card under "Your financial tools". File: `index.html`.

## 2026-12-01 — Claude — Midjourney photos, dimau-fintech.com layout

Donovan: "use midjourney to make beautiful images and also follow the template of dimau fintech site". Added the three photo sections the dimau-fintech.com home page uses, between the planner and "Your financial tools": a money section (photo + three tool links), three captioned photo panels ("Built for real life"; a swipe rail with the next card peeking under 768 px) and a full-width photo banner linking to /payments#products. Five photorealistic photos from his Midjourney account, UK settings with a mixed cast (Black, White, British Indian, Chinese British, Fijian British), no text: `media/mj/kitchen.webp`, `home.webp`, `commute.webp`, `paperwork.webp`, `future.webp`. Files: `index.html`, `ventures.css` (cache key v=mj1), `media/mj/`.

## 2026-11-27 — Codex, Ops task 1677

Carry the current debt balance, APR and payment into the full calculator with one click.

## 2026-11-27 — Codex, Ops task 1673

Moved the debt and deposit planners into the hero with presets, a live comparison chart, formula disclosure, local saving, compact tool cards and a printable PDF snapshot. Removed homepage analytics beacons. Chrome checks at 390 and 1440 pixels passed. The live FHTB receiver opened the selected property price and cash deposit. My Debt Calculator uses a downloadable restore file.

## 2026-11-27 — Ops preview home-page rule fixed (full address)

Fixes the home-page Ops preview rule added earlier today. Cloudflare applies _headers rules sorted by their text, not in file order, so the bare "/" rule ran before "/*": its detach removed nothing and the home page sent two Content-Security-Policy headers, the stricter of which still blocks the Ops frame (seen live). The rule now names the full address (https://<host>/), which sorts after every "/..." rule; checked on a throw-away Worker (bare "/" fails, "/a" and "https://<host>/" work). Original change: allows the Ops Room (https://ops.dimau-fintech.com) to show this app's entry page(s) in its preview frame, in the app's own headers: a rule for each entry page with the same Content-Security-Policy as the site-wide one plus the Ops address in frame-ancestors. Until now the shared dimau-link-rewrite Worker added it on the way out; that Worker ran on every request to most Dimau sites (about 170,000 a day against the account's 100,000 free limit) and took them down with error 1027 on 22 Nov 2026, so it is being retired.

## 2026-11-27 — Ops preview framing moved into this app

Allows the Ops Room (https://ops.dimau-fintech.com) to show this app's entry page(s) in its preview frame, in the app's own headers: a rule for each entry page with the same Content-Security-Policy as the site-wide one plus the Ops address in frame-ancestors. Until now the shared dimau-link-rewrite Worker added it on the way out; that Worker ran on every request to most Dimau sites (about 170,000 a day against the account's 100,000 free limit) and took them down with error 1027 on 22 Nov 2026, so it is being retired. Also: the usage comment in dimau-consistency.js names the current address.

## 2026-11-14 — TRACKER merge prevention

Added TRACKER.md merge=union while preserving other Git attributes. Git attribute resolution and a real concurrent-log merge pass. Application behavior is unchanged. Publication is tracked in this PR and Ops.

# TRACKER — Dimau Ventures Ltd (UK company site)

> **Every AI: read this whole file before you start any work on this project, and update it before you finish — in the same commit as your work.**
> Newest entries go at the TOP of each section. If something is listed under *In progress* or *Done*, do not redo it: carry it on, or check with Donovan.
> Work that applies to **every** project (shared rules, rollouts, new-project checklist) lives on the main board: `donovandimau/dimau-ops` → `ALL-PROJECTS.md`. Check it too, and tick this project off there when you apply a rollout here.

## Project
- Ops Room card: `platform-dimau-ventures`
- Code: https://github.com/donovandimau/dimau-ventures
- Live: https://dimauventures.com/

## Current state
- Homepage ring plays six narrated films. Use Hear narration to start audio.
- 2026-11-05 phone-footer branding: branded JPEG artwork is prepared and locally verified; normal checked publication evidence belongs to its scoped PR.
- 2026-11-05 photo revision: phone-preview photographs are prepared and locally verified; exact publication evidence belongs to the scoped PR.
- Status: Live — Live — company site serving as Stripe business website (80% complete)
- Next action: Verify the legal entity in Stripe and the business application in Starling. Keep the existing payout destination until a suitable business account is verified and the change is authorised.
- Blocker: none recorded

## In progress — claim a task here BEFORE you start it
| Started | AI | Task | Branch / PR |
|---|---|---|---|

## Do not change
- nothing recorded yet

## Last handover
- 2026-11-25 — Codex — Ops 1534. Interactive topic map and debt/deposit planner on the company homepage.
- 2026-11-07/08 — claude — Hero sphere washed out: the glowing dust was stacking into a white fog. Dust brightness per particle cut from 0.9 to 0.42, the white tint mixed into the dust removed, the background nebula glow cut to 0.07, and a light colour boost on the canvas (saturate 1.35, contrast 1.1). index.html only.
- 2026-11-08 — claude — Hero labels were unreadably small on large or zoomed-out screens (font size was capped). Labels now scale with screen width up to 1.35rem (items) and 1.7rem (category words); phone unchanged.
- 2026-11-08 — claude — Labels now sized to the sphere (vmin: items max(.7rem,1.35vmin), categories max(.8rem,1.9vmin)), so they stay readable at any screen size or browser zoom. sw.js: the front page is no longer precached (precache served a stale copy before the network-first page route ran, so returning visitors never saw releases); VERSION bumped to 2026-11-08-1.
- 2026-11-08 — claude — Very wide screens / zoomed-out browsers: header, hero title, video band, cards and footer now scale with the window (CSS zoom = width/1440, only above 1.1×) so the page keeps its normal proportions instead of a thin strip in the middle. Same script on index, about and payments. Normal screens and phones unchanged.
- 2026-11-08 — claude — Fix: on scaled (very wide) screens the header grew but the hero still only tucked 77px under it, leaving a white bar with invisible white header text. The hero now tucks under the real header height when scaled.
- 2026-11-07 — claude — Subscription & Bills Detox moved into My Debt Calculator as a free "Bills check" (mydebtcalculator.app/bills). /detox now redirects there permanently; detox.html removed; sitemap entry removed.
- 2026-11-01 — Deployment: Count visits on the Ops Room (Fiji Analytics tag, no cookies)
- Testing: not tested

## Done — newest first
- 2026-12-30 Codex | Recut six existing Dimau human scenes with tracked app screens from Ventures and FijiLearn. Illustrative composites including generated people, not customer testimonials. Matching posters, byte-identical original AAC narration and unchanged circular rotation. Local checks included a complete narrated loop at 390, 820 and 1440 pixels.
- 2026-12-30 Codex | Fixed the 22px important radius in ventures-front.css that overrode the circular homepage cards. Checked local layouts with both stylesheets.
- 2026-12-30 Codex | Corrected the rectangular Ventures film deck with opt-in circular masks, a moving arc, progress rim and captions below. Bumped precache and asset URLs. Local release checks passed.
- 2026-12-30 Codex | Verified GitHub locked all three hosted jobs before startup. Added scripts/check-release.mjs for offline checks, fixed versioned precache path matching, and tested stale cache and missing film failures. Hosted automation remains enabled and requires account recovery.
- 2026-12-30 Codex | Chrome returned ERR_INVALID_RESPONSE for stream.mp4 in the homepage stories. Re-encoded the opening clip as planner.mp4 (771201 bytes), retained the voice track, refreshed the script and service worker.
- 2026-12-30 Codex | Six 5.5-second Ventures films cut from existing motion assets with new English voiceover, pause and reduced motion. Local Chromium rotation and audio decoding verified at 390, 820 and 1440px.
- 2026-11-21 — Claude — **Defence pages hidden for now** (Donovan's request, 21 Nov). Footer link "Defence & public sector" removed from every page; `<meta name="robots" content="noindex, nofollow">` on defence.html, defence-demo.html and training-demo.html; the three entries removed from sitemap.xml; sw.js 2026-11-21-3. The pages still load at their addresses (the capability statement PDF links to /defence). To show them again when Donovan says so: revert this commit.
- 2026-11-21 — Claude — **Case studies + training demo** (same branch/PR as the defence page). `/defence` gains three short case studies (Forces Help to Buy calculator, FijiLearn, Fiji 3D Maps/Navigate: problem, what we built, what it means for a prime; no invented figures) and two more proof tiles (training demo, fijihistory.com). New `/training-demo` (training-demo.html, self-contained): familiarisation lesson for an invented "PG-5" generator, labelled as invented: learn six parts on a drawing, identify them unlabelled, order six start-up steps, score out of 12 (pass 10). Sitemap entry; sw.js 2026-11-21-2. Checks: full run scripted in the browser (6/6 identified, 6/6 ordered, 12/12 pass), no sideways scroll at 375px on both pages, tap areas enlarged for phones.
- 2026-11-21 — Claude — **Defence & public-sector pages** (Donovan asked, 21 Nov; branch claude/defence-page, PR awaiting his merge). New `/defence` (defence.html, built from the about page's layout): five subcontract service lines, live proof links, company details for supplier files, and a line saying unclassified/commercial work only until cyber certification and clearances are in place. It matches the checked capability statement (no "OFFICIAL-tier", no service-member claims). New `/defence-demo` (defence-demo.html, self-contained, no libraries): readiness dashboard for the fictional "Westmoor Training Area" on invented data, with a banner saying so, a seeded shaded-relief map with clickable sectors, a sector table, a 12-week bookings chart and a faults list. Footer link "Defence & public sector" added on index, about, payments, privacy and terms; both pages in sitemap.xml; sw.js VERSION 2026-11-21-1. Checks: local preview at desktop and 375px phone (no sideways scroll on either page), sector click filters faults, no console errors apart from Cloudflare analytics refusing localhost; `cf-static-assets.mjs --copy` includes both pages.
- 2026-11-18 — Claude — **Visit counter moved to Cloudflare** (branch claude/visit-counter-cloudflare). The Fiji Analytics tag now loads from `https://ops.dimau-fintech.com/api/visit` (the Cloudflare copy of Dimau Ops) instead of `https://dimau-ops.vercel.app/api/visit`, and the CSP script-src/connect-src allow ops.dimau-fintech.com, so visits keep being counted if the Vercel account closes. Checked before the switch: both hosts serve the same tracker script (same MD5) and a test hit to each lands in `public.site_visits`; the tag already sent its hits to ops.dimau-fintech.com. Files: `about.html`, `index.html`, `payments.html`, `privacy.html`, `terms.html`. frame-ancestors (Ops Room previews) left as they are. The Ops room was unreachable from this session, so this is not recorded there.
- 2026-11-18 — Claude — **Automatic Cloudflare builds** (Donovan approved "auto-builds", 18 Nov). Since 17 Nov dimauventures.com runs on the Cloudflare Worker `dimau-ventures`, uploaded once by hand, so merges stopped going live. Added `wrangler.jsonc` (assets from `dist/`, auto-trailing-slash, no main, no routes) and `scripts/cf-static-assets.mjs`, which copies only the public files into `dist/` (no dotfiles, `*.md`, docs, scripts) and writes `dist/_headers` (nosniff, Referrer-Policy, frame-ancestors CSP, HSTS, Permissions-Policy) and `dist/_redirects` (`/detox` → mydebtcalculator.app/bills, which 404s on live today) from vercel.json. Workers Builds is connected: build `node scripts/cf-static-assets.mjs --copy --out dist`, deploy `npx wrangler deploy`, branch main; first automatic deploy on merge. The `dimau-ventures.vercel.app` host redirect is Vercel only and is not carried over. Checks: `/`, `/about` and `/payments` are byte-identical to live (CRLF aside); `wrangler deploy --dry-run` reads 56 files. No `/api` needed. Ops room not reachable (no DIMAU_OPS_KEY).
- 2026-11-14 — Claude: Ops Room can now show this site's desktop/phone previews (vercel.json: removed X-Frame-Options DENY; frame-ancestors 'self' https://dimau-ops.vercel.app). Branch claude/allow-ops-preview, awaiting Donovan's merge.
- 2026-11-13 — Claude — **One install offer per page.** `dimau-pwa.js` no longer opens its own 25-second install dialog when the Dimau Install kit (`dimau-install.js`) is on the page — `DimauPwa.install()` hands over to `DimauInstall.install()` — so visitors no longer get two different install prompts. It also only reloads the page after the person presses Reload on the update bar; before, a new service worker taking over reloaded the page by itself mid-use. Same change in every app that carries this kit (see dimau-3d-studio TRACKER).
- 2026-11-12 — claude — /payments: Home-Buying Pack now shown as Free ("Free download", "Get it on its site") instead of £29, because Donovan made the pack free (price 0 in the money engine, free download live on fhtbcalculator.co.uk). sw.js 2026-11-12-4.
- 2026-11-12 — claude — Home hero: one plain sentence under the headline at Donovan's request: "Simple online tools to help you buy a home, clear debt and make sense of your numbers." index.html only; sw.js 2026-11-12-3.
- 2026-11-12 — claude — Coming soon products removed at Donovan's request: the five demo tiles on the home page (Life Admin, Bill Checker, Rainy Day Fund, Savings Finder, Trial Guard) and the same five cards on /payments. Home tiles are now the four real ones, laid out two by two. Their pictures and clips stay in /media for when the products ship. sw.js 2026-11-12-2.
- 2026-11-12 — claude — Google Search Console ownership file added (google5320e0908d75f29d.html, the same file used on the other Dimau sites). Sitemap and robots.txt were already in place. Still to do in Search Console itself (Donovan): add the property, verify, submit the sitemap, add the reporting service account as a user.
- 2026-11-12 — claude — Hero sphere: still-image fallback. If WebGL cannot start or the three.js library does not load, the page now draws a still of the sphere (2D canvas, same colours, no extra file) behind the live canvas instead of leaving the hero blank, and no longer throws "Error creating WebGL context". A 6-second safety timer draws it too; a late-starting live sphere covers it. index.html only; sw.js 2026-11-12-1.
- 2026-11-12 — claude — Privacy policy corrected to match what the visit counter really stores: one record per page view (page, time, device type, approximate country and town) with a daily-changing scrambled visitor code, no IP address, no cookies. It previously said visits were "kept only as totals". privacy.html only; on branch claude/privacy-visit-wording for Donovan's approval.
- 2026-11-10 — claude — Review fixes: new /privacy and /terms pages (linked in every footer, in sitemap); search and link-preview text now all say "Dimau Ventures Ltd – Keeping the future simple" (old "service personnel and the Pacific community" text gone); "From £29" removed from transition packs (no way to buy yet); duplicate "Brands" header link removed (Explore goes there); shared dimau-consistency.js now self-hosted with the footer logo pointing at /dimau-logo.png (same image) so it no longer fails when fijian-assistant-api does. sw.js 2026-11-10-1. Note: subs-detox product left off on purpose — Detox moved to mydebtcalculator.app/bills as a free check.
- 2026-11-07 — claude — Detox paywall on (Donovan approved £5.99): product row subs-detox active in dimau_products; free preview = totals + top 2 payments, rest blurred with Dimau Pay buy card (digital consent tick); on return from Stripe the page claims the session, marks the device paid (localStorage) and restores the results from sessionStorage. sw.js 2026-11-07-30.
- 2026-11-07 — claude — Three more demo products (Coming soon) on home tiles (now 3x3) and payments: Rainy Day Fund, Savings Finder, Trial Guard, with new Google/Kling visuals (Kling failed for rainyday/trialguard, stills used). sw.js 2026-11-07-29.
- 2026-11-07 — claude — New product: Subscription & Bills Detox at /detox (detox.html). CSV bank statement → repeating payments, yearly cost, price-rise flags, cancel links for ~55 UK brands, cancellation letter, save as PDF. Runs entirely in the browser (no upload, no bank login, no account). Free at launch; £5.99 unlock to be wired once a `subs-detox` product row exists in the money engine. From the 7 Nov research report (top pick).
- 2026-11-07 — claude — Home tiles: no Fiji apps on the UK site. Six tiles (3 across): Find your way→FHTB, Break through→mydebtcalculator.app, Make it visible→Dimau Visuals, Start fresh→transition packs, plus demo products Life Admin and Bill Checker marked Coming soon. New Kling/Google visuals (debt, visuals, transition, lifeadmin, bills) via dimau-content site-visuals. Payments page products matched (Nadi, FijiLearn, Galala removed). Hero globe: bigger, larger labels, overlapping item labels hidden. sw.js 2026-11-07-28.
- 2026-11-07 — claude — Sphere labels rewritten to what UK adults actually deal with (ONS OPN 2026 top issues: cost of living, NHS, economy, crime; life-admin surveys: bills, insurance renewals, utility calls, tax returns, returns, GP/dentist, quotes, subscriptions, scams). Removed visa rules, homework, rugby and other non-adult/non-UK items. sw.js 2026-11-07-27.
- 2026-11-07 — claude — /payments rebuilt in the home page style (same header, fonts, footer): full-bleed vortex film hero with four trust points, products as photo/video cards with category filters (built to take more platforms), 4-step timeline, refunds promise beside photo. Fiji-dollar pricing and Marketplace listings removed — UK page is pounds only. sw.js 2026-11-07-27.
- 2026-11-07 — claude — Every node on the hero sphere now carries a small glass label naming a real-life item (≈150: council tax, passwords, visa rules, cyclone alerts…); 14 category words stay large; labels fade on the far side. sw.js 2026-11-07-24.
- 2026-11-07 — claude — Full-width wordless video band between hero sphere and tiles: chaos of equations condensing into one stream of light into a person's mind (Kling, from Donovan's reference). sw.js 2026-11-07-23.
- 2026-11-07 — claude — Hero is now a live, draggable 3D knowledge sphere (Donovan's reference image): clustered coloured data dust, white ring nodes with neighbour links, hub threads with travelling light, life-topic labels that fade on the back side; three.js 0.170 + OrbitControls + bloom from jsDelivr. Portal video kept in /media. sw.js 2026-11-07-19.
- 2026-11-07 — claude — Visuals switched to futuristic conceptual metaphors (Donovan: conceptual, futuristic, fits anyone's problem): hero = person facing a portal of light in a storm of screens; tiles Find your way (maze→FHTB), See clearly (AR glasses→FijiLearn), Cross over (light bridge→Nadi kit), Untangle (one thread from a knot→Galala). sw.js 2026-11-07-18.
- 2026-11-07 — claude — All site visuals redone with real generated media (Google Gemini image + Kling 3.0 clips via dimau-content site-visuals job; Donovan approved paid tools): home hero is a full-screen video (phone-cropped version on mobile), four video solution tiles linking straight to products (home→FHTB, learn→FijiLearn, arrive→Nadi kit, money→Galala); About uses photo header + three before/after photo pairs. 3D globe/three.js and drawn SVG visuals removed. Media in /media. sw.js 2026-11-07-17.
- 2026-11-07 — claude — Donovan: no 'talk to us', visuals are the link to the products. Front page brand list replaced with three animated solution tiles linking straight to products (Your first home → FHTB, Learn anything → FijiLearn, Land with ease → Nadi kit). Contact section removed from About; header 'Contact' → 'Explore' on all pages; email stays in footer small print (and payments page, for Stripe). sw.js 2026-11-07-16.
- 2026-11-07 — claude — About page text replaced by three animated visual analogies (Tangled → Clear, Lost → Direct, Noise → Signal); intro paragraph removed; contact cut to "Talk to us." + email (Donovan: no product talk, visuals only). sw.js 2026-11-07-15.
- 2026-11-07 — claude — About page refocused on people (Donovan: people want solutions, not company facts): company information and group structure sections removed (details stay in footer small print); intro and What we do rewritten as Simple tools / Plain English / Straightforward. sw.js 2026-11-07-14.
- 2026-11-07 — claude — About page: dark 3D globe header (same scene as home), tighter spacing, glowing icons on What we do, section numbers removed, company info in a 2-column grid on phones. sw.js 2026-11-07-12.
- 2026-11-07 — claude — Hero globe: three rotating rings of flowing data text (vortex look from Donovan's references) replace two of the orbit rings; glow toned down. sw.js 2026-11-07-11.
- 2026-11-07 — claude — Hero visual upgraded to a full-screen live 3D scene (three.js 0.170 from jsDelivr, bloom): data-point globe, arcs with travelling light, orbit rings, space dust, pointer parallax; pauses off-screen; static frame for reduced motion. sw.js 2026-11-07-9.
- 2026-11-07 — claude — Front page cut to a visual + brands (Donovan): headline replaced with an original animated sky-blue orb/node-network canvas on dark navy (style from his two Pinterest references, not copied), title "Dimau Ventures Ltd — Keeping the future simple", compact brand grid, all company details in small print in the footer. What we do, group structure, company information and contact moved to new /about (about.html). sw.js 2026-11-07-8.
- 2026-11-07 — claude — Front page rewritten as a premium corporate page (Donovan: still looked cheap/made-up): editorial type, no cards/icons/badges, key-facts row, numbered sections (Brands as an editorial list linking to each brand's site, What we do, Group structure, Company information), large contact band. Glass/card styling dropped on this page only; /payments unchanged. sw.js 2026-11-07-6.
- 2026-11-07 — claude — Repositioned as a company page (Donovan: Dimau Ventures is the UK company under Dimau Group and does not sell; the products sell themselves). Front page: "The UK company of Dimau Group", brand tiles linking out to each brand's own site, Our brands (no prices), Our role, Company, partners/suppliers contact. Products with prices, how buying works, refunds and support moved unchanged to /payments (payments.html) because the site is the Stripe business website. sw.js 2026-11-07-4.
- 2026-11-07 — claude — Hero no longer reads as an FHTB-only site: FHTB phone mockup and floating notes replaced with a tile display of all six products; second button now "Ask which one fits"; stats band removed; "Built by a serving soldier" badge removed (Donovan's request); closing call to action no longer FHTB-led; body text darker and heavier for readability. Product, price, refund and company wording unchanged. sw.js 2026-11-07-3.
- 2026-11-07 — claude — Premium redesign: coded phone mockup in hero (FHTB example, floating notes, hidden on phones), stats band, illustrated product card headers, new "The UK home of Dimau Group" section (UK–Fiji map + three roles: UK sales and support, app publisher, UK partnerships), closing call to action. Stripe-reviewed wording unchanged. Shared .dimau-group-foot strip hidden here because the page footer carries the Dimau logo + Dimau Group. sw.js 2026-11-07-2.
- 2026-11-07 — claude — Rebuilt the homepage: sticky glass nav, hero with featured FHTB pack, icon product cards, numbered buying steps, split refunds/support, company facts grid with Companies House link, Dimau Group footer, Organization schema. All Stripe-reviewed wording (products, prices, refunds, company details) kept. sw.js bumped to 2026-11-07-1.
- 2026-11-06 — Codex — Added safe response headers (nosniff and strict-origin-when-cross-origin), preserving existing stronger policies, routing, caching and embedding. JSON and baseline JavaScript/CSS MIME checks pass; hosted checks and live readback belong to the scoped security PR.
- 2026-11-06 — Codex — Added valid UTF-8 XML sitemap and robots discovery for the verified public canonical pages; excludes account/API paths and keeps private data out of the URL list. XML parsing and source diff checks pass; hosted gates and production verification are recorded in the scoped PR.
- 2026-11-05 — Codex — Verified the [Companies House record](https://find-and-update.company-information.service.gov.uk/company/17555886) and added company number 17555886 to the website footer and company section. Updated the service worker revision so returning visitors receive the revised page. Publication is verified separately through the deployment.
- 2026-11-05 — Codex — Added the genuine Dimau D logo and “Dimau Group” inside each phone-screen white footer in the existing photorealistic link preview. Retained photographs, UI labels/values, demo qualifiers, exterior copy and public image URLs. All replacement JPEGs decode at 1200 × 630 and pass individual visual review; exact prompts and hashes are in `docs/phone-preview-branding-20261105.md`.
- 2026-11-05 — Codex — Replaced the existing phone-preview artwork with app-specific photorealistic imagery. Preserved exterior brand/copy, meaningful screen figures, sample/demo labels, existing asset URLs and all application code. JPEG decoding and 1200 × 630 dimensions pass; exact generation prompts and image hashes are in `docs/phone-preview-photography-20261105.md`. This records completed image preparation, not a production receipt.
- 2026-11-04 — Codex — Completed scoped public preview metadata correction. Completed canonical and matching X preview details while retaining the original app-specific 1200 by 630 artwork and all page body bytes. Source whitespace checks pass; host gates and exact hosted evidence follow on this revision’s PR.
- 2026-11-01 — claude — Count visits on the Ops Room (Fiji Analytics tag, no cookies) — 1 file(s) on main: index.html
- 2026-11-01 — claude — Proper 1200x630 link-preview picture (was the 160px logo, blurry when shared) — 2 file(s) on main: og-dimau-ventures.jpg, index.html
- 2026-11-01 — claude — Load the shared Dimau consistency standard (44px header controls, title cap, Dimau Group footer)  Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com> Claude-Session: https://claude.ai/code/session
- 2026-11-01 — claude — Automatically merged revision #2 after technical checks
- 2026-10-31 — claude — Opened pull request #2: Dimau PWA kit: install prompt, update bar, bottom sheet, date picker
- 2026-10-31 — claude — Load Dimau PWA kit (1 replacement(s) in index.html on feature/pwa-kit)
- 2026-10-31 — claude — Add Dimau PWA kit (install prompt, update bar, bottom sheet, date picker)  Co-Authored-By: Claude Fable 5.1 <noreply@anthropic.com> Claude-Session: https://claude.ai/code/session_014dUrto2KoCAsc4GVA1W
- 2026-10-30 — claude — Closed pull request #1 without merging: Applied directly to main; this repo has no preview reporting for the merge gate.
- 2026-10-30 — claude — Redirect the vercel.app address to dimauventures.com (vercel.json on main)
- 2026-10-30 — claude — Trigger preview build (vercel.json on claude/redirect-to-domain)
- 2026-10-30 — claude — Opened pull request #1: Redirect the vercel.app address to dimauventures.com
- 2026-10-30 — claude — Redirect the vercel.app address to dimauventures.com (vercel.json on claude/redirect-to-domain)

_Seeded 2026-11-02 from the Ops Room. From here on, this file is the record for this project._

- 2026-12-01 — Claude — **Photos move and grow; boxes light up on hover** (Ops task 1749; Donovan: "Every image is to animate and expand, and all content is to light up when you hover over them", then "Merge, then roll out"). Shared Dimau glow kit added unchanged from Dimau-Fintech PR 865: `dimau-glow.js` + `dimau-glow.css`, loaded in about.html, defence.html, index.html, payments.html, privacy.html, terms.html. Content photos drift, grow and brighten on hover and open full size in a frosted-glass box on click or tap; photo cards get a moving picture; cards, panels and tiles light up with a sky-blue glow on hover or keyboard focus. Logos, header, nav, maps and canvases are left alone; `data-no-glow` opts anything out; reduced motion keeps the glow only. Checks: no repo tests cover the page head or build.

- 2026-12-02 — Claude — **Glass pop-ups** (Ops task 1783; Donovan: "apply glassmorphism to popup boxes", then "now add the glass pop-ups"). Shared Dimau glow kit updated (same bytes in every app): any pop-up box with a solid background (dialogs, modals, popovers, tooltips, menus, drawers, sheets, toasts, and the shared Dimau sign-in box) keeps its own colour but turns see-through over a blur of the page, with a light edge. Boxes already see-through and full-screen layers are left alone; `data-no-glass` opts out; reduced transparency turns it off. Page tags now ask for `?v=20261202` so the new files load. Checks: no repo tests cover the page head or build.

- 2026-12-03 — Claude — **Installed app looks for new versions when reopened** (Ops task 1946; Donovan: "Yes, fix them"). `dimau-pwa.js` calls `reg.update()` when the app returns to the screen (online, at most every 15 min) and its Reload button always reloads; Workbox `sw.js` VERSION bumped so phones get the new kit, and the home page taken out of PRECACHE where it was served stale. Files: dimau-pwa.js sw.js. Checks: no repo tests reference the kit or service worker.

- 2026-12-05 — Claude — **Installed apps report their version; VERSION check** (Ops task 2049; Donovan: "Yes, do 1 and 2"). `dimau-pwa.js` sends `app_version` once a day per phone (props: sw cache names, installed, kit) through the Dimau beacon when the page has it. Workbox apps: `scripts/check-sw-version.mjs` + `.github/workflows/sw-version.yml` fail a PR that changes a precached file without changing `VERSION`; VERSION bumped here so phones get the new kit. Files: dimau-pwa.js sw.js scripts/check-sw-version.mjs .github/workflows/sw-version.yml. Checks: no repo tests reference the kit or service worker.

- 2026-12-05 — Claude — **VERSION check on direct pushes** (Ops task 2105; Donovan: "make the sw-version check report on direct pushes too"). `.github/workflows/sw-version.yml` also runs on pushes to main, compared with the commit before the push; a push that changes a precached file without a new `VERSION` shows a red mark. Blocks nothing.

- 2026-12-06 — Claude — **Browser caching for scripts, styles, pictures and fonts** (Ops task 2145; fleet speed and metadata sweep). `cloudflare/_headers`: `/*.js` and `/*.css` kept an hour, pictures and fonts a day (both refresh in the background); the existing year-long `/vendor/*`, `/fonts/*`, `/ventures.*` and logo rules now start with `! Cache-Control` so they replace the new defaults instead of joining them; `/sw.js` and `/ops-build.json` stay `no-cache`. Manifest link not added: the repo has no manifest file and adding one would switch on the PWA kit's install pop-up on the company site (logo is only 160 px). Files: cloudflare/_headers TRACKER.md.

- 2026-12-06 — Claude — **Installed apps report their exact version** (Ops task 2249; Donovan: "Yes, do it"). The service worker answers `GET_VERSION` with its own version name; `dimau-pwa.js` sends it as `v` in the daily `app_version` report (2 s timeout; names over 80 characters become start~checksum~end). Files: dimau-pwa.js sw.js. Checks: kit/service-worker tests (1 files): 0 pass, 1 fail (base: 1 fail).

- 2026-12-06 — Claude — **Accurate group wording** (Ops task 2288; red-team finding 7, owner-approved red team of 6 Dec). Companies House shows Donovan as the person with significant control and no group owner, so every footer now says "Dimau Ventures Ltd, under common ownership with Dimau Group" (was "part of Dimau Group"), the /trust company row says the same, the /payments description says "Under common ownership with Dimau Group" (was "The UK home of Dimau Group"), and the Organization schema no longer names Dimau Group as `parentOrganization`. `scripts/check-trust.mjs` now fails if any page brings the old wording or the schema parent back. sw.js VERSION 2026-12-06-common-ownership. Files: about.html defence.html index.html payments.html privacy.html terms.html trust.html sw.js scripts/check-trust.mjs TRACKER.md.

- 2026-12-12 — Bot merges now start the PR checks (12 Dec 2026, Claude, Ops task 2560). `keep-prs-mergeable` pushes with GITHUB_TOKEN, and GitHub holds the pull_request runs that push starts, so checks never ran on the bot's merge commits. The bot now starts each check workflow carrying the `# keep-prs-mergeable: run-after-bot-merge` line (plus `workflow_dispatch`) on the branch, and posts its result on the PR as `<workflow> (after bot merge)`. Opted in: trust-check.yml. Same fix as myfiji PRs 285 and 288.


## 12 December 2026 · Codex · Ops 2611 · Dimau Ventures design review

The UK planner now opens with a scaled comparison of the actual debt or deposit trajectories. Both the chosen date and endpoint marker follow the existing calculator. Presets, slider logic, handoff and guidance are unchanged.

12 December 2026 · Visual follow-up · Compare the two target dates on a live timeline. Checked with trust and syntax checks plus three Chrome widths with mode switches, sliders, deposit link and print view.


## 13 December 2026 · Codex · Ops 2695 · Dimau Ventures design review

Use photographic chapter controls to find terms, refund steps and data rights.

- 2026-12-14 — Claude — **Discover deck v2 (shared dimau-deck.js)** (Ops task 2916; Donovan: rollout + "merge when green"). `dimau-deck.js` replaced byte-for-byte with v2 from myfiji PR 307 (82ff46c): photos follow the finger while dragging, words on the front photo only, 78vw cards on phones (was 64vw), optional `badge`/`cta` pills and `opt.pageKeys`; same `DimauDeck.mount` API. Other files: index.html, sw.js. Checks: no repo tests mention the deck.

- 2026-12-14 — Claude — **Discover deck v2: review fixes** (Ops task 2963; Donovan: rollout + "merge when green"). `dimau-deck.js` replaced with v2 from myfiji PR 307 (82ff46c) plus the review fixes from the rollout (no flick after a hold, second finger ignored, empty deck safe, 3-4 photos fade instead of jumping, one photo or a hover after an outside release no longer drags, a second finger lifting no longer ends the drag; blob bd0152b): photos follow the finger while dragging, words on the front photo only, 78vw cards on phones (was 64vw), optional `badge`/`cta` pills and `opt.pageKeys`; same `DimauDeck.mount` API. Other files: index.html, sw.js. Checks: no repo tests mention the deck.

- 2026-12-14 - Claude - **Discover deck v2.1 (shared dimau-deck.js)** (Ops task 3025; Donovan: rollout + "merge when green"). dimau-deck.js -> v2.1 (blob e1c1df3, was bd0152b): an empty item list leaves the box alone; one shared page-wide arrow-key listener moves the deck nearest the middle of the screen; reduced motion also stops the shade fade. Same `DimauDeck.mount` API. Other files: index.html, sw.js. Service-worker cache version bumped in sw.js because it precaches the deck. Checks: no repo tests mention the deck.

- 2026-12-14 - Claude - **Discover deck v2.2: dark glass arrows** (Ops task 3098; Donovan: "Yes, all 42"). dimau-deck.js -> v2.2 (blob 894458f, was e1c1df3): the side arrows are dark glass (rgba(12,16,22,.55), thin light border, blur) instead of white circles, a little darker on hover or focus. Nothing else changes; same `DimauDeck.mount` API. Other files: index.html, sw.js. Service-worker cache version bumped in sw.js because it precaches the deck. Checks: no repo tests mention the deck.
- 2026-12-14 - Claude - **Discover deck v2.2: dark glass arrows** (Ops task 3098; Donovan: "Yes, all 42"). dimau-deck.js -> v2.2 (blob 894458f, was e1c1df3): the side arrows are dark glass (rgba(12,16,22,.55), thin light border, blur) instead of white circles, a little darker on hover or focus. Nothing else changes; same `DimauDeck.mount` API. Other files: index.html, sw.js. Service-worker cache version bumped in sw.js because it precaches the deck. Checks: no repo tests mention the deck.

- 2026-12-14 - Claude - **Discover deck v2.3: safer arrow keys** (Ops task 3135; Donovan: deck rollout, "merge when green"). dimau-deck.js -> v2.3 (blob cd61d17, was 894458f): same dark glass arrows and CSS; arrow keys are left alone inside sideways-scrolling areas, while a pop-up is open, and with Alt/Ctrl/Cmd held (Alt+Left is the browser's Back); a key pressed mid-drag is ignored; a deck whose dots have focus gets the keys; a one-photo deck hides its arrows and dots and takes no keys; decks taken off the page drop out of the page-key list. Same `DimauDeck.mount` API. Other files: index.html, sw.js. Checks: no repo tests mention the deck.
- 2026-12-21 - Claude - **Shared Dimau app switcher in the header** (owner: "put the switcher in every app"). `<dimau-app-switcher>` from cdn.dimau-fintech.com; that address added to `script-src` and `connect-src`. Checks: Repo has no unit tests; its trust check and icon check both pass. New files shown inside the live site: 10 pages (home, services, about, trust, payments, privacy, terms, defence and both calculators) at 375 and 1280 px, home also at 320; button visible and clickable, 19 apps listed. Calculator pages rebuilt with scripts/build-calc-pages.py.

- 2026-12-21 - Claude - **Fix the unreadable header on the inner pages**. The company name and menu were white on a white header on Services, About, Payments, Defence and both calculators, because sections added above the dark hero left the see-through header on a white page. Those pages now use the same dark header as the home page. The app switcher is white on it. Checks: Six pages checked in Chrome at 375 and 1280 px, at the top and scrolled: readable, no sideways scroll. Icon, service worker and trust checks pass. Calculator pages rebuilt from index.html.

## 30 December 2026 · Codex · Ops 3934 · Keep keyboard focus on the story ring

Claimed for the saved revision. Reproduced the second arrow failing on both phone and desktop. Preserve the newer circular card layout.
Reconciled the previous keyboard and page-load fixes with the current circular layout. The active photo now carries its title and caption. Four successive arrow presses, focus tracking, swipe, caption placement and page width passed in Chrome at 320, 390, 768, 939, 940 and 1440 px. Local load shifts ranged from 0.004 to 0.073. Hosted checks and publication remain outstanding.
