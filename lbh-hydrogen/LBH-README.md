# LBH Hydrogen — Fused Redesign (A+B+C) · MVP

Shopify Hydrogen storefront implementing the approved fused design: **One-Thumb speed** (buy-in-hero, quick-add everywhere) + **Giftbox AOV** (ritual upsell in the buy box, live-savings sets) + **Scent Worlds** (three-act world PDPs with David's verbatim scent stories).

Built 2026-07-08 · Hydrogen `2026.4.4` · React Router 7 · plain CSS (no Tailwind/Polaris).
**Status: build ✅ · typecheck ✅ · SSR smoke test ✅ (home 200, PDP 200, cart wired).**

---

## Run it

```bash
npm install
npm run dev        # uses mock.shop until env is set — LBH sections will be empty
```

Connect the real store — create `.env`:

```bash
SESSION_SECRET="something-random"
PUBLIC_STORE_DOMAIN="8619432.myshopify.com"        # or laurelbathhouse.myshopify.com — check admin
PUBLIC_STOREFRONT_API_TOKEN="<storefront access token>"
PUBLIC_STOREFRONT_ID="<optional>"
PUBLIC_CHECKOUT_DOMAIN="www.laurelbathhouse.com"
```

Easiest: `npx shopify hydrogen link` then `npx shopify hydrogen env pull` (I could not mint a Storefront token — the connector's safety policy blocks token creation, correctly).

Deploy to Oxygen: `npx shopify hydrogen deploy` (creates a **preview** deployment — nothing touches the live site; cutover remains DNS-only, done by you, per the locked rule).

---

## Locked rules — how each is honored

| Rule | Implementation |
|---|---|
| Live prices only (Jul 8) | Zero hardcoded prices. All money renders via `<Money>` from Storefront API. `scent-stories.js` price fields **deleted**. Sale = `compareAtPrice > price` → automatic strikethrough. |
| Search & Discovery upsells (Jul 8) | PDP `productRecommendations(intent: COMPLEMENTARY)` feeds both the "Complete the ritual" checkboxes and the single "Pairs well with" card. No hardcoded pair maps. |
| New products flow from CMS (Jul 8) | Homepage is collection-driven: `homepage-hero`, `homepage-fragrances`, `homepage-bundles`, `homepage-cross-sell`. Create them in admin, drag products in — zero deploys. Until then, channel-verified fallback handles render (see `app/lib/home-config.js`). |
| "Samplers", never samples/letters | Grep-audited clean. |
| Klaviyo reviews, not Judge/Okendo | `KlaviyoReviews.tsx` renders Klaviyo widget containers (`klaviyo-star-rating-widget`, `klaviyo-reviews-widget`). Add your Klaviyo onsite JS snippet (company ID) to finish — until then the slot is invisible, no fake stars. |
| Channel is source of truth | All fallback handles verified against Publication `306637373749` on 2026-07-08 (snapshot: `../lbh-hydrogen-data/catalog-snapshot.json`). |
| Never touch live / DNS | This is a separate storefront build. No theme writes, no publishing, no DNS. |
| Min clicks, ~$250 carts | Land → add → checkout = 3 taps. Ritual add-ons are one checkbox each inside the buy box. Cart drawer has free-shipping progress ($29). |

## What's intentionally NOT in (honesty over mockery)

- **Tier discounts (2=10% etc.)** — old prototype promised them, but no Shopify automatic discount exists. Wire a Shopify "Buy X get Y%" automatic discount first, then add the messaging.
- **Subscriptions** — needs a selling plan (deferred in your backlog).
- **World loop videos** — every hero/world card has a `FadingVideo` slot (rAF crossfade per your motion spec). Paste mp4 URLs into `worldMeta.videoSrc` in `app/lib/scent-stories.js`.

## Key files

```
app/lib/scent-stories.js      ← your verbatim stories + worldMeta (era tags, gradients, video slots)
app/lib/home-config.js        ← collections, fallback handles, marquee copy, free-ship threshold
app/styles/app.css            ← full LBH design system (Instrument Serif + Geist, cream/ink/pink/sage)
app/components/lbh/Motion.tsx ← FadingVideo (rAF crossfade), BlurText, Reveal, Marquee, Ticker
app/components/lbh/LbhProductCard.tsx ← card + one-tap QuickAdd
app/routes/_index.tsx         ← fused homepage
app/routes/products.$handle.tsx ← world PDP (three acts + ritual upsell + sticky ATC)
app/components/PageLayout.tsx / Header.tsx / Footer.tsx ← LBH chrome + cart drawer w/ free-ship bar
```

## Your punch list (needs you / admin access)

1. `hydrogen link` + `env pull` (or paste a Storefront token into `.env`).
2. Create the 4 homepage collections and curate them.
3. Verify Search & Discovery complementary recs are set per product (drives PDP upsell).
4. Add Klaviyo onsite snippet for reviews/stars.
5. Drop world loop video URLs into `scent-stories.js`.
6. Fix the Wave-8 handle collisions when ready (araki/rocket-man/banana-hammock EDP 404s — same as before; aliases in scent-stories cover stories, but products must exist to sell).
7. Deploy preview via Oxygen → A/B against live.
