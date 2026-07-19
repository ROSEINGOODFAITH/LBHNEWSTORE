// app/lib/bundle-config.js
// Shared bundle-tier constants — SINGLE SOURCE for tier messaging.
// These mirror the REAL Shopify DISCOUNT CODES created 2026-07-18
// (Admin: "Bundle & Save 15%/25%/40% (code)" — BUNDLE15 / BUNDLE25 / BUNDLE40,
// min quantity 2/4/6, combinesWith product/order = false so exactly one tier
// applies; verified via draftOrderCalculate: 2+BUNDLE15→15%, 6+BUNDLE40→40%,
// 2+BUNDLE40→$0 (min quantity enforced server-side)).
// The earlier automatic discounts are DEACTIVATED — tiers only apply when the
// /bundles builder applies the matching code, so the discount is gated to the
// folder flow. The storefront NEVER computes final prices from these — savings
// shown next to them are estimates until the code is applied.

export const BUNDLE_TIERS = [
  {min: 2, max: 3, pct: 0.15, label: '15%', range: '2–3 items', code: 'BUNDLE15'},
  {min: 4, max: 5, pct: 0.25, label: '25%', range: '4–5 items', code: 'BUNDLE25'},
  {min: 6, max: null, pct: 0.4, label: '40%', range: '6+ items', code: 'BUNDLE40'},
];

/** Current unlocked tier for a given item count (null below 2). */
export function tierForCount(count) {
  let current = null;
  for (const t of BUNDLE_TIERS) if (count >= t.min) current = t;
  return current;
}

/** Next tier above the given count (null when maxed out). */
export function nextTierForCount(count) {
  for (const t of BUNDLE_TIERS) if (count < t.min) return t;
  return null;
}

// Curated bundle/pack SKU handles — rendered on /bundles only when they
// resolve on the channel AND are availableForSale. Also excluded from the
// mix & match builder grid (they ARE bundles).
export const CURATED_BUNDLE_HANDLES = [
  'cuffing-season',
  '3-pack-discovery-pack',
  'new-discovery-set',
  'fine-fragrance-discovery-set',
  '3-pack-nudie',
  '3-pack-nudie-1',
  '3-pack-nudie-2',
  '6-pack-araki-40-special',
  'cuffed',
  'launch-special-araki-40',
];
