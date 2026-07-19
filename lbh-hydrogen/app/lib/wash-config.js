// app/lib/wash-config.js
// Per-scent body-wash PDP config — assets + verbatim intro lines extracted from
// explore.laurelbathhouse.com/collection/body-wash/* (David's published pages,
// visually verified 2026-07-17). Template debris intentionally excluded
// (Flaus reviews, probiotic moisturiser copy, price stacks).
//
// NO PRICES in this file — prices always come from the Storefront API.

// Shared assets — identical across all four explore pages.
export const WASH_SHARED = {
  // "Enter A Smarter Lather" pour/stream shot (dark bg, gel stream).
  pourImage:
    'https://framerusercontent.com/images/qC5DjyTFySHUpRW1Fq2USABCTps.png?width=1416&height=2540',
  // Laurel-hills "Hollywood sign" photo — us-vs-them backdrop.
  vsImage:
    'https://framerusercontent.com/images/S8qMAlzWDelfvaswdcpNnjMHP38.webp?width=1024&height=1024',
  // Clairscent molecule GIF.
  clairscentGif:
    'https://framerusercontent.com/images/216zgLxd1Sg2lRhAOzgJ218w1eM.gif',
};

// Keyed by CHANNEL product handle. scentHandle = EDP scent-story key.
export const WASH_CONFIG = {
  'natural-body-wash': {
    scentHandle: 'mourning-wood-edp',
    displayTitle: 'The Original Mourning Wood',
    introLine:
      "This is more than just a body wash — it's care for your skin, with a scent that lingers long after. What started as our first body wash continues on in its original bottle/design.",
    heroImage:
      'https://framerusercontent.com/images/xlGpTmfsu5AHOjfIomvX1h40.jpg?width=1600&height=1600',
    swatchImage:
      'https://framerusercontent.com/images/BgZrWGckaUilK5wCaZG3TxLUHMg.jpg?width=400&height=400',
  },
  cuffed: {
    scentHandle: 'cuffed-edp',
    displayTitle: 'New Lighter Scented Cuffed',
    qualifier: '2 pack only',
    introLine:
      'New Look. New Size. For those more sensitive to scent. Somewhere between unscented and Cuffed — “Cuffed Lite” — for an almost fragrance free formula!',
    heroImage:
      'https://framerusercontent.com/images/dUZzIGw1w20YP2dGCPhqguPiMt8.png?width=1600&height=2000',
    swatchImage:
      'https://framerusercontent.com/images/Rk7qVEr6RKPkuxhQB8VlC1r1iL0.webp?width=400&height=500',
  },
  nudie: {
    scentHandle: 'nudie-edp',
    displayTitle: 'Nudie',
    introLine:
      "This isn't just a body wash — it's a refreshing, skin-loving thrill that soothes, nourishes, and lingers like memory.",
    heroImage:
      'https://framerusercontent.com/images/D5dnyxqjxjiiazVX7q2oAsbsE.png?width=1500&height=1500',
    swatchImage:
      'https://framerusercontent.com/images/5Aft4ZVH44fv07YkPcRKT9MTBc.webp?width=400&height=400',
  },
  'natural-body-wash-1': {
    scentHandle: 'araki-40-edp',
    displayTitle: 'Araki 40',
    introLine:
      "This isn't just a body wash — it's a nostalgic rush for the senses. Co-created with musician SCARLXRD, it's crafted to nourish, soothe, and leave a mark that lingers.",
    heroImage:
      'https://framerusercontent.com/images/IXczOYsesTMj5xuzgnKYhT2iz1s.jpg?width=1600&height=1600',
    swatchImage:
      'https://framerusercontent.com/images/O3uDuiBp2OeiVBA3lOPBkQpeks.jpg?width=400&height=400',
  },
};
