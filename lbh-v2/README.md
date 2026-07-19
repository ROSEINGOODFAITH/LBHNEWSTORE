# LBH v2 — Fused build (A + B + C)

Mobile-first (390px base), vanilla HTML/CSS/JS. No frameworks, no build step — drop-in ready as a Hydrogen/Liquid design spec.

## Pages
- `index.html` — homepage: Cannoli world hero with fast buy card → trust strip → quick-add rail → Discovery Set → named sets (Full Cannoli / Build Your House / Morning Ritual) → worlds portal → wash+deo duo → tier strip → reviews → email capture
- `product-cannoli.html` — world PDP: notes ticker → hero with buy card + "Complete the ritual" upsell (live price math) → Act I story → Act II notes as set pieces → Act III craft → reviews → final buy → sticky ATC

## Dropping in real video
Every hero/world card has a FadingVideo slot implementing the rAF crossfade spec (500ms fades, 0.55s fade-out lead, manual loop, no CSS transitions):

```html
<div class="media-slot" data-video-src="https://your-cdn/cannoli-loop.mp4">
  <div class="kb"></div>   <!-- gradient Ken Burns fallback, stays until video loads -->
</div>
```

Paste an mp4 URL into `data-video-src` — that's it. Empty = gradient fallback.

## Swapping product photography
Product cards use `.kb-mini` gradient divs. Replace with `<img>` (same aspect-ratio container prevents layout shift).

## Cart
`localStorage`, tier discounts (2=10% / 3=15% / 4+=20%), free-shipping bar ($29), in-drawer upsell row. API: `window.cart.add({id,name,price,meta,art})`.

## Conversion logic baked in
- Cannoli = hero (outsells prior hero 5× per Shopify data)
- Quick-add on every card (attacks the 8.4% cart-add leak)
- Stars + order counts at every decision point (missing on live site)
- Riddle-style contained upsell inside the buy box, delta pricing, variant-swap ready
- Discovery Set as risk reversal, one tap
- Kept: $29 free-ship bar, scarcity voice, "the house" language, sticky ATC
