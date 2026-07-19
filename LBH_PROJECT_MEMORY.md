# Laurel Bath House — Project Memory
**Last updated:** May 2026

---

## David's Working Preferences

- **Editability is a top priority.** David needs to be able to change copy, adjust colors, and make a full breadth of design/content edits without touching code. Any build approach must account for this.
- **Solo operator** — no dev team, no agency. Must be scalable and maintainable by one person.
- **Brand-first philosophy** — design IS the CRO. References Phlur, Snif, Noyz as comp brands (all custom Shopify builds). Rejects off-the-shelf themes as "void of brand."
- **Platform direction:** Custom Shopify Liquid theme (not a stock theme) using the LBH prototype as design spec. Must include Shopify theme editor section/block architecture for no-code content editing.
- **Figma as design source of truth** — David prefers finalizing design changes in Figma before they are built into code. Figma → Shopify Liquid is the intended workflow.

---

## What We Built

A complete static HTML/CSS/JS e-commerce prototype for **Laurel Bath House (LBH)** — a fictional irreverent men's personal care brand. Fully mobile-first, no frameworks.

**Brand DNA:** 1970s graphic irreverence + pixel/8-bit typography (Press Start 2P, VT323) + editorial Fraunces serif. Cheeky product names (Mourning Wood, Cuffed, Banana Hammock). Color palette: cream `#f5ecdc`, pink `#f4b8c2` / `#e08a99`, sage `#b6c4a3` / `#6f8466`, ink `#2a2418`.

---

## File Structure

```
outputs/lbh-site/
├── css/
│   └── styles.css              ← Single source of truth, mobile-first
├── js/
│   └── main.js                 ← Theme toggle, cart state, quiz, configurator, hamburger nav
├── index.html                  ← Homepage
├── shop.html                   ← Full catalog (14 products, filter pills)
├── build-your-house.html       ← 3-step bundle configurator
├── quiz.html                   ← Scent quiz with results
├── the-house.html              ← Brand story / about
├── journal.html                ← Editorial / magazine layout
├── stocklist.html              ← Retailer directory (Goop, Nordstrom, FWRD + B&M)
├── products/
│   ├── mourning-wood.html      ← PDP — $95 fine fragrance (Oud, Cedar, Rose)
│   ├── cuffed.html             ← PDP — $95 fine fragrance (Leather, Raspberry, Tobacco)
│   ├── araki-40.html           ← PDP — $95 fine fragrance (Iris, Suede, White Tea)
│   ├── rocket-moon.html        ← PDP — $95 fine fragrance (Pink Pepper, Amber, Orange Flower)
│   ├── banana-hammock.html     ← PDP — $95 fine fragrance (Neroli, Coconut, Sandalwood)
│   ├── cannoli.html            ← PDP — $95 fine fragrance (Bergamot, Vetiver, Tonka)
│   ├── nudie.html              ← PDP — $95 fine fragrance (Clean Cotton, Sea Salt, Cedar)
│   └── discovery-set.html      ← PDP — $25 (3 × 2mL vials + $20 credit)
└── collections/
    ├── functional-fragrance.html
    ├── body-wash.html
    └── solid-serum-deodorant.html
```

---

## Design System (css/styles.css)

### Key Conventions
- **Mobile-first:** All layout breakpoints use `min-width`. Zero `@media (max-width)` in stylesheet.
- **CSS custom properties:** `--color-*`, `--font-*`, `--text-*` (fluid clamp), `--space-*`, `--px` / `--px-md` (horizontal page gutters), `--py-section` / `--py-section-md` (section vertical padding)
- **Safe-area support:** `--safe-bottom: env(safe-area-inset-bottom, 0px)` used on sticky ATC, cart drawer, footer
- **Touch targets:** `min-height: 44px` on all interactive elements
- **Dark mode:** `[data-theme='dark']` overrides, toggled by JS via localStorage

### Breakpoints
| Name | Width | Usage |
|------|-------|-------|
| sm | 480px | Email form stacking, trust grid |
| md | 560px | 2-col cards |
| lg | 640px | Main layout spacing bump |
| nav | 880px | Desktop nav links visible, hamburger hides |
| pdp | 940px | PDP 2-col layout |
| config | 860px | Configurator sidebar |
| house | 800px | Brand chapters 2-col |

### Component Classes
- `.hero` — homepage hero (1-col → 2-col at 900px, auto height → 92vh)
- `.pdp` / `.pdp__media` — product detail layout + gradient media panel
- `.scent-card` — product card with gradient art panel
- `.atc` — add to cart button (full width)
- `.atc-sticky` — mobile sticky ATC bar (visible <940px, safe-area aware)
- `.configurator` / `.config-body` / `.config-sidebar` — 3-step bundle builder
- `.quiz-wrap` / `.quiz-q` / `.quiz-result` — quiz state machine
- `.nav__hamburger` + `.nav__mobile` — hamburger + full-screen mobile nav overlay
- `.capture-dual` — dark 2-col email capture section
- `.cart-drawer` + `.cart-overlay` — slide-in cart (100vw on mobile, max 380px)
- `.filter-pill` — collection/shop filter controls

---

## JavaScript (js/main.js)

### Features
- **Theme toggle** — `[data-theme-toggle]` buttons, persists to localStorage
- **Cart state** — localStorage, tier discounts (2=10%, 3=15%, 4+=20%), free shipping progress bar ($75 threshold), upsell module, item remove
- **Cart drawer** — `[data-open-cart]` opens, `.cart-overlay` closes
- **Mobile nav** — `[data-menu-toggle]` toggles `.nav__mobile.open`
- **Sticky ATC** — IntersectionObserver hides sticky bar when main ATC is in view
- **Scroll animations** — IntersectionObserver fade-in on `.scent-card`, `.rev`, `.pair`, `.bundle-card`, `.journal-card`, `.cat`
- **Quiz** (`initQuiz()`) — auto-inits on `.quiz-wrap`, 5 questions, scent scoring, result display
- **Configurator** (`initConfigurator()`) — auto-inits on `.configurator`, 3 steps (pick scents → pick size → review), savings calculation

### Cart API (window.cart)
```js
window.cart.add({ id, name, type, price, color })
window.cart.remove(id)
window.cart.total()       // before discount
window.cart.tierDiscount() // 0, 0.10, 0.15, or 0.20
```

---

## Products & Pricing

| Product | Type | Price | Notes |
|---------|------|-------|-------|
| Mourning Wood | Fine Fragrance | $95 | Oud, Cedar, Rose — bestseller |
| Cuffed | Fine Fragrance | $95 | Leather, Raspberry, Tobacco |
| Araki 40 | Fine Fragrance | $95 | Iris, Suede, White Tea |
| Rocket Moon | Fine Fragrance | $95 | Pink Pepper, Amber, Orange Flower |
| Banana Hammock | Fine Fragrance | $95 | Neroli, Coconut, Sandalwood |
| Cannoli | Fine Fragrance | $95 | Bergamot, Vetiver, Tonka |
| Nudie | Fine Fragrance | $95 | Clean Cotton, Sea Salt, Cedar |
| Body Wash (3 scents) | Body Wash | $32 | |
| Solid Serum Deodorant (3 scents) | Deodorant | $28 | |
| Discovery Set | Set | $25 | 3 × 2mL + $20 credit |

**Bundle pricing:** 2 items = 10% off, 3 = 15% off, 4+ = 20% off

**Retail partners:** Goop (full collection), Nordstrom (fragrance + body), FWRD (fragrance). LA: The Grove, Century City, Goop Lab Brentwood. NYC: Columbus Circle, Union Square Rack.

---

## Figma Integration

- **Figma file key:** `LYYp2peJXbukQcR8a5tj8q`
- **URL:** `https://www.figma.com/design/LYYp2peJXbukQcR8a5tj8q`
- **Capture scripts** (double-click to run):
  - `capture-to-figma.command` — captures homepage (capture ID: `86e9390b-0907-4126-8d14-80ede41a2257`)
  - `capture-remaining-pages.command` — captures 5 more pages (Mourning Wood PDP, Build Your House, Quiz, The House, Journal)
- **How it works:** Scripts start a local Python HTTP server on port 8191, open pages with `#figmacapture=<ID>` hash params so the Figma capture.js can screenshot and submit

---

## Mobile-First Redesign (completed)

- All CSS `max-width` media queries → `min-width` (mobile-first inversion)
- Hero: starts as single-column, auto height on mobile → 2-col, 92vh at 900px+
- PDP media panel: `min-height` 320px mobile → 620px desktop
- Hamburger nav injected into all 18 HTML files (`[data-menu-toggle]` + `.nav__mobile` overlay)
- Inline paddings in editorial pages replaced with mobile-first values (16px gutter on phones → 48px on desktop)
- `env(safe-area-inset-bottom)` on sticky ATC, cart drawer footer, page footer
- Cart drawer full-width on mobile (capped at 380px on desktop)
- All interactive elements: `min-height: 44px` touch targets
- Email forms: stack on mobile, inline at 480px+

---

## Known Limitations / Future Work

- No real backend — cart is localStorage only, checkout goes nowhere
- Product images are CSS gradient art (no real photos)
- Figma capture IDs are single-use; generate new ones from Figma MCP if you need to re-capture
- Body wash and deodorant PDPs not built (use collection pages as landing)
- Mobile nav close button uses `data-menu-toggle` but could benefit from Escape key handler in JS
- `the-house.html` uses `var(--ink)` / `var(--cream)` / `var(--sage)` CSS var names (older naming) instead of `var(--lbh-ink)` etc — works because both are defined
