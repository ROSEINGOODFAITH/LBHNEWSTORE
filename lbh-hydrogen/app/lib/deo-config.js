// app/lib/deo-config.js
// Per-scent deodorant PDP config — assets extracted from
// explore.laurelbathhouse.com/collection/deodorant/* (David's published pages,
// visually verified 2026-07-17). Template debris intentionally excluded
// (body-cream "Why Is This Special?" copy, "2409 Reviews", drop counts).
//
// NO PRICES in this file — prices always come from the Storefront API.

// Shared assets — identical across all explore deodorant pages.
export const DEO_SHARED = {
  // Grey cutaway/mechanism render of the stick — the diagram centerpiece.
  stickCutout:
    'https://framerusercontent.com/images/HSHA4T4mKlsaz8BJSCNFah71Wk.png?width=395&height=673',
  // "Enter A Smarter Deo" lifestyle shot (pits up, dark).
  smarterDeoImage:
    'https://framerusercontent.com/images/Dfoe1Lm78qaNY75M9AczjD1n6PU.png?width=1786&height=1448',
  // pH-balanced serum panel image.
  serumImage:
    'https://framerusercontent.com/images/FE3ApbTrkDYVt47bmLV3Uz5hLBk.png?width=1090&height=1278',
  // Advanced skin-first formula wide band.
  skinFirstBand:
    'https://framerusercontent.com/images/x2QGjH4v6xiZ9mhefnXxausnkmA.png?width=1800&height=497',
  // "FROM THE DIRTY MINDS" band image.
  dirtyMindsBand:
    'https://framerusercontent.com/images/CGzzlg8WpRHSgoed0CVlmjP2E.png?width=1809&height=875',
  // Clairscent molecule GIF (same asset as the wash pages).
  clairscentGif:
    'https://framerusercontent.com/images/216zgLxd1Sg2lRhAOzgJ218w1eM.gif',
  // Laurel-hills photo — us-vs-them backdrop (reuse of the wash vs asset).
  vsImage:
    'https://framerusercontent.com/images/S8qMAlzWDelfvaswdcpNnjMHP38.webp?width=1024&height=1024',
};

// Keyed by CHANNEL product handle. scentHandle = EDP scent-story key.
// washHandle / creamHandle / pack handles are channel-verified; every one is
// still resolved live before rendering (missing or sold-out ⇒ tile hidden).
export const DEO_CONFIG = {
  'mourning-wood-deodorant': {
    scentHandle: 'mourning-wood-edp',
    heroImage:
      'https://framerusercontent.com/images/FCFAkTLxTclSLPUT39wQKv1AY.jpg?width=1600&height=1600',
    swatchImage:
      'https://framerusercontent.com/images/97bNisTXYSUW4TFKtChQLvBzJgQ.webp?width=400&height=400',
    confessionImage:
      'https://framerusercontent.com/images/TbEQwmUtzhw0g1RhHTG2EflSf4.png?width=1034&height=1500',
    packHandles: ['2-pack-mourning-wood-1', '3-pack-mourning-wood-1'],
    washHandle: 'natural-body-wash',
    creamHandle: null,
  },
  'solid-serum-deodorant': {
    scentHandle: 'cuffed-edp',
    heroImage:
      'https://framerusercontent.com/images/7fNa6rAacaep7gQjAdDT6F1M.jpg?width=1600&height=1600',
    swatchImage:
      'https://framerusercontent.com/images/dnwuSwCaNu1chrvEy5wPEkdEGE.webp?width=400&height=400',
    confessionImage:
      'https://framerusercontent.com/images/wCE5roKeTcVETDj5dPA656c1Un8.png?width=1060&height=1500',
    packHandles: ['2-pack-cuffed', '3-pack-cuffed-1'],
    washHandle: 'cuffed',
    creamHandle: 'daily-drench-body-cream-cuffed',
  },
  'solid-serum-deodorant-banana-hammock': {
    scentHandle: 'banana-hammock-edp',
    heroImage:
      'https://framerusercontent.com/images/qXrBrYYcmUNoJdWYtywEV0L56Ro.jpg?width=1600&height=1600',
    swatchImage:
      'https://framerusercontent.com/images/TIU7lIxtWb8lVIM7oDjxSii2R4.webp?width=400&height=400',
    confessionImage:
      'https://framerusercontent.com/images/NMF7K5g4TIz4G2BxJgo5VQiEs.png?width=1030&height=1500',
    packHandles: ['2-pack-banana-hammock-deo', '3-pack-banana-hammock-deo'],
    washHandle: null,
    creamHandle: 'daily-drench-body-cream-banana-hammock',
  },
  cannoli: {
    scentHandle: 'cannoli-edp',
    heroImage:
      'https://framerusercontent.com/images/AONKv7PXMr2GwkznqT7NvyoNIxo.jpg?width=1600&height=1600',
    swatchImage:
      'https://framerusercontent.com/images/C570rfWa7gqzorL8bYOYdoUAeo.webp?width=400&height=400',
    confessionImage: null,
    // Pre-wired (2026-07-18): no Cannoli deo pack products exist in Shopify
    // yet — tiles stay hidden until David creates + publishes products with
    // exactly these handles (mirror the Cuffed pack products).
    packHandles: ['2-pack-cannoli-deo', '3-pack-cannoli-deo'],
    washHandle: null,
    creamHandle: null,
  },
  'e-mochi': {
    scentHandle: 'e-mochi-edp',
    // No explore page exists yet for E-Mochi deo — Shopify media only.
    heroImage: null,
    swatchImage: null,
    confessionImage: null,
    // 2-pack published to the channel 2026-07-18; 3-pack pre-wired for when
    // the product exists.
    packHandles: ['2-pack-e-mochi-deo', '3-pack-e-mochi-deo'],
    washHandle: null,
    creamHandle: null,
  },
};

// Every live deodorant single — the swatch row (order = display order).
export const DEO_SIBLING_HANDLES = Object.keys(DEO_CONFIG);

// Deo discovery pack, then the Samplers as the universal fallback.
export const DEO_DISCOVERY_HANDLES = [
  '3-pack-discovery-pack',
  'fine-fragrance-discovery-set',
];
