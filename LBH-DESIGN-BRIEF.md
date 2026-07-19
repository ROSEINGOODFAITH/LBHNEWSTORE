# Laurel Bath House — Design Brief & Logic
*Reference document for implementation. Captures font system, homepage architecture, bundling strategy, and mobile-first approach.*

---

## 1. Typography System

### Two fonts. No exceptions.

| Role | Font | Weight | Style |
|------|------|--------|-------|
| Display / headings / brand | Instrument Serif | 400 | Italic |
| Body / UI / labels / prices | Geist | 400–600 | Normal |

**Import:**
```html
<link rel="preconnect" href="https://fonts.googleapis.com">
<link href="https://fonts.googleapis.com/css2?family=Instrument+Serif:ital@0;1&display=swap" rel="stylesheet">
```
Geist is loaded via `@font-face` from Vercel's CDN or bundled locally.

### When to use each

**Instrument Serif (italic)** — hero headings, section headings, product names on cards, taglines, pull quotes, the founder quote, price display on cards, editorial subheads. Everything that should feel warm, editorial, or brand-forward.

**Geist** — navigation, eyebrows (all-caps letter-spaced labels), buttons/CTAs, meta lines ("EDP · 50ML · Chapter 07"), trust badges, review attributions, form inputs, filter pills, footer. Everything functional or UI.

### Type scale (CSS custom properties)
```css
--font-display: 'Instrument Serif', Georgia, serif;
--font-body: 'Geist', -apple-system, sans-serif;

--text-xs:   clamp(0.75rem,  0.7rem  + 0.25vw, 0.875rem);
--text-sm:   clamp(0.875rem, 0.8rem  + 0.35vw, 1rem);
--text-base: clamp(1rem,     0.95rem + 0.25vw, 1.125rem);
--text-lg:   clamp(1.125rem, 1rem    + 0.75vw, 1.5rem);
--text-xl:   clamp(1.5rem,   1.2rem  + 1.25vw, 2.25rem);
--text-2xl:  clamp(2rem,     1.2rem  + 2.5vw,  3.5rem);
--text-3xl:  clamp(2.5rem,   1rem    + 4vw,    5rem);
```

### Eyebrow pattern
Short all-caps labels in Geist with wide letter-spacing — used at the top of nearly every section to orient the reader before the heading lands.
```css
/* Example */
font-family: var(--font-body);
font-size: 11px;
letter-spacing: 0.18em;
color: var(--lbh-pink-deep); /* or --color-text-muted */
text-transform: uppercase;
margin-bottom: var(--space-3);
```

---

## 2. Color Tokens

```css
/* Brand palette */
--lbh-ink:        #2a2418;   /* Near-black warm brown — primary text, borders, CTAs */
--lbh-cream:      #f5ecdc;   /* Warm off-white — background, button text on dark */
--lbh-cream-deep: #ede0c8;   /* Slightly richer cream — art placeholders, hover states */
--lbh-pink-deep:  #e08a99;   /* Dusty rose — accent, eyebrows, status stickers, highlights */
--lbh-sage-deep:  #6f8466;   /* Muted sage green — secondary accent, success states */
--lbh-paper:      #faf6ef;   /* Near-white paper — card surfaces */

/* Semantic aliases */
--color-text:        var(--lbh-ink);
--color-text-muted:  rgba(42, 36, 24, 0.55);
--color-text-faint:  rgba(42, 36, 24, 0.35);
--color-surface:     var(--lbh-paper);
--color-border:      rgba(42, 36, 24, 0.12);
--color-bg:          var(--lbh-cream);
```

---

## 3. Spacing & Layout Tokens

```css
/* Spacing scale (rem) */
--space-1: 0.25rem;   --space-2: 0.5rem;    --space-3: 0.75rem;
--space-4: 1rem;      --space-6: 1.5rem;    --space-8: 2rem;
--space-10: 2.5rem;   --space-12: 3rem;     --space-16: 4rem;
--space-20: 5rem;     --space-24: 6rem;

/* Layout */
--px:           var(--space-4);    /* Mobile horizontal page padding */
--px-md:        var(--space-6);    /* Desktop horizontal page padding */
--py-section:   var(--space-12);   /* Mobile section vertical padding */
--py-section-md: var(--space-20);  /* Desktop section vertical padding */

/* Border radius */
--radius-sm: 6px;    --radius-md: 10px;
--radius-lg: 18px;   --radius-xl: 28px;

/* Shadows */
--shadow-sm: 0 1px 2px rgba(42, 36, 24, 0.08);
--shadow-md: 0 8px 24px rgba(42, 36, 24, 0.10);
--shadow-lg: 0 20px 50px rgba(42, 36, 24, 0.16);
```

---

## 4. Mobile-First Design Approach

### Philosophy
Every component is designed for ~390px first. Desktop is an enhancement. The brand's core customer discovers on their phone.

### Breakpoints
```css
/* Mobile base: 0px+ (no media query) */
/* Tablet:      @media (min-width: 560px) */
/* Desktop:     @media (min-width: 900px) */
/* Wide:        @media (min-width: 1200px) */
```

### Mobile-first patterns used throughout

**Grid columns — always start 1, expand up:**
```css
.trending__grid {
  display: grid;
  grid-template-columns: 1fr;              /* Mobile: single column */
  gap: var(--space-6);
}
@media (min-width: 560px) { .trending__grid { grid-template-columns: repeat(2, 1fr); } }
@media (min-width: 900px) { .trending__grid { grid-template-columns: repeat(3, 1fr); } }
```

**Hero — media stacks above copy on mobile, side-by-side on desktop:**
```css
.hero { display: grid; grid-template-columns: 1fr; }
@media (min-width: 900px) { .hero { grid-template-columns: 1fr 1fr; min-height: 92vh; } }

/* Media panel appears visually first on mobile via CSS order */
.hero__media { order: -1; }
@media (min-width: 900px) { .hero__media { order: 0; } }
```

**Typography — fluid, never fixed px:**
All font sizes use `clamp()` so they scale smoothly between mobile and desktop without abrupt jumps at breakpoints.

**Touch targets — minimum 44px height on all interactive elements:**
```css
.btn, .filter-pill, .trending-card__cta { min-height: 44px; }
```

**Announcement bar — marquee on mobile, static on desktop:**
Marquee scrolling text works well on constrained mobile widths.

**Sticky ATC (Add to Cart) on PDP — mobile only:**
```css
.pdp__sticky-atc { position: fixed; bottom: 0; left: 0; right: 0; }
@media (min-width: 900px) { .pdp__sticky-atc { display: none; } }
```

---

## 5. Homepage Architecture & Flow Logic

The homepage has 11 sections in a deliberate sequence. Each section has a specific job.

### Section order & rationale

```
1. Announcement Bar     — Immediate social proof + offer signals
2. Hero                 — Brand statement + primary CTA
3. Trending Now         — Product discovery (best sellers first)
4. What We Make         — Category education (not everyone knows the full range)
5. Discovery Banner     — Reduce purchase anxiety ("try before you commit")
6. Brand Story          — Earn trust, explain the WHY
7. Editorial Feature    — Spotlight the #1 product with full-bleed editorial weight
8. Bundles              — Upsell / increase AOV
9. Press                — Third-party credibility ("as seen in")
10. Reviews             — Social proof at the moment of decision
11. Email Capture       — Capture non-converters with 10% offer
```

### Why this order

**Announce → Orient → Discover** (sections 1–4): Customer arrives with zero context. Show them you're real (social proof bar), tell them who you are (hero), show them what's popular (trending), explain the category range (what we make).

**De-risk** (section 5): The discovery set banner appears right when someone has seen the products but hasn't committed. "$25, three samples, $20 credit back" removes the risk of trying a new fragrance brand.

**Earn trust** (sections 6–7): Brand story and editorial feature are *after* product exposure. By section 6 the customer knows what they might buy — now they need to believe in the brand. The editorial feature gives Mourning Wood (the #1 bestseller) a full-bleed moment that signals confidence.

**Maximize order value** (section 8): Bundles appear after trust is established. "Save 24% on any 3 fragrances" is only compelling once someone wants at least one bottle. Putting this earlier would be premature.

**Close the sale** (sections 9–10): Press coverage and reviews appear at the bottom of the consideration journey — the final push before decision. By now the customer has learned the brand; now they see that other people (and media) vouch for it.

**Capture or convert** (section 11): Email capture is the safety net. 10% off is the incentive for anyone still on the fence.

---

## 6. Bundling Strategy

Bundling is the single biggest lever for AOV. The site presents it in four distinct layers:

### Layer 1 — Discovery Set ($25)
Entry point. Three 2mL samples + a $20 credit toward a full-size.
- Framing: "Try the whole house for $25. Effectively $5."
- Appears: Homepage hero CTA, discovery banner (repeated twice on homepage), PDP below the fold, collection page
- Goal: Convert zero-risk trial buyers who aren't ready for a full bottle

### Layer 2 — Subscribe & Save (15% off)
Recurring revenue capture for already-converted customers.
- Framing: "$76.50/refill · every 90 days · free shipping · pause or cancel anytime"
- Appears: As a buy option on every PDP
- Goal: LTV extension — turn one-time buyers into recurring

### Layer 3 — Build Your House (3-pack, save 24%)
The signature bundle — any 3 fragrances, mix and match.
- Framing: "Maximum house energy. Pick any 3. Save 24%."
- Price: $216 (vs. $270 retail)
- Appears: As a featured buy option on PDPs (visually marked as "best value"), in the bundles section on homepage, footer navigation
- Goal: First-order AOV — get someone from 1 bottle to 3

### Layer 4 — Morning Ritual Bundle (fragrance + deodorant)
Cross-category bundle — introduces customers to the deodorant line.
- Framing: "Your whole bathroom, one scent."
- Price: from $108
- Goal: Category expansion — introduce body care to fragrance buyers

### Bundling UX patterns

**Always show per-bottle savings clearly:**
```
Build Your House · 3 fragrances
~~$270~~ $216 — save $54 (24%)
```

**"Best value" visual badge on bundles:**
The 3-pack buy option on PDPs carries a `featured: true` flag that renders a highlighted ring and a "BEST VALUE" badge.

**Configurator CTA for non-linear bundling:**
When a bundle has pick-any logic, don't try to handle it inline. Show a "CONFIGURE YOUR 3-PACK →" link to `/pages/build-your-house` rather than a dropdown.

**Stacked hierarchy on PDP:**
Buy options are ordered: EDP (single) → Body Wash → Build Your House (highlighted) → Subscribe & Save. The bundle is always the third option — visible without scrolling on desktop, accessible after one scroll on mobile.

---

## 7. Product Card Design

Used in: Trending section, Collection page, category grids.

### Anatomy
```
┌────────────────────────────┐  ← border-radius: 18px
│                            │
│     GRADIENT ART PANEL     │  ← aspect-ratio: 4/5
│     (or product photo)     │     Each scent has its own gradient
│                            │
│  ┌──────────┐              │
│  │ SCENT    │              │  ← Sticker: dark pill, Geist 9px
│  └──────────┘              │
│  ┌────────────────┐        │
│  │ ★ BESTSELLER ★ │        │  ← Status sticker: pink background
│  └────────────────┘        │
├────────────────────────────┤
│  Product Name              │  ← Instrument Serif italic, ~1.75–2.25rem
│  EDP · 50ML · Chapter 07   │  ← Geist 10px, letter-spaced, pink-deep
│  Tagline in italic serif.  │  ← Instrument Serif italic, 1.05rem
│  Overture · Heart · Dry    │  ← Geist, small, faint — scent notes
│  $90                       │  ← Instrument Serif italic
│  ┌───────────────────────┐ │
│  │   READ THE CHAPTER →  │ │  ← Geist 11px, pill button (radius: 9999px)
│  └───────────────────────┘ │
└────────────────────────────┘
```

### Key CSS decisions
- Art panel `aspect-ratio: 4/5` — locks height before image loads, prevents layout shift
- Card info `padding: 24px` — generous breathing room matches the editorial feel
- CTA button `border-radius: 9999px` — fully pill-shaped, not just slightly rounded
- Card hover: `translateY(-5px)` + shadow + border changes to ink

### Per-scent gradient mapping
Each scent handle gets its own gradient background (fallback when no product photo):
```css
.trending-card__art--mourning-wood  { background: linear-gradient(160deg, #2d1a1a, #7a3545); }
.trending-card__art--e-mochi        { background: linear-gradient(160deg, #f0dce8, #d4b8d4); }
.trending-card__art--banana-hammock { background: linear-gradient(160deg, #3d8b5e, #c8a730); }
.trending-card__art--cannoli        { background: linear-gradient(160deg, #7a9e65, #d4c9a8); }
.trending-card__art--rocket-moon    { background: linear-gradient(160deg, #1a1a2e, #e8762a); }
.trending-card__art--apres-ski      { background: linear-gradient(160deg, #d8e8f0, #a8c4d8); }
```

---

## 8. Key Brand Voice Signals in UI

These copy patterns appear throughout the UI and should be preserved in any implementation:

- **Eyebrows are all-caps, short, punctuated with ★:** `★ TRY BEFORE YOU COMMIT ★`, `★ BESTSELLER ★`
- **Subheadings use em tags for italic serif within normal text:** `Trending <em>now.</em>`, `Stack the <em>house.</em>`
- **CTAs always include an arrow:** `SHOP NOW →`, `TRY THE DISCOVERY SET · $25 →`
- **Scent notes use middle dot separator:** `Mochi Rice · White Tea · Sandalwood`
- **The brand says "the house" not "our products":** "Stay in the house", "Build Your House", "the whole house for $25"
- **Humor lives in product names, not in UI copy:** The UI stays clean and confident. The product names carry personality.

---

## 9. Trust Architecture

Trust signals appear in a deliberate sequence, not all at once:

1. **Announcement bar** — "Available at Goop, Nordstrom & FWRD" (retail placement = credibility)
2. **Hero trust badges** — Cruelty-free · Phthalate-free · Vegan · 30-day returns (functional reassurance)
3. **Hero social proof** — "4.9 · 12,000+ orders · 45% repeat buyers" (conversion signal)
4. **Discovery banner** — "$20 credit back" (removes financial risk)
5. **Brand story** — founder-built, 19 iterations, Givaudan natural oils, Made in Los Angeles (earned credibility)
6. **Press section** — Beauty Independent, Goop, Nordstrom, FWRD, Happier Grocer, Amazon (third-party validation)
7. **Reviews** — Real verified buyers with product + variant attribution (peer validation)

---

## 10. Implementation Checklist

For any new page or component:

- [ ] Only Instrument Serif (display, italic) + Geist (UI, body) — no other fonts
- [ ] Eyebrow → Heading hierarchy on every section
- [ ] Mobile layout designed first, desktop via `@media (min-width: 900px)`
- [ ] Touch targets ≥ 44px height
- [ ] Bundle/upsell path visible within 2 scrolls
- [ ] Discovery set linked at least once per page
- [ ] CTA buttons are pill-shaped (`border-radius: 9999px`) or square/outlined — never small-radius
- [ ] Scent notes use middle dot separator
- [ ] Per-scent gradient applied to art panels when no photo is available
- [ ] Trust badges use `inline-flex` alignment so SVG icons stay inline with text
