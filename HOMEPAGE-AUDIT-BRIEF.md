# LBH HOMEPAGE — MULTI-AGENT AUDIT & CONVERSION REDESIGN BRIEF
_2026-07-18 · mobile-first (430px) · homepage only · no code changed during audit_
_Reference: explore pages (~8% CVR) · site baseline 6% · target 11% · AOV $62.70 → $99+_
_Companion wireframe: `homepage-v2-wireframe.html` (awaiting approval)_

---

## PART 1 — THE EIGHT AGENT VERDICTS (condensed)

**1 · First-Time Visitor:** Can't tell what LBH is in 5s — hero h1 is a joke name ("Banana Hammock.") with no category word on screen; "eau de parfum" appears nowhere above the fold. Proof pill ABOVE the headline = receipts before poetry. Moat (place+year worlds) is a 10px whisper until section 10. §9 copy ("Universally adored") is the exact rejected clean-beauty voice. Trust said 4×, bundle math said 0×.

**2 · High-Intent Fragrance Shopper:** Worlds Portal — the store's actual index — sits 10th of 14 and only shows 6 of 11 scents. No scent-finder, no notes on any card; can't compare two scents without opening two PDPs. Category tiles give fragrance 1-of-4 equal billing against the fragrance-first mandate. Wants: portal promoted, all 11 worlds, note teasers on cards, mood/family filter chips.

**3 · Blind-Buy Skeptic:** The page's first ask is a blind $68–79 ATC; the de-risk module (Samplers) is 4–5 screens deep. None of the FOUR trust placements puts "30-day returns" next to an ATC — the only place a skeptic looks. Reviews at section 13 arrive after every decision is abandoned. Wants: sampler off-ramp in the hero buy row, micro-guarantee line under every ATC, reviews promoted, savings math on the samplers banner.

**4 · Luxury Creative Director:** "$150k, not $500k." Beige-on-beige from §4–§7 while the 8% explore pages prove hard color-blocking IS this brand's luxury signal. Per-world accent color is "unemployed" on the homepage. Worlds portal buried under table stakes. Wants: background assignments so no two adjacent sections share a color, hero h1 to 48px, per-world color washes on portal cards, §9 rewritten in world-voice and halved.

**5 · Mobile CRO Specialist:** Nav links outgun buy actions ~17:12. Zero sticky buy affordance across 14 sections (the 8.4% cart-add leak). §4 is a literal duplicate of §1; press at §5 delays money. Bundles have zero homepage surface. Wants: 14 → 12 sections, sticky bottom ATC bar, hero = live No.1 bestseller, rail cards peeking above the fold as scroll cue, bundle strip with real tier math, cart-drawer tier nudge.

**6 · AOV Strategist:** Session is locked sub-$99 from second one — no basket signal anywhere. "Free ship over $29" advertises a threshold everyone already clears; repoint the progress bar at the next bundle tier. Scent worlds are the native multi-product argument (inhabit a world = EDP+wash+deo) and the page never makes it. Wants: "Wear the World" ritual module with live math, tier-ladder strip after Trending, "Own this world" sub-CTAs on portal cards, gift strip near reviews.

**7 · Copy Strategist:** The kicker line must carry positioning since h1s are names. Winner: **"Perfume set in a place and a year."** Kill "Shop by category." and "Custom-crafted scents. Universally adored." (→ "We bottle places you miss."). Keep "Meet the Samplers.", "Explore The House.", "Wear it. Then live in it.", "Try before you commit". CTAs must name their object ("Every scent →", "Shop fragrance →"). Note teasers on cards ("warm rum, sunscreen, salt") = the missing decision framework.

**8 · Motion & A11y Specialist:** Hero motion currently makes the ATC the LAST thing legible — motion taxing conversion. Gold #e8c98a on cream ≈ 1.3:1, fails contrast everywhere it's used as text — replace with #ab8103. 10px eraTag violates the locked 11px floor. Motion is decorating, not narrating: every Reveal identical, zero color motion. Delete: word-by-word BlurText, blur in Reveals, trust strip, second marquee. Build: color crossfades between sections, card stagger, sticky ATC, ATC morph feedback, one slow marquee.

---

## PART 2 — THE DEBATE

**Unanimous / near-unanimous (adopted):**
- Kill §4 trust strip (7/8 explicitly). Truth layer once + contextual micro-lines under ATCs.
- Kill or fold §12 claims marquee (5/8) → folded into the reviews header.
- Worlds Portal is the moat and is buried — promote it, show all 11, give it per-world color.
- Per-world accent color must leave the hero and enter the page (CD, motion, visitor, shopper).
- Hero needs a positioning line + sampler off-ramp + category word ("Eau de Parfum").
- Sticky bottom ATC bar (CRO, motion — no dissent).
- Bundle/tier math must exist on the homepage (CRO, AOV, visitor — no dissent).
- Every product card gets note teasers + era tag (shopper, copy, CD).

**Contested → ruling:**
1. **What follows the hero: Rail (money) vs Worlds (brand) vs Samplers (de-risk)?** CRO wants rail at 4; CD wants worlds at 4; skeptic wants samplers by 5. **Ruling: Rail #4 → Samplers #5 → Tier strip #6 → Worlds #7.** Rationale: rail cards *peek above the fold* (scroll cue) so commerce leads; the skeptic's real need is met earlier by the hero's sampler off-ramp link; worlds at 7 still jumps 3 slots and gets the full-color treatment that makes it land harder than position alone would.
2. **BlurText: re-sequence (CD) vs delete (motion)?** **Ruling: motion wins.** Single-block fade for eraTag+h1 (450ms), buy row +150ms. Preserves CD's poetry→commerce sequencing intent inside a 700ms comprehension budget. Word-stagger dies.
3. **Hero = editorial pick vs live No.1 bestseller?** **Ruling: live No.1** (CRO, visitor) with the era-tag device intact — the moat is the FRAME, not the pick. Editorial takeovers become a merchandising option, not the default.
4. **White vs ink text on green #19d25f buttons** (a11y flags white as sub-AA). **Ruling: A/B test** (Phase 4) — white-on-green is the David-approved live-site pattern; don't unilaterally break it, measure it.
5. **Immersion vs speed / editorial vs direct-response:** resolved by the explore precedent — the 8% pages are BOTH long-form editorial AND relentlessly shoppable because every screen has one message + one action. That rule becomes law (see D).
6. **Minimalism vs density:** rejected both poles. Color-blocked chapters with generous internal spacing, but zero non-working sections.

**Rejected ideas:** scent-finder quiz module (Phase 3+ at best; filter chips deliver 80% now) · hero as category grid · killing the samplers banner · gift module in Phase 1 (deferred P3) · press logos above the rail (demoted, single row) · any countdown/urgency device (truth-layer violation) · desktop-first anything.

---

## PART 3 — CONSOLIDATED BRIEF

### A · TOP 10 CONVERSION FIXES (ranked)

| # | Problem | Exact change | Why it converts | Impact | Effort | Type |
|---|---|---|---|---|---|---|
| 1 | No persistent buy affordance across 14 sections; cart-add 8.4% | Sticky bottom mini-ATC bar (green): hero product + price; after rail passes, swaps to "Shop bestsellers ↑" | Purchase always 1 tap in thumb zone | High | Med | CRO/dev |
| 2 | First ask is a blind $68 ATC; samplers 5 screens deep | Hero buy row gains "Not sure? Try the Samplers →" + micro-line "30-day returns · Ships in 12 hrs" under ATC | De-risks the first decision at the moment of doubt | High | Low | CRO/copy |
| 3 | Nothing says what LBH is | Hero kicker → "Perfume set in a place and a year." + subhead "[era tag] · Eau de Parfum, 50ml — hand-filled in Los Angeles" | Category + moat legible in 3s | High | Low | Copy |
| 4 | Trust said 4×, converts 0× | Kill §4 strip + §12 marquee; add 11px guarantee micro-line under every ATC/quick-add | Trust moves to the decision point; 2 dead screens reclaimed | High | Low | CRO |
| 5 | Bundle math absent; AOV $62.70 | Tier-ladder strip after samplers: 15/25/40 tiles + live example math + "Start a bundle →"; cart-drawer bar tracks next tier not free-ship | The only stated reason to buy 2+ | High | Med | Merch/dev |
| 6 | Worlds Portal (the moat + the index) at 10/14, shows 6/11 | Move to #7, all 11 worlds, per-world accent bg wash, era tags, "Own this world" sub-CTA | Sends shoppers into the 8%-converting world funnel | High | Med | Design/merch |
| 7 | Cards give no decision info | Rail + portal cards: 3-word note teaser + era tag caps + stars | On-page comparison without PDP round-trips | Med | Low | Copy/design |
| 8 | Hero motion delays the ATC | Kill word-stagger BlurText + Reveal blur; eraTag+h1 fade 450ms, buy row +150ms; hero fully legible <700ms | Faster first ATC; less GPU jank | Med | Low | Motion |
| 9 | Beige-on-beige §4–7 | Color-block law: no two adjacent sections share a background (assignments in D) | Explore's proven hierarchy signal | Med | Med | Design |
| 10 | Wrong-horse hero | Hero defaults to live No.1 BEST_SELLING world (frame/device unchanged) | Demand-matched first impression | Med | Low | Merch |

### B · RECOMMENDED STRUCTURE (mobile, top → bottom)

| # | Section | Purpose / buyer question | Content | Bg | Type scale | Motion | CTA |
|---|---|---|---|---|---|---|---|
| 1 | Announcement | "Anything for me?" | Rotation: truth items + "Buy 2+, save 15% — build yours →" | Ink | 10.5px caps | one marquee ≤30px/s, pause on touch | /bundles |
| 2 | Header (sticky) | orientation | Menu · Samplers · Bundles · logo · search · cart | Cream blur | 11px caps | none | — |
| 3 | **Hero** | "What is this? Want it?" | See C | World image + scrim | h1 48px | fade sequence <700ms | green ATC + sampler link |
| 4 | **Trending rail** | "What do people buy?" | Top-5 live BEST_SELLING, note teasers, stars, quick-add; cards crest the hero fold ~60px | Cream #f5ecdc | H2 32px serif | 60ms card stagger | "Every scent →" |
| 5 | **Samplers banner** | "What if I hate it?" | "Try before you commit ★ Meet the Samplers." + savings math + green quick-add | Ink #2a2418 | H2 24px | star pulse 1× | "Get the Samplers — $X" |
| 6 | **Tier ladder** | "Why buy two?" | 15/25/40 tiles, live example, ladder-fill motion | Kraft #e3d5b8 | H3 24px | fill sweep on add | "Start a bundle →" |
| 7 | **Worlds Portal** | "Which world is mine?" | ALL 11 worlds, era tags, accent washes | #faf6ef → per-world tints | H2 32px | bg crossfade per card | world card → PDP |
| 8 | **Wear the World** | "What goes with it?" | Hero-world EDP+wash+deo rows, live math, −15% line | Sage tint | H2 28px | row rise stagger | "Wear the whole world" |
| 9 | Press + stockists | "Is this real?" | One logo row + "Also at Goop · Nordstrom · FWRD" | Cream | 11px | none | — |
| 10 | From the House | "Who makes this?" | "We bottle places you miss." + 1 row ingredient tiles + mission (halved) | Paper | H2 28px | fade+rise | — |
| 11 | Reviews | "Says who?" | Klaviyo + folded claims header + skeptic quotes | #fafaed | H2 28px | fade | — |
| 12 | Footer (BUILD-6) | exits | nav, legal, email capture | Ink | 11–13px | none | email |
| — | Sticky mini-ATC | always-on buy | product+price / bestsellers swap | Green/paper | 13px | 250ms dock | ATC |

All sections both mobile + desktop; desktop = wider grids, never different content.

### C · ABOVE-THE-FOLD REDESIGN (first 430×932 screen)

- **Height:** 100svh − 96px chrome, with rail cards peeking ~60px at the bottom (the scroll cue).
- **Image:** live No.1 world campaign still, Ken Burns 1.03×/14s; solid scrim behind text block (no text on raw imagery).
- **Stack (bottom-anchored, 4 elements max):** era tag + "Eau de Parfum · 50ml" line (12px Inter Medium caps, one line) → h1 scent name 48px Instrument Serif italic → kicker **"Perfume set in a place and a year."** (17px serif) → buy row [★4.9 (n) · price · struck compareAt · green **"Add to Bag — $78"**] → 11px micro-line "30-day returns · Ships in 12 hrs" + **"Not sure? Try the Samplers →"**.
- **Proof pill** ("40,000+ happy customers…") demoted BELOW the buy row, 10px→11px caps, solid ink chip.
- **Animation sequence:** bg fade-in 300ms → eraTag+h1 together 450ms → buy row +150ms → done <700ms. Reduced-motion: all static.
- Bestseller badge renders only when hero = live No.1 (it now always is).

### D · GLOBAL DESIGN-SYSTEM CORRECTIONS

- **Type scale (mobile):** hero 48 / H2 32 / H3 24 / lede 17 / body 15.5 / functional 12–13 / micro floor 11. No Inter Light below 15px (already law). Instrument Serif italic = display only; never body.
- **Color-block law:** no two adjacent sections share a background (assignments in B). Per-world accents are a first-class token set (`--world-accent`).
- **Contrast:** #e8c98a gold is BANNED as text on light — use #ab8103. Green buttons: white text pending A/B (see Phase 4); minimum 13px/600.
- **Buttons:** green = purchase only, ONE green action per screen; ink = navigate; sage text-links = tertiary. Radius: pills for actions, square geometry for informational tiles (bundles system).
- **Cards:** 4/5 art, name serif italic 18px, note teaser 11px Medium caps, stars, price+strike, green quick-add, guarantee micro-line.
- **Motion rules:** transforms/opacity only · nothing >500ms · stagger ≤60ms · no scroll-jacking, no layout shift · IntersectionObserver triggers, fire once · reduced-motion = static equivalents everywhere · DELETE: word-stagger BlurText, Reveal blur filter, 2nd+3rd marquees.
- **Spacing:** hard color cuts replace padding-only seams; internal section padding generous (--s12), between-section extra space unnecessary once colors change.
- **Mobile padding:** full-bleed media/grids; 16px text gutters; thumb-zone CTAs ≥44px.

### E · FAST-SALE IMPROVEMENTS
Rail peek above the fold · sticky mini-ATC · quick-add everywhere cards exist (done on rail/collections) · "Every scent →" instead of "All →" · guarantee micro-lines at ATCs · reviews promoted to 11 with stars ALSO on hero/cards · press demoted · brand-story halved · kill 2 duplicate trust sections · category chips under header (Phase 2 test).

### F · UPSELL / LARGER-CART SYSTEM
1. **Wear the World** (#8): same-scent EDP+wash+deo — the brand's own logic ("inhabit the world head-to-toe"); live math, "3 items = 15% off in the builder."
2. **Tier ladder strip** (#6): the ladder as a visible game; fill animation on quick-add.
3. **Announcement rotation**: one tier line in the loop.
4. **Portal sub-CTAs**: "Own this world — 3 pieces, 15% off" → prefilled /bundles.
5. **Samplers bridge**: "Found it? Full sizes save 15% in pairs."
6. **Cart drawer**: progress bar re-pointed at next tier ("1 more item unlocks 15%"), never at the already-cleared $29 ship threshold.
7. **Gift strip** (Phase 3, above reviews): "The Gift of a World" — EDP + cream (margin-rich sleeper).
All math from live prices only; tiers only as %-off-in-builder statements. No invented numbers.

### G · PREMIUM VISUAL & INTERACTION DIRECTION
The $500k feel comes from: campaign-scale imagery (full-bleed, art-directed, per-world), 48px+ confident serif, hard color chapters, one motion identity (fade+rise+color, never blur soup), era-tag film-frames as a recurring graphic device on every card/section where a world appears, and a page that ends properly (footer is now the gating dependency — BUILD-6 before homepage ships). Texture: grain overlay stays hero+ink sections only. Every effect maps to comprehension, desire, discovery, confidence, or cart size — anything that can't name its job dies.

### H · COPY CORRECTIONS (final copy, truth-layer safe)
- Hero kicker: **"Perfume set in a place and a year."** (alts: "Fine fragrance that smells like somewhere you've been." / "We bottle the places you miss.")
- Hero subhead: "[Era tag] · Eau de Parfum, 50ml — hand-filled in Los Angeles."
- "Trending now." → **"Now trending at the House."** · "All →" → **"Every scent →"**
- "Shop by category." → **"Four ways to wear a world."** · tile CTAs → "Shop fragrance →" etc.
- Samplers sub: **"Every world we've built, poured small. Find the one that smells like you — then commit."**
- §9 eyebrow → **"FROM THE HOUSE"**; heading → **"We bottle places you miss."**
- Cross-sell line: **"Wear the whole world — wash, deodorant, cream in your scent. Any 2+ saves 15–40% in the Bundle Builder."**
- Keep: "Meet the Samplers." · "Explore The House." · "Wear it. Then live in it." · "★ Try before you commit ★"

### I · REMOVE / KEEP / IMPROVE / ADD
- **REMOVE:** trust strip §4 · claims marquee §12 · word-stagger BlurText · blur filter in Reveals · proof-pill-above-headline · "Custom-crafted scents. Universally adored." · gold #e8c98a as text.
- **KEEP:** announcement marquee (slowed) · sticky header · era-tag device · live BEST_SELLING rail · samplers banner (ink) · quick-adds → cart drawer · green purchase color · truth-layer-only claims · Ken Burns (calmed).
- **IMPROVE:** hero stack (4 elements, positioning line, off-ramp) · worlds portal (position, all 11, color) · duo → Wear the World w/ math · brand-edu (halve, rewrite) · reviews (promote, quote curation) · cards (notes/era/stars/guarantee).
- **ADD:** sticky mini-ATC bar · tier-ladder strip · guarantee micro-lines · note teasers · per-world color system · filter chips on rail (P2) · gift strip (P3) · finished footer (BUILD-6 dependency).

---

## PART 4 — PRIORITIZED IMPLEMENTATION PLAN

**Phase 1 · Immediate conversion fixes (days):** A-ranks 2,3,4,7,8,10 + kill-list — copy swaps, hero re-stack/re-time, trust consolidation, card teasers, hero=No.1. No structural risk.
**Phase 2 · Design-system upgrade (week):** section reorder to B, color-block law, type scale, sticky mini-ATC, tier strip, Wear the World, portal rebuild (all 11 + accents), cart-drawer tier bar. Regression-gate: PDPs/bundles untouched (isolation rule).
**Phase 3 · Premium creative layer:** per-world campaign imagery pass (admin media tags), color-transition motion system, gift strip, filter chips → scent-finder evolution, footer (BUILD-6) then final homepage polish (BUILD-8 proper).
**Phase 4 · A/B tests:**

| Test | Hypothesis | Control | Variant | Primary / secondary metric |
|---|---|---|---|---|
| Hero kicker | Positioning line lifts engagement | current kicker | "Perfume set in a place and a year." | scroll-past-hero rate / CVR |
| Sampler off-ramp | De-risk link lifts total CVR without cannibalizing bottles | no link | link under ATC | sitewide CVR / AOV |
| Sticky mini-ATC | Persistent buy = cart-add lift | none | sticky bar | cart-add rate (8.4%) / CVR |
| Green button text | Ink text ≥ white on green | white | ink #2a2418 | ATC CTR / CVR |
| Tier strip position | Ladder after samplers beats after rail | after rail | after samplers | /bundles entries / AOV |
| Worlds position | Portal at #7 beats #4 | #4 | #7 | portal→PDP taps / CVR |
| Large type vs dense | 48px hero + peek beats 5-element stack | current | C-spec | bounce / CVR |

**Operating rule carried forward:** every screen = one message + one action. Personality lives in names and worlds; discipline lives in everything else.
