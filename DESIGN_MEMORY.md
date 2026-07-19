# LBH DESIGN MEMORY
**The living source of truth for all Laurel Bath House design work. Read before every task. Update after every correction or approval.**
Last updated: 2026-07-17 (initial audit)

---

## 1. Global Brand Aesthetic

LBH should feel: **editorial · sensual · cheeky · premium · distinct · nostalgic · culturally specific**.
Luxury comes from typography, restraint, composition, imagery, texture, and confidence — never decorative clutter.
Taste benchmark: Aesop-level discipline. Comp brands: Phlur, Snif, Noyz (custom builds, brand-first).

Must NOT feel: generic Shopify theme · sterile/corporate · conventional clean-beauty · overly minimal · overly literal · gimmicky · cheap/novelty.

Core brand devices (from 8-persona audit — see memory `lbh-brand-selling-principles`):
- Title-card signature: place + year "film frame" framing
- Discipline = luxury: one truth layer per section
- lore.world devices, story compression, voice split (humor lives in product names, UI stays clean and confident)
- Collector continuity across scents

## 2. Typography

**Current directive (2026-07-17, David — supersedes older Geist system):**
- **Instrument Serif** — headlines and display type (italic is the house style)
- **Inter Medium** — labels, controls, navigation, important info
- **Inter Light** — descriptions, secondary copy, quieter info

No other fonts. Never introduce random fonts.

⚠️ **Migration note:** Legacy files (v1 site, LBH-DESIGN-BRIEF.md, deodorant + bodywash wireframes) use **Geist / Geist Mono** as the UI font. `bodycream-pdp-wireframe.html` (newest) already uses Inter. When touching a legacy file for any reason, do not mass-migrate fonts unless asked — but new work uses Inter. [Unconfirmed: whether Geist Mono spec-lines survive the Inter migration — medium confidence they become Inter or stay mono; ask when relevant.]

Established treatments (from v1/brief — carry forward unless overruled):
- Fluid type scale via `clamp()` (`--text-xs` … `--text-3xl`), never fixed px jumps
- Eyebrow pattern: short all-caps label, ~10–11px, letter-spacing .18–.3em, above nearly every section heading
- Subheads mix roman + italic serif: `Trending <em>now.</em>`
- Scent notes separated by middle dot: `Mochi Rice · White Tea · Sandalwood`
- CTAs all-caps, letter-spaced, with arrow: `SHOP NOW →`

## 3. Color & Tokens

```
--lbh-ink #2a2418 · --lbh-cream #f5ecdc · --lbh-cream-deep #ede0c8
--lbh-pink-deep #e08a99 · --lbh-sage-deep #6f8466 · --lbh-paper #faf6ef
gold accent #e8c98a (wireframes) · muted text rgba(42,36,24,.55)
```
Spacing/radius/shadow tokens live in LBH-DESIGN-BRIEF.md §3. Collections may shift color behavior (see §7) but the ink/cream base is global.

## 4. Layout & Composition

- **Mobile-first is non-negotiable**: ~90–99% of traffic is mobile. Design at ~390px, desktop via `min-width` queries only. Mobile is its own design system, not compressed desktop.
- Avoid defaults: centered layouts, perfect symmetry, repetitive section structures, generic card grids, equal spacing everywhere.
- Every section must have one clear job (v1 homepage's 11-section logic: announce → orient → discover → de-risk → earn trust → upsell → close → capture).
- Full-bleed editorial moments are earned — used to spotlight the hero product, not everywhere.
- Touch targets ≥ 44px. Safe-area insets on sticky elements. `aspect-ratio` on media panels to prevent layout shift.
- [Unconfirmed — medium confidence: David's "avoid centered/symmetrical" preference implies asymmetric editorial grids as the default; validate on next layout approval.]

## 5. PDP Conversion Rules

Data-driven (Shopify, May 2026 — see BRAND_LEARNINGS.md):
- 6% CVR baseline; **cart-add rate (8.4%) is the leak** — purchase info must never be buried
- AOV $62.70 → body wash ($32) + deodorant ($28) drive volume; fragrance-first with body wash/deo upsell
- Bestsellers: **Cannoli #1** (5× Mourning Wood), E-Mochi #2, Après Ski #3. Never hero Mourning Wood by default.
- Social proof (stars + order count) above the fold on mobile.

Purchase panel stack (from brief, still standing): title → meta/specline → reviews → variant/pack picker → buy options (single → subscribe 15% → Build Your House 3-pack highlighted "BEST VALUE") → ATC → trust row. Sticky ATC on mobile (<940px), hidden when main ATC in view.

Bundling layers: Discovery Set $25 (+$20 credit) · Subscribe & Save 15% · Build Your House 3-pack save 24% (configurator link, not inline dropdown) · cross-category ritual bundle. Always show savings math explicitly (~~$270~~ $216 — save $54).

Wireframes before build (standing directive). Current wireframes: `deodorant-pdp-wireframe.html`, `bodywash-pdp-wireframe.html`, `bodycream-pdp-wireframe.html` (390px phone frame + annotation rail format — keep this presentation format for wireframe reviews).

## 6. Component Rules

| Component | Current state |
|---|---|
| Announcement bar | Dark ink bar, all-caps letter-spaced; marquee on mobile OK |
| Nav | Hamburger + full-screen overlay <880px; desktop links above |
| PDP hero/title | Instrument Serif italic, large (h1 ~40px on mobile wireframes) |
| Variant/scent picker | Circular swatches w/ serif italic labels; selected = pink ring |
| Pack picker | Bordered tiles, selected = ink border + cream fill |
| Buy options | Bordered cards, selected = ink border + cream bg; savings pill in pink |
| ATC | Fragrance PDP: **#19D25F green fill, white text** (David 2026-07-18, matched to live site; buycard bar + buy-final + sticky). Other categories: ink block, cream text |
| Chips/badges | Pill (radius 99px) currently — see ⚠️ below |
| Cross-sell (“duo”) | Compact horizontal row: thumb + copy + pill add button |
| Dark sections | Ink bg, cream text, “ledger” stat rows |
| Product cards | 4/5 art panel, per-scent gradient fallback; **quick-add SHIPPED 2026-07-18** (first variant, opens cart drawer; renders only when the query supplies variants) + savings sticker & strike from compareAtPriceRange |
| Cart drawer | Slide-in, full-width mobile / 380px desktop, tier-discount + free-ship bar |

⚠️ **Tension to resolve:** David's standing instruction lists "too many rounded cards / excessive pill-shaped UI" as a rejected pattern, but v1 + current wireframes use pill CTAs and rounded cards throughout. Rule: pills/rounding are not the default language — use square or minimally softened geometry unless rounding serves a clear function. Don't retrofit old files unprompted; apply to new work and flag when touching old components.

## 7. Collection-Specific Rules

Roster: Nudie · E-Mochi · Banana Hammock · Mourning Wood · Rocket Man · Après Ski · Cannoli · Cuffed · Not Vanilla · Hayyy · Pulse · Contact Sports (+ future).
Each scent = a "world" (scent-worlds concept, wireframe concept C). Per-scent gradient mapping exists in LBH-DESIGN-BRIEF §7.

Per-collection tone/motif entries: **none confirmed yet** — populate as David gives collection-level feedback. Known: avoid overly literal directions in all collections; each can feel different but must still read as LBH.
- Not Vanilla: reference imagery gathered in `tmp-nv/`, `tmp-nv2/` (bottle renders, campaign frames) — active development.

## 8. Rejected Patterns (add on 2nd repeat offense)

Standing list from David: too generic · too clean · too symmetrical · too centered · too literal · too crowded · too empty · too many rounded cards · excessive pill UI · generic SaaS styling · generic Shopify layouts · weak hierarchy · repetitive sections · decoration without purpose · oversized serif pretending to be luxury · excessive animation · mobile as compressed desktop · product info buried below imagery · **unrequested design changes**.

Project-specific additions:
- Heroing Mourning Wood by default (data says Cannoli)
- Fonts other than Instrument Serif + Inter (Geist = legacy only)
- Handling pick-any bundle logic inline (use configurator link)

## 9. Approved Patterns

(Record: what, where, why, scope. None formally logged yet — seed candidates from surviving work, treat as provisionally approved, not confirmed:)
- Eyebrow → heading rhythm on every section (global, survived all iterations)
- 390px phone-frame + annotation-rail wireframe format (process, all wireframes)
- Buy-option stack with highlighted BEST VALUE 3-pack (PDP)
- Ink-block ATC with sticky mobile behavior (PDP, global)
- Motion benchmark: FadingVideo rAF crossfade, BlurText, liquid-glass (see memory `lbh-motion-reference-spec`) — cinematic but restrained; "excessive animation" is rejected
- Fragrance PDP (David's 19-note pass, 2026-07-18): full-viewport stage hero (100svh−128px) · ATC green #19D25F · Act II lede roman (never italic) in explore-gold #AB8103 · marquee −20% w/ per-scent `marqueeLine` (verbatim from explore pages) · variant size-cells animate text→bottle on select · craft stamps stagger-reveal on scroll · "Fragrance Liner Notes" / "Full Ingredients" labels · closer image REMOVED template-wide (page now ends on gift-shop section) · FEELS LIKE line in buycard (per-scent copy, owner-approved only)

## 10. Responsive Rules

- Content order can differ from desktop (hero media `order:-1` pattern)
- Sticky ATC mobile-only; accordions for dense info; horizontal scroll acceptable for swatch/pack rows
- Check every change on both breakpoints before presenting

## 11. Technical Rules

- Editability is a top priority: David is a solo operator; target is Shopify (custom Liquid theme or Hydrogen — `lbh-hydrogen/` in progress) with theme-editor sections/blocks + metafields for no-code edits
- Isolation rule (build roadmap): each phase touches only its own category/scope; regression-check before deploy; never fix a local problem with a global style change; inspect every consumer before editing a shared component
- Design tokens are CSS custom properties — extend tokens, don't hardcode
- Perf: aspect-ratio image slots, fluid type, IntersectionObserver animations, Core Web Vitals awareness

## 12. Unconfirmed Inferences

- **High:** Asymmetric/editorial grid is the desired default over centered layouts (explicit in directive but no approved example yet)
- **Medium:** Geist Mono spec-lines migrate to a quieter Inter treatment
- **Medium:** Gold `#e8c98a` is an accepted accent (appears in wireframes; never explicitly approved)
- **Low:** Dark ink "ledger" stat sections are an approved recurring device

## 13. Change Log

| Date | Scope | Change | Why |
|---|---|---|---|
| 2026-07-17 | Global | Created DESIGN_MEMORY.md from full project audit | Establish source of truth |
| 2026-07-17 | Global/type | Recorded Inter Medium/Light as current UI font, Geist marked legacy | David's new directive |
| 2026-07-17 | Component | Flagged pill/rounded-UI tension between legacy build and rejected-patterns list | Needs resolution on next component task |
| 2026-07-17 | /bundles | BUILD-3 shipped: kraft folder-system page (Doron-inspired, `.bnd-*`), square geometry, gold tier highlight; real Shopify tiered auto-discounts 15/25/40% created + verified single-tier behavior; `BUNDLE_TIERS` in `app/lib/bundle-config.js` is the only tier source (cart drawer BUILD-7 should reuse) | Wireframe-approved bundling phase |
| 2026-07-18 | Fragrance PDP | David's 19-note surgical pass applied (see §9 entry): green ATC, gold roman lede, full-viewport hero, marquee −20% + marqueeLine, variant bottle animation, stamp reveals, closer image removed, label renames; NV `dimensions_intro` metafield → "Anything but Vanilla". Pending: gift-shop section build (wireframed: `fragrance-giftshop-wireframe.html`), header fixes (global scope) | Note-by-note correction workflow, NV = reference |
| 2026-07-18 | Fragrance PDP | ATC bar RULING: label + price sit TOGETHER, centered with 14px gap — never space-between flung to edges (David: "too far apart"; supersedes the earlier lore.world spread-bar spec). Interstitial height settled at 75svh (100svh was "too tall" — the "full screen" note meant full-bleed, not full-viewport). Gift-shop ladder gets a hairline top-border + 24px padding to separate from the ritual rows | David notes ×3 |
| 2026-07-18 | Global | Skeleton `body > main` 1rem-margin gutter now countered on EVERY route: `.wpdp`, `.home`, `.route-plain--product` buycard, `.collection.route-shop`, `.deo`, `.wash`, `.cream` (wash + cream verified live at 0→full width). The gutter saga is CLOSED — any NEW route template must include `margin: 0 -1rem -1rem` on its root (or the reset should eventually drop the margin once every page is templated) | David: "fix the same gutter issue" |
| 2026-07-18 | Global + Nudie | **NotifyMe globalized** (shared `components/lbh/NotifyMe.tsx`, compact card variant): sold-out states on fragrance MainAtc + wash/deo/cream ATCs + collection/home cards all capture via Klaviyo BIS. Nudie pass: HEART Jasmine Sambac / BASE Musk (David; images re-paired), noteAccent #ef6477 + ledeColor #111 (probed from explore/nudie), lede = full 4-para explore copy. Legacy dupe handles aliased to world PDPs (apres-restock/-preorder, e-mochi-eau-de-parfum(-new), cannoli preorder) — collection pruning = admin item. NOTE: heart/base tile order on explore pages is UNRELIABLE (Hayyy + Nudie both corrected by David against the audit) — treat David's word as truth over explore tiles | David notes ×5 + global BIS directive |
| 2026-07-18 | Fragrance PDP | Hayyy 8-note pass: notes corrected per David (HEART Aged Paper / BASE Red Cedar Wood — overrides explore tiles; images re-paired), noteAccent → #dfd80b + ledeColor #111 (probed live from explore/hayyy), lede = David's 3-para copy verbatim · **NotifyMe SHIPPED**: sold-out fragrance ATCs (buycard/gift-shop/sticky via MainAtc) become black ink "Notify Me When Available" expanding to inline Klaviyo BACK-IN-STOCK capture (variant-level, `$shopify:::$default:::<id>`) · **Recommendation chain REORDERED**: explicit S&D curation FIRST, then recommendations API, then RITUAL_FALLBACKS (algorithmic sampler was beating David's curated bundle) · Hayyy curated = Boots The House Down + candle (set via S&D metafield); shows once inventory fixed (currently −1/DENY = whole Hayyy family unsellable) | David Hayyy notes ×8 |
| 2026-07-18 | Wash PDP | David's 9-note wash pass (verified live): all wash ATCs (buy/vs/sticky via `.wash .wash-atc`) → green, centered label+price, 0 22px padding · Shop Pay added under buy ATC (deo got it same day — pattern now on all 4 PDP templates? cream still lacks it — add when cream is reviewed) · proof stats COUNT UP on scroll (`CountUp` in WashPdp: SSR full value, 900ms ease-out, prefix/suffix preserved, reduced-motion static) · wash gif native size · "Body Wash FAQ" heading · **GLOBAL RULE: Hydrogen `<Money>` defaults to a DIV — always pass `as="span"` inside inline/flex pills** (fixed in shared QuickAdd; was breaking every quick-add pill's spacing) | David wash notes ×9 |
| 2026-07-18 | Deo PDP | "Old version" diagnosis (Cannoli/e-Mochi deos): NOT a template fork — same DeoPdp everywhere; pack tiles resolve live and auto-hide when pack products are missing/unpublished. Fixes: `2-pack-e-mochi-deo` PUBLISHED to channel (tile verified in SSR; note Storefront API propagation lags publishes by ~1 min) · Cannoli has NO deo pack products in Shopify — handles `2/3-pack-cannoli-deo` + `3-pack-e-mochi-deo` pre-wired in deo-config so tiles appear the moment David creates+publishes them. David's ink-ATC screenshot was an older preview URL (green was already live) | David: "should resemble CUFFED" |
| 2026-07-18 | Deo PDP | David's 7-note deo pass (verified live): `.deo { margin: 0 -1rem -1rem }` — FIFTH gutter instance (wpdp, plain, home, collections… now deo; cream PDP likely has it too — check when touched) · all deo ATCs (buy/vs/sticky via `.deo .deo-atc`) → #19d25f green, space-between, 0 22px padding (compact 0 18px) matching fragrance · "11 · routine ladder" section REMOVED from DeoPdp · deo-dark gif → native size (width auto, never stretched) · diagram callouts stagger-reveal off the section's .in (120ms steps, reduced-motion static) · route-shop head spacing tightened (shared, all collections). SUBSCRIPTION ANSWER: DeoPdp already renders Seal selling-plan options automatically — deo products simply have no Seal plan attached yet (open admin item) | David deo notes ×7 |
| 2026-07-18 | Homepage | **Rail peek: tried on the Pulse hero, David REJECTED same day ("remove and undo") — add to rejected patterns for the homepage hero.** (The wireframe device may still suit other contexts; do not re-propose on this hero.) ALSO layout-bug postmortem (David screenshots): (1) press marquee `width:max-content` widened the page — marquees must live in `overflow:hidden` wrappers; (2) global `.shead` is a flex ROW — any stacked header inside it needs `display:block`; (3) when a PARENT goes full-bleed (-1rem), children carrying their own -1rem double-overhang — audit child margins when widening a wrapper. Guardrail added: `.home { overflow-x: clip }` | David: "add the railpeaks from the wireframe" |
| 2026-07-18 | Homepage | 9-note round 3 (verified live): green "Coming soon" chip REMOVED · capture label "The Countdown to August is on! Get on the list now!" (David copy) · Pulse kicker → "A unique floral with a concord grape twist." (David wrote "floral floral" — normalized to single "floral", flag if doubling intended) · ritual trio fixed: `homepage-cross-sell` collection is EMPTY so fallbacks fire — fallback c2 'cannoli'→'solid-serum-deodorant' (Cuffed deo, active/stocked); type labels infer title-keywords→category · rithome total one line (`Money as="span"` — Hydrogen Money renders a DIV by default, breaks nowrap; remember this) · rail cards compacted (kicker hidden on home rail) · cats/samplers spacing pass | David home notes ×9 |
| 2026-07-18 | Homepage | 11-note polish (verified live): `.home { margin: 0 -1rem -1rem }` — THIRD instance of the skeleton main-margin gutter (now fixed on .wpdp, plain PDPs, .home; check FIRST on any new dark/full-bleed route) · hero = full-screen campaign image + scrim, content bottom-anchored · capture pared to "Get on the list now!" + "Add me" (no helper copy; error line only on failure) · press logos = seamless marquee (26s, reduced-motion off) · cats retitled "Explore The House." + eyebrow + sub + per-category CTAs (v4 items that had been missed) · samplers scaled up (28px h2, 118px img) · ritual rows carry product-type icons + caps labels (EDP spray/wash/deo/cream SVGs) · rhythm loosened page-wide (26-48px section padding). ⚠️ Ritual row 3 labels "Eau de Parfum" — homepage-cross-sell collection's 2nd item is an EDP, not the deo; David should put wash+deo in that collection for the intended trio | David home notes ×11 |
| 2026-07-18 | Homepage | **v4 BUILT + DEPLOYED + verified live.** Structure: Pulse launch hero (config-driven `PULSE_LAUNCH` in home-config — unlisted product, no storefront query; Klaviyo waitlist w/ "opens soon" fallback until listId set; chip heartbeat 2.4s reduced-motion-safe) → press+stockists one row → values banner (David's claims verbatim + "from David and Laura (Founders)") → "Now trending at the House." (live BEST_SELLING) → Explore The House 4-grid → Samplers → "One world, head to toe." (live math → /bundles) → "40,000+ of us. Says who?" reviews → sticky mini-shop (live No.1, docks after hero). REMOVED: trust strip, brand-edu (→ About Us BUILD-5), worlds portal, claims marquee, duo. Note: live No.1 currently = e-Mochi (Banana Hammock EDP not yet in the homepage fragrance collection/channel — open admin item) | David: "Remake this in the actual homepage now" |
| 2026-07-18 | Homepage | v4 + VALUES BANNER (comps: lore.world, snif.co "why us" bands): sage color block after press/before Trending — "Custom-crafted scents. / Naturally derived oils. / Ethically sourced ingredients." + gold tagline "— because you come first." (David's copy; tagline = existing explore-footer line doing cheeky double duty) | David comp reference |
| 2026-07-18 | Homepage | v4 wireframe: hero = **PULSE launch teaser** (real unlisted Shopify product `pulse-eau-de-parfum-pre-release`, $68, "'80s workout craze" world, neroli blossom · jasmine lycra · concord musk) with EMAIL CAPTURE as primary action (Klaviyo list — David to supply Pulse Waitlist list ID or authorize Klaviyo connector) + "Preview the world →" link to a Pulse explore PDP (URL from David) + "Shop bestsellers ↓" secondary. Scent Worlds section REMOVED from home (v3 S9). Sticky mini-ATC is now the page's primary commerce anchor. Kicker: "Perfume set in a place and a year. This one's set to a heart rate." | David v3 review |
| 2026-07-18 | Homepage | **POSITIONING CORRECTION (David, verbatim): "avoid fragrance product first… I want the product depth to be presented correctly… highlight that we make so many products (more than just leading to fragrance)."** Homepage = HOUSE of many products, never a single-fragrance landing page. First-3-seconds direction locked via Q&A: hero = The House itself (brand statement + multi-product collage, no single product) · takeaway line = story+breadth ("Perfume set in a place and a year — worn head to toe.") · primary CTA = "Shop bestsellers →" · vibe = PLAYFUL IRREVERENCE (bold color, cheeky names forward, e-Mochi-explore energy — NOT moody cinematic). v2 wireframe amendments: quick-adds show live price/strike · tier-ladder strip KILLED on home (too dense — /bundles' job) · "Explore The House" = the 4-category grid (kept from current site) · press logos directly under hero · "We bottle places you miss" module → About Us (BUILD-5). → `homepage-v3-wireframe.html` | David wireframe review + 4-question Q&A |
| 2026-07-18 | Homepage | 8-agent audit + debate complete → `HOMEPAGE-AUDIT-BRIEF.md` + `homepage-v2-wireframe.html` (AWAITING APPROVAL). Key rulings: every screen = one message + one action · no adjacent sections share a bg · one green action per screen · truth layer once + micro-lines at ATCs (kill trust strip + claims marquee) · hero = live No.1 w/ positioning kicker "Perfume set in a place and a year." + sampler off-ramp · worlds portal → slot 7 w/ ALL 11 + per-world color washes · NEW tier-ladder strip + Wear-the-World module + sticky mini-ATC · kill word-stagger BlurText + Reveal blur · gold #e8c98a BANNED as text (→ #ab8103) · cart drawer bar → next-tier progress. No code changed during audit | David's multi-agent audit directive |
| 2026-07-18 | Homepage | David's 6-note pass on the current home (BUILD-8 proper still pending): rail is now LIVE top-5 via `products(sortKey: BEST_SELLING)` on the fragrance collection — self-reordering, stickers No.1–3 (replaces static No.2/No.3 that assumed hero=No.1) · cats grid full-bleed (heading keeps inset) · hero proof chip full-width centered · samplers section → compact full-bleed ink BANNER (points list dropped, 96px img right) · "Nothing here travels alone." Sets section REMOVED · BrandEducation moved above "Explore The House" worlds portal | David home notes ×6 |
| 2026-07-18 | Collections | Shared design language pass: `.collection.route-shop` full-bleed (counters main margin), grid gap 2px w/ zero side padding + borderless square cards (big-imagery mosaic), header spacing tightened (eyebrow mb6, head mb s4), NEW `route-shop__usp` serif-italic line per collection (fragrance + body-wash = David verbatim; cream/deo/samplers/bundles drafted, edit anytime in COLLECTION_USP map in collections.$handle.tsx), cards gain savings sticker + strike + quick-add (fragment: compareAtPriceRange + first variant; also on /collections/all) | David /collections/body-cream notes ×5 |
| 2026-07-18 | /bundles | Folder carousel: curated folders capped at 4, horizontal scroll-snap (84% slides, full-bleed lane, 340px ≥700px) + tap-able dots. **Readability rule (page-wide, candidate GLOBAL rule): no Inter 300 below 15px · nothing below 11px · informational-text color floor rgba(ink,.72) (cream .8 on dark)** — applied to hero sub/chips, folder contents/per/CTA, build sub, tiers, tab counts, card meta, tray meta | David /bundles notes ×2 |
| 2026-07-18 | Plain PDP | Round 2 (1-year-supply page): `.route-plain--product` — gallery flush to page top (killed the 24px inline paddingTop), buycard full-bleed on <720px (counters --px + skeleton 1rem margin, square edges); ritual chip label is contextual — "Complete the ritual" (fragrance) / "Sample The House" (plain); "Pairs with this scent" sub-line removed from RitualUpsell rows (kept in gift-shop rows where scent-accurate) | David 1-year-supply notes ×4 |
| 2026-07-18 | Plain PDP | Sampler/plain-PDP pass (fine-fragrance-discovery-set): full-screen scroll-snap media gallery (all MediaImage nodes, 100svh−96 slides, object-fit contain on cream, tap-able dots) replaces single variant image · new `plain-wrap` wrapper class scopes the #19d25f green ATC (buycard + sticky) to plain PDPs without touching wash/deo/cream · RULE: cross-sell may never show the product being viewed — self-exclusion filter (id + handle) at both RitualUpsell and gift-shop call sites | David sampler notes ×3 |
| 2026-07-18 | Fragrance PDP | Sticky-ATC hierarchy redesign (Cannoli pass): name was 19px italic serif jumbled w/ price — now quiet caps label (9.5px Inter Medium .16em, muted) → 19px serif price anchor → 11px strike + sage save chip on one sub-row. Gift-shop: eyebrow margin 6/22 (centered between section top and bottle), rhythm pass (bottle mb10, h2 m10, rating mb4, form mt10, ritual/ladder mt30, assure mt26) | David Cannoli notes ×3 |
| 2026-07-18 | Fragrance PDP | SECOND phantom-spacing root cause: reset.css `section { padding: 1rem 0 }` pads every bare section — interstitial was the only fragrance section not overriding it (this was the recurring "padding below the image"). Fix: `.wpdp .interstitial { padding: 0 }` + interstitial img now FULL-SCREEN (100svh cover, aspect-ratio freed) on all fragrance PDPs. Buycard ritual chip label → "Complete the ritual" (was "The Full <scent> — one scent"). ⚠️ Lesson: check reset.css defaults (main margins, section padding) before chasing visual gaps in .wpdp | David MW notes ×2 |
| 2026-07-18 | Fragrance PDP | Gift-shop FINAL ground: back on the legacy cream rounded buy-box card (26px top radius) per David round 3 — dark ground reverted; every gs-* element restyled for light (paper rows w/ ink borders, ink add-pills, ink tier outlines w/ gold hit, #ab8103 bridge/math accents, ink-filled CTA). Ruling: the gift-shop reads as a BUY BOX (cream card family), not a story section. Also .buycard__feels margin → 6px 0 12px (air before price row) | David notes ×2 |
| 2026-07-18 | Fragrance PDP | Polish round: buycard rises on scroll (+34px→0→−10px rAF, fragrance-only guard, reduced-motion safe) · buycard ATC bar font 14→12.5px / price 17→15px (fit at 430px) · gift-shop separation from reviews (56px + hairline border-top) · gift-shop bottom clearance 120→88px (+safe-area; was legacy sticky-ATC padding) · e-Mochi character_copy v2 via metafield: "E-Mochi is the comfort of a smaller internet — you. Before the feed. Before the LCD glow." | David notes ×5 |
| 2026-07-18 | Fragrance PDP | TOP/HEART/BASE audit vs all 11 explore pages: note-card name↔image pairings verified correct everywhere; card labels now literal "TOP/HEART/BASE" (was "Top lands instantly"/"The first 15 minutes"/"Base · what lingers"); heroChips reordered to strict T/H/B on 8 scents (were top·base·heart); Mourning Wood heart/base SWAPPED to match explore (heart=Upcycled Cedar, base=Black Rose). Audit also confirmed: Araki + MW explore note IMAGES are Rocket Man reuses (never source), Nudie top shares BH's bergamot image | David note: "TOP HEART BASE in that order" |
| 2026-07-18 | Fragrance PDP | Gift-shop round 2: `.buy-final.gift-shop` forced DARK (legacy `.buy-final` cream bg was swallowing cream text/borders — "color lost"/"missing outlines" notes were contrast, not absence) · Character finale block REMOVED — now accordion track 05 identical to the other four dims · parallax amplified into layered depth (bottle 64px travel, eyebrow 30/ritual 42/ladder 64px rates, progress runs to 1.5 for through-scroll drift) | David notes ×4 |
| 2026-07-18 | Fragrance PDP | GUTTER ROOT CAUSE found + fixed: skeleton reset.css `body > main { margin: 0 1rem 1rem }` inset every page 16px (invisible cream-on-cream, glaring on dark fragrance PDP). Fix: `.wpdp { margin: 0 -1rem -1rem }` — fragrance-scoped, global reset untouched. Verified live: wpdp 0→full width. Also e-Mochi identityLine → "Future you is watching you through your memories." (single line, David's copy) | David screenshot review |
| 2026-07-18 | Fragrance PDP | e-Mochi 13-note pass (template-wide unless noted): note ticker REMOVED (hero offset 128→96px) · Act I intro copy ("Top lands instantly…") removed · uniform .act padding restored (supersedes interstitial padding-top:0) · **Act II story section now LIGHT** (#fafaed bg, ink marquee, sage eyebrow — explore treatment) · lede sized up (clamp 1.55–2.05rem) + multi-paragraph via \n in ledeText · identity section gains optional identityImage + identityFollowLine (e-Mochi: manga still + "Cozy sweet notes…" line; identityLine trimmed to statement only) · save-chip/buy-benefits/switcher rhythm tightened · dim-finale refined (clamp 2–2.6rem, centered no.) | David e-Mochi review 2026-07-18 |
| 2026-07-18 | Fragrance PDP | Five Dimensions metafields set for ALL 11 EDPs (was NV + Hayyy only; David approved e-Mochi drafts + directed "create and add for all remaining"). House pattern held: intro = kicker-derived short line, character closer = "…was always yours — this just gives it a scent". Set on real admin products incl. unpublished Araki (`adaptive-eau-de-parfum-1`), Rocket Man (`adaptive-eau-de-parfum-2`), Banana Hammock (`eau-de-parfum-preorder`) — render whenever published. All copy editable in admin (lbh_dimensions namespace); admin wins over code | David 2026-07-18 |
| 2026-07-18 | Fragrance PDP | Gift-shop buy-final SHIPPED per approved wireframe (`.gs-*`): Z1 compressed + parallax bottle (±13px rAF, reduced-motion safe), Z2 ritual quick-add rows (green #19d25f active state), Z3 BUNDLE_TIERS ladder (square tiles, gold active, live-price estimates labeled "applied in the builder", CTA → /bundles), Z4 truth-layer close; buy-final stock-line + ISO badge removed. Per-scent lede overrides added: `ledeText` + `worldMeta.ledeColor` (e-Mochi: portal block, #f7668e from explore) | David approved wireframe + e-Mochi notes 1/3 |
| 2026-07-18 | Fragrance PDP | Propagation pass: FEELS LIKE approved + wired for all 11 (David edited NV + Mourning Wood lines); marquee fallback now also reads worldMeta.marqueeLine (activated 5 dormant explore-page lines); explore-page media fallbacks backfilled (heroBg/interstitial/inspo, all visually verified) — David will override via admin tags at end of build. BH is video-only on explore (no stills); MW explore page is an RM-template reuse (intentionally not mined) | David: "extract and fall back from the explore pages" |
