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
  crossSell: ['natural-body-wash', 'cannoli'],
  samplers: 'fine-fragrance-discovery-set',
};

// Marquee + trust copy. Editable strings only — no prices here (prices come from Shopify).
export const ANNOUNCEMENTS = [
  'Free US shipping over $29',
  '40,000+ happy customers',
  'Hand-filled in Los Angeles',
];

export const TRUST_ITEMS = ['Vegan', 'Phthalate-free', '30-day returns', 'Made in LA'];

// Free-shipping threshold (USD) for the cart progress bar — matches the live store offer.
export const FREE_SHIPPING_THRESHOLD = 29;
