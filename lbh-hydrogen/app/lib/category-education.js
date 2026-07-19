// app/lib/category-education.js
// Per-category PDP education content — VERBATIM from David's own published pages
// (explore.laurelbathhouse.com per his direction 2026-07-08, + laurelbathhouse.com).
// Template debris from the Framer pages intentionally excluded (flosser reviews,
// moisturizer accordion copy). Obvious typos corrected: "Choose you" → "Choose your",
// "naturalizes odor causing bacterial" → "neutralizes odor-causing bacteria",
// "Tapioca Starcr" → "Tapioca Starch".
//
// NO PRICES in this file — prices always come from the Storefront API.

export const BRAND_EDUCATION = {
  statement: {
    heading: 'Custom-crafted scents. Universally adored.',
    kicker: 'ESSENTIALS THAT GO BEYOND THE BASICS',
    body: 'Turning daily necessities into a premium skincare experience with cosmetic-grade and natural ingredients.',
  },
  mission: {
    heading: "There's natural care… and there's Laurel Bath House.",
    kicker: 'NOT ALL NATURAL BRANDS HAVE THE SAME MISSION',
    body: 'Our mission starts with you. That’s why we make beautiful, high-performing daily essentials that take care of people and the planet — and each scent story is a reminder to enjoy the things that make us happy.',
  },
  formulations: {
    heading: 'Advanced formulations',
    body: 'Combining skin science with fractionalized technology and natural ingredients (with 0 stabilizers) — making conscious living part of your daily routine.',
  },
  ingredientTiles: [
    {label: '+ Plant based ingredients', img: 'https://www.laurelbathhouse.com/cdn/shop/files/LBH_1_jpg.webp?v=1712906798&width=1116'},
    {label: '+ Active niacinamide', img: 'https://www.laurelbathhouse.com/cdn/shop/files/faceoillbh5_jpg.webp?v=1712906455&width=1116'},
    {label: '+ Gentle facial grade vitamins', img: 'https://www.laurelbathhouse.com/cdn/shop/files/lbh2_jpg.webp?v=1712906942&width=1116'},
    {label: '+ pH balanced for a perfect dry down', img: 'https://www.laurelbathhouse.com/cdn/shop/files/lbh3_jpg.webp?v=1712906671&width=1116'},
  ],
  pressLogos: [
    {src: 'https://www.laurelbathhouse.com/cdn/shop/files/4a2c8c4d660cf7abb70ee2024305ec121d5058b4-153x40.svg?v=1713213057&width=153', w: 153, h: 40},
    {src: 'https://www.laurelbathhouse.com/cdn/shop/files/f6d8040fff515476c0207cc93b2bf9e40855f4f3-266x40.svg?v=1713213083&width=266', w: 266, h: 40},
    {src: 'https://www.laurelbathhouse.com/cdn/shop/files/fe65377ade2594d5c33fbce360c7bb848b31aa25-163x80.svg?v=1713213102&width=163', w: 163, h: 80},
    {src: 'https://www.laurelbathhouse.com/cdn/shop/files/fe8f5a8c96f10fe1fe1406e884079a01d2cd2eaa-180x40.svg?v=1713213119&width=180', w: 180, h: 40},
    {src: 'https://www.laurelbathhouse.com/cdn/shop/files/fb70cbf31d781f07e2e79d958137bd19856517dc-283x40.svg?v=1713213145&width=283', w: 283, h: 40},
  ],
  clairscent: {
    kicker: 'More than just smart ingredients',
    heading: 'Meet Clairscent.',
    sub: 'Bio-based odor eating technology',
    body: 'Every Laurel Bath House scent features our proprietary scent technology that eliminates odor-causing molecules with bio-based natural ingredients that perform.',
    gif: 'https://www.laurelbathhouse.com/cdn/shop/files/095507218326887.67a4b58908ef1.gif?v=1748625680&width=1500',
  },
  claimsMarquee: ['Cruelty Free', 'Non-Toxic', 'No Sulfates', 'No Phthalates', 'No Parabens', 'No PEGs', 'No Silicones', 'Vegan'],
  foundersStory: {
    kicker: 'Meet our founders',
    heading: 'A goldilocks situation.',
    // Verbatim from explore.laurelbathhouse.com body-wash pages (David's copy).
    slides: [
      'Once upon a shower… David had 30 years of suds and scrubbing, but no real knowledge of what he was using.',
      'When Laura, the love of his life, was asked to move in, she peered into the shower and gasped. “I’ll move in,” with a smile, “but only if you get rid of this toxic junk.”',
      'Toxic?! He’d never thought twice about it. But Laura explained how harsh soaps strip skin, clog pores, and sneak in chemicals that don’t belong in any body — let alone the one she loved.',
      'But the quest was tricky. Some left his skin desert-dry, others smelled like nothing at all, and the fancy ones that actually smelled good were absurdly expensive. The market felt like a maze of beige labels and boring promises. Nothing felt like him. Nothing felt fun. And nothing made Laura light up.',
      'So they rolled up their sleeves and made their own. A body wash that was clean and natural, but also smelled like heaven. Gentle enough for daily use, cheeky enough to make you grin, and priced so you didn’t need to ration it like liquid gold. And that, dear reader, is how Laurel Bath House was born — a love story bottled in suds, turning the ordinary shower into a playful ritual worth sharing.',
    ],
    signoff: 'Dave & Laura',
  },
};

// ---- category detection ------------------------------------------------
const BODY_WASH_HANDLES = ['natural-body-wash', 'natural-body-wash-1', 'cuffed', 'nudie', '3-pack-nudie', '3-pack-nudie-1', '3-pack-nudie-2', '3-pack-araki-40', '6-pack-araki-40-special', 'launch-special-araki-40', 'new-discovery-set'];

export function productCategory(handle, productType) {
  const t = (productType || '').toLowerCase();
  if (t === 'deodorant') return 'deodorant';
  if (t === 'candle') return 'other';
  if (BODY_WASH_HANDLES.includes(handle)) return 'bodyWash';
  if (handle.includes('deodorant') || handle.includes('deo')) return 'deodorant';
  if (handle.includes('body-cream') || handle.includes('daily-drench')) return 'bodyCream';
  if (handle.includes('edp') || handle.includes('eau-de-parfum') || handle.includes('parfum')) return 'fragrance';
  return 'other';
}

// ---- per-category education modules -------------------------------------
export const CATEGORY_EDUCATION = {
  bodyWash: {
    whySpecial: {
      heading: 'Why is this special?',
      tiles: [
        {title: 'Skincare-infused formula', body: 'Facial-grade Vitamins A, C, and E with Niacinamide — crafted to soften, nourish, and restore balance.'},
        {title: 'pH-balanced cleansing', body: 'Gentle coconut-derived surfactants create a luxe, creamy lather — without stripping your skin’s natural oils.'},
        {title: 'The scent stays', body: 'Fine-fragrance blends that evolve, shift, and linger like something (or someone) worth remembering.'},
      ],
    },
    diagram: {
      kicker: 'Advanced formulation',
      heading: 'Enter a smarter lather.',
      badges: ['EWG Verified', 'Extra Strength Odor Killers', 'No Endocrine Disruptors'],
      callouts: [
        {name: 'Sodium OS', body: 'Deep hydration that mirrors the skin’s own moisture system.'},
        {name: 'pH Balancers', body: 'Keep a healthy skin barrier.'},
        {name: 'Fatty Acid Water', body: 'Coconut-derived hydration that soothes skin.'},
        {name: 'Niacinamide', body: 'To refine, restore, and reveal smoother skin with every wash.'},
        {name: 'Multi-Oil Complex', body: 'Silky blend that wraps skin in deep moisture.'},
      ],
    },
    howTo: {
      heading: 'How to use',
      steps: [
        {name: 'Lather & cleanse', body: 'Apply to wet skin and work into a rich lather. Enjoy the bold scent and gentle cleansing.'},
        {name: 'Rinse & hydrate', body: 'Wash away impurities without stripping moisture, leaving skin fresh and nourished.'},
        {name: 'Repeat & replenish', body: 'Use daily for balanced skin, and feel good knowing your bottle helps replant trees.'},
      ],
    },
    dermStats: {
      heading: 'Third-party dermatologist tested',
      stats: [
        {stat: '2.9×', body: 'reduction in skin inflammation, redness, and excess oil'},
        {stat: '97%', body: 'said their skin felt clearer'},
        {stat: '80%', body: 'noticed a long-lasting scent profile'},
      ],
    },
    comparison: {
      heading: 'Toss the junk.',
      sub: 'It’s time to do more with less.',
      ours: ['Gentle coconut surfactants that protect skin barrier', 'pH-balanced to nourish skin', 'Fine fragrance blends', 'Hand-filled in Los Angeles with small-batch craft', 'Makes showers fun'],
      theirs: ['Harsh, sulfate-heavy cleansers', 'Strips skin', 'Synthetic scents, generic smell', 'Cheapest ingredients + no ethics', 'Boring'],
    },
    // Full INCI list — VERBATIM from the client's live site.
    inci: {
      list: 'Water (Aqua), Sodium C14-16 Olefin Sulfonate, Cocamidopropyl Hydroxysultaine, Niacinamide, Lauryl Glucoside, Gluconolactone, Sodium Benzoate, Potassium Sorbate, Guar Hydroxypropyltrimonium Chloride, Fragrance, Sodium Chloride, Citric Acid.',
      note: 'All ingredients are sourced and manufactured locally in Los Angeles.',
    },
    faqs: [
      {q: 'Can I use it every day?', a: 'Absolutely. The formula is gentle enough for daily use and rich enough to feel like a ritual.'},
      {q: 'Is it good for all skin types?', a: 'Yes. The formula is made with skin-friendly, naturally derived ingredients and zero harsh chemicals. Most skin types — especially sensitive or reactive — see improved texture and clarity within a few weeks.'},
      {q: 'What makes it different from other body washes?', a: 'The scent stays. The softness stays. And you stay in a better mood. It’s more than clean — it’s a sensory experience.'},
      {q: 'Where is it made?', a: 'Formulated and crafted with care in the USA, using responsibly sourced ingredients.'},
    ],
  },

  deodorant: {
    whySpecial: {
      heading: 'Why is this special?',
      tiles: [
        {title: '72-hour protection', body: 'Advanced broad-spectrum antibacterial enzymes help neutralize odor before it forms.'},
        {title: 'Skincare serum inside', body: 'Added serum moisturizes and nourishes the skin — deodorant that treats your pits like your face.'},
        {title: 'Plant-based formula', body: 'No aluminum, no baking soda, no gluten. EWG verified.'},
      ],
    },
    diagram: {
      kicker: 'Advanced formulation',
      heading: 'Enter a smarter deo.',
      badges: ['EWG Verified', 'Extra Strength Odor Killers', 'No Aluminum'],
      callouts: [
        {name: 'Piroctone Olamine', body: 'A delicate clinically proven ingredient — our power ingredient that controls the root cause of body odor, safely and effectively.'},
        {name: 'pH Balancers', body: 'Keep a healthy skin barrier.'},
        {name: 'Antimicrobial Oils', body: 'Neutralizes odor-causing bacteria for 72 hours.'},
        {name: 'Cassava Plant', body: 'Naturally absorbs moisture.'},
      ],
    },
    howTo: {
      heading: 'Adding solid serum deodorant to your routine',
      steps: [
        {name: 'Cleanse', body: 'Start with the hydrating body wash.', crossSell: 'bodyWash'},
        {name: 'Prep', body: 'Pat dry with a thick terry towel.'},
        {name: 'Lock it in', body: 'Seal with Daily Drench body cream.', crossSell: 'bodyCream'},
        {name: 'Apply the deodorant', body: 'And wear your signature scent for 72 hours+.'},
      ],
    },
    claimsGrid: {
      kicker: 'pH balanced serum',
      heading: 'All skin deserves balance — even the pits.',
      claims: ['EWG Verified', 'No Parabens', 'Recyclable Packaging', 'No Artificial Fragrance', 'Cruelty Free & Vegan', 'No Baking Soda', 'No Aluminum Active', 'No Gluten'],
    },
    science: {
      heading: 'Advanced skin-first formula',
      sub: 'Supports the skin’s microbiome, reducing irritation & breakouts.',
      items: [
        {name: 'Piroctone Olamine', body: 'Helps control fungus and overgrown bacteria cells.'},
        {name: 'Cassava Root & Magnesium', body: 'Strengthen the skin barrier to lock in moisture and neutralize odor.'},
        {name: 'Coconut Emollients', body: 'Calms, soothes, and helps reduce skin reactivity for a balanced complexion.'},
      ],
    },
    // Full INCI list — VERBATIM from the client's live site.
    inci: {
      list: 'Caprylic/Capric Triglyceride (Coconut-Derived Emollient), Tapioca Starch (Plant-Based Moisture Absorber), Ozokerite (Natural Mineral Wax), Magnesium Hydroxide (Odor-Neutralizing Mineral), Magnesium Carbonate (Natural pH Balancer), Fragrance (From Natural Essential Oils), Lavandin Oil (Lavandula Hybrida), Piroctone Olamine (Gentle Skin Conditioner).',
      note: 'Naturally occurring in essential oils: Hexyl Cinnamal, Limonene, Linalool, Alpha-Isomethyl Ionone, Eugenol, Citronellol, Hydroxycitronellal, Citral.',
    },
  },

  bodyCream: {
    whySpecial: {
      heading: 'Why is this special?',
      tiles: [
        {title: 'Advanced lightweight formula', body: 'Thick, yet buttery body/hand daily treatment.'},
        {title: 'No greasy after-feel', body: 'Calms inflammation while deeply hydrating.'},
        {title: 'Improves elasticity', body: 'Hydrates with a light exfoliation to retain moisture and not clog pores.'},
      ],
    },
  },

  fragrance: {
    // fragrance education = the scent-world three acts (scent-stories.js) —
    // this adds only the craft standards block shared across EDPs.
    craft: {
      heading: 'Hand-filled in Los Angeles',
      items: [
        {name: 'Small batches, filled by hand', body: 'Made in Los Angeles. Ships fast from the house.'},
        {name: 'Fine fragrance concentration', body: 'Built to wear close and last long.'},
        {name: 'Clean by default', body: 'Vegan and cruelty-free. Free from the stuff you screenshot warnings about.'},
      ],
    },
  },
};
