// app/lib/cream-config.js
// Per-scent body-cream PDP config — assets + verbatim copy extracted from
// explore.laurelbathhouse.com/collection/body-cream/* and laurelbathhouse.com
// product pages (visually verified 2026-07-17). Template debris intentionally
// excluded ("2409 Reviews", face-moisturizer template reviews, "No PEGs"/"No
// Silicones" badges — contradict the INCI, EWG seal — unverified for this
// formula, "No Baking Soda" — deodorant leftovers).
//
// Approved cleanups only: "moisturiser"→"moisturizer", "Choose you"→proper,
// actives count standardized to NINE (David-approved), "renews" over
// "exfoliates". NO PRICES in this file — prices come from the Storefront API.

// Shared assets — identical across the explore body-cream pages.
export const CREAM_SHARED = {
  // Jar/dollop centerpiece for the "What's inside" callout diagram.
  jarCallout:
    'https://framerusercontent.com/images/1dZOsLzsfvxk4iZI81NliZjZcg.png?width=1052&height=1052',
  // Cream swipe on skin — texture macro (explore BH page).
  textureSkin:
    'https://framerusercontent.com/images/QLXVjWjCQ6rw9YP3fkqGvgCZ3jY.jpeg?width=736&height=930',
  // Grayscale cream drip macro (explore In The Buff page).
  textureMacro:
    'https://framerusercontent.com/images/EIn5AzG14x0qyQZoxZIn54L7M0.jpg?width=1200&height=1800',
  // Additional cream texture (explore Cuffed page, advanced-formulation band).
  textureSwirl:
    'https://framerusercontent.com/images/RP93MECLyyYPGrlTNOb1ZoZkgs.jpeg?width=1080&height=1350',
  // Clairscent molecule GIF — same shared asset as wash/deo pages.
  clairscentGif:
    'https://framerusercontent.com/images/216zgLxd1Sg2lRhAOzgJ218w1eM.gif',
  // Laurel-hills photo — us-vs-them backdrop (reuse of the wash vs asset).
  vsImage:
    'https://framerusercontent.com/images/S8qMAlzWDelfvaswdcpNnjMHP38.webp?width=1024&height=1024',
  // The Melt — 4-frame texture strip (verified explore assets, cropped via CSS
  // object-position so no frame ever renders empty).
  meltFrames: [
    'https://framerusercontent.com/images/QLXVjWjCQ6rw9YP3fkqGvgCZ3jY.jpeg?width=736&height=930',
    'https://framerusercontent.com/images/RP93MECLyyYPGrlTNOb1ZoZkgs.jpeg?width=1080&height=1350',
    'https://framerusercontent.com/images/EIn5AzG14x0qyQZoxZIn54L7M0.jpg?width=1200&height=1800',
    'https://framerusercontent.com/images/QLXVjWjCQ6rw9YP3fkqGvgCZ3jY.jpeg?width=736&height=930',
  ],
  // Full INCI — VERBATIM from laurelbathhouse.com body-cream product pages.
  inci: 'Aqua, Caprylic/Capric Triglyceride, C12-15 Alkyl Benzoate, Glycerin, Dimethicone, Glyceryl Stearate, PEG-100 Stearate, Sorbitol, Stearic Acid, Cetyl Alcohol, Glyceryl Stearate SE, Rice Ferment Filtrate (Sake), Carthamus Tinctorius (Safflower) Seed Oil, Carbomer, Panthenol, Sodium PCA, *CO Glycerin, Sodium Hydroxide, Sodium Hyaluronate (Hyaluronic Acid), Disodium EDTA, *CO Humulus Lupulus (Hops) Extract, *CO Lavandula Angustifolia (Lavender) Flower/Leaf/Stem Extract, *CO Calendula Officinalis Flower Extract, *CO Chamomilla Recutita (Matricaria) Flower Extract, *CO Citrus Limon (Lemon) Peel Extract, *CO Cucumis Sativus (Cucumber) Seed Extract, *CO Camellia Sinensis Leaf Extract, *CO Pyrus Malus (Apple) Fruit Extract, *CO Spirulina Platensis Extract, Ascorbic Acid (Vitamin C), Tocopheryl Acetate (Vitamin E), Retinyl Palmitate (Vitamin A), Phenoxyethanol, Ethylhexylglycerin.',
  inciNote: '*CO Certified Organic',
};

// Keyed by CHANNEL product handle. scentHandle = EDP scent-story key.
// washHandle / deoHandle are channel-verified same-scent products; every one
// is still resolved live before rendering (missing or sold-out ⇒ hidden).
export const CREAM_CONFIG = {
  'daily-drench-body-cream': {
    scentHandle: null, // In The Buff — unscented, no scent story.
    unscented: true,
    displayTitle: 'In The Buff',
    swatchLabel: 'In The Buff (unscented)',
    notesLine: null,
    introLine:
      "This naturally un-fragranced, pro-grade, supercharged body cream floods skin with vital hydrating ingredients for long-lasting moisture that's never heavy or greasy.",
    heroImage:
      'https://framerusercontent.com/images/fexJTIvZXDe6bP1HeZJOnfqoc.jpg?width=1600&height=1600',
    swatchImage:
      'https://framerusercontent.com/images/GOfQcUmWpzoQyU3iCaN0F6h4n2A.webp?width=400&height=400',
    // Neutral texture full-bleed replaces the scent cinema for unscented.
    textureImage:
      'https://framerusercontent.com/images/EIn5AzG14x0qyQZoxZIn54L7M0.jpg?width=1600&height=2400',
    washHandle: null,
    deoHandle: null,
  },
  'daily-drench-body-cream-cuffed': {
    scentHandle: 'cuffed-edp',
    unscented: false,
    displayTitle: 'Cuffed',
    swatchLabel: 'Cuffed',
    // Verbatim from the explore Cuffed body-cream page.
    notesLine: 'sun bleached leather / tobacco / raspberry',
    introLine:
      'This silky, vegan and organic body cream conditions and soothes skin with nine active ingredients for your best skin yet.',
    heroImage:
      'https://framerusercontent.com/images/YYEOclN3lpDzNBykJauPX8oRkAI.jpg?width=1600&height=1600',
    swatchImage:
      'https://framerusercontent.com/images/BZH6z6XX1B0SeuIvahHeJr5jn18.webp?width=400&height=400',
    // Hand-held bottle lifestyle shot from the explore Cuffed page.
    lifestyleImage:
      'https://framerusercontent.com/images/VyDYdiHMPylwCUNrfC9TnodvKvM.jpeg?width=864&height=1184',
    washHandle: 'cuffed',
    deoHandle: 'solid-serum-deodorant',
  },
  'daily-drench-body-cream-banana-hammock': {
    scentHandle: 'banana-hammock-edp',
    unscented: false,
    displayTitle: 'Banana Hammock',
    swatchLabel: 'Banana Hammock',
    // Verbatim from the explore Banana Hammock body-cream page.
    notesLine: 'dew-kissed bergamot / whipped coconut / sunbaked teak',
    introLine:
      'A workhorse of ingredients that both moisturizes and mildly renews, with powerful calming agents that create a protective barrier preventing moisture loss.',
    heroImage:
      'https://framerusercontent.com/images/wWYWZOrXcfgUIsDXeQaILt8yk.jpg?width=1600&height=1600',
    swatchImage:
      'https://framerusercontent.com/images/UCTTnWUYeCBJkdli2r504PumpA.webp?width=400&height=400',
    washHandle: null,
    deoHandle: 'solid-serum-deodorant-banana-hammock',
  },
  'daily-drench-body-cream-rocket-man': {
    scentHandle: 'rocket-man-edp',
    unscented: false,
    displayTitle: 'Rocket Man',
    swatchLabel: 'Rocket Man',
    // Verbatim from the explore Rocket Man body-cream page.
    notesLine: 'pink peppercorn / egyptian orange flower / amber',
    introLine:
      'A workhorse of ingredients that both moisturizes and mildly renews, with powerful calming agents that create a protective barrier preventing moisture loss.',
    heroImage:
      'https://framerusercontent.com/images/Gdold7GrItKi2mGLqEc4qxLE.jpg?width=1600&height=1600',
    swatchImage:
      'https://framerusercontent.com/images/8JWDCRHrpUUkmM2vinXRQc8jc.webp?width=400&height=400',
    washHandle: null,
    deoHandle: null,
  },
};

// Every channel body cream — the swatch row (order = display order).
export const CREAM_SIBLING_HANDLES = Object.keys(CREAM_CONFIG);

// The Samplers — universal safety-net upsell.
export const CREAM_DISCOVERY_HANDLES = ['fine-fragrance-discovery-set'];
