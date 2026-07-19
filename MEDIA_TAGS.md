# LBH Fragrance PDP — Media Tagging Guide (Option B)

Tag any product image (or video) in Shopify admin with a keyword in its **alt text**, and the fragrance page places it in the right spot automatically — the order of the media gallery does not matter.

## Where to type it
Shopify admin → Products → open the product → **Media** → click the image → **Add alt text** → type the keyword (plus any normal description) → Save.

## Keywords
| Keyword | Where it appears on the page |
|---|---|
| `hero-bg` | Full-screen hero background (a video tagged `hero-bg` becomes the fading hero video) |
| `bottle` | Hero bottle, final buy-section bottle, sticky bar thumbnail |
| `note-top` | Top-note macro image (Act I, first card) |
| `note-heart` | Heart-note macro image (Act I, second card) |
| `note-base` | Base-note macro image (Act I, third card) |
| `interstitial` | Full-bleed mood still between hero and Act I |
| `act` | Act II large story image |
| `mood` | Act II full-width mood tile |

## Examples
- `Not Vanilla hero-bg` → becomes the hero background.
- `bottle transparent PNG` → becomes the bottle everywhere.
- `note-top vanilla orchid macro` → top-note card image.
- One image can carry several keywords: `act mood` fills both Act II slots.

## Notes
- Matching is case-insensitive; the keyword just needs to appear as its own word in the alt text.
- **Metafields win over tags.** If `lbh.hero_background`, `lbh.hero_bottle`, or `lbh.inspo_images` are set, they override the tagged image for that slot. Order: metafield → alt tag → built-in scent-world default.
- If several images carry the same keyword, the first one in the gallery wins.
- Slot 1 of the media gallery (the packshot) is still the storefront/collection thumbnail — leave it in place.
