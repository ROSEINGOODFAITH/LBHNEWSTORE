// app/lib/home-config.js
// Merchandising configuration for the homepage.
//
// COLLECTION-DRIVEN (locked rule, July 8 2026): "add new products, new bundles, etc."
// Each section first tries its Shopify collection; if the collection doesn't exist
// (or is empty) it falls back to the handle lists below — all verified against the
// LBH Hydrogen Wave 1 channel (Publication 306637373749, 2026-07-08).
//
// David: create these collections in Shopify admin and drag products in — the
// homepage updates with zero code deploys:
//   homepage-hero        → 1 product (the hero world; falls back to cannoli-edp)
//   homepage-fragrances  → the "Trending now" rail
//   homepage-bundles     → the "Nothing here travels alone" sets
//   homepage-cross-sell  → the body wash / deodorant duo

export const HOME_COLLECTIONS = {
  hero: 'homepage-hero',
  fragrances: 'homepage-fragrances',
  bundles: 'homepage-bundles',
  crossSell: 'homepage-cross-sell',
};

export const HOME_FALLBACK_HANDLES = {
  hero: 'cannoli-edp',
  fragrances: ['e-mochi-edp', 'apres-ski-edp', 'not-vanilla-edp', 'adaptive-eau-de-parfum'],
  bundles: ['cannoli-bundle', '1-year-supply-of-lbh', 'cuffing-season'],
  // Wash + deo — the head-to-toe ritual trio (David 2026-07-18: row 3 must be
  // the deodorant, not another fragrance). Overridden by the
  // homepage-cross-sell collection whenever it has products.
  crossSell: ['natural-body-wash', 'solid-serum-deodorant'],
  // Best Sellers sampler kit (David 2026-07-18 — not the Core line set).
  samplers: 'fine-fragrance-discovery-set-pre-order',
};

// Shop-by-category tiles. `handle` is the Shopify collection each tile should
// link to — the homepage loader checks each handle exists and falls back to
// /collections/all when it doesn't (guaranteed no 404s). Imagery reuses the
// brand ingredient tiles from category-education.js.
import {BRAND_EDUCATION} from './category-education';

// Handles verified against live admin collections 2026-07-19 (David: tiles
// were falling back to /collections/all because `fragrance` and `deodorant`
// don't exist as collections).
export const CATEGORY_TILES = [
  {title: 'Fine Fragrance', handle: 'functional-fragrance', img: BRAND_EDUCATION.ingredientTiles[1].img},
  {title: 'Body Wash', handle: 'body-wash', img: BRAND_EDUCATION.ingredientTiles[0].img},
  {title: 'Serum Deodorant', handle: 'solid-serum-deodorant', img: BRAND_EDUCATION.ingredientTiles[2].img},
  {title: 'Body Cream', handle: 'body-cream', img: BRAND_EDUCATION.ingredientTiles[3].img},
];

// Marquee + trust copy. Editable strings only — no prices here (prices come from Shopify).
export const ANNOUNCEMENTS = [
  'Free US shipping over $29',
  '40,000+ happy customers',
  'Hand-filled in Los Angeles',
];

export const TRUST_ITEMS = [
  'Vegan',
  'Phthalate-free',
  '30-day returns',
  'Hand-filled in Los Angeles',
];

// Free-shipping threshold (USD) for the cart progress bar — matches the live store offer.
export const FREE_SHIPPING_THRESHOLD = 29;

// Klaviyo PUBLIC company/site ID (safe to embed — it's the public API key).
// Env var PUBLIC_KLAVIYO_COMPANY_ID overrides this when set on Oxygen.
export const KLAVIYO_COMPANY_ID = 'SFF72y';

// ---------------------------------------------------------------------------
// PULSE launch hero (homepage v4, David-approved 2026-07-18).
// Real unlisted Shopify product: pulse-eau-de-parfum-pre-release ($68).
// The hero is config-driven (NOT a storefront query — unlisted products aren't
// published to the channel). exploreUrl + klaviyoListId are owner-supplied:
// the email capture renders a "list opens soon" fallback until listId is set.
export const PULSE_LAUNCH = {
  title: 'Pulse',
  handle: 'pulse-eau-de-parfum-pre-release',
  edition: 'Coming soon · Our 12th scent',
  eraTag: "THE '80S WORKOUT CRAZE",
  notes: 'NEROLI BLOSSOM · JASMINE LYCRA · CONCORD MUSK',
  kicker: 'A unique floral with a concord grape twist.',
  image:
    'https://cdn.shopify.com/s/files/1/0861/9432/3765/files/COVER_9bd0ba3e-e09b-48a0-8539-7540bd2e7d05.jpg?v=1778011403',
  gradient: 'linear-gradient(165deg,#2a1a2e 0%,#6b2a55 45%,#f7668e 100%)',
  exploreUrl: '', // Pulse explore PDP — David supplies when live
  klaviyoListId: '', // "Pulse Waitlist" Klaviyo list ID — David supplies
};

// Values banner — David's copy VERBATIM (2026-07-18). Do not edit.
export const VALUES_BANNER = {
  lines: [
    'Hand-crafted Scents.',
    'Naturally derived fragrance oils.',
    'Ethically Sourced ingredients.',
  ],
  tagline: '— Because you come first.',
  from: 'from David and Laura (Founders)',
};
