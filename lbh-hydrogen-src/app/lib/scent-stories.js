// app/lib/scent-stories.js
// Source of truth for all LBH scent stories. Copy is VERBATIM — David's voice is locked.
// Ported from the Perplexity handoff bundle (2026-07-08) with one structural change:
// PRICE FIELDS REMOVED per locked rule (July 8, 2026): "Scent Stories should correlate
// pricing with what's active on the website." Prices ALWAYS come from the Storefront API
// at runtime. Components must never render a hardcoded price string.
//
// worldMeta added for the Scent Worlds PDP design (era tag + gradient fallback while
// world loop videos are pending). Video URLs land in worldMeta.videoSrc.

export const SCENT_STORIES = {
  'cuffed-edp': {
    handle: 'cuffed-edp',
    title: 'Cuffed',
    editionMeta: '50ML · EAU DE PARFUM',
    notes: {top: 'Sun Bleached Leather', heart: 'Raspberry', base: 'Tobacco'},
    heroChips: ['SUN-BLEACHED LEATHER', 'TOBACCO', 'RASPBERRY'],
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
    worldMeta: {
      eraTag: 'Golden hour · the cocktail bar',
      gradient: 'linear-gradient(150deg,#2d1a14 0%,#6b4433 55%,#b0806a 100%)',
      videoSrc: '',
    },
  },

  'cannoli-edp': {
    handle: 'cannoli-edp',
    title: 'Cannoli',
    editionMeta: 'OUR 6TH SCENT · EAU DE PARFUM · 50ML',
    notes: {top: 'Sicilian Lemon', heart: 'Cinnamon Milk', base: 'Pistachio'},
    heroChips: ['SICILIAN LEMON', 'CINNAMON MILK', 'PISTACHIO'],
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
    variantId: 'gid://shopify/ProductVariant/52936035959093',
    worldMeta: {
      eraTag: 'Chapter 06 · Little Italy, 1970s',
      gradient: 'linear-gradient(150deg,#3d3121 0%,#7a5c33 45%,#c9a86a 100%)',
      videoSrc: '',
    },
  },

  'e-mochi-edp': {
    handle: 'e-mochi-edp',
    title: 'e-Mochi',
    editionMeta: 'OUR NEWEST SCENT · EAU DE PARFUM · 50ML',
    notes: {top: 'Mochi Marshmallow', heart: 'Rice Milk', base: 'Japanese Fig'},
    heroChips: ['MOCHI MARSHMALLOW', 'RICE MILK', 'JAPANESE FIG'],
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
      gradient: 'linear-gradient(150deg,#4a3644 0%,#8f6a86 55%,#e8cede 100%)',
      videoSrc: '',
    },
  },

  'not-vanilla-edp': {
    handle: 'not-vanilla-edp',
    title: 'Not Vanilla',
    editionMeta: 'EAU DE PARFUM · 50ML',
    notes: {top: 'Vanilla Orchid', heart: 'Jasmine Noir', base: 'Caramel Resin'},
    heroChips: ['VANILLA ORCHID', 'JASMINE NOIR', 'CARAMEL RESIN'],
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
      gradient: 'linear-gradient(150deg,#2e2418 0%,#6b5432 55%,#c9a86a 100%)',
      videoSrc: '',
    },
  },

  'araki-40-edp': {
    handle: 'araki-40-edp',
    title: 'Araki 40',
    editionMeta: 'OUR 4TH SCENT · EAU DE PARFUM · 50ML',
    notes: {top: 'Cherry Blossom', heart: 'Cedar Wood', base: 'Almond'},
    heroChips: ['CHERRY BLOSSOM', 'CEDAR WOOD', 'ALMOND'],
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
      videoSrc: '',
    },
  },

  'rocket-man-edp': {
    handle: 'rocket-man-edp',
    title: 'Rocket Man',
    editionMeta: 'EAU DE PARFUM · 50ML',
    notes: {top: 'Juniper & Pink Peppercorn', heart: 'Amber', base: 'Egyptian Orange Flower'},
    heroChips: ['JUNIPER', 'AMBER', 'ORANGE FLOWER'],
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
    },
  },

  'banana-hammock-edp': {
    handle: 'banana-hammock-edp',
    title: 'Banana Hammock',
    editionMeta: 'OUR 5TH SCENT · EAU DE PARFUM · 50ML',
    notes: {top: 'Dew-Kissed Bergamot', heart: 'Sunbaked Teak', base: 'Whipped Coconut'},
    heroChips: ['BERGAMOT', 'SUNBAKED TEAK', 'WHIPPED COCONUT'],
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
    },
  },

  'nudie-edp': {
    handle: 'nudie-edp',
    title: 'Nudie',
    editionMeta: 'EAU DE PARFUM · 50ML',
    notes: {top: 'Bergamot', heart: 'Musk', base: 'Jasmine Sambac'},
    heroChips: ['BERGAMOT', 'MUSK', 'JASMINE SAMBAC'],
    story: [
      'Inspired by the accidental late-night nudie film — fuzzy picture, low volume, your finger hovering over the remote… and you just stay.',
      'Jasmine sambac blooms with a warmth that settles into a close musk that clings — floral, yes, but more like the scent of someone close. Your pulse rises from the quiet excitement as the TV radiates.',
      "It's a skin scent that hugs so close it reads like your amplified chemistry instead of a perfume — floral and grounded. So fresh it's dirty.",
      'Featuring our newest magnetic cap for a deeper tactile connection.',
    ],
    kicker: 'Innocent, seductive, and hard to turn off.',
    founderProse:
      "A scent that doesn't announce itself. Nudie sits about an inch off the skin, the kind of close that gets noticed by the people who get close. Jasmine sambac with a musk that reads like body heat — not perfume — not on purpose — but yes, very much on purpose.",
    crossSell: ['not-vanilla-edp', 'cuffed-edp', 'banana-hammock-edp', 'sampler'],
    hasStockGuardrail: false,
    variantId: 'gid://shopify/ProductVariant/52323910418741',
    worldMeta: {
      eraTag: 'Late-night static · an inch off the skin',
      gradient: 'linear-gradient(150deg,#2a2018 0%,#5c4a38 55%,#c9b090 100%)',
      videoSrc: '',
    },
  },

  'apres-ski-edp': {
    handle: 'apres-ski-edp',
    title: 'Après Ski',
    editionMeta: 'OUR 8TH SCENT · EAU DE WINTER · EAU DE PARFUM · 50ML',
    notes: {top: 'Whiskey & Clove', heart: 'Cold Musk', base: 'Maraschino Cherry'},
    heroChips: ['WHISKEY & CLOVE', 'COLD MUSK', 'MARASCHINO CHERRY'],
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
    },
  },

  'mourning-wood-edp': {
    handle: 'mourning-wood-edp',
    title: 'Mourning Wood',
    editionMeta: 'EAU DE PARFUM · 50ML',
    notes: {top: 'Black Pepper', heart: 'Sandalwood', base: 'Vetiver'},
    heroChips: ['BLACK PEPPER', 'SANDALWOOD', 'VETIVER'],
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
    },
  },

  'hayyy-edp': {
    handle: 'hayyy-edp',
    title: 'Hayyy',
    editionMeta: 'EAU DE PARFUM · 50ML',
    notes: {top: 'Fresh Hay', heart: 'Tonka', base: 'Warm Skin Musk'},
    heroChips: ['FRESH HAY', 'TONKA', 'WARM SKIN MUSK'],
    story: [
      "Hayyy is the scent of a sun-bleached afternoon you didn't want to end — dry grass, warm skin, a tonka sweetness that hangs in the air like a held breath.",
      "It opens green and golden, settles into a creamy tonka heart, and finishes with a musk that reads like the inside of a barn jacket you've had since high school.",
      'A countryside scent for people who never actually leave the city — nostalgic, grounded, deeply wearable.',
    ],
    kicker: 'A hello you can smell.',
    founderProse:
      "An open field in late August, the last hour of sunlight on dry grass, a sweater someone left on the back of a chair. Hayyy is the comfort of a place you don't live but always remember — hay sweet, tonka warm, musk close. The scent of a hello that means stay a while.",
    crossSell: ['mourning-wood-edp', 'apres-ski-edp', 'not-vanilla-edp', 'sampler'],
    hasStockGuardrail: false,
    variantId: 'gid://shopify/ProductVariant/52914146214197',
    worldMeta: {
      eraTag: 'Late August · the last hour of light',
      gradient: 'linear-gradient(150deg,#4a3a1a 0%,#8a742c 55%,#d8c163 100%)',
      videoSrc: '',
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
  'hayyy-eau-de-parfum-pre-release': 'hayyy-edp',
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
