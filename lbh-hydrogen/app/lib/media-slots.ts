/**
 * Option B media slots — merchants tag Shopify product media via alt text
 * keywords; the fragrance world PDP places each tagged asset in its named
 * slot regardless of media order. Matching is case-insensitive and
 * token-based: "Not Vanilla hero-bg banner" tags the hero background.
 * One image may carry multiple keywords. First tagged match wins per slot.
 * Priority per slot stays: lbh.* metafield → alt-tag slot → worldMeta → default.
 */

export type SlotImage = {
  url: string;
  width?: number | null;
  height?: number | null;
  altText?: string | null;
};

export type SlotVideo = {
  sources: Array<{url: string; mimeType: string}>;
  previewImage?: {url: string} | null;
};

export type MediaSlots = {
  heroBg?: SlotImage;
  heroBgVideo?: SlotVideo;
  bottle?: SlotImage;
  noteTop?: SlotImage;
  noteHeart?: SlotImage;
  noteBase?: SlotImage;
  interstitial?: SlotImage;
  act?: SlotImage;
  mood?: SlotImage;
  closer?: SlotImage;
};

export type MediaNode = {
  __typename?: string;
  alt?: string | null;
  image?: SlotImage | null;
  sources?: Array<{url: string; mimeType: string}> | null;
  previewImage?: {url: string} | null;
};

const KEYWORD_TO_SLOT: Array<[string, keyof MediaSlots]> = [
  ['hero-bg', 'heroBg'],
  ['bottle', 'bottle'],
  ['note-top', 'noteTop'],
  ['note-heart', 'noteHeart'],
  ['note-base', 'noteBase'],
  ['interstitial', 'interstitial'],
  ['act', 'act'],
  ['mood', 'mood'],
  ['closer', 'closer'],
];

/** Tokenize alt text; a keyword matches only as a whole token so short
 *  keywords like "act" never false-match words that merely contain them. */
function altTokens(alt: string): Set<string> {
  return new Set(
    alt
      .toLowerCase()
      .split(/[\s,;|/]+/)
      .filter(Boolean),
  );
}

export function parseMediaSlots(nodes: MediaNode[]): MediaSlots {
  const slots: MediaSlots = {};
  for (const node of nodes) {
    const alt: string = node.alt ?? node.image?.altText ?? '';
    if (!alt) continue;
    const tokens = altTokens(alt);
    const isVideo = Array.isArray(node.sources) && node.sources.length > 0;
    for (const [keyword, slot] of KEYWORD_TO_SLOT) {
      if (!tokens.has(keyword)) continue;
      if (slot === 'heroBg' && isVideo) {
        if (!slots.heroBgVideo) {
          slots.heroBgVideo = {
            sources: node.sources ?? [],
            previewImage: node.previewImage ?? null,
          };
        }
        continue;
      }
      if (!node.image?.url) continue;
      if (!slots[slot]) {
        (slots as Record<string, SlotImage>)[slot] = node.image;
      }
    }
  }
  return slots;
}
