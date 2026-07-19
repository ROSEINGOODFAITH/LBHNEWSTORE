# LBH — Shopify Developer Handoff
> Prototype → Production. Last updated: May 2026.

This document is everything a Shopify developer needs to convert the static HTML/CSS prototype into a fully functional Shopify 2.0 Online Store. Read it in order: the sequence matters.

---

## 0. Priority Order

Build in this sequence. Each phase is shippable on its own.

| Phase | Template | Why First |
|-------|----------|-----------|
| 1 | `layout/theme.liquid` | Nav, announcement, cart drawer — every page needs this |
| 2 | `templates/product.json` + `sections/product-hero.liquid` | PDP is the money page. AOV depends on it. |
| 3 | `templates/index.json` + all homepage sections | Hero → Trending → Categories → Discovery is the proven funnel order |
| 4 | `templates/collection.json` | All collection pages share one template |
| 5 | `templates/page.*.json` | The House, Journal, Build Your House, Quiz |

---

## 1. Design Tokens → Shopify Theme Settings

Map each CSS variable to `config/settings_schema.json` + `config/settings_data.json` so merchants can update brand colors without touching code.

### Color Palette

| CSS Token | Hex | `settings_schema.json` ID | Label |
|-----------|-----|---------------------------|-------|
| `--lbh-cream` | `#f5ecdc` | `color_cream` | Background — Cream |
| `--lbh-cream-deep` | `#ecdfc8` | `color_cream_deep` | Background — Deep Cream |
| `--lbh-paper` | `#fbf5ea` | `color_paper` | Surface — Paper |
| `--lbh-pink` | `#f4b8c2` | `color_accent` | Accent — Pink |
| `--lbh-pink-deep` | `#e08a99` | `color_accent_deep` | Accent — Pink Deep |
| `--lbh-sage` | `#b6c4a3` | `color_sage` | Sage — Mid |
| `--lbh-sage-deep` | `#6f8466` | `color_sage_deep` | Sage — Deep (success state) |
| `--lbh-ink` | `#2a2418` | `color_ink` | Text — Ink |
| `--lbh-ink-soft` | `#5d564a` | `color_ink_soft` | Text — Muted |
| `--lbh-line` | `#c9bfa9` | `color_border` | Border |

> **Dark mode:** The prototype ships a full `[data-theme='dark']` overriding all surface tokens. Implement via a `data-theme` attribute on `<html>` toggled by `localStorage`. The `--lbh-ink` → `--lbh-cream` inversion is already defined in the CSS; no additional theme settings needed.

### Typography

| CSS Token | Value | Shopify Setting |
|-----------|-------|-----------------|
| `--font-display` | `'Instrument Serif'` (italic) | `type_header_font` → Instrument Serif |
| `--font-body` | `'Geist'` (all weights) | `type_body_font` → Geist (Google Fonts) |

**Load both from Google Fonts in `theme.liquid`:**
```liquid
<link href="https://fonts.googleapis.com/css2?family=Geist:wght@300;400;500;600;700&family=Instrument+Serif:ital@0;1&display=swap" rel="stylesheet">
```

> Do NOT use Shopify's built-in font picker for these two — it doesn't carry Instrument Serif italic. Load them directly.

### Type Scale (Fluid — clamp)

| Token | CSS Value | Usage |
|-------|-----------|-------|
| `--text-xs` | `clamp(0.75rem, 0.7rem + 0.25vw, 0.875rem)` | Labels, eyebrows, meta |
| `--text-sm` | `clamp(0.875rem, 0.8rem + 0.35vw, 1rem)` | Secondary body, nav links |
| `--text-base` | `clamp(1rem, 0.95rem + 0.25vw, 1.125rem)` | Body copy |
| `--text-lg` | `clamp(1.125rem, 1rem + 0.75vw, 1.5rem)` | Section leads, card headlines |
| `--text-xl` | `clamp(1.5rem, 1.2rem + 1.25vw, 2.25rem)` | Section titles |
| `--text-2xl` | `clamp(2rem, 1.2rem + 2.5vw, 3.5rem)` | Hero title |
| `--text-3xl` | `clamp(2.5rem, 1rem + 4vw, 5rem)` | Full-bleed editorial display |

### Spacing Scale

```css
--space-1: 0.25rem  --space-2: 0.5rem   --space-3: 0.75rem
--space-4: 1rem     --space-6: 1.5rem   --space-8: 2rem
--space-10: 2.5rem  --space-12: 3rem    --space-16: 4rem
--space-20: 5rem    --space-24: 6rem
--px: 1rem          /* mobile page padding */
--px-md: 1.5rem     /* desktop page padding */
--py-section: 3rem  /* mobile section padding */
--py-section-md: 5rem /* desktop section padding */
```

### Image Aspect Ratios

These tokens lock layout before photos load — critical for CLS on mobile.

| Token | Ratio | Used In |
|-------|-------|---------|
| `--img-ratio-portrait` | `3/4` | Product bottles, PDP hero, hero product image |
| `--img-ratio-landscape` | `16/10` | Editorial cards, journal covers |
| `--img-ratio-wide` | `21/9` | Full-bleed editorial banners |
| `--img-ratio-square` | `1` | Ingredient / benefit tiles |
| `--img-ratio-card` | `4/3` | Category + collection cards |

---

## 2. Template Map

| Page | Shopify Template | Section Files Needed |
|------|-----------------|----------------------|
| Homepage | `templates/index.json` | `announcement-bar`, `nav`, `hero`, `teaser-bar`, `trending`, `categories`, `discovery-set`, `editorial-full-bleed` (×2), `journal-feed`, `footer` |
| Product (all EDPs) | `templates/product.json` | `product-hero`, `scent-notes`, `you-may-also-like`, `editorial-feature` |
| Product (body wash, deodorant) | `templates/product.json` | Same template, different metafields |
| Collections / Fragrance | `templates/collection.json` | `collection-hero`, `product-grid`, `collection-filter` |
| Collections / Body Wash | `templates/collection.json` | Same template |
| Shop (all products) | `templates/collection.json` | Same template |
| The House (About) | `templates/page.the-house.json` | `page-hero`, `editorial-blocks`, `team` |
| Journal | `templates/blog.json` | `blog-hero`, `article-grid` |
| Build Your House (Bundles) | `templates/page.bundles.json` | `bundle-configurator` |
| Quiz | `templates/page.quiz.json` | `scent-quiz` |
| Discovery Set PDP | `templates/product.json` | Same as EDP |
| Stockists | `templates/page.stockists.json` | `stockist-map` |

---

## 3. Component Specs

### 3.1 Announcement Bar

**Liquid file:** `sections/announcement-bar.liquid`

```liquid
<div class="announce" role="region" aria-label="Site announcement">
  <div class="announce__track" aria-hidden="true">
    {% for block in section.blocks %}
      <span>{{ block.settings.text }}</span>
    {% endfor %}
    {%- comment -%}Duplicate for seamless marquee loop{%- endcomment -%}
    {% for block in section.blocks %}
      <span>{{ block.settings.text }}</span>
    {% endfor %}
  </div>
</div>
```

**Schema blocks:** Text (type `text`) — merchants add/remove individual messages.
**Animation:** `marquee` keyframe, 35s linear infinite, `translateX(-50%)`.
**Background:** `--lbh-ink`. Text: `--lbh-cream`. Size: `11px`, `letter-spacing: 0.12em`.

---

### 3.2 Navigation

**Liquid file:** `sections/header.liquid`

**Layout:** CSS Grid `auto 1fr auto` (logo | links | actions).

| Element | Mobile behavior | Desktop (≥880px) |
|---------|----------------|------------------|
| Logo | Always visible | Always visible |
| `.nav__links` | Hidden (`display:none`) | Visible (`display:flex`) |
| `.nav__hamburger` | Visible | Hidden |
| `.nav__cart` | Always visible | Always visible |

**Sticky behavior:** `position:sticky; top:0; z-index:50`. Frosted glass: `backdrop-filter:blur(12px)` over `color-mix(in oklab, var(--color-bg) 92%, transparent)`.

**Cart count badge:**
- Element: `.nav__cart-count`
- Updated by JS on quick-add
- Style: `--lbh-pink-deep` bg, `--lbh-cream` text, `border-radius:999px`, `font-size:9px`

**Mobile overlay:** `.nav__mobile` — full-screen overlay, `z-index:60`, toggled via `data-menu-toggle`. Respects `env(safe-area-inset-top)` and `env(safe-area-inset-bottom)` for iPhone notch/home indicator.

**Accessibility:**
- `aria-expanded` on hamburger button toggled by JS
- `aria-hidden="true"` on mobile overlay when closed
- Skip link `<a href="#main" class="sr-only">Skip to main content</a>` before announcement bar

---

### 3.3 Hero Section

**Liquid file:** `sections/hero.liquid`

**Layout:** Split two-column on desktop (content left, media right). Single column stacked on mobile (media first, content second — or content first depending on A/B test).

**Critical elements in order (top to bottom on mobile):**

1. **Sticker row** — `★ BESTSELLER ★` (pink) + `MADE IN CALIFORNIA` (ink). CSS class `.sticker .sticker--pink` / `.sticker--ink`.
2. **Eyebrow** — uppercase, `9px`, `letter-spacing:0.18em`. Content: `MADE IN CALIFORNIA · NON-ENDOCRINE DISRUPTING FRAGRANCES`.
3. **H1** — `--text-2xl`, Instrument Serif + italic `<em>`. Content: `The bathroom. Reinvented.`
4. **Sub-copy** — `--text-base`, `--lbh-ink-soft`. One sentence max.
5. **Social proof row** (`.hero__proof`) — MUST be above CTAs. See spec below.
6. **CTAs** — Primary + ghost. See button spec.
7. **Trust strip** — 4 icons: Cruelty-free, Phthalate-free, Vegan, 30-day returns.

**Social Proof Row (`.hero__proof`):**

```html
<div class="hero__proof" aria-label="Customer reviews">
  <span class="hero__proof-stars" aria-hidden="true">★★★★★</span>
  <span class="hero__proof-text">4.9 · 12,000+ orders · 45% repeat buyers</span>
</div>
```

Styles:
- Stars: `--lbh-pink`, `font-size:13px`, `letter-spacing:0.12em`
- Text: `--font-body`, `10px`, `rgba(245,236,220,0.7)` (over dark photo), `letter-spacing:0.08em`
- Gap: `--space-2` between stars and text

**Hero Media (`.hero__media`):**

```liquid
<div class="hero__bottle-wrap">
  <img
    src="{{ section.settings.hero_image | image_url: width: 800 }}"
    srcset="{{ section.settings.hero_image | image_url: width: 400 }} 400w,
            {{ section.settings.hero_image | image_url: width: 600 }} 600w,
            {{ section.settings.hero_image | image_url: width: 800 }} 800w"
    sizes="(min-width: 900px) 400px, 80vw"
    alt="{{ section.settings.hero_image.alt | default: product.title }}"
    class="hero__product-img"
    loading="eager"
    fetchpriority="high"
    width="480"
    height="600"
  />
</div>
```

- `loading="eager"` + `fetchpriority="high"` — this is LCP, never lazy-load it
- Aspect ratio: `--img-ratio-portrait` (3/4) — prevents layout shift before load
- Fallback: gradient halo visible when image absent

**Scent pills strip (`.hero__scent-strip`):**

```liquid
{% assign active_handle = section.settings.active_scent %}
{% for block in section.blocks %}
  <a href="{{ block.settings.product.url }}"
     class="hero__scent-pill{% if block.settings.product.handle == active_handle %} hero__scent-pill--active{% endif %}"
     role="listitem">
    {{ block.settings.label | upcase }}
  </a>
{% endfor %}
```

Products to include: Cannoli (active default), E-Mochi, Après Ski, Mourning Wood.

**Section Schema settings:**
- `hero_image` (image_picker)
- `hero_badge` (text) — e.g. "CANNOLI"
- `hero_title` (richtext)
- `hero_subtext` (textarea)
- `hero_proof_text` (text)
- `primary_cta_label` (text) + `primary_cta_url` (url)
- `secondary_cta_label` (text) + `secondary_cta_url` (url)
- `active_scent` (text) — handle of the featured product

---

### 3.4 Teaser Bar

**Liquid file:** `sections/teaser-bar.liquid`

**Layout:** Dark ink background, flex row, centered. Wraps on mobile.

**Elements:** Sticker (sage) + display italic text + ghost button.
**Content:** Configurable via schema (label, copy text, button label, button URL).
**Default content:** E-Mochi fan fave announcement.

---

### 3.5 Trending / Homepage Product Cards

**Liquid file:** `sections/trending.liquid`

**This section directly impacts the 8.4% cart add rate. Do not omit the quick-add button.**

**Card structure:**

```liquid
{% for block in section.blocks %}
  {% assign product = block.settings.product %}
  <article class="trending-card">
    <a href="{{ product.url }}" style="display:contents;">
      <div class="trending-card__art trending-card__art--{{ product.handle }}">
        <img
          src="{{ product.featured_image | image_url: width: 800 }}"
          srcset="{{ product.featured_image | image_url: width: 400 }} 400w,
                  {{ product.featured_image | image_url: width: 800 }} 800w"
          sizes="(min-width: 900px) 33vw, (min-width: 560px) 50vw, 100vw"
          alt="{{ product.featured_image.alt | default: product.title }}"
          class="trending-card__img"
          loading="lazy"
          width="480" height="640"
        />
        <div class="trending-card__stickers">
          <span class="trending-card__sticker trending-card__sticker--scent">
            {{ block.settings.scent_label | upcase }}
          </span>
          <span class="trending-card__sticker trending-card__sticker--status">
            {{ block.settings.status_label | upcase }}
          </span>
        </div>
      </div>
    </a>
    <div class="trending-card__info">
      <div class="trending-card__name">{{ product.title }}</div>
      <div class="trending-card__meta">{{ block.settings.meta }}</div>
      <div class="trending-card__tagline">{{ block.settings.tagline }}</div>
      <div class="trending-card__notes">{{ block.settings.notes }}</div>
      <div class="trending-card__price">{{ product.price | money_without_trailing_zeros }}</div>
      <div class="trending-card__actions">
        <button
          class="btn--quick-add"
          data-product-id="{{ product.variants.first.id }}"
          aria-label="Add {{ product.title }} to bag">
          + ADD TO BAG
        </button>
        <a href="{{ product.url }}" class="trending-card__cta--view">VIEW →</a>
      </div>
    </div>
  </article>
{% endfor %}
```

**Quick-add JS (replace static prototype `quickAdd()` with real Shopify AJAX):**

```javascript
document.querySelectorAll('.btn--quick-add').forEach(btn => {
  btn.addEventListener('click', async function () {
    const variantId = this.dataset.productId;
    const orig = this.textContent;

    this.textContent = '✓ ADDED TO BAG';
    this.classList.add('btn--quick-add--done');
    this.disabled = true;

    // Update cart count badge
    const countEl = document.querySelector('.nav__cart-count');

    try {
      const res = await fetch('/cart/add.js', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: variantId, quantity: 1 })
      });

      if (res.ok) {
        const cartRes = await fetch('/cart.js');
        const cart = await cartRes.json();
        if (countEl) countEl.textContent = cart.item_count;
      }
    } catch (e) {
      console.error('Quick-add failed', e);
    }

    setTimeout(() => {
      this.textContent = orig;
      this.classList.remove('btn--quick-add--done');
      this.disabled = false;
    }, 2200);
  });
});
```

**Quick-add states:**

| State | Background | Text | Behavior |
|-------|-----------|------|----------|
| Default | `--lbh-ink` | `--lbh-cream` | Clickable |
| Hover | `--lbh-pink-deep` | `--lbh-cream` | Darken |
| Loading/Done | `--lbh-sage-deep` | `--lbh-cream` | "✓ ADDED TO BAG", disabled for 2.2s |

**Cards to include by default (rank-ordered):**
1. E-Mochi — `★ #2 BESTSELLER ★`
2. Après Ski — `★ #3 BESTSELLER ★`
3. Mourning Wood — `★ CULT CLASSIC ★`

> **NOTE:** Cannoli is in the hero — it should NOT also appear in trending (redundant above fold). Mourning Wood belongs here as slot 3.

**Section Schema settings:**
- Up to 4 blocks, each with: `product` (product_picker), `scent_label` (text), `status_label` (text), `meta` (text), `tagline` (text), `notes` (text)

**Card art fallback gradients (in CSS, by product handle):**
```css
.trending-card__art--e-mochi     { background: linear-gradient(160deg,#f0dce8 0%,#d4b8d4 100%); }
.trending-card__art--apres-ski   { background: linear-gradient(160deg,#d8e8f0 0%,#a8c4d8 100%); }
.trending-card__art--mourning-wood { background: linear-gradient(160deg,#2a2418 0%,#5d564a 100%); }
.trending-card__art--cannoli     { background: linear-gradient(160deg,#f5e6c8 0%,#e8d4a8 100%); }
```

---

### 3.6 Category Cards

**Liquid file:** `sections/categories.liquid`

**Section must come BEFORE the Discovery Set section in `templates/index.json`.** This order was validated against the Shopify funnel — customers need to understand product types before the sampling CTA.

**Cards (3 in grid):**

| Card | Handle | Art gradient fallback |
|------|--------|-----------------------|
| Fragrance | `functional-fragrance` | `linear-gradient(160deg,#d4c8e8 0%,#c8b8d8 100%)` |
| Body Wash | `body-wash` | `linear-gradient(160deg,#b8d4e8 0%,#a8c8d8 100%)` |
| Deodorant | `solid-serum-deodorant` | `linear-gradient(160deg,#c8e8c8 0%,#b8d4a8 100%)` |

**Image spec:** `--img-ratio-card` (4/3). `sizes="(min-width:900px) 33vw, (min-width:560px) 50vw, 100vw"`.

---

### 3.7 Discovery Set Section

**Liquid file:** `sections/discovery-set.liquid`

**Position:** After Categories section, before first editorial full-bleed.

**This is the low-friction entry point for new visitors.** Treat the CTA button here as equal priority to the hero CTAs.

Key spec:
- Product card: Discovery Set featured image, title, sub-copy from metafield
- Price: `$25` (hero price, displayed without decimals)
- CTA: `TRY THE DISCOVERY SET · $25 →` — ghost-soft button style
- Trust copy below CTA: "Includes $20 credit toward any full-size purchase"

---

### 3.8 Editorial Full-Bleed

**Liquid file:** `sections/editorial-feature.liquid`

Two instances on homepage. Both are full-bleed with photo background + text overlay.

**Instance 1 — "Stop putting junk on your body"**
- Text alignment: left-aligned overlay (`.editorial-feature__overlay`)
- Photo: lifestyle/ingredients image
- Headline: Instrument Serif italic, `--text-3xl`
- Button: ghost cream button → `/the-house`

**Instance 2 — "Formulas that give a damn"**
- Text alignment: center (`.editorial-feature__overlay--center`)
- Center modifier styles:
  ```css
  .editorial-feature__overlay--center {
    justify-content: center;
    align-items: center;
    text-align: center;
    max-width: 100%;
    background: rgba(42,36,24,0.48);
  }
  ```
- Button: ghost cream button → collection or ingredients page

**Schema settings:** `bg_image` (image_picker), `eyebrow` (text), `title` (richtext), `body` (textarea), `cta_label` (text), `cta_url` (url), `overlay_style` (select: left | center | right)

**Image spec:** `--img-ratio-wide` (21/9) on desktop; switches to `--img-ratio-landscape` (16/10) on mobile.

---

### 3.9 Product Detail Page (PDP)

**Liquid file:** `sections/product-hero.liquid`
**Template:** `templates/product.json`

**Layout (desktop):** Two-column. Left: image gallery. Right: product info.
**Layout (mobile):** Single column. Images first (swipeable), then info.

**Required metafields (namespace `lbh`):**

| Metafield key | Type | Usage |
|--------------|------|-------|
| `lbh.scent_notes_top` | Single line text | Top notes, comma separated |
| `lbh.scent_notes_mid` | Single line text | Mid notes |
| `lbh.scent_notes_base` | Single line text | Base notes |
| `lbh.tagline` | Single line text | One-liner under product name |
| `lbh.story` | Multi-line text | 2–3 paragraph narrative |
| `lbh.ingredients` | Multi-line text | Full INCI list |
| `lbh.sticker_label` | Single line text | e.g. `★ #1 BESTSELLER ★` |

**PDP Info section (in order):**

1. `.pdp__sticker` — e.g. `★ #1 BESTSELLER ★` from metafield
2. `h1.pdp__title` — `product.title`, Instrument Serif, `--text-xl`
3. `.pdp__tagline` — from `lbh.tagline` metafield, italic, `--lbh-ink-soft`
4. `.pdp__price` — `product.price | money_without_trailing_zeros`, `--text-lg`, `--font-body`
5. `.pdp__variants` — variant selector (EDP 50ml / Solid Serum Deo 58g / Body Wash 8oz)
6. `.atc` button — `ADD TO CART / $90` — full width on mobile
7. `.pdp__trust` — icons: Free shipping over $75 · Cruelty-free · 30-day returns
8. Scent notes accordion — Top / Mid / Base, expandable
9. Product story — from `lbh.story` metafield
10. Ingredients — from `lbh.ingredients`, collapsed by default

**ATC Button spec:**
```css
/* Normal */
background: var(--lbh-ink); color: var(--lbh-cream);
font-family: var(--font-body); letter-spacing: 0.18em; font-size: 0.85rem;
padding: 16px 0; width: 100%;

/* Hover */
background: var(--lbh-pink-deep);

/* Loading */
background: var(--lbh-ink-soft); cursor: wait;

/* Added */
background: var(--lbh-sage-deep); /* "✓ ADDED TO BAG" for 2.2s */
```

**Variant selector:**
- Use `<fieldset>` + `<legend class="sr-only">` for accessibility
- Each variant: `<label>` wrapping `<input type="radio">` — pill style
- Active pill: `background: var(--lbh-ink); color: var(--lbh-cream)`
- Out of stock: `opacity: 0.4; text-decoration: line-through; pointer-events: none`

**Gallery:**
- Mobile: full-width swipeable (`overflow-x:auto; scroll-snap-type:x mandatory`)
- Desktop: static grid (thumbnail rail on left, main image right)
- Images: `--img-ratio-portrait` (3/4)
- `loading="eager"` on first image, `loading="lazy"` on remaining

---

### 3.10 Collection / Shop Grid

**Liquid file:** `sections/collection-grid.liquid`
**Template:** `templates/collection.json`

**Product card spec:**

```liquid
<article class="scent-card" data-filter-target="{{ product.handle }}">
  <a href="{{ product.url }}" class="scent-card__media">
    <div class="scent-card__art scent-card__art--{{ product.handle }}">
      <img
        src="{{ product.featured_image | image_url: width: 800 }}"
        srcset="{{ product.featured_image | image_url: width: 400 }} 400w,
                {{ product.featured_image | image_url: width: 800 }} 800w"
        sizes="(min-width: 900px) 25vw, (min-width: 560px) 50vw, 100vw"
        alt="{{ product.featured_image.alt | default: product.title }}"
        loading="lazy"
        width="480" height="640"
      />
      <div class="scent-card__sticker">
        {{ product.metafields.lbh.sticker_label }}
      </div>
    </div>
  </a>
  <div class="scent-card__body">
    <div class="scent-card__name">{{ product.title }}</div>
    <div class="scent-card__sub">{{ product.metafields.lbh.tagline }}</div>
    <div class="scent-card__notes">{{ product.metafields.lbh.scent_notes_top }}</div>
    <div class="scent-card__price">{{ product.price | money_without_trailing_zeros }}</div>
    <a href="{{ product.url }}" class="btn btn--primary btn--small">
      SHOP {{ product.title | upcase }} →
    </a>
  </div>
</article>
```

**Products to include in Fragrance collection (ranked by sales):**
1. Cannoli — `★ #1 BESTSELLER ★`
2. E-Mochi — `★ #2 BESTSELLER ★`
3. Après Ski — `★ #3 BESTSELLER ★`
4. Mourning Wood — `CULT CLASSIC`
5. Not Vanilla — new
6. Araki 40 — new
7. Nudie EDP
8. Banana Hammock
9. Rocket Moon
10. Cuffed

---

## 4. Button System

| Class | Style | Usage |
|-------|-------|-------|
| `.btn.btn--primary` | `--lbh-ink` bg, `--lbh-cream` text | Main CTAs |
| `.btn.btn--ghost` | transparent bg, `--lbh-cream` border+text | Over dark backgrounds |
| `.btn.btn--ghost-soft` | transparent bg, `--lbh-ink` border+text | Over cream backgrounds |
| `.btn.btn--small` | Same as above, reduced padding | Cards, inline CTAs |
| `.btn--quick-add` | `--lbh-ink` bg, full-width in card | Homepage trending + collection grid |
| `.atc` | `--lbh-ink` bg, full-width | PDP add to cart |

**All buttons:** `font-family: var(--font-body)`, `letter-spacing: 0.18em`, `font-size: 0.85rem`, `font-weight: 500`, uppercase, `min-height: 44px`.

---

## 5. Responsive Breakpoints

| Breakpoint | Value | Key changes |
|-----------|-------|-------------|
| Mobile (base) | `< 560px` | Single column everywhere. Hamburger nav. Stack all grids. |
| Tablet | `≥ 560px` | 2-col product grids. Trending cards 2-up. |
| Desktop nav | `≥ 880px` | Nav links visible. Hamburger hidden. |
| Desktop layout | `≥ 900px` | Hero splits 2-col. Grids go 3-col. |
| Max container | `1240px` | Content doesn't go wider. |

> **The 90% mobile rule:** When making a tradeoff between mobile and desktop, mobile wins. Every single time.

---

## 6. Asset Directory

Map the following prototype asset paths to Shopify CDN in `theme.liquid` using `{{ 'filename' | asset_url }}`. Upload all production images to Shopify Files.

```
assets/
  hero/
    cannoli-hero.jpg          → hero section, Cannoli PDP
    cannoli-hero_400.jpg
    cannoli-hero_600.jpg
    cannoli-hero_800.jpg
  products/
    e-mochi-pdp.jpg           → E-Mochi card + PDP
    apres-ski-pdp.jpg         → Après Ski card + PDP
    mourning-wood-pdp.jpg     → Mourning Wood card + PDP
    cannoli-pdp.jpg
    banana-hammock-pdp.jpg
    nudie-pdp.jpg
    araki-40-pdp.jpg
    rocket-moon-pdp.jpg
    cuffed-pdp.jpg
    discovery-set-pdp.jpg
  categories/
    fragrance.jpg             → category card
    body-wash.jpg
    deodorant.jpg
  editorial/
    editorial-01.jpg          → "Stop putting junk on your body"
    editorial-02.jpg          → "Formulas that give a damn"
  journal/
    journal-01.jpg
    journal-02.jpg
    journal-03.jpg
```

**All images must be provided at minimum 2× the display size.** Shopify's CDN will serve the appropriate size via `image_url: width: X`.

**Required srcset widths per image type:**
- Hero: 400w, 600w, 800w
- Product cards: 400w, 800w
- Editorial full-bleed: 800w, 1200w, 1600w
- Category cards: 480w, 800w

---

## 7. Shopify-Specific Implementation Notes

### Cart Drawer
The prototype has `.nav__cart-count` and `data-open-cart` on the BAG button. Wire this to Shopify's native Ajax Cart API or use the Dawn theme's cart drawer as a base.

### Metaobject for Scent Notes
Rather than metafields, consider a `Scent` metaobject with fields: `top_notes`, `mid_notes`, `base_notes`, `story`, `tagline`. Reference it from each product via a metaobject reference field. This makes it easier to display notes consistently across PDP, collection cards, and the quiz.

### Section Rendering
Use `sections_groups` in `config/settings_data.json` to ensure the announcement bar and header render on all page types via `layout/theme.liquid` — not in individual templates.

### Liquid Image Filter
Every `<img src>` in the prototype maps to:
```liquid
{{ image | image_url: width: 800 }}
```
Never use the raw image URL from Shopify admin — always use the filter with explicit width for CDN optimization.

### Font Loading
The CSS includes `font-display: swap` by default via Google Fonts `&display=swap`. This prevents invisible text during load — critical on the hero headline.

### Dark Mode
Dark mode state is stored in `localStorage('theme')`. On page load, set `document.documentElement.dataset.theme` before first paint to prevent flash. Add to `theme.liquid` `<head>`:
```html
<script>
  try {
    var t = localStorage.getItem('lbh-theme');
    if (t) document.documentElement.dataset.theme = t;
  } catch(e) {}
</script>
```

### Performance Budget
- LCP target: < 2.5s on mobile 4G
- Cannoli hero image must be `loading="eager"` + `fetchpriority="high"`
- All below-fold images: `loading="lazy"`
- No render-blocking JS — all scripts deferred or async
- Target Lighthouse score: ≥ 85 mobile Performance

---

## 8. Accessibility Checklist

- [ ] Skip link (`<a href="#main" class="sr-only">`) in `theme.liquid` before announce bar
- [ ] All `<img>` tags have descriptive `alt` attributes (not empty, not "product image")
- [ ] All icon-only buttons have `aria-label`
- [ ] Mobile nav overlay: `aria-hidden="true"` when closed, `aria-hidden="false"` + focus trap when open
- [ ] `aria-expanded` toggled on hamburger button
- [ ] Color contrast ≥ 4.5:1 for all body text — `--lbh-ink` on `--lbh-cream` passes
- [ ] Variant radio inputs use `<fieldset>` + `<legend class="sr-only">`
- [ ] Announcement bar marquee `aria-hidden="true"` on the scrolling track
- [ ] Cart count badge readable by screen reader (update `aria-label` on cart button when count changes)
- [ ] Quick-add buttons: `aria-label="Add [Product Name] to bag"`
- [ ] Touch targets: all buttons and links ≥ 44×44px (enforced by CSS `min-height:44px`)
- [ ] Focus ring: `:focus-visible { outline: 2px solid var(--lbh-pink-deep) }` — already in CSS
- [ ] Form inputs (quiz, bundle configurator) labeled with `<label for="...">` or `aria-label`
- [ ] `lang="en"` on `<html>`

---

## 9. Known Open Questions for Development

1. **E-Mochi and Après Ski product pages** — Only Cannoli, Mourning Wood, and a few legacy PDPs exist in the prototype. E-Mochi and Après Ski PDPs need to be built. Use `products/cannoli.html` as the template reference.

2. **Cart drawer vs. cart page** — Prototype only has a count badge. Decide: full cart drawer slide-in (higher conversion, more dev) vs. redirect to `/cart` page (simpler).

3. **Discovery Set product type** — Does the Discovery Set have variants (e.g., "pick 3 scents")? If yes, the variant selector spec changes significantly.

4. **Quiz outcomes** — `quiz.html` exists but outcome logic is not implemented. Define the scent recommendation algorithm before building.

5. **Bundle configurator** — `build-your-house.html` layout exists. Shopify implementation depends on whether bundles use `product bundles` app or a custom Liquid approach.

6. **Not Vanilla and Cuffed EDPs** — Product cards exist in the collection prototype but no PDPs were built. Create from Cannoli PDP template.

7. **Stockists map** — `stockist.html` layout requires a Google Maps embed or a third-party map app.

8. **Email capture** — No Klaviyo popup or footer form is in the prototype. Needs to be added. Connect to Klaviyo via their Shopify app — do not custom-build this.

---

## 10. CSS File Reference

All styles live in `css/styles.css` (1,695 lines). The file is organized into these sections in order:

1. `:root` design tokens (lines 1–91)
2. `[data-theme='dark']` overrides (93–106)
3. Base reset + body (108–143)
4. Announcement bar (145–148)
5. Nav + hamburger + mobile overlay (150–310)
6. Hero section (312–480)
7. Trending / product cards (482–580)
8. Category cards (582–640)
9. Discovery Set section (642–680)
10. Editorial full-bleed (682–760)
11. PDP styles (762–920)
12. Collection grid / scent cards (922–1040)
13. Buttons (1042–1120)
14. Journal feed (1122–1180)
15. Footer (1182–1260)
16. Utility classes (1262–1310)
17. Animations (1312–1360)
18. Dark mode surface overrides (1362–1420)
19. Accessibility overrides (1422–1460)
20. Component additions from conversion audit (1462–1695)

When building Shopify, copy `css/styles.css` verbatim to `assets/styles.css`. Load it from `theme.liquid`:
```liquid
{{ 'styles.css' | asset_url | stylesheet_tag }}
```

---

*End of Handoff. Questions → david@un8brands.com*
