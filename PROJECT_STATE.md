# LBH Hydrogen — Project State (bootstrap for new sessions)
_Last updated: 2026-07-18_

## What this is
Shopify Hydrogen rebuild of LAURELBATHHOUSE.com ("LBH NEW TEST SITE" storefront), A/B testing against the live 6%-CVR site. 99% mobile. Fragrance-first; wash/deo/cream upsell. App lives in `lbh-hydrogen/` in this folder.

## Current state (all shipped + deployed)
- Fragrance world PDPs: cinematic 3-act template, all 10 scents populated from explore.laurelbathhouse.com (worldMeta in `app/lib/scent-stories.js`)
- Body wash "lab notebook" PDP: `app/components/lbh/WashPdp.tsx` + `app/lib/wash-config.js`
- Deodorant "precision instrument" PDP: `DeoPdp.tsx` + `deo-config.js` (Geist Mono accents — deo only)
- Body cream "The Drench" PDP: `CreamPdp.tsx` + `cream-config.js`
- /bundles folder system + BUNDLE15/25/40 discount codes (builder-gated; automatics deactivated). Tiers: 15% @2+, 25% @4+, 40% @6+. Config: `app/lib/bundle-config.js`
- Global typography: Instrument Serif (all headings) + Inter 300/400/500/600 (UI/body). Geist Mono = deo-only exception
- Alt-text media slots on fragrance PDPs (see MEDIA_TAGS.md): metafield → alt-tag → worldMeta fallback
- Latest preview: https://01kxvyd9zjz3br3ycvcyxsv9s5-c63a3421ebd16cb5625f.myshopify.dev (previews are Shopify-SSO gated) — 2026-07-18 FINAL: samplers block = "Meet The Discovery." + Best Sellers kit (`fine-fragrance-discovery-set-pre-order`), cats header padding restored (stray zero-rule removed), + all earlier passes. SOURCE BACKUP: `BACKUPS/lbh-hydrogen-src-2026-07-18.tar.gz` (737KB, in the project folder). Note: a partial `.git` dir in lbh-hydrogen/ is leftover from a failed git init (mount blocks git) — safe to delete manually; recommend GitHub + Shopify GitHub integration for real source control (fragrance/plain buycard, wash, deo, cream — cream verified live) + wash sticky/eyebrow/stars spacing. Older: wash PDP pass (green centered ATCs, Shop Pay, count-up proof stats, gif native size, "Body Wash FAQ" heading) + quick-add Money as="span" fix sitewide (pills one-line everywhere). Older: deo buy polish, legacy tag-filter redirect (`collections.$handle.$.tsx`, 301 → bare collection; fixes menu "Fine Fragrance" 404) + collection cards show flagship max-variant price w/ discount + quick-add matches displayed variant. Older: fragrance ATC centered, interstitial 75svh, gs-ladder separator, cats gutter, wash/cream gutter fix (skeleton main-margin now countered on ALL routes: .wpdp/.home/route-plain/collections/.deo/.wash/.cream) + e-Mochi deo 2-pack published/verified. Older: **DEO PDP pass** (full-bleed gutter fix, green ATCs matching fragrance, routine ladder removed, gif native-size, diagram callouts stagger-reveal, collection header spacing). Older: rail peek REMOVED per David (tried + reverted same day); retains overflow/layout fixes (marquee clip, cats shead stack, double-margin removal, .home overflow-x clip guardrail). Older: **HOMEPAGE v4 + polish rounds 2-3** (chip removed, "Countdown to August" capture label, Pulse kicker "A unique floral with a concord grape twist.", ritual trio = EDP+wash+deo w/ correct type labels, one-line total, rail/cats/samplers spacing). Older: **HOMEPAGE v4 + 11-note polish** (.home full-bleed gutter fix, hero = full-screen Pulse campaign image + scrim, capture simplified "Get on the list now!"/"Add me", press marquee, Explore The House retitle + per-category CTAs, samplers scaled up, ritual product-type icons, section rhythm loosened). Older note: **HOMEPAGE v4 SHIPPED** (Pulse launch hero + Klaviyo waitlist capture, values banner w/ David's claims verbatim, "Now trending at the House.", Explore The House 4-grid, "One world head to toe" ritual w/ live math, "Says who?" reviews, sticky mini-shop; trust strip/brand-edu/worlds/claims-marquee/duo REMOVED — brand-edu content → About Us BUILD-5). Verified live. PENDING from David: Pulse Klaviyo waitlist list ID + explore URL (both in `PULSE_LAUNCH`, app/lib/home-config.js), footer BUILD-6

## Template isolation rule (NEVER violate)
PDP templates switch on `productCategory()` in `app/lib/category-education.js`:
fragrance → world PDP (in `app/routes/products.$handle.tsx`) · bodyWash → WashPdp · deodorant → DeoPdp · bodyCream → CreamPdp · else PlainPdp.
A change to one category must not touch the others. Regression-check fragrance + wash + deo + cream + /bundles + home before every deploy.

## Build roadmap (tasks #29–36)
Done: deo, cream, bundling. Next: BUILD-4 Education pages → 5 About Us → 6 Footer → 7 Slide-out cart → 8 Homepage (last).

## LOCKED RULES
- No hardcoded rendered prices — all via <Money>/live Storefront data (FREE_SHIPPING_THRESHOLD const OK). Subscription % only from live Seal selling plans.
- "Samplers" never "samples". Klaviyo reviews only (no fake counts). David's scent-story copy VERBATIM. No fake urgency/invented numbers.
- Truth layer: "30-day returns" · "Free US shipping over $29" · "40,000+ happy customers" · "Hand-filled in Los Angeles" · "Ships in less than 8 hours"
- Excluded claims: "No PEGs"/"No Silicones" on cream (contradict INCI), "10000% better" in claims zones, "2409 Reviews", "Only 100 in the first drop" (unconfirmed)

## Sandbox / build / deploy (for Claude)
- Bash mount: `/sessions/<session>/mnt/LBH WEBSITE NEW/lbh-hydrogen`; build copy at `/tmp/hydro/lbh` (recreate by copying app/ + `npm i` resume-loop if /tmp was wiped — npm cache persists)
- Sync after edits: `cp -r "<mount>/app/." /tmp/hydro/lbh/app/`
- Verify loop: `npx tsc --noEmit` (0) → `npx shopify hydrogen build` (0; plain vite build strips CSS — never use)
- Deploy (token in Shopify admin → Hydrogen storefront settings; the working token is in prior session history and David can re-share or rotate):
  `cd /tmp/hydro/lbh && rm -f h2_deploy_log.json && export CI=1 SHOPIFY_HYDROGEN_DEPLOYMENT_TOKEN='<token>' && timeout 42 npx shopify hydrogen deploy --preview --no-verify -f --build-command "true" --json-output; cat h2_deploy_log.json` (retry on exit 143/124)
- Sandbox quirks: every bash call independent; background procs die; cap commands at `timeout 40`; /tmp wiped between days
- scent-stories.js edits: NEVER anchor on first occurrence of a handle (handles repeat in crossSell arrays) — anchor on unique eraTag strings; node-import the module after every edit
- Explore pages render via web_fetch; image URL extraction via Chrome MCP; framerusercontent.com downloads (curl) allowed for visual verification only — always view images (Read) before wiring

## Shopify facts
- Admin MCP + Framer MCP + Chrome MCP connected. Publication/channel: 306637373749
- Seal Subscriptions: "Soap-scribe & Save" group (16% monthly / 12% 2-months) on natural-body-wash, cuffed, nudie ONLY. No plans on deo or cream yet — sub cards appear automatically when David adds them
- Klaviyo company SFF72y; Ulta list WugYBG; onsite script in root.tsx; metafields namespace `lbh` + `lbh_dimensions` (admin values always override code)

## Open admin items (David)
- Hayyy inventory: EDP at −1 (sold out → Notify state), "Boots The House Down" at −1 w/ DENY (unsellable → ritual falls back to Samplers), candle + mini at 0. Fix Boots' inventory (or enable continue-selling) and it auto-appears in the Hayyy ritual + gift-shop — the S&D curation (Boots + candle) and code ordering are already in place.
- Back-in-stock: "Notify Me When Available" now captures GLOBALLY via Klaviyo BIS (variant-level) — fragrance MainAtc, wash/deo/cream ATCs, collection/home cards (shared `NotifyMe` component). If the store's BIS app is NOT Klaviyo, tell Claude which app so it can be re-wired.
- **CHANNEL OF RECORD CORRECTED (2026-07-18): the site's publication is "LBH NEW TEST SITE" `gid://shopify/Publication/313336627509`** — NOT "LBH Hydrogen Wave 1" (306637373749) as previously recorded. Scoping is working correctly; the dupes render because they're PUBLISHED to the site's channel. Its catalog = the curated 62 + 12 extras (9 legacy dupes + Pulse/Hayyy-Mini unlisted + E-Mochi Bundle). **DAVID (2 min, admin — Claude's unpublish mutation is safety-blocked): Products → select these 9 → ⋯ → "Unpublish from sales channels" → LBH NEW TEST SITE:** Fine Fragrance Discovery Set (3 NEW SCENTS) · Cannoli Eau de Parfum (`eau-de-parfum-preorder-1`) · Apres Ski Eau de Parfum (`-preorder`) · Cuffed Eau de Parfum (`-restock`) · Not Vanilla Eau de Parfum (`not-vanilla`) · E-Mochi Eau de Parfum (`e-mochi-eau-de-parfum`) · Apres Ski Eau de Parfum (Restock) · E-Mochi Eau de Parfum (New) · Banana Hammock (Restock). Dupes then vanish sitewide, no collection pruning needed. Live Online Store unaffected. Future publishes (e.g. Cannoli deo packs) must target 313336627509.
- Create Cannoli deo pack products (handles `2-pack-cannoli-deo` / `3-pack-cannoli-deo` — pre-wired in deo-config, tiles appear automatically once created + published to the channel). Same for `3-pack-e-mochi-deo` if wanted. (e-Mochi 2-pack was published to the channel by Claude 2026-07-18.) If "Cannoli Bundle" (`cannoli-bundle`) is meant to be the Cannoli pack, say so and it gets wired instead.
- Pulse launch: supply Klaviyo "Pulse Waitlist" list ID + explore PDP URL (`PULSE_LAUNCH` in app/lib/home-config.js); put wash+deo into the `homepage-cross-sell` collection; publish Banana Hammock EDP to the fragrance collection/channel so live-No.1 ranking sees it
- Attach Seal plans to deo + cream products (and Araki 40 wash); bump to 20% if desired
- Restock: Mourning Wood deo + packs, Deo Discovery Pack, In The Buff cream, Araki 40 wash items
- Review the two live "2/3 Pack Body Cream Launch" BXGY discounts (won't stack with bundle codes, but redundant?)
- Publish 3-pack-discovery-pack + launch-special-araki-40 if wanted as bundle folders
- Publish an Araki 40 EDP + Banana Hammock wash to the channel if their duo cards should appear
- Media tagging per MEDIA_TAGS.md; rotate the deployment token when iteration slows
