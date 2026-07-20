// app/lib/scent-stories.js
// Source of truth for all LBH scent stories. Copy is VERBATIM — David's voice is locked.
// Ported from the Perplexity handoff bundle (2026-07-08) with one structural change:
// PRICE FIELDS REMOVED per locked rule (July 8, 2026): "Scent Stories should correlate
// pricing with what's active on the website." Prices ALWAYS come from the Storefront API
// at runtime. Components must never render a hardcoded price string.
//
// worldMeta added for the Scent Worlds PDP design (era tag + gradient fallback while
// world loop videos are pending). Video URLs land in worldMeta.videoSrc.
//
// OPTIONAL per-scent fields (ADDED — never invent values, owner supplies verbatim):
// - marqueeLine: string — Act II scrolling marquee headline. Falls back to
//   "<first hero chip>, and then some." when unset.
// - ingredients: string — full INCI list for the Act III accordion. Renders
//   nothing when unset. DO NOT populate without owner-supplied copy.

export const SCENT_STORIES = {
  'cuffed-edp': {
    handle: 'cuffed-edp',
    title: 'Cuffed',
    feelsLike: 'Sun-worn leather and tension — effortlessly magnetic',
    editionMeta: '50ML · EAU DE PARFUM',
    // Heart/base per David 2026-07-19 (note 16): heart = Tobacco, base =
    // Raspberry ("then comes the surprise" — raspberry is the late reveal).
    notes: {top: 'Sun Bleached Leather', heart: 'Tobacco', base: 'Raspberry'},
    heroChips: ['SUN-BLEACHED LEATHER', 'TOBACCO', 'RASPBERRY'],
    // Act II lede — story open + David's added raspberry line (note 19, verbatim).
    ledeText:
      "Our most loved scent is back! Cuffed is more than just a season; it's a love letter to tension and contact. Cuffed's unisex notes open with a spark of sun-worn leather — familiar, alive, and effortlessly magnetic. Rich tobacco unfurls, wrapping everything in warmth and ease.\nThen comes the surprise — a hit of raspberry that pulls you in— bright, unexpected, addictive.",
    story: [
      "Our most loved scent is back! Cuffed is more than just a season; it's a love letter to tension and contact. Cuffed's unisex notes open with a spark of sun-worn leather — familiar, alive, and effortlessly magnetic. Rich tobacco unfurls, wrapping everything in warmth and ease.",
      'Then comes the surprise — a hit of raspberry that pulls you in — bright, unexpected, addictive. What lingers is softness with command — it’s magnetic, unforgettable.',
      'A scent that locks to your memory, long after the moment is over.',
    ],
    kicker: null,
    founderProse:
      "A cocktail bar at golden hour. Someone's leather jacket draped on the back of a chair. The raspberry on the rim of a glass you didn't order but somehow keep sipping. Cuffed is the warm pull of late nights you don't want to leave.",
    crossSell: ['araki-40-edp', 'rocket-man-edp', 'not-vanilla-edp', 'sampler'],
    hasStockGuardrail: true,
    variantId: 'gid://shopify/ProductVariant/52936782151989',
    // Real review published on laurelbathhouse.com — do NOT invent quotes for
    // other scents; David supplies them (ADDED field, copy above untouched).
    pinnedQuote: {
      text: 'Omg! Cuffed is delicious… truly one of the best scents I own!',
      author: 'Arivas L. · Verified buyer',
    },
    worldMeta: {
      eraTag: 'Golden hour · the cocktail bar',
      gradient: 'linear-gradient(150deg,#2d1a14 0%,#6b4433 55%,#b0806a 100%)',
      videoSrc: '',
      // Story-zone campaign stills from the published explore page (visually verified).
      inspoImages: ['https://framerusercontent.com/images/2Pah4KzllQjU1erZZr04FsqwvI.jpg', 'https://framerusercontent.com/images/B7wrdXfNdFkzIdhSA9CdoOIJ5vg.png'],
      heroBackground: 'https://framerusercontent.com/images/ujaH9WsAOgnPAmaDOY7v7L7C7o.jpg',
      bottleImage: 'https://framerusercontent.com/images/nMjWMRsTVnvfaKGFt9yjwG0bG4.png',
      identityLine: "It's Cuffing Season. Nostalgia with a hint of something new.",
      marqueeLine: "IT'S CUFFING SEASON",
      interstitial: {img: 'https://framerusercontent.com/images/cU2DRPXRWBHuUSiCqkQq3SHkUA.jpeg', line: 'A scent that locks to your memory, long after the moment'},
      // Act II palette probed from explore/cuffed (2026-07-19): deep tobacco
      // #1c1209 ground, warm-cream body #d8c8b4, display cream #f4e4cf.
      actBg: '#1c1209',
      actInk: '#d8c8b4',
      ledeColor: '#f4e4cf',
      // Note images re-paired: tobacco macro → heart, raspberry macro → base.
      noteImages: ['https://framerusercontent.com/images/FH3lW5wT7iKoafcVSIVtKJ1ZY.jpg', 'https://framerusercontent.com/images/JMUVvq1ZxHanNagaScNSaf3v8s.jpeg', 'https://framerusercontent.com/images/HY8J4TEjfN7hFXt94UbFG4znG7k.jpeg'],
      inspoCollage: ['https://framerusercontent.com/images/uHN6WVS7pwbFsNJYFCfD4JQOUo.jpg', 'https://framerusercontent.com/images/2NPbYEQpiQR1nnpcvXELjEOGNG8.png', 'https://framerusercontent.com/images/AgvGLKKxZCKw8NQCuo14oFUenrU.jpeg'],
      closerImage: 'https://framerusercontent.com/images/ZuCqgvxLnwjdTzhFW0lcAIRyMHQ.png',
    },
  },

  'cannoli-edp': {
    handle: 'cannoli-edp',
    title: 'Cannoli',
    feelsLike: "Warm pastry and a hint of danger, Little Italy's golden age",
    // Act II marquee — verbatim from explore.laurelbathhouse.com/fragrance/cannoli
    // (also the identityLine — same source line on the published page).
    marqueeLine: 'You can go a long way with a smile, but you can go a lot further with a smile and a cannoli.',
    editionMeta: 'OUR 6TH SCENT · EAU DE PARFUM · 50ML',
    // Heart/base per David 2026-07-19: heart = Pistachio, base = Cinnamon Milk
    // (matches the explore note-order header).
    notes: {top: 'Sicilian Lemon', heart: 'Pistachio', base: 'Cinnamon Milk'},
    heroChips: ['SICILIAN LEMON', 'PISTACHIO', 'CINNAMON MILK'],
    story: [
      'Our 6th scent is a tribute to the golden age of Little Italy. The streets smelled of fresh pastry, warm sugared almonds, and just a hint of danger.',
      'Cannoli opens with a juicy bite of pistachio and a zesty Sicilian lemon. Then comes the creamy indulgence: vanilla and milk swirl with a dust of cinnamon and powdered sugar, with pistachio cracking underneath it all.',
      'A gourmand, yes — but rated R for crimes of passion and indulgent delights. This is a pastry for adults. A fragrance that whispers family, loyalty, refined taste, and a willingness to settle the score.',
      "The scent of power, baked daily in the 1970s ovens of Arthur Avenue, and carried on the skin like a signature you can't erase.",
    ],
    kicker: 'Leave the gun. Take the cannoli.',
    founderProse:
      'A backroom in 1974. Velvet booths, espresso cups stained with lipstick, the sugared steam of pastry rising through smoke. Cannoli is what loyalty smells like the morning after — sweet, knowing, slightly dangerous. You wear it for the people who already know your name.',
    crossSell: ['e-mochi-edp', 'araki-40-edp', 'rocket-man-edp', 'sampler'],
    hasStockGuardrail: false,
    // Verbatim from the published product description.
    ingredients: 'Olfactive family: Gourmand. Lactonic. Each ingredient is sustainably sourced, with upcycled extracts gathered from community-focused projects around the world.',
    variantId: 'gid://shopify/ProductVariant/52936035959093',
    worldMeta: {
      eraTag: 'Chapter 06 · Little Italy, 1970s',
      gradient: 'linear-gradient(150deg,#3d3121 0%,#7a5c33 45%,#c9a86a 100%)',
      videoSrc: '',
      // Explore-page assets (visually verified): campaign still w/ bottle in hand
      // (hero), chiaroscuro table scene (interstitial), story-zone stills (inspo).
      heroBackground: 'https://framerusercontent.com/images/S4PP51PeVGq3URAEoeQcafIQNtk.png',
      interstitial: {img: 'https://framerusercontent.com/images/nK7nCzAfyJtti2iTAKZgSqqfoG8.png', line: "The scent of power, baked daily in the 1970s ovens of Arthur Avenue, and carried on the skin like a signature you can't erase."},
      inspoImages: ['https://framerusercontent.com/images/Jmvur06NYoVMzm61VtRfkVlrLI.png', 'https://framerusercontent.com/images/56L9Xg0wxqYmYN8g7bVLeLY7FA.png'],
      bottleImage: 'https://framerusercontent.com/images/rJOaxU4N2IbmwfV5aT70yYsyA0.png',
      // Identity line — David 2026-07-19 (note 6), verbatim caps.
      identityLine:
        'THE SCENT OF POWER, BAKED DAILY IN THE 1970S OVENS OF ARTHUR AVENUE, AND CARRIED ON THE SKIN LIKE A SIGNATURE YOU CAN’T ERASE',
      // Act II palette — David: "green with white font"; green probed from
      // explore/cannoli (#234f21 story ground).
      actBg: '#234f21',
      actInk: '#ffffff',
      ledeColor: '#ffffff',
      // Note images re-paired to heart=Pistachio, base=Cinnamon Milk.
      noteImages: ['https://framerusercontent.com/images/MjoYZDEReCxcLEx0hojqcdTsJA.png', 'https://framerusercontent.com/images/5MyCOei3z94Ike92cE0HelfaeOU.png', 'https://framerusercontent.com/images/tdwKFpTpeCZ7qdpIFV8ZPhxnE4.png'],
      inspoCollage: ['https://framerusercontent.com/images/6PRF20a03xyhWlzlSUbZvMq4wc.jpg', 'https://framerusercontent.com/images/dbuFRilZ0k8gYPqvPEX66eE320.jpeg', 'https://framerusercontent.com/images/AaDUKuGS7fxJTEkrVh2wv6XZMmc.png'],
      closerImage: 'https://framerusercontent.com/images/I5VqkTVS0J6IIfnte718IDuQqB8.png',
    },
  },

  'e-mochi-edp': {
    handle: 'e-mochi-edp',
    title: 'E-Mochi',
    feelsLike: 'Cozy digital nostalgia — when the internet was smaller',
    // Act II marquee — David 2026-07-19 (note 21).
    marqueeLine: 'Future you is watching you through your memories.',
    // Act II lede — the entire first section copy from the explore page,
    // VERBATIM as supplied by David 2026-07-18 (\n = paragraph breaks).
    ledeText:
      'Our newest scent. A tribute to when the internet was smaller.\nE-Mochi is a portal — A time when a single pixel could be a whole universe.\nPillowy mochi marshmallow—soft, cozy, almost glowing— pulls you in deeper with a luxurious Japanese fig — ripe and golden like a secret level you only find if you keep going.',
    editionMeta: 'OUR NEWEST SCENT · EAU DE PARFUM · 50ML',
    // Heart/base per David 2026-07-19 (note 20): heart = Japanese Fig,
    // base = Rice Milk.
    notes: {top: 'Mochi Marshmallow', heart: 'Japanese Fig', base: 'Rice Milk'},
    heroChips: ['MOCHI MARSHMALLOW', 'JAPANESE FIG', 'RICE MILK'],
    // Verbatim from the published product description.
    ingredients: 'Top: Fig, Mochi Marshmallow Skin. Mid: Jasmin, Sweet Rice Milk. Base: Vanilla Bean, Kinako Powder.',
    story: [
      'Our newest scent. A tribute to when the internet was smaller.',
      'E-Mochi is a portal — a time when a single pixel could be a whole universe. Pillowy mochi marshmallow — soft, cozy, almost glowing — pulls you in deeper with a luxurious Japanese fig, ripe and golden like a secret level you only find if you keep going.',
      'This is digital nostalgia bottled — cozy sweet notes balanced with a rich fig that feels grown, evolved, grounded — real.',
    ],
    kicker: null,
    founderProse:
      'A bedroom in 2003. CRT glow on your face, the dial-up handshake still ringing in your ears, a half-eaten mochi on the desk. e-Mochi is the comfort of a smaller internet — soft, sweet, almost edible — and the version of yourself you only show to people you trust the password with.',
    crossSell: ['cannoli-edp', 'not-vanilla-edp', 'nudie-edp', 'sampler'],
    hasStockGuardrail: false,
    variantId: 'gid://shopify/ProductVariant/52936041726261',
    worldMeta: {
      eraTag: 'Chapter 09 · a smaller internet, 2003',
      // Lede color — matched to the explore page's pink display type.
      ledeColor: '#f7668e',
      gradient: 'linear-gradient(150deg,#4a3644 0%,#8f6a86 55%,#e8cede 100%)',
      videoSrc: '',
      // Story-zone anime/manga stills (visually verified). No heroBackground on
      // purpose: the page's only campaign stills carry baked-in "E-MOCHI" title
      // type that would double with our h1 — hero falls back to inspoImages[0].
      inspoImages: ['https://framerusercontent.com/images/X5TQjunclfYFXTLfJvR3gFLR99s.png', 'https://framerusercontent.com/images/10HxLz5reL6hkW033uN3a2ra874.jpg'],
      bottleImage: 'https://framerusercontent.com/images/G7yTT36oOL1E2IHsnGKKstLGon0.png',
      interstitial: {img: 'https://framerusercontent.com/images/4AFYrWyD8ttlBevnuuEKVOX40.jpeg', line: 'CONNECTION IS TIMELESS'},
      // Identity: statement only (David removed "Through your memories."),
      // then a published still + the explore follow-up line (note 11).
      identityLine: 'This is digital nostalgia, bottled.',
      identityImage: 'https://framerusercontent.com/images/10HxLz5reL6hkW033uN3a2ra874.jpg',
      identityFollowLine: 'Cozy sweet notes are balanced with a rich fig that feels grown, evolved, grounded — real.',
      noteImages: ['https://framerusercontent.com/images/Iul5CUk7VR1YgbmqjUzn4LdMsmk.jpg', 'https://framerusercontent.com/images/Tp8ujkf9TgjcG0JWSuG4sh338lk.jpeg', 'https://framerusercontent.com/images/7Fmm8ldNBBdEZPSDNZlTn4hiv0.jpeg'],
      inspoCollage: ['https://framerusercontent.com/images/e5KQg843vEQTtAEZS5nAJo9CDP0.jpeg', 'https://framerusercontent.com/images/Wgk0vGyIRaNyye18kBE5cY5TUjM.jpeg', 'https://framerusercontent.com/images/MyzLCCvE7JMHzYicSIQ5lVkfmw.jpeg', 'https://framerusercontent.com/images/8gA16mzVzUSGPMETB7hgMIcBrk.webp'],
      closerImage: 'https://framerusercontent.com/images/wv9nctUnvKjbgEIE0PaBuFyVJlo.png',
    },
  },

  'not-vanilla-edp': {
    handle: 'not-vanilla-edp',
    title: 'Not Vanilla',
    feelsLike: 'Intimate caramel and melting amber — complex, addictive, a little evil',
    editionMeta: 'EAU DE PARFUM · 50ML',
    // Heart/base per David 2026-07-19: heart = Caramel Resin, base = Jasmine Noir.
    notes: {top: 'Vanilla Orchid', heart: 'Caramel Resin', base: 'Jasmine Noir'},
    heroChips: ['VANILLA ORCHID', 'CARAMEL RESIN', 'JASMINE NOIR'],
    ingredients: 'Top: Muguet. Mid: Jasmine, Caramel, Lavender. Base: Amber, Patchouli, Vanilla.',
    // Act II marquee — verbatim from explore.laurelbathhouse.com/fragrance/not-vanilla-me
    marqueeLine: 'The echo of pleasure and desire.',
    story: [
      "Not Vanilla opens with vanilla orchid — a more floral, jasmine-like note. It's vanilla seen through petals instead of bakery-sweet, and quietly addictive. Then, rich caramel and amber melt, giving a golden warmth that lingers on skin. It's one of our most personal scents — intimate, complex, and more addictive the closer you get.",
      'Not Vanilla slips easily from daytime sweater to late-night skin — the kind of scent you find yourself reaching for again and again.',
    ],
    kicker: null,
    founderProse:
      "Most vanillas walk in like they own the room. This one doesn't. Not Vanilla is the vanilla you weren't expecting — seen through jasmine instead of bakery sugar, closer to skin than to dessert. The kind of scent someone leans in to ask about, then keeps thinking about on the drive home.",
    crossSell: ['nudie-edp', 'cuffed-edp', 'e-mochi-edp', 'sampler'],
    hasStockGuardrail: false,
    variantId: 'gid://shopify/ProductVariant/52936041431349',
    worldMeta: {
      eraTag: 'Late night · closer than it looks',
      // Note-name accent — matches the Framer explore page chartreuse.
      noteAccent: '#d9d824',
      // Hero stage assets — from the published explore.laurelbathhouse.com Not
      // Vanilla page (owner-directed). Admin metafields override these.
      heroBackground: 'https://framerusercontent.com/images/HgQJt43m1s2Alze4U9yH3BOVU.png',
      bottleImage: 'https://framerusercontent.com/images/H2uhzGA3BvgfGotv2TLgo2MyvWc.png',
      gradient: 'linear-gradient(150deg,#2e2418 0%,#6b5432 55%,#c9a86a 100%)',
      videoSrc: '',
      inspoImages: ['https://framerusercontent.com/images/sAw7aNsboIY89zQgCxEmrycGY4.png', 'https://framerusercontent.com/images/oIijwOb15g0KvX9SKHrkWHCjtc.png'],
      // Published explore-page assets/copy (client's own page) — all optional;
      // other scents simply skip the sections these feed.
      interstitial: {img: 'https://framerusercontent.com/images/ypLyqq3BSiJeYHjKBc0xsFwBKU.png', line: 'Please. Please. Please. The echo of pleasure and desire.'},
      identityLine: "You're far from ordinary.",
      noteImages: ['https://framerusercontent.com/images/oIijwOb15g0KvX9SKHrkWHCjtc.png', 'https://framerusercontent.com/images/sAw7aNsboIY89zQgCxEmrycGY4.png', 'https://framerusercontent.com/images/K1zLTvfMZHq7jDZfpnXBFfVzQ.jpeg'],
      inspoCollage: ['https://framerusercontent.com/images/aDbHjFOLQGmldMsPVHYyLU9BCDs.jpeg', 'https://framerusercontent.com/images/9vlsdpTBUBVHosdYDW5erbNfM.webp', 'https://framerusercontent.com/images/hFP47hOiGHC0pbCPrTqZVs6BbI0.jpeg', 'https://framerusercontent.com/images/HLQJjvUZkfjYHv5GUkB7DVn2MaI.jpg'],
      closerImage: 'https://framerusercontent.com/images/dSesrThR0JgTUM0RDuh6ZXjwSVo.png',
    },
  },

  'araki-40-edp': {
    handle: 'araki-40-edp',
    title: 'Araki 40',
    feelsLike: 'Tokyo, 1974 — a romantic pull between past and future',
    editionMeta: 'OUR 4TH SCENT · EAU DE PARFUM · 50ML',
    // Heart/base per David 2026-07-19 (notes 22/24): heart = Almond,
    // base = Cedar Wood.
    notes: {top: 'Cherry Blossom', heart: 'Almond', base: 'Cedar Wood'},
    heroChips: ['CHERRY BLOSSOM', 'ALMOND', 'CEDAR WOOD'],
    // Act II lede — story open + David's added line (note 26, verbatim).
    ledeText:
      "Our 4th scent. Inspired by the streets of Tokyo, 1974. It carries a quiet romantic pull to the traditional past but clashes with an unavoidable grab to the future.\nAraki 40 opens with vintage cherry blossom and toasted almond—soft, sweet, and full of memory. As it deepens, black cherry adds richness that's grounded by warm cedar wood.",
    story: [
      'Our 4th scent. Inspired by the streets of Tokyo, 1974. It carries a quiet romantic pull to the traditional past but clashes with an unavoidable grab to the future.',
      "Araki 40 opens with vintage cherry blossom and toasted almond — soft, sweet, and full of memory. As it deepens, black cherry adds richness that's grounded by warm cedar wood.",
      "It's a scent built on contrasts that pair perfectly — floral and wood, sweetness and smoke; evolving like a familiar song that is uniquely new.",
    ],
    kicker: 'A connection to the past. A desire for the more.',
    founderProse:
      'A vintage camera in a Shinjuku window, 1974. The smell of toasted almond from a stall down the block, blossoms drifting onto wet pavement. Araki 40 is the contradiction we keep returning to — soft and grown at the same time, the past held up against the future without flinching.',
    crossSell: ['rocket-man-edp', 'cuffed-edp', 'apres-ski-edp', 'sampler'],
    hasStockGuardrail: false,
    variantId: 'gid://shopify/ProductVariant/52937486467381',
    worldMeta: {
      eraTag: 'Chapter 04 · Tokyo, 1974',
      gradient: 'linear-gradient(150deg,#33222a 0%,#7a4a5c 55%,#e8b8c8 100%)',
      // Act II palette probed from explore/araki-40 (2026-07-19): salmon
      // #ff8989 ground, black display type, ink body.
      actBg: '#ff8989',
      actInk: '#2c2d31',
      ledeColor: '#111111',
      videoSrc: '',
      // Japan-coded story-zone stills only (visually verified — RM leftovers skipped).
      inspoImages: ['https://framerusercontent.com/images/pV5IbwhCaPTlIbpdQcXAyMzk.png', 'https://framerusercontent.com/images/F6VfMwCfoy9Wtk4nBMClcpbQOo.png'],
      // Note macros + identity line on the explore page are Rocket Man template
      // leftovers — intentionally omitted here.
      heroBackground: 'https://framerusercontent.com/images/oZg00HEfA9UdRLYdNeiUIPNM.png',
      bottleImage: 'https://framerusercontent.com/images/Yns7HQfTR9unZr93NR9ya52VCo.png',
      // Interstitial line — David 2026-07-19 (note 27).
      interstitial: {img: 'https://framerusercontent.com/images/WEAKA6IECHJMJF6wylwMUqqn1h0.jpg', line: 'A connection to the past. A desire for the more.'},
      inspoCollage: ['https://framerusercontent.com/images/DMr6n8GjjS8QqlNDMphcmRMB98s.jpeg', 'https://framerusercontent.com/images/HLQJjvUZkfjYHv5GUkB7DVn2MaI.jpg', 'https://framerusercontent.com/images/66J27ZiCdOmOc37aY0ZrZ1KC7E.webp'],
    },
  },

  'rocket-man-edp': {
    handle: 'rocket-man-edp',
    title: 'Rocket Man',
    feelsLike: 'Martinis on the terrace, full moon glowing in the pool',
    editionMeta: 'EAU DE PARFUM · 50ML',
    // Heart/base per David 2026-07-19 (note 12): heart = Egyptian Orange
    // Flower, base = Amber (explore tiles show the reverse — David's word wins).
    notes: {top: 'Juniper & Pink Peppercorn', heart: 'Egyptian Orange Flower', base: 'Amber'},
    heroChips: ['JUNIPER', 'ORANGE FLOWER', 'AMBER'],
    story: [
      'A tribute to the legendary parties of Hollywood, 1974: martinis on the terrace, powder on the piano, full moon glowing in the pool.',
      'Rocket Man opens like the first sip of a fresh gin martini — juniper berries and bright dry citrus swirl into a grounded, aromatic neroli, and then settle with a resinous amber and earthy glow.',
      "This is not a mission to space. It's a descent into velvet armchairs, conversation pit laughter, and the kind of magical night that makes time stop.",
    ],
    kicker: 'A fragrance that whispers fame, indulgence, and the gravity of never coming back down.',
    founderProse:
      "A pool deck above Sunset, 1974. The piano is too loud. The drinks are too cold. Someone famous is laughing at something nobody said. Rocket Man is what excess smelled like before it got expensive — juniper sharp, amber deep, the kind of night you don't come back down from.",
    crossSell: ['cuffed-edp', 'banana-hammock-edp', 'araki-40-edp', 'sampler'],
    hasStockGuardrail: false,
    variantId: 'gid://shopify/ProductVariant/52937487155509',
    worldMeta: {
      eraTag: 'Chapter 03 · Hollywood, 1974',
      gradient: 'linear-gradient(150deg,#1a1a2e 0%,#4a3a5c 55%,#e8762a 100%)',
      videoSrc: '',
      // Story-zone party stills (visually verified; celebrity-lookalike frame skipped).
      inspoImages: ['https://framerusercontent.com/images/14ZI9KwFG6ZfrktaLBodYSVhj0.png', 'https://framerusercontent.com/images/9dgRSXEuwHeYlfnad6aq4DlL4.png'],
      heroBackground: 'https://framerusercontent.com/images/zfk0TO47D6OGUFYDmC0pTRu0M.png',
      bottleImage: 'https://framerusercontent.com/images/mLOWkqgE7aXFq6rEyHp2jkbaPWg.png',
      interstitial: {img: 'https://framerusercontent.com/images/8ePcOzRYpqAaLBRKKZMDWEFy4rA.jpg', line: 'The Nights We Forget Too Easily'},
      identityLine: "Zero hour. Nine Am. And I'm gonna be high as a kite by then",
      // Act II palette probed from explore/rocket-man (2026-07-19): periwinkle
      // #ebedff ground, navy #2a3876 display type.
      actBg: '#ebedff',
      actInk: '#2a3876',
      ledeColor: '#2a3876',
      // Note images re-paired: orange-flower macro → heart, amber macro → base.
      noteImages: ['https://framerusercontent.com/images/gG5f4AsulHDSb1lkpZWavPKeEY.png', 'https://framerusercontent.com/images/gH0txlNyA2nshBFCNm9H0AJazHg.png', 'https://framerusercontent.com/images/z2u0R0RRYwd21eWZVgIoKGwLTEA.png'],
      inspoCollage: ['https://framerusercontent.com/images/NKHxKDsDqigwIbLhyKKXMO6qXo.jpeg', 'https://framerusercontent.com/images/Ltb9P7ZCzVhKond18GaIQn0rpgc.jpg', 'https://framerusercontent.com/images/66J27ZiCdOmOc37aY0ZrZ1KC7E.webp'],
      marqueeLine: 'ZERO HOUR. 9 AM.',
    },
  },

  'banana-hammock-edp': {
    handle: 'banana-hammock-edp',
    title: 'Banana Hammock',
    feelsLike: 'Summer with the volume turned up — warm, tropical, feral',
    // Act II lede — the full explore-page story block (verbatim from the
    // locked story copy below; \n = paragraph breaks). David 2026-07-18.
    ledeText:
      "It's time to get scentual. A true summer scent that's warm and tropical with undertones of feral musk and wood.\nOur 5th scent represents a revolutionary initiative that pays homage to the trailblazing heritage of the 1970s-era Hollywood Hills — a legendary time that altered the artistic spectrum and cultural landscape.\nBeyond merely a scent, Banana Hammock captures that sun-soaked collision of counterculture and glamour: the Sunset Strip's neon pulse, Malibu's cocaine sunsets, and the bright-red Ferrari fantasies that defined an era of shedding inhibitions and embracing the beautiful excess of reinvention.",
    editionMeta: 'OUR 5TH SCENT · EAU DE PARFUM · 50ML',
    // Heart/base per David 2026-07-19 (note 9): heart = Whipped Coconut,
    // base = Sunbaked Teak.
    notes: {top: 'Dew-Kissed Bergamot', heart: 'Whipped Coconut', base: 'Sunbaked Teak'},
    heroChips: ['DEW-KISSED BERGAMOT', 'WHIPPED COCONUT', 'SUNBAKED TEAK'],
    ingredients: 'Olfactive family: Hespèridès. Floral. Each ingredient is sustainably sourced, with upcycled extracts gathered from community-focused projects around the world.',
    story: [
      "It's time to get scentual. A true summer scent that's warm and tropical with undertones of feral musk and wood.",
      'Our 5th scent represents a revolutionary initiative that pays homage to the trailblazing heritage of the 1970s-era Hollywood Hills — a legendary time that altered the artistic spectrum and cultural landscape.',
      'Beyond merely a scent, Banana Hammock captures that sun-soaked collision of counterculture and glamour: the Sunset Strip’s neon pulse, Malibu’s cocaine sunsets, and the bright-red Ferrari fantasies that defined an era of shedding inhibitions and embracing the beautiful excess of reinvention. Plus the era gifted the world its most audacious piece of swimwear fashion — the "budgie smuggler," aka the Speedo.',
    ],
    kicker: null,
    founderProse:
      'A Malibu deck in August, the kind of heat where wood furniture smells like coconut by 3pm. Banana Hammock is summer with the volume turned up — bergamot bright, teak warm, the unbothered glamour of people who own less than three pairs of shoes and one of them is flip-flops.',
    crossSell: ['rocket-man-edp', 'nudie-edp', 'cuffed-edp', 'sampler'],
    hasStockGuardrail: false,
    variantId: 'gid://shopify/ProductVariant/52936040513845',
    worldMeta: {
      eraTag: 'Chapter 05 · Malibu, high summer',
      gradient: 'linear-gradient(150deg,#3d8b5e 0%,#8ba34a 55%,#e8c730 100%)',
      videoSrc: '',
      inspoImages: [], // 2 era/mood photo URLs → replaces gradient inspo tiles in Act I
      // Explore page hero + bottle are video-only — no still assets published.
      identityLine: "It’s time to get scentual. A true summer scent that's warm/tropical with undertones of feral musk and wood.",
      noteImages: ['https://framerusercontent.com/images/nsARLVHBD5QpdJU68ulnSr4nbgs.jpg', 'https://framerusercontent.com/images/N8fZZcmf7qkYyvnD9LtdOnvC23A.jpg', 'https://framerusercontent.com/images/jWkSEWWdeRH0FM8ECgh4ggLmss.jpg'],
      inspoCollage: ['https://framerusercontent.com/images/PObmLJSPT6r6Ao2GlUUCbm2Snc.jpeg', 'https://framerusercontent.com/images/reH1xZIRaCHAGQZgc5w5QINTh4.webp', 'https://framerusercontent.com/images/Urnerdb2QTTeK43PMtRRmicWKo0.jpeg'],
      closerImage: 'https://framerusercontent.com/images/MSw1RjkrddZCKOT7Sd94KrWYAec.jpg',
      marqueeLine: 'Start the Banana Hammock era',
    },
  },

  'nudie-edp': {
    handle: 'nudie-edp',
    title: 'Nudie',
    feelsLike: "The late-night film you didn't turn off — innocent, seductive",
    editionMeta: 'EAU DE PARFUM · 50ML',
    // Per David 2026-07-18: HEART = Jasmine Sambac, BASE = Musk.
    notes: {top: 'Bergamot', heart: 'Jasmine Sambac', base: 'Musk'},
    heroChips: ['BERGAMOT', 'JASMINE SAMBAC', 'MUSK'],
    ingredients: 'Top: Orange, Bergamot. Mid: Sweet Cream, Vanilla, Soft Powders, Jasmine Sambac. Base: Sandalwood, Cedar, Spice, Musk.',
    // Act II lede — full explore first-section copy (verbatim from the locked
    // story below; \n = paragraph breaks). David 2026-07-18.
    // Magnetic-cap line removed per David 2026-07-19 (note 8).
    ledeText:
      "Inspired by the accidental late-night nudie film — fuzzy picture, low volume, your finger hovering over the remote… and you just stay.\nJasmine sambac blooms with a warmth that settles into a close musk that clings — floral, yes, but more like the scent of someone close. Your pulse rises from the quiet excitement as the TV radiates.\nIt's a skin scent that hugs so close it reads like your amplified chemistry instead of a perfume — floral and grounded. So fresh it's dirty.",
    story: [
      'Inspired by the accidental late-night nudie film — fuzzy picture, low volume, your finger hovering over the remote… and you just stay.',
      'Jasmine sambac blooms with a warmth that settles into a close musk that clings — floral, yes, but more like the scent of someone close. Your pulse rises from the quiet excitement as the TV radiates.',
      "It's a skin scent that hugs so close it reads like your amplified chemistry instead of a perfume — floral and grounded. So fresh it's dirty.",
    ],
    kicker: 'Innocent, seductive, and hard to turn off.',
    founderProse:
      "A scent that doesn't announce itself. Nudie sits about an inch off the skin, the kind of close that gets noticed by the people who get close. Jasmine sambac with a musk that reads like body heat — not perfume — not on purpose — but yes, very much on purpose.",
    crossSell: ['not-vanilla-edp', 'cuffed-edp', 'banana-hammock-edp', 'sampler'],
    hasStockGuardrail: false,
    variantId: 'gid://shopify/ProductVariant/52323910418741',
    worldMeta: {
      eraTag: 'Late-night static · an inch off the skin',
      // Probed live from explore/nudie: coral note names, black roman lede.
      noteAccent: '#ef6477',
      ledeColor: '#111111',
      // Act II ground — explore/nudie page cream (gradient top color #f4e6d0),
      // David 2026-07-19 (note 7).
      actBg: '#f4e6d0',
      gradient: 'linear-gradient(150deg,#2a2018 0%,#5c4a38 55%,#c9b090 100%)',
      videoSrc: '',
      // VHS title-card still (577×450 — low-res, flagged; grain aesthetic tolerates
      // it) + story-zone CRT/camcorder stills. All visually verified.
      heroBackground: 'https://framerusercontent.com/images/8miXjF5yYwuofZ9XHKToDdi9tvY.jpeg',
      inspoImages: ['https://framerusercontent.com/images/viNeyl6jGnkIx5DAloYGFq1Rk3s.png', 'https://framerusercontent.com/images/MYXN3XWg2NAeNfNJeWRh5PVQKSI.png'],
      bottleImage: 'https://framerusercontent.com/images/hJcIrbbnwdJ4B81VxrVjcsOMfms.png',
      marqueeLine: 'Almost naked. A skin scent that tantalizes.',
      interstitial: {img: 'https://framerusercontent.com/images/kqLLBcyktbldTSzqSyWYCC2akY0.png', line: 'Innocent, seductive, and hard to turn off.'},
      identityLine: 'SKIN SCENT SO GOOD YOU’LL WANT TO STAY IN THE NUDE.',
      // [top, heart, base] — re-paired with the heart/base swap: jasmine macro
      // → heart, musk macro → base.
      noteImages: ['https://framerusercontent.com/images/nsARLVHBD5QpdJU68ulnSr4nbgs.jpg', 'https://framerusercontent.com/images/Yt023BWjZmISincu1kuOIbCaWo.jpeg', 'https://framerusercontent.com/images/sHEwRIPtiKJEKELtB7c5ZM2mJu4.jpeg'],
      inspoCollage: ['https://framerusercontent.com/images/rI2z8jY1gLxXIvIWItoEZs8A.jpeg', 'https://framerusercontent.com/images/DKlIsqfVJ4mAYdrr7tuv5mBfPKo.jpg', 'https://framerusercontent.com/images/UTEooh03DENK6eA8CAEGVho7rRQ.jpeg'],
      closerImage: 'https://framerusercontent.com/images/DONRTCFCkm7cKIECeQrE5DCQUQE.png',
    },
  },

  'apres-ski-edp': {
    handle: 'apres-ski-edp',
    title: 'Après Ski',
    feelsLike: 'The glittering leisure of the 70s jet set, whiskey-warm',
    editionMeta: 'OUR 8TH SCENT · EAU DE WINTER · EAU DE PARFUM · 50ML',
    // Heart/base per David 2026-07-19 (notes 26/32): heart = Maraschino
    // Cherry, base = Cold Musk. Hero chips in strict T/H/B order.
    notes: {top: 'Whiskey & Clove', heart: 'Maraschino Cherry', base: 'Cold Musk'},
    heroChips: ['WHISKEY', 'MARASCHINO CHERRY', 'COLD MUSK'],
    ingredients: 'Olfactive family: Gourmand.',
    // Act II lede — full explore-page copy, VERBATIM per David 2026-07-19
    // (note 27). \n = paragraph break.
    ledeText:
      'Our 8th scent. A tribute to the glittering leisure of the 70s jet set.\nWe left Los Angeles for the Swiss Alps, 1979. The crisp cold bite of fresh snow drifting through the bustling lodge bar. Whiskey tumblers held in fur-lined gloves, maraschino cherries gleaming like rubies on ice.',
    story: [
      'Our 8th scent. A tribute to the glittering leisure of the 70s jet set.',
      'We left Los Angeles for the Swiss Alps, 1979. The crisp cold bite of fresh snow drifting through the bustling lodge bar. Whiskey tumblers held in fur-lined gloves, maraschino cherries gleaming like rubies on ice.',
      'This is winter nostalgia — cozy notes that are less about the slopes, more about what happens by the fireplace.',
      'The scent of a sweet and woody fine vintage whiskey hitting chilled ice cubes. Topped with a perfectly candied cherry and a hint of clove.',
    ],
    kicker: null,
    founderProse:
      'A lodge bar in Gstaad, 1979. Fur-trimmed gloves on whiskey glasses, candied cherries on ice, the soft static of snow against the windows. Après Ski is the version of winter we wear inside — slower, warmer, more flattering than the cold deserves.',
    crossSell: ['araki-40-edp', 'cuffed-edp', 'not-vanilla-edp', 'sampler'],
    hasStockGuardrail: false,
    variantId: 'gid://shopify/ProductVariant/52936042316085',
    worldMeta: {
      eraTag: 'Chapter 08 · Swiss Alps, 1979',
      gradient: 'linear-gradient(150deg,#0e1c26 0%,#39586b 55%,#a8c4d8 100%)',
      videoSrc: '',
      // Explore-page stills (visually verified): cocktail close-up (interstitial,
      // page line "The Stylish Life"), snow-bar + ski-suit stills (inspo).
      interstitial: {img: 'https://framerusercontent.com/images/yKt6tqNzYKLLzYqBW568NZjN50.png', line: 'The Stylish Life'},
      inspoImages: ['https://framerusercontent.com/images/niP1HX6i6nVR6UN8Fmv9VuHzX2E.png', 'https://framerusercontent.com/images/YSOgDDToBEg4ORKwKEsEjgLYE8s.png'],
      heroBackground: 'https://framerusercontent.com/images/Y9mxDGj6bG7MyLFFS7gsIr6B6Rw.png',
      bottleImage: 'https://framerusercontent.com/images/NAqAJP1kr1bf1VeMmh3YsJRo.jpg',
      // Identity line — David 2026-07-19 (note 29), verbatim.
      identityLine:
        'The scent of a sweet & woody fine vintage whiskey hitting chilled ice cubes. Topped with a perfectly candied cherry and a hint of clove.',
      marqueeLine: 'ATOP THE MOUNTAIN. WHERE EVERYTHING MAKES SENSE.',
      // Act II palette probed from explore.laurelbathhouse.com/fragrance/apres-ski
      // (2026-07-19): cream #f2ece0 page, ink #2c2d31 body, red #ab2806 display.
      actBg: '#f2ece0',
      actInk: '#2c2d31',
      ledeColor: '#ab2806',
      // Note images re-paired to the corrected heart/base order (cherry = heart,
      // cold musk = base).
      noteImages: ['https://framerusercontent.com/images/A0a8KepphjmIrv1RdAcMEBOEkc.png', 'https://framerusercontent.com/images/GukMfSVy4OJEbHW4W5C9jcEGt0s.png', 'https://framerusercontent.com/images/kARzVM0I1rmzdv2o188TqOaRFWg.png'],
      inspoCollage: ['https://framerusercontent.com/images/5hb4yvHeROiq1ikm430e2a1rcOM.jpeg', 'https://framerusercontent.com/images/xWE6FoZTqpOT2zpAGmj3P9dXVD4.png', 'https://framerusercontent.com/images/DRRq5bBQcFAG7D2WTRUaxgf8idU.jpg', 'https://framerusercontent.com/images/8gA16mzVzUSGPMETB7hgMIcBrk.webp'],
      closerImage: 'https://framerusercontent.com/images/a61SDU2lh04MI6UJi9dGQYbtHo.png',
    },
  },

  'mourning-wood-edp': {
    handle: 'mourning-wood-edp',
    title: 'Mourning Wood',
    feelsLike: 'The morning after a special night — dark floral, woody, original',
    editionMeta: 'EAU DE PARFUM · 50ML',
    // Heart/base per David 2026-07-19 (notes 20/21): heart = Black Rose,
    // base = Upcycled Cedar (supersedes the 07-18 explore-tile order).
    notes: {top: 'Oud Wood', heart: 'Black Rose', base: 'Upcycled Cedar'},
    heroChips: ['OUD WOOD', 'BLACK ROSE', 'UPCYCLED CEDAR'],
    story: [
      'The original. The scent that started Laurel Bath House — a quiet, woody composition built for the morning after the long night.',
      'Mourning Wood opens with a snap of black pepper, settles into warm sandalwood, and grounds itself in a vetiver that holds on like good company.',
      'Worn close to the skin, it reads less like a fragrance and more like a presence — the kind people lean in for without knowing why.',
    ],
    kicker: 'Where it all began.',
    founderProse:
      "A back porch at sunrise, coffee still too hot to drink, the smoke of last night's fire on your jacket. Mourning Wood is the scent of the house that started everything — sandalwood warm, pepper sharp, vetiver patient. The one that proved a bath house could smell like a place you actually want to live.",
    crossSell: ['cuffed-edp', 'rocket-man-edp', 'araki-40-edp', 'sampler'],
    hasStockGuardrail: false,
    variantId: 'gid://shopify/ProductVariant/52937484828981',
    worldMeta: {
      eraTag: 'Chapter 01 · where it all began',
      gradient: 'linear-gradient(150deg,#2d1a1a 0%,#5c3038 55%,#7a3545 100%)',
      videoSrc: '',
      inspoImages: [], // 2 era/mood photo URLs → replaces gradient inspo tiles in Act I
      // Explore page for MW reuses Rocket Man's hero/note/inspo assets (unfinished
      // template) — only MW-specific assets pulled; the rest intentionally omitted.
      bottleImage: 'https://framerusercontent.com/images/4fwz2bWjwNGXcXhwHosMqe3dw.png',
      interstitial: {img: 'https://framerusercontent.com/images/JiucB0uhNY9YCfPSPu0PnS1I88U.png', line: 'CONNECTION IS TIMELESS'},
      identityLine: 'warm florals and rich oud transform into an earthy allure you never saw coming.',
    },
  },

  'hayyy-edp': {
    handle: 'hayyy-edp',
    title: 'Hayyy',
    feelsLike: "A sun-bleached afternoon you didn't want to end",
    editionMeta: 'EAU DE PARFUM · 50ML',
    // Notes per David 2026-07-18: HEART = Aged Paper, BASE = Red Cedar Wood
    // (overrides the explore-page tile order).
    notes: {top: 'Palo Santo', heart: 'Aged Paper', base: 'Red Cedar Wood'},
    heroChips: ['PALO SANTO', 'AGED PAPER', 'RED CEDAR WOOD'],
    // Act II lede — David's copy VERBATIM (\n = paragraph breaks).
    ledeText:
      'A limited unisex scent inspired by truck-stop rodeos, dusty fringe, and the secrets of the west.\nPalo santo smolders like the memory of last night. Treasure maps drawn on aged paper leads you down happy trails. Red cedar wood settles in.\nSmooth, bare, and grounded.',
    story: [
      "Hayyy is the scent of a sun-bleached afternoon you didn't want to end — dry grass, warm skin, a tonka sweetness that hangs in the air like a held breath.",
      "It opens green and golden, settles into a creamy tonka heart, and finishes with a musk that reads like the inside of a barn jacket you've had since high school.",
      'A countryside scent for people who never actually leave the city — nostalgic, grounded, deeply wearable.',
    ],
    kicker: 'A hello you can smell.',
    marqueeLine: 'Giddy up! From the land of fruit and nuts',
    founderProse:
      "An open field in late August, the last hour of sunlight on dry grass, a sweater someone left on the back of a chair. Hayyy is the comfort of a place you don't live but always remember — hay sweet, tonka warm, musk close. The scent of a hello that means stay a while.",
    crossSell: ['mourning-wood-edp', 'apres-ski-edp', 'not-vanilla-edp', 'sampler'],
    hasStockGuardrail: false,
    // Full composition — verbatim from the published product description.
    ingredients: 'Top: Palo Santo, Rose Petals. Mid: Sandalwood, Papyrus, Carrot Seed. Base: Red Cedar Wood, Vetiver, Silk Musk.',
    variantId: 'gid://shopify/ProductVariant/52914146214197',
    worldMeta: {
      eraTag: 'Late August · the last hour of light',
      // Note-name accent — probed live from explore/hayyy (rgb 223,216,11).
      noteAccent: '#dfd80b',
      // Lede on explore/hayyy is BLACK type on the light ground.
      ledeColor: '#111111',
      // Act II ground — the explore/hayyy page gradient (terracotta → pale
      // peach), David 2026-07-19 (note 28).
      actBg: 'linear-gradient(rgb(211, 137, 100) 0%, rgb(254, 230, 218) 100%)',
      // [top, heart, base] — reordered with the heart/base swap: aged-paper
      // macro now heart, red-cedar macro now base.
      noteImages: ['https://framerusercontent.com/images/QRW4yctXQKMqq15jI5SlWVyuApY.png', 'https://framerusercontent.com/images/FYlXwqJiruDomVlYBWsDJH0E.png', 'https://framerusercontent.com/images/OH4a1WayZFf0XXmoJMA42qiJE.png'],
      gradient: 'linear-gradient(150deg,#4a3a1a 0%,#8a742c 55%,#d8c163 100%)',
      videoSrc: '',
      // Explore-page stills (visually verified): cowboy boots on red (hero),
      // night cattle-herding still (interstitial — image only; the page's
      // adjacent lines belong to the candle bundle / an expired retirement
      // claim, so no line), story-zone stills (inspo).
      heroBackground: 'https://framerusercontent.com/images/2WgcDIeP92JJWake3SY2CFhBr4.png',
      interstitial: {img: 'https://framerusercontent.com/images/8CnD1b3YfaXeGeCg3RjMgVHXJA.jpg'},
      inspoImages: ['https://framerusercontent.com/images/CRJsshcUIt1ktKiYzSdlfh3EokA.png', 'https://framerusercontent.com/images/FAQFAKSn2TIyMAoE4DMsgsm5I.png'],
      bottleImage: 'https://framerusercontent.com/images/dAMfPvnc00o8vKkTRAX8wDyWz8.png',
      identityLine: 'Giddy up! From the land of fruits and nuts.',
      inspoCollage: ['https://framerusercontent.com/images/PSF4GisXoguafzPVQ9J4nH1ADf4.jpeg', 'https://framerusercontent.com/images/kkWlR8D64aQ4SXMCCZdRKmtqoM.jpg', 'https://framerusercontent.com/images/cRJ9dtH72vBewMik5qn5RWPiNaw.jpg', 'https://framerusercontent.com/images/jaXzqxkonJUS5oPJgbQFPjrzZbU.jpg'],
      closerImage: 'https://framerusercontent.com/images/UvGCIMWLtZB84dwv2OealbrMI.png',
    },
  },
};

// Alias map: Shopify product handle → canonical scent-story handle.
// CHANNEL-RESOLVED (verified against Publication 306637373749 = LBH Hydrogen Wave 1).
export const SCENT_HANDLE_ALIASES = {
  cannoli: 'cannoli-edp',
  'e-mochi': 'e-mochi-edp',
  emochi: 'e-mochi-edp',
  'not-vanilla': 'not-vanilla-edp',
  'araki-40': 'araki-40-edp',
  'rocket-man': 'rocket-man-edp',
  'banana-hammock': 'banana-hammock-edp',
  nudie: 'nudie-edp',
  'apres-ski': 'apres-ski-edp',
  cuffed: 'cuffed-edp',
  'mourning-wood': 'mourning-wood-edp',
  hayyy: 'hayyy-edp',

  'adaptive-eau-de-parfum-1': 'araki-40-edp',
  'adaptive-eau-de-parfum-2': 'rocket-man-edp',
  'adaptive-eau-de-parfum-3': 'cuffed-edp',
  'eau-de-parfum-preorder': 'banana-hammock-edp',
  'banana-hammock-restock': 'banana-hammock-edp',
  'nudie-eau-de-parfum': 'nudie-edp',
  'adaptive-eau-de-parfum': 'mourning-wood-edp',
  'natural-body-wash': 'mourning-wood-edp',
  'natural-body-wash-1': 'araki-40-edp',
  'mourning-wood-deodorant': 'mourning-wood-edp',
  'solid-serum-deodorant': 'cuffed-edp',
  'solid-serum-deodorant-banana-hammock': 'banana-hammock-edp',
  'daily-drench-body-cream-banana-hammock': 'banana-hammock-edp',
  'daily-drench-body-cream-rocket-man': 'rocket-man-edp',
  'daily-drench-body-cream-cuffed': 'cuffed-edp',
  'hayyy-eau-de-parfum-pre-release': 'hayyy-edp',
  // Legacy/duplicate catalog listings found in the functional-fragrance
  // collection (David 2026-07-18: "(Restock)" cards rendered the wrong PDP).
  'apres-ski-eau-de-parfum-restock': 'apres-ski-edp',
  'apres-ski-eau-de-parfum-preorder': 'apres-ski-edp',
  'e-mochi-eau-de-parfum': 'e-mochi-edp',
  'e-mochi-eau-de-parfum-new': 'e-mochi-edp',
  'eau-de-parfum-preorder-1': 'cannoli-edp',
};

// Scent-story handle → live Shopify product handle for in-PDP world switching
// and the wash "Complete the scent" duo. CHANNEL-VERIFIED live handles.
// 2026-07-19: araki-40 / rocket-man / banana-hammock re-ADDED — their channel
// products render now (David reviewed all three PDPs today); this also lights
// up the Araki wash → Araki 40 EDP duo card (David note).
export const REAL_PRODUCT_HANDLES = {
  'cannoli-edp': 'cannoli-edp',
  'e-mochi-edp': 'e-mochi-edp',
  'apres-ski-edp': 'apres-ski-edp',
  'not-vanilla-edp': 'not-vanilla-edp',
  'cuffed-edp': 'cuffed-edp',
  'nudie-edp': 'nudie-eau-de-parfum',
  'mourning-wood-edp': 'adaptive-eau-de-parfum',
  'hayyy-edp': 'hayyy-eau-de-parfum-pre-release',
  'araki-40-edp': 'adaptive-eau-de-parfum-1',
  'rocket-man-edp': 'adaptive-eau-de-parfum-2',
  'banana-hammock-edp': 'eau-de-parfum-preorder',
};

// Ritual upsell fallbacks: canonical scent-story handle → real same-scent
// Shopify product handles (CHANNEL-VERIFIED). Used only when Search & Discovery
// COMPLEMENTARY recommendations come back empty — S&D stays the preferred source.
export const RITUAL_FALLBACKS = {
  'e-mochi-edp': ['e-mochi', 'emochi-2'],
  'cannoli-edp': ['cannoli', 'cannoli-bundle'],
  'cuffed-edp': ['solid-serum-deodorant', 'cuffed'],
  'mourning-wood-edp': ['mourning-wood-deodorant', 'natural-body-wash'],
  'apres-ski-edp': ['apres-day-pass'],
  'nudie-edp': ['nudie', '3-pack-nudie'],
  'not-vanilla-edp': ['fine-fragrance-discovery-set'],
  // Boots The House Down (3×50ml Hayyy) leads; candle joins when restocked.
  'hayyy-edp': ['boots-the-house-down', 'hayyy-home-candle'],
  'banana-hammock-edp': ['solid-serum-deodorant-banana-hammock'],
  'araki-40-edp': ['natural-body-wash-1'],
  'rocket-man-edp': ['daily-drench-body-cream-rocket-man'],
};

/**
 * Resolve a product handle to its scent story entry.
 * Returns null for non-fragrance products (body wash, deodorant, etc.)
 */
export function resolveScentStory(handle) {
  if (!handle) return null;
  if (SCENT_STORIES[handle]) return SCENT_STORIES[handle];
  const canonical = SCENT_HANDLE_ALIASES[handle];
  if (canonical && SCENT_STORIES[canonical]) return SCENT_STORIES[canonical];
  return null;
}
