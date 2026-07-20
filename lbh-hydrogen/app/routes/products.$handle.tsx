/**
 * LBH world PDP — fused design.
 * C (worlds): three-act scent story, notes as set pieces, one earned buy moment.
 * A (speed): buy card in the hero, sticky ATC, everything one thumb away.
 * B (AOV): "Complete the ritual" — one-tap add-ons fed by Shopify Search & Discovery
 *   complementary recommendations (locked rule, July 8 2026) — no hardcoded pair maps.
 *
 * Prices render exclusively from live Storefront data. Non-fragrance products
 * (no scent story) fall back to a clean minimal PDP with the same buy box.
 */
import {
  redirect,
  useLoaderData,
  useRouteLoaderData,
  Await,
  Link,
} from 'react-router';
import {Suspense, useEffect, useRef, useState} from 'react';
import type {Route} from './+types/products.$handle';
import {
  getSelectedProductOptions,
  Analytics,
  Money,
  Image,
  CartForm,
  useOptimisticVariant,
  getProductOptions,
  getAdjacentAndFirstAvailableVariants,
  useSelectedOptionInUrlParam,
  ShopPayButton,
} from '@shopify/hydrogen';
import type {FetcherWithComponents} from 'react-router';
import {redirectIfHandleIsLocalized} from '~/lib/redirect';
import {parseMediaSlots, type MediaSlots, type MediaNode} from '~/lib/media-slots';
import {QuickAdd} from '~/components/lbh/LbhProductCard';
import {
  resolveScentStory,
  SCENT_STORIES,
  SCENT_HANDLE_ALIASES,
  REAL_PRODUCT_HANDLES,
  RITUAL_FALLBACKS,
} from '~/lib/scent-stories';
import {WashPdp} from '~/components/lbh/WashPdp';
import {DeoPdp} from '~/components/lbh/DeoPdp';
import {
  DEO_CONFIG,
  DEO_SIBLING_HANDLES,
  DEO_DISCOVERY_HANDLES,
} from '~/lib/deo-config';
import {CreamPdp} from '~/components/lbh/CreamPdp';
import {
  CREAM_CONFIG,
  CREAM_SIBLING_HANDLES,
  CREAM_DISCOVERY_HANDLES,
} from '~/lib/cream-config';
import type {RootLoader} from '~/root';
import {
  productCategory,
  CATEGORY_EDUCATION,
  BRAND_EDUCATION,
} from '~/lib/category-education';
import {
  FadingVideo,
  BlurText,
  Reveal,
  Ticker,
  FocusLine,
} from '~/components/lbh/Motion';
import {FiveDimensions} from '~/components/lbh/FiveDimensions';
import {NotifyMe} from '~/components/lbh/NotifyMe';
import {BUNDLE_TIERS, tierForCount, nextTierForCount} from '~/lib/bundle-config';
import {KlaviyoProductReviews, KlaviyoStars} from '~/components/lbh/KlaviyoReviews';
import {useAside} from '~/components/Aside';
import {FREE_SHIPPING_THRESHOLD, KLAVIYO_COMPANY_ID} from '~/lib/home-config';

export const meta: Route.MetaFunction = ({data}) => {
  return [
    {title: `Laurel Bath House | ${data?.product.title ?? ''}`},
    {rel: 'canonical', href: `/products/${data?.product.handle}`},
  ];
};

export async function loader(args: Route.LoaderArgs) {
  const deferredData = loadDeferredData(args);
  const criticalData = await loadCriticalData(args);
  return {...deferredData, ...criticalData};
}

async function loadCriticalData({context, params, request}: Route.LoaderArgs) {
  const {handle} = params;
  const {storefront} = context;

  if (!handle) {
    throw new Error('Expected product handle to be defined');
  }

  const [{product}] = await Promise.all([
    storefront.query(PRODUCT_QUERY, {
      variables: {handle, selectedOptions: getSelectedProductOptions(request)},
    }),
  ]);

  if (!product?.id) {
    throw new Response(null, {status: 404});
  }

  redirectIfHandleIsLocalized(request, {handle, data: product});

  return {product};
}

function loadDeferredData({context, params}: Route.LoaderArgs) {
  const {storefront} = context;
  // Search & Discovery complementary recommendations — merchant-curated per
  // product in the Shopify Search & Discovery app. Deferred: non-critical.
  // COMPLEMENTARY stays the preferred source (locked rule); RITUAL_FALLBACKS
  // (channel-verified same-scent handles) only kicks in when it returns nothing,
  // so every world PDP always has a sellable ritual card.
  // ORDER (2026-07-18, David — Hayyy showed the algorithmic sampler over his
  // intended bundle): explicit S&D CURATION first (the merchant's actual
  // complementary picks), then the recommendations API, then fallbacks.
  const recommendations = storefront
    .query(SD_COMPLEMENTARY_QUERY, {
      variables: {handle: params.handle},
    })
    .then((sd: any) =>
      ((sd?.product?.sdComplementary?.references?.nodes ?? []) as any[]).filter(
        (p: any) => p?.variants?.nodes?.[0]?.availableForSale,
      ),
    )
    .catch(() => [])
    .then(async (curated: any[]) => {
      if (curated.length) return curated;
      try {
        const data: any = await storefront.query(RECOMMENDATIONS_QUERY, {
          variables: {handle: params.handle},
        });
        const recs = data?.productRecommendations ?? [];
        if (recs.length) return recs;
      } catch {
        // fall through
      }
      const storyHandle = resolveScentStory(params.handle)?.handle;
      const fallbackHandles: string[] =
        (RITUAL_FALLBACKS as Record<string, string[]>)[storyHandle ?? ''] ?? [];
      // Last-resort universal upsell: the Best Sellers Samplers — always
      // on-brand, always in stock — so no world PDP ever renders without an
      // upsell path. (Best Sellers pack per David 2026-07-19.)
      const handlesToTry = [
        ...new Set([...fallbackHandles, 'fine-fragrance-discovery-set-pre-order']),
      ];
      try {
        const data: any = await storefront.query(
          buildRitualFallbackQuery(handlesToTry),
        );
        return handlesToTry
          .map((_, i) => data?.[`p${i}`])
          .filter((p: any) => p?.variants?.nodes?.[0]?.availableForSale);
      } catch {
        return [];
      }
    })
    // DEDUPE across every source (David 2026-07-19 BUG: the Samplers resolved
    // twice — near-identical ritual rows, and shared ids made one tap toggle
    // both). Rules: unique product ids AND at most ONE sampler/discovery-type
    // product in the list.
    .then((list: any[]) => {
      const seen = new Set<string>();
      let samplerKept = false;
      return (list ?? []).filter((p: any) => {
        if (!p?.id || seen.has(p.id)) return false;
        const isSampler = /sampler|discovery/i.test(
          `${p.handle ?? ''} ${p.title ?? ''}`,
        );
        if (isSampler && samplerKept) return false;
        if (isSampler) samplerKept = true;
        seen.add(p.id);
        return true;
      });
    });

  // Wash PDP extras — swatch siblings, pack SKU, same-scent EDP duo,
  // discovery set. Resolves to null on non-body-wash PDPs / any failure.
  const washExtras = buildWashExtras(storefront, params.handle ?? '');

  // Deo PDP deferred extras — swatch siblings, pack SKUs, discovery pack,
  // same-scent wash/EDP duo, body cream. Null on non-deodorant PDPs.
  const deoExtras = buildDeoExtras(storefront, params.handle ?? '');

  // Cream PDP deferred extras — swatch siblings, same-scent wash/deo duo,
  // Samplers. Null on non-body-cream PDPs.
  const creamExtras = buildCreamExtras(storefront, params.handle ?? '');

  return {recommendations, washExtras, deoExtras, creamExtras};
}

/* ---- Cream PDP deferred extras ------------------------------------------ */
function buildCreamExtras(storefront: any, handle: string) {
  if (productCategory(handle, '') !== 'bodyCream') {
    return Promise.resolve(null);
  }
  const cfg = (CREAM_CONFIG as Record<string, any>)[handle] ?? null;
  const washHandle: string | null = cfg?.washHandle ?? null;
  const deoHandle: string | null = cfg?.deoHandle ?? null;
  const all: string[] = [
    ...new Set(
      [
        ...CREAM_SIBLING_HANDLES,
        washHandle,
        deoHandle,
        ...CREAM_DISCOVERY_HANDLES,
      ].filter((h): h is string => Boolean(h)),
    ),
  ];
  return storefront
    .query(buildRitualFallbackQuery(all))
    .then((data: any) => {
      const byHandle: Record<string, any> = {};
      all.forEach((h: string, i: number) => {
        const p = data?.[`p${i}`];
        if (p) byHandle[h] = p;
      });
      const live = (h: string | null) =>
        h && byHandle[h]?.variants?.nodes?.[0]?.availableForSale
          ? byHandle[h]
          : null;
      return {
        // Siblings stay listed even when sold out (In The Buff may be) —
        // the target PDP renders its own sold-out state.
        siblings: CREAM_SIBLING_HANDLES.map((h: string) => byHandle[h]).filter(
          Boolean,
        ),
        duoWash: live(washHandle),
        duoDeo: live(deoHandle),
        discovery:
          CREAM_DISCOVERY_HANDLES.map(live).find((p: any) => Boolean(p)) ??
          null,
      };
    })
    .catch(() => null);
}

/* ---- Wash PDP deferred extras ------------------------------------------ */
const WASH_SIBLING_HANDLES = [
  'natural-body-wash',
  'natural-body-wash-1',
  'cuffed',
  'nudie',
];
const WASH_PACK_CANDIDATES: Record<string, string[]> = {
  // Preference order — first live pack wins. "2 PACK | NUDIE" first for nudie.
  nudie: ['3-pack-nudie-1', '3-pack-nudie-2', '3-pack-nudie'],
  'natural-body-wash-1': ['6-pack-araki-40-special'],
};
const WASH_DISCOVERY_HANDLES = [
  'new-discovery-set',
  'fine-fragrance-discovery-set',
];

function buildWashExtras(storefront: any, handle: string) {
  if (productCategory(handle, '') !== 'bodyWash') {
    return Promise.resolve(null);
  }
  const packCandidates = (WASH_PACK_CANDIDATES[handle] ?? []).filter(
    (h: string) => h !== handle,
  );
  const storyHandle = (SCENT_HANDLE_ALIASES as Record<string, string>)[handle];
  const duoHandle =
    (REAL_PRODUCT_HANDLES as Record<string, string>)[storyHandle ?? ''] ?? null;
  const all: string[] = [
    ...new Set([
      ...WASH_SIBLING_HANDLES,
      ...packCandidates,
      ...(duoHandle ? [duoHandle] : []),
      ...WASH_DISCOVERY_HANDLES,
    ]),
  ];
  return storefront
    .query(buildRitualFallbackQuery(all))
    .then((data: any) => {
      const byHandle: Record<string, any> = {};
      all.forEach((h: string, i: number) => {
        const p = data?.[`p${i}`];
        if (p) byHandle[h] = p;
      });
      const live = (h: string) =>
        byHandle[h]?.variants?.nodes?.[0]?.availableForSale
          ? byHandle[h]
          : null;
      return {
        siblings: WASH_SIBLING_HANDLES.map((h: string) => byHandle[h]).filter(
          Boolean,
        ),
        pack:
          packCandidates.map(live).find((p: any) => Boolean(p)) ?? null,
        duo: duoHandle ? live(duoHandle) : null,
        discovery:
          WASH_DISCOVERY_HANDLES.map(live).find((p: any) => Boolean(p)) ??
          null,
      };
    })
    .catch(() => null);
}

/* ---- Deo PDP deferred extras -------------------------------------------- */
function buildDeoExtras(storefront: any, handle: string) {
  if (productCategory(handle, '') !== 'deodorant') {
    return Promise.resolve(null);
  }
  const cfg = (DEO_CONFIG as Record<string, any>)[handle] ?? null;
  const packHandles: string[] = (cfg?.packHandles ?? []).filter(
    (h: string) => h !== handle,
  );
  const storyHandle =
    cfg?.scentHandle ??
    (SCENT_HANDLE_ALIASES as Record<string, string>)[handle];
  const washHandle: string | null = cfg?.washHandle ?? null;
  const edpHandle =
    (REAL_PRODUCT_HANDLES as Record<string, string>)[storyHandle ?? ''] ?? null;
  const creamHandle: string | null = cfg?.creamHandle ?? null;
  const all: string[] = [
    ...new Set(
      [
        ...DEO_SIBLING_HANDLES,
        ...packHandles,
        ...DEO_DISCOVERY_HANDLES,
        washHandle,
        edpHandle,
        creamHandle,
      ].filter((h): h is string => Boolean(h)),
    ),
  ];
  return storefront
    .query(buildRitualFallbackQuery(all))
    .then((data: any) => {
      const byHandle: Record<string, any> = {};
      all.forEach((h: string, i: number) => {
        const p = data?.[`p${i}`];
        if (p) byHandle[h] = p;
      });
      const live = (h: string | null) =>
        h && byHandle[h]?.variants?.nodes?.[0]?.availableForSale
          ? byHandle[h]
          : null;
      return {
        siblings: DEO_SIBLING_HANDLES.map((h: string) => byHandle[h]).filter(
          (p: any) => p?.variants?.nodes?.[0]?.availableForSale,
        ),
        packs: packHandles.map((h) => byHandle[h]).filter(Boolean),
        discovery:
          DEO_DISCOVERY_HANDLES.map(live).find((p: any) => Boolean(p)) ?? null,
        duoWash: live(washHandle),
        duoEdp: edpHandle !== handle ? live(edpHandle) : null,
        cream: live(creamHandle),
      };
    })
    .catch(() => null);
}

/**
 * Aliased product-by-handle query for ritual fallbacks — same shape as the
 * recommendations query so RitualUpsell / PairsWellWith consume it unchanged.
 */
function buildRitualFallbackQuery(handles: string[]) {
  const aliases = handles
    .map(
      (h, i) =>
        `p${i}: product(handle: ${JSON.stringify(h)}) { ...RitualFallbackProduct }`,
    )
    .join('\n      ');
  return `#graphql
    query LbhRitualFallback($country: CountryCode, $language: LanguageCode)
    @inContext(country: $country, language: $language) {
      ${aliases}
    }
    fragment RitualFallbackProduct on Product {
      id
      handle
      title
      featuredImage { url altText }
      variants(first: 1) {
        nodes {
          id
          availableForSale
          price { amount currencyCode }
          compareAtPrice { amount currencyCode }
        }
      }
    }
  `;
}

export default function Product() {
  const {product, recommendations, washExtras, deoExtras, creamExtras} =
    useLoaderData<typeof loader>();
  const rootData = useRouteLoaderData<RootLoader>('root');
  const publicStoreDomain = rootData?.publicStoreDomain;
  const klaviyoCompanyId =
    (rootData as any)?.publicKlaviyoCompanyId || KLAVIYO_COMPANY_ID;

  const selectedVariant = useOptimisticVariant(
    product.selectedOrFirstAvailableVariant,
    getAdjacentAndFirstAvailableVariants(product),
  );
  useSelectedOptionInUrlParam(selectedVariant.selectedOptions);
  const productOptions = getProductOptions({
    ...product,
    selectedOrFirstAvailableVariant: selectedVariant,
  });

  const story = resolveScentStory(product.handle);
  const cat = productCategory(product.handle, product.productType);
  const [addOns, setAddOns] = useState<Record<string, any>>({});
  const buyCardRef = useRef<HTMLDivElement>(null);
  const [stickyShown, setStickyShown] = useState(false);

  useEffect(() => {
    const el = buyCardRef.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([e]) => setStickyShown(!e.isIntersecting),
      {threshold: 0},
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  // Buycard parallax (fragrance world PDP only) — rises as you scroll down:
  // +34px below the fold → settles at 0 → drifts −10px as you scroll past.
  useEffect(() => {
    const el = buyCardRef.current;
    if (!el || !story) return;
    if (cat === 'bodyWash' || cat === 'deodorant' || cat === 'bodyCream')
      return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    let raf = 0;
    const onScroll = () => {
      if (raf) return;
      raf = requestAnimationFrame(() => {
        raf = 0;
        const r = el.getBoundingClientRect();
        const vh = window.innerHeight || 1;
        const p = Math.min(1.3, Math.max(0, 1 - r.top / vh));
        el.style.transform = `translateY(${Math.round((1 - p) * 34)}px)`;
      });
    };
    onScroll();
    window.addEventListener('scroll', onScroll, {passive: true});
    return () => {
      window.removeEventListener('scroll', onScroll);
      if (raf) cancelAnimationFrame(raf);
    };
  }, [story, cat]);

  const addOnList = Object.values(addOns);
  const lines = [
    {merchandiseId: selectedVariant.id, quantity: 1},
    ...addOnList.map((a: any) => ({merchandiseId: a.variantId, quantity: 1})),
  ];
  const total =
    parseFloat(selectedVariant.price?.amount ?? '0') +
    addOnList.reduce((n: number, a: any) => n + parseFloat(a.amount), 0);
  const currency = selectedVariant.price?.currencyCode ?? 'USD';

  // Save chip — live variant compareAt delta only (no invented numbers).
  const saveDollars =
    selectedVariant.compareAtPrice &&
    parseFloat(selectedVariant.compareAtPrice.amount) >
      parseFloat(selectedVariant.price?.amount ?? '0')
      ? Math.round(
          parseFloat(selectedVariant.compareAtPrice.amount) -
            parseFloat(selectedVariant.price?.amount ?? '0'),
        )
      : 0;

  const washMode = cat === 'bodyWash';
  // STRICT ISOLATION: the precision-instrument deo template renders only for
  // productCategory === 'deodorant'; every other category is untouched.
  const deoMode = cat === 'deodorant';
  // STRICT ISOLATION: "The Drench" sensorial-plate template renders only for
  // productCategory === 'bodyCream'; every other category is untouched.
  const creamMode = cat === 'bodyCream';

  // Option B (fragrance world PDP only): merchant-tagged media via alt-text
  // keywords → named slots. Priority per slot everywhere below stays:
  // lbh.* metafield → alt-tag slot → worldMeta → current default.
  const tagSlots: MediaSlots =
    story && !washMode && !deoMode && !creamMode
      ? parseMediaSlots(
          (((product as any).media?.nodes ?? []) as MediaNode[]),
        )
      : {};

  // Transparent bottle for the size cells (animate-on-select) — same
  // priority chain as the hero bottle: metafield → alt-tag → worldMeta.
  const pillBottleUrl: string | undefined =
    (product as any).heroBottle?.reference?.image?.url ??
    tagSlots.bottle?.url ??
    (story?.worldMeta as any)?.bottleImage;

  const buyCard = (
    <div className="buycard" id="buy" ref={buyCardRef}>
      {/* lore.world Sublimity stack: rating → name → descriptor → size →
          add → express pay → ritual → stock → alerts → assurance → quote.
          Name row carries no price — the price lives inside the ATC bar. */}
      <div className="buycard__rating">
        <KlaviyoStars productId={product.id} />
      </div>
      <div className="buycard__row">
        <span className="name">{story?.title ?? product.title}</span>
      </div>
      <div className="buycard__desc">
        {story ? story.heroChips.join(' · ') : product.title}
      </div>
      {/* FEELS LIKE — one owner-approved line per scent; renders only when
          the scent story carries a `feelsLike` string. */}
      {(story as any)?.feelsLike ? (
        <div className="buycard__feels">
          <span className="feels-label">Feels like</span>
          <span className="feels-copy">{(story as any).feelsLike}</span>
        </div>
      ) : null}

      {selectedVariant.compareAtPrice &&
      parseFloat(selectedVariant.compareAtPrice.amount) >
        parseFloat(selectedVariant.price?.amount ?? '0') ? (
        <div className="buycard__save">
          <span className="save-chip">
            Save $
            {Math.round(
              parseFloat(selectedVariant.compareAtPrice.amount) -
                parseFloat(selectedVariant.price?.amount ?? '0'),
            )}
          </span>
          <s>
            <Money data={selectedVariant.compareAtPrice} />
          </s>
        </div>
      ) : null}
      <VariantPills productOptions={productOptions} bottleUrl={pillBottleUrl} />

      <MainAtc
        lines={lines}
        available={selectedVariant.availableForSale}
        total={total}
        currency={currency}
        withAddOns={addOnList.length > 0}
        bar
        compareAt={
          selectedVariant.compareAtPrice &&
          parseFloat(selectedVariant.compareAtPrice.amount) >
            parseFloat(selectedVariant.price?.amount ?? '0')
            ? selectedVariant.compareAtPrice
            : null
        }
        save={saveDollars}
      />
      {publicStoreDomain && selectedVariant.availableForSale ? (
        <div className="shoppay-wrap">
          <ShopPayButton
            variantIds={[selectedVariant.id]}
            storeDomain={
                publicStoreDomain.startsWith('http')
                  ? publicStoreDomain
                  : `https://${publicStoreDomain}`
              }
          />
        </div>
      ) : null}

      {/* Published claims only — compact benefit bullets. The returns line
          is hidden on Sampler PDPs (David 2026-07-19: "Remove this for
          SAMPLERS only"). */}
      <ul className="buy-benefits">
        <li>Hand-filled in Los Angeles.</li>
        <li>Ships within 12 hours.</li>
        {!/sampler|discovery/i.test(`${product.handle} ${product.title}`) ? (
          <li>30-day returns — return it if it&rsquo;s not the right fit.</li>
        ) : null}
      </ul>

      <Suspense fallback={null}>
        <Await resolve={recommendations}>
          {(recs: any[]) => (
            <RitualUpsell
              recs={(recs ?? [])
                .filter(
                  (r: any) =>
                    r?.id !== product.id && r?.handle !== product.handle,
                )
                .slice(0, 2)}
              addOns={addOns}
              setAddOns={setAddOns}
              label={story ? 'Complete the ritual' : 'Sample The House'}
            />
          )}
        </Await>
      </Suspense>

      {typeof selectedVariant.quantityAvailable === 'number' &&
      selectedVariant.quantityAvailable > 0 ? (
        <div
          className={`stock-line${selectedVariant.quantityAvailable <= 15 ? ' stock-line--low' : ''}`}
          role="status"
        >
          {selectedVariant.quantityAvailable <= 15
            ? `Only ${selectedVariant.quantityAvailable} left in the house`
            : `In stock — ${selectedVariant.quantityAvailable} available`}
        </div>
      ) : null}
      {(product as any).retailCallout?.value ? (
        <RetailAlert
          callout={(product as any).retailCallout.value}
          listId={(product as any).retailListId?.value ?? ''}
          companyId={klaviyoCompanyId}
          productHandle={product.handle}
          logo={(product as any).retailLogo?.reference?.image ?? null}
        />
      ) : null}
      <div className="assure">
        <span>
          <AssureIcon name="truck" />
          Free ship ${FREE_SHIPPING_THRESHOLD}+
        </span>
        <span>
          <AssureIcon name="returns" />
          30-day returns
        </span>
        <span>
          <AssureIcon name="leaf" />
          Vegan · cruelty-free
        </span>
      </div>
      <div className="iso-badge">
        <svg
          width="18"
          height="18"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="3.2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M4 12.5l5.5 5.5L20 6.5" />
        </svg>
        Meets natural ISO&nbsp;9235 and ISO&nbsp;16128 standard
      </div>
      {story?.pinnedQuote ? (
        <blockquote className="pinned-quote">
          “{story.pinnedQuote.text}”
          <cite>{story.pinnedQuote.author}</cite>
        </blockquote>
      ) : null}
    </div>
  );

  return (
    <div
      className={
        story && !washMode && !deoMode && !creamMode
          ? 'wpdp'
          : !washMode && !deoMode && !creamMode
            ? 'plain-wrap'
            : ''
      }
    >
      {creamMode ? (
        <CreamPdp
          product={product}
          selectedVariant={selectedVariant}
          story={story}
          creamExtras={creamExtras as any}
        />
      ) : deoMode ? (
        <DeoPdp
          product={product}
          selectedVariant={selectedVariant}
          story={story}
          deoExtras={deoExtras as any}
        />
      ) : washMode ? (
        <WashPdp
          product={product}
          selectedVariant={selectedVariant}
          story={story}
          recommendations={recommendations as any}
          washExtras={washExtras as any}
        />
      ) : story ? (
        <>
          {/* Stage hero (lore.world pattern): full-screen world background,
              bottle centered, name below — commerce enters after. Background:
              lbh.hero_background metafield → inspo image → world gradient.
              Bottle: lbh.hero_bottle transparent PNG → product photo plate. */}
          {(() => {
            const heroBottleImg =
              (product as any).heroBottle?.reference?.image ??
              tagSlots.bottle ??
              ((story.worldMeta as any)?.bottleImage
                ? {url: (story.worldMeta as any).bottleImage}
                : null);
            const heroBgImg =
              (product as any).heroBackground?.reference?.image?.url ??
              tagSlots.heroBg?.url ??
              (story.worldMeta as any)?.heroBackground ??
              (product as any).inspoImages?.references?.nodes?.[0]?.image?.url ??
              story.worldMeta?.inspoImages?.[0];
            const bottle = heroBottleImg ?? selectedVariant?.image ?? null;
            return (
              <header className="wpdp__hero wpdp__hero--stage grain">
                <FadingVideo
                  videoSrc={
                    tagSlots.heroBgVideo?.sources?.[0]?.url ??
                    story.worldMeta?.videoSrc
                  }
                  gradient={story.worldMeta?.gradient}
                  imageUrl={heroBgImg ?? undefined}
                />
                <div className="hero__scrim hero__scrim--stage" />
                <div className="hero-stage">
                  {bottle?.url ? (
                    <img
                      className={`hero-stage__bottle${heroBottleImg ? '' : ' hero-stage__bottle--plate'}`}
                      src={bottle.url}
                      alt={bottle.altText ?? story.title}
                      width={bottle.width ?? 800}
                      height={bottle.height ?? 1000}
                      loading="eager"
                    />
                  ) : null}
                  <BlurText
                    text={`${story.title}.`}
                    as="h1"
                    className="hero-title"
                  />
                  <p className="hero-stage__notes">
                    {story.heroChips.join(' · ')}
                  </p>
                  <a className="hero-cta" href="#buy">
                    Get yours ↓
                  </a>
                  <span className="hero-stage__chevron" aria-hidden="true">
                    ⌄
                  </span>
                </div>
              </header>
            );
          })()}

          <section className="buy-stage">
            {buyCard}
            <ScentSwitcher current={story.handle} />
          </section>

          {/* Mood interstitial — optional per-scent published still + line. */}
          {(() => {
            const interImg: string | undefined =
              tagSlots.interstitial?.url ??
              (story.worldMeta as any)?.interstitial?.img;
            if (!interImg) return null;
            const interLine: string | undefined = (story.worldMeta as any)
              ?.interstitial?.line;
            return (
              <Reveal as="section" className="interstitial grain">
                <img src={interImg} alt="" aria-hidden="true" loading="lazy" />
                <div className="interstitial__scrim" aria-hidden="true" />
                {interLine ? (
                  <p className="interstitial__line">{interLine}</p>
                ) : null}
              </Reveal>
            );
          })()}

          <section className="act">
            <span className="eyebrow">Act I — What You’ll Experience</span>
            <Reveal as="h2">Three hero notes.</Reveal>
            {/* TOP → HEART → BASE, always in that order (David 2026-07-18). */}
            {(
              [
                ['TOP', story.notes.top],
                ['HEART', story.notes.heart],
                ['BASE', story.notes.base],
              ] as const
            ).map(([label, note], i) => {
              // Per-note published macro (top/heart/base) — gradient fallback.
              // Per-index: alt-tag (note-top/heart/base) → worldMeta macro.
              const macro: string | undefined =
                [tagSlots.noteTop, tagSlots.noteHeart, tagSlots.noteBase][i]
                  ?.url ?? (story.worldMeta as any)?.noteImages?.[i];
              return (
              <Reveal
                as="div"
                key={note}
                className="note-hero grain"
                style={
                  macro
                    ? {background: story.worldMeta?.gradient}
                    : {background: story.worldMeta?.gradient, filter: `hue-rotate(${i * 14}deg)`}
                }
              >
                {macro ? (
                  <>
                    <img
                      className="note-hero__macro"
                      src={macro}
                      alt=""
                      aria-hidden="true"
                      loading="lazy"
                    />
                    <span className="note-hero__scrim" aria-hidden="true" />
                  </>
                ) : null}
                {!macro && i === 0 && selectedVariant?.image?.url ? (
                  <img
                    className="note-hero__img"
                    src={selectedVariant.image.url}
                    alt=""
                    aria-hidden="true"
                    width={selectedVariant.image.width ?? 1200}
                    height={selectedVariant.image.height ?? 1500}
                    loading="lazy"
                  />
                ) : null}
                <small>{label}</small>
                <b style={{color: (story.worldMeta as any)?.noteAccent ?? 'var(--cream)'}}>{note}</b>
              </Reveal>
              );
            })}
          </section>

          {/* Act II — explore.laurelbathhouse.com breakdown: full-bleed
              marquee headline → notes columns → image → lede → mood →
              one focus-animated sentence. */}
          {/* Per-scent Act II palette (worldMeta.actBg/actInk) — probed from
              the scent's explore page; falls back to the global #fafaed/ink.
              `act--themed` lets the marquee/eyebrow inherit the custom ink
              (the defaults hardcode var(--ink)/sage, unreadable on dark
              grounds like Cannoli green or Cuffed tobacco). */}
          <Reveal
            as="section"
            className={`act act--story${
              (story.worldMeta as any)?.actBg || (story.worldMeta as any)?.actInk
                ? ' act--themed'
                : ''
            }`}
            style={{
              ...((story.worldMeta as any)?.actBg
                ? {background: (story.worldMeta as any).actBg}
                : {}),
              ...((story.worldMeta as any)?.actInk
                ? {color: (story.worldMeta as any).actInk}
                : {}),
            }}
          >
            <span className="eyebrow">Act II — The story</span>
            {(() => {
              const marqueeText =
                (story as any).marqueeLine ??
                (story.worldMeta as any)?.marqueeLine ??
                story.kicker ??
                `${story.heroChips[0].toLowerCase()}, and then some.`;
              return (
                <>
                  <h2 className="sr-only">{marqueeText}</h2>
                  <div className="act-marquee" aria-hidden="true">
                    <div className="act-marquee__track">
                      {[0, 1, 2, 3].map((i) => (
                        <span key={i}>{marqueeText}&nbsp;★&nbsp;</span>
                      ))}
                    </div>
                  </div>
                </>
              );
            })()}
            {/* Slot 0 of the lbh.inspo_images metafield (drag to reorder in
                admin) → worldMeta.inspoImages[0] → product photo fallback. */}
            {(() => {
              const slot0 =
                (product as any).inspoImages?.references?.nodes?.[0]?.image
                  ?.url ??
                tagSlots.act?.url ??
                story.worldMeta?.inspoImages?.[0] ??
                selectedVariant?.image?.url;
              return (
                <div
                  className="act__image"
                  style={{background: story.worldMeta?.gradient}}
                >
                  {slot0 ? (
                    <img
                      src={slot0}
                      alt={story.title}
                      width={1200}
                      height={1500}
                      loading="lazy"
                    />
                  ) : null}
                </div>
              );
            })()}
            {(() => {
              // Lede: per-scent explore-page block override (`ledeText`) falls
              // back to story[0]; per-scent explore color (`worldMeta.ledeColor`)
              // falls back to the CSS default (#ab8103).
              const ledeSrc: string | undefined =
                (story as any).ledeText ?? story.story[0];
              const ledeColor: string | undefined = (story.worldMeta as any)
                ?.ledeColor;
              if (!ledeSrc) return null;
              // Multi-paragraph ledeText: explicit \n breaks win over
              // sentence-pairing (owner controls the paragraph rhythm).
              const paras: string[] = ledeSrc.includes('\n')
                ? ledeSrc
                    .split(/\n+/)
                    .map((s: string) => s.trim())
                    .filter(Boolean)
                : ledeSrc
                    .split(/(?<=\.)\s+/)
                    .reduce((acc: string[][], s: string, i: number) => {
                      if (i % 2 === 0) acc.push([s]);
                      else acc[acc.length - 1].push(s);
                      return acc;
                    }, [])
                    .map((pair: string[]) => pair.join(' '));
              return paras.map((para: string, i: number) => (
                <Reveal
                  as="p"
                  key={i}
                  className="act__lede"
                  style={{
                    transitionDelay: `${i * 120}ms`,
                    ...(ledeColor ? {color: ledeColor} : {}),
                  }}
                >
                  {para}
                </Reveal>
              ));
            })()}
            {/* Mood beat — one full-width tile: lbh.inspo_images metafield
                first, then scent-stories worldMeta, then plain gradient. */}
            <div className="act__mood" aria-hidden="true">
              {(() => {
                const inspo =
                  (product as any).inspoImages?.references?.nodes?.[0]?.image
                    ?.url ??
                  tagSlots.mood?.url ??
                  story.worldMeta?.inspoImages?.[0];
                return inspo ? (
                  <img
                    className="act__mood-bg"
                    src={inspo}
                    alt=""
                    loading="lazy"
                    style={{objectFit: 'cover', width: '100%', height: '100%'}}
                  />
                ) : (
                  <span
                    className="act__mood-bg"
                    style={{background: story.worldMeta?.gradient}}
                  />
                );
              })()}
            </div>
            
          </Reveal>

          {/* Identity line — optional published statement, word-reveal. */}
          {((product as any).identityLine?.value ?? (story.worldMeta as any)?.identityLine) ? (
            <Reveal as="section" className="identity-line">
              {((story.worldMeta as any).identityLine as string)
                .split(/(?<=\.)\s+/)
                .map((sentence, i) => (
                  <FocusLine
                    key={sentence}
                    text={sentence}
                    className={
                      i === 0 ? 'identity-line__a' : 'identity-line__b'
                    }
                  />
                ))}
              {/* Optional published still + follow-up line after the
                  statement (owner-supplied, per scent). */}
              {(story.worldMeta as any)?.identityImage ? (
                <img
                  className="identity-line__img"
                  src={(story.worldMeta as any).identityImage}
                  alt=""
                  aria-hidden="true"
                  loading="lazy"
                />
              ) : null}
              {(story.worldMeta as any)?.identityFollowLine ? (
                <Reveal as="p" className="identity-line__follow">
                  {(story.worldMeta as any).identityFollowLine}
                </Reveal>
              ) : null}
            </Reveal>
          ) : null}

          {/* Inspo collage — optional published imagery, zero copy. */}
          

          {/* The Five Dimensions — metafield-driven, fragrance/world PDPs only.
              Renders nothing when the lbh_dimensions metafields are unset. */}
          <FiveDimensions product={product} collage={(story.worldMeta as any)?.inspoCollage} />

          <Reveal as="section" className="act">
            <span className="eyebrow">Act III — The craft</span>
            <h2>Hand-filled in Los Angeles.</h2>
            {/* Visual craft seals — apothecary stamps, minimal words. */}
            <div className="craft-stamps" aria-label="Craft standards">
              {/* Staggered scroll-reveal — rotation moves to --rot so the
                  Reveal transform can compose with it. */}
              <Reveal
                as="div"
                className="craft-stamp"
                style={{'--rot': '-6deg'} as any}
              >
                <i>Hand-filled</i>
                <b>Los Angeles</b>
                <small>Small batches</small>
              </Reveal>
              <Reveal
                as="div"
                className="craft-stamp"
                style={{'--rot': '3deg', transitionDelay: '140ms'} as any}
              >
                <i>Eau de parfum</i>
                <b>50ml</b>
                <small>Wears close, lasts long</small>
              </Reveal>
              <Reveal
                as="div"
                className="craft-stamp"
                style={{'--rot': '-2deg', transitionDelay: '280ms'} as any}
              >
                <i>Clean by default</i>
                <b>Vegan</b>
                <small>Cruelty-free</small>
              </Reveal>
            </div>
            {/* Full INCI list — renders only when the scent story carries an
                owner-supplied `ingredients` string (verbatim, never invented). */}
            {(story as any).ingredients ? (
              <details className="edu-inci edu-inci--dark">
                <summary>Full Ingredients</summary>
                <div className="edu-inci__body">
                  <p>{(story as any).ingredients}</p>
                </div>
              </details>
            ) : null}
          </Reveal>

          

          {/* Staged strip + Add Review render inside KlaviyoProductReviews
              (David 2026-07-19: "Place this in REVIEWS section below"). */}
          <KlaviyoProductReviews productId={product.id} dark />

          <GiftShopFinal
            story={story}
            product={product}
            tagSlots={tagSlots}
            selectedVariant={selectedVariant}
            lines={lines}
            total={total}
            currency={currency}
            addOns={addOns}
            setAddOns={setAddOns}
            recommendations={recommendations as any}
          />

        </>
      ) : (
        <PlainPdp
          product={product}
          selectedVariant={selectedVariant}
          buyCard={buyCard}
          cat={cat}
        />
      )}

      {washMode || deoMode || creamMode ? null : (
      <div className={`sticky-atc${stickyShown ? ' show' : ''}`}>
        {(() => {
          const thumb =
            (product as any).heroBottle?.reference?.image?.url ??
            tagSlots.bottle?.url ??
            (story?.worldMeta as any)?.bottleImage ??
            selectedVariant?.image?.url;
          return thumb ? (
            <img
              className="sticky-atc__thumb"
              src={thumb}
              alt=""
              aria-hidden="true"
              width={40}
              height={48}
              loading="lazy"
            />
          ) : null;
        })()}
        <span className="p p--stacked">
          <span className="p__name">{story?.title ?? product.title}</span>
          {selectedVariant.price ? (
            <Money
              data={{amount: total.toFixed(2), currencyCode: currency as any}}
            />
          ) : null}
          {selectedVariant.compareAtPrice &&
          parseFloat(selectedVariant.compareAtPrice.amount) >
            parseFloat(selectedVariant.price?.amount ?? '0') ? (
            <span className="p__sub">
              <s className="p__was">
                <Money data={selectedVariant.compareAtPrice} />
              </s>
              <span className="save-chip">
                Save $
                {Math.round(
                  parseFloat(selectedVariant.compareAtPrice.amount) -
                    parseFloat(selectedVariant.price?.amount ?? '0'),
                )}
              </span>
            </span>
          ) : null}
        </span>
        <MainAtc
          lines={lines}
          available={selectedVariant.availableForSale}
          total={total}
          currency={currency}
          withAddOns={addOnList.length > 0}
          compact
        />
      </div>
      )}

      <Analytics.ProductView
        data={{
          products: [
            {
              id: product.id,
              title: product.title,
              price: selectedVariant?.price?.amount || '0',
              vendor: product.vendor,
              variantId: selectedVariant?.id || '',
              variantTitle: selectedVariant?.title || '',
              quantity: 1,
            },
          ],
        }}
      />
    </div>
  );
}

/** Decorative 16px stroke icons for the assurance line (truck / returns / leaf / gift). */
function AssureIcon({name}: {name: 'truck' | 'returns' | 'leaf' | 'gift'}) {
  const paths: Record<string, React.ReactNode> = {
    truck: (
      <>
        <path d="M2.5 6.5h11v10h-11z" />
        <path d="M13.5 10h4.2l3.3 3.5v3h-7.5" />
        <circle cx="7" cy="18" r="1.6" />
        <circle cx="17" cy="18" r="1.6" />
      </>
    ),
    returns: (
      <>
        <path d="M9.5 14.5l-4.5-4.5 4.5-4.5" />
        <path d="M5 10h9.5a4.75 4.75 0 0 1 0 9.5H11" />
      </>
    ),
    leaf: (
      <>
        <path d="M4.5 19.5c0-8.5 6-14.5 15-15-.5 9-6.5 15-15 15z" />
        <path d="M4.5 19.5c3.5-5.5 7.5-9.5 12-12.5" />
      </>
    ),
    gift: (
      <>
        <path d="M4 9.5h16V20H4z" />
        <path d="M12 9.5V20" />
        <path d="M12 9.5c-3.6 0-4.8-4.5-2-4.5 1.8 0 2 2.7 2 4.5zm0 0c3.6 0 4.8-4.5 2-4.5-1.8 0-2 2.7-2 4.5z" />
      </>
    ),
  };
  return (
    <svg
      aria-hidden="true"
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {paths[name]}
    </svg>
  );
}

/**
 * Variant selector — lore.world buy-card pattern: equal-width grid cells,
 * size name only (the live price lives in the ATC bar, never in the cells).
 */
/**
 * The Gift Shop — wireframe-approved buy-final (2026-07-18): Z1 compressed
 * take-it-home, Z2 "complete the ritual" quick-add rows (cart-add leak),
 * Z3 Build-Your-House tier ladder (BUNDLE_TIERS is the ONLY tier source;
 * codes apply in the /bundles builder — never inline), Z4 trust close.
 * Fragrance world PDP only. Restrained scroll parallax (David's note):
 * bottle drifts ±13px, ladder eases in via --gs-p; disabled under
 * prefers-reduced-motion.
 */
function GiftShopFinal({
  story,
  product,
  tagSlots,
  selectedVariant,
  lines,
  total,
  currency,
  addOns,
  setAddOns,
  recommendations,
}: {
  story: any;
  product: any;
  tagSlots: MediaSlots;
  selectedVariant: any;
  lines: Array<{merchandiseId: string; quantity: number}>;
  total: number;
  currency: string;
  addOns: Record<string, any>;
  setAddOns: (a: Record<string, any>) => void;
  recommendations: Promise<any[]>;
}) {
  const sectionRef = useRef<HTMLElement>(null);
  const bottleRef = useRef<HTMLImageElement>(null);

  useEffect(() => {
    const sec = sectionRef.current;
    if (!sec) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    let raf = 0;
    const onScroll = () => {
      if (raf) return;
      raf = requestAnimationFrame(() => {
        raf = 0;
        const r = sec.getBoundingClientRect();
        const vh = window.innerHeight || 1;
        // 0 → section top at viewport bottom; runs past 1 (capped 1.5) so the
        // layers keep drifting while you scroll THROUGH the section.
        const p = Math.min(1.5, Math.max(0, 1 - r.top / vh));
        if (bottleRef.current) {
          bottleRef.current.style.transform = `translateY(${Math.round((1 - p) * 64 - 24)}px)`;
        }
        sec.style.setProperty('--gs-p', p.toFixed(3));
      });
    };
    onScroll();
    window.addEventListener('scroll', onScroll, {passive: true});
    return () => {
      window.removeEventListener('scroll', onScroll);
      if (raf) cancelAnimationFrame(raf);
    };
  }, []);

  const addOnList = Object.values(addOns);
  const count = 1 + addOnList.length;
  const tier = tierForCount(count);
  const next = nextTierForCount(count);
  const bottleUrl =
    (product as any).heroBottle?.reference?.image?.url ??
    tagSlots.bottle?.url ??
    (story.worldMeta as any)?.bottleImage;
  // Estimate from LIVE prices only — labeled as builder-code savings.
  const est = tier ? total * (1 - tier.pct) : null;

  return (
    <section className="buy-final gift-shop" ref={sectionRef}>
      <span className="eyebrow">★ The only exit is through the gift shop ★</span>
      {bottleUrl ? (
        <img
          ref={bottleRef}
          className="buy-final__bottle gs-parallax"
          src={bottleUrl}
          alt={story.title}
          width={220}
          height={300}
          loading="lazy"
        />
      ) : null}
      <h2>Take it home.</h2>
      <div className="buycard__rating" style={{justifyContent: 'center'}}>
        <KlaviyoStars productId={product.id} />
      </div>
      <div className="buycard__desc buy-final__desc">
        {story.heroChips.join(' · ')}
      </div>
      <MainAtc
        lines={lines}
        available={selectedVariant.availableForSale}
        total={total}
        currency={currency}
        withAddOns={addOnList.length > 0}
      />

      {/* Z2 — complete the ritual: same-scent cross-category quick add. */}
      <Suspense fallback={null}>
        <Await resolve={recommendations}>
          {(recs: any[]) => {
            const valid = (recs ?? [])
              .filter(
                (r) =>
                  r?.variants?.nodes?.[0]?.availableForSale &&
                  r?.id !== product.id &&
                  r?.handle !== product.handle,
              )
              .slice(0, 3);
            if (!valid.length) return null;
            return (
              <div className="gs-ritual">
                {/* "Wear it longer" eyebrow removed — David 2026-07-19 (notes 24/31). */}
                <h3>Complete the ritual.</h3>
                {valid.map((rec) => {
                  const v = rec.variants.nodes[0];
                  const checked = Boolean(addOns[rec.id]);
                  return (
                    <button
                      type="button"
                      key={rec.id}
                      className={`gs-row${checked ? ' gs-row--on' : ''}`}
                      aria-pressed={checked}
                      onClick={() => {
                        const nextAdd = {...addOns};
                        if (checked) delete nextAdd[rec.id];
                        else
                          nextAdd[rec.id] = {
                            variantId: v.id,
                            amount: v.price.amount,
                          };
                        setAddOns(nextAdd);
                      }}
                    >
                      {rec.featuredImage ? (
                        <img
                          className="gs-row__thumb"
                          src={rec.featuredImage.url}
                          alt={rec.featuredImage.altText ?? rec.title}
                          loading="lazy"
                        />
                      ) : (
                        <span className="gs-row__thumb" />
                      )}
                      <span className="gs-row__txt">
                        <b>{rec.title}</b>
                        <small>Pairs with this scent</small>
                      </span>
                      <span className="gs-row__price">
                        {v.compareAtPrice &&
                        parseFloat(v.compareAtPrice.amount) >
                          parseFloat(v.price.amount) ? (
                          <s>
                            <Money data={v.compareAtPrice} />
                          </s>
                        ) : null}
                        <Money data={v.price} />
                      </span>
                      <span className="gs-row__add" aria-hidden="true">
                        {checked ? 'Added ✓' : '+ Add'}
                      </span>
                    </button>
                  );
                })}
                {/* Z2 → Z3 bridge — counts the ritual, names the ladder tier. */}
                <div className="gs-bridge" role="status">
                  {tier
                    ? `${count} items — that's the ${tier.label} tier in Build Your House ↓`
                    : next
                      ? `Add ${next.min - count} more to reach the ${next.label} tier ↓`
                      : null}
                </div>
              </div>
            );
          }}
        </Await>
      </Suspense>

      {/* Z3 — Build-Your-House ladder. Codes apply in the /bundles builder. */}
      <div className="gs-ladder">
        <span className="eyebrow">Build your house</span>
        <h3>The more you house, the less you pay.</h3>
        <p className="gs-ladder__sub">Mix any scents, any categories.</p>
        <div className="gs-tiers">
          {BUNDLE_TIERS.map((t) => (
            <div
              key={t.code}
              className={`gs-tier${tier?.code === t.code ? ' gs-tier--hit' : ''}`}
            >
              <b>{t.label}</b>
              <span>{t.range}</span>
            </div>
          ))}
        </div>
        {tier && est != null ? (
          <div className="gs-math">
            <s>
              <Money
                data={{amount: total.toFixed(2), currencyCode: currency as any}}
              />
            </s>{' '}
            →{' '}
            <b>
              <Money
                data={{amount: est.toFixed(2), currencyCode: currency as any}}
              />
            </b>{' '}
            with code {tier.code} — applied in the builder
          </div>
        ) : null}
        <Link className="gs-cta" to="/bundles" prefetch="intent">
          Build your house →
        </Link>
      </div>

      {/* Z4 — trust close (truth layer only). */}
      <div className="assure">
        <span>
          <AssureIcon name="returns" />
          30-day returns
        </span>
        <span>
          <AssureIcon name="truck" />
          Ships in 12 hours
        </span>
        <span>
          <AssureIcon name="gift" />
          Free US ship ${FREE_SHIPPING_THRESHOLD}+
        </span>
      </div>
    </section>
  );
}

function VariantPills({
  productOptions,
  bottleUrl,
}: {
  productOptions: any[];
  bottleUrl?: string;
}) {
  const visible = productOptions.filter((o) => o.optionValues.length > 1);
  if (!visible.length) return null;
  return (
    <>
      {visible.map((option) => {
        const cells = option.optionValues.filter(
          (v: any) => !v.isDifferentProduct && v.exists,
        );
        if (!cells.length) return null;
        return (
          <div
            className={`variant-grid${bottleUrl ? ' variant-grid--bottles' : ''}`}
            key={option.name}
            style={{gridTemplateColumns: `repeat(${cells.length}, 1fr)`}}
          >
            {cells.map((value: any) => {
              const {name, handle, variantUriQuery, selected, available} =
                value;
              const mini = /5\s*ml|mini/i.test(name);
              return (
                <Link
                  key={option.name + name}
                  to={`/products/${handle}?${variantUriQuery}`}
                  preventScrollReset
                  prefetch="intent"
                  replace
                  className="variant-cell"
                  data-on={selected}
                  style={{opacity: available ? 1 : 0.4}}
                >
                  {/* Animate-on-select: label slides out, transparent bottle
                      fades in on the active cell; size stays readable via the
                      micro-caption. */}
                  {bottleUrl ? (
                    <img
                      className={`variant-cell__bottle${mini ? ' variant-cell__bottle--mini' : ''}`}
                      src={bottleUrl}
                      alt=""
                      aria-hidden="true"
                      loading="lazy"
                    />
                  ) : null}
                  <span className="variant-cell__label">{name}</span>
                  {bottleUrl ? (
                    <span className="variant-cell__size" aria-hidden="true">
                      {name}
                    </span>
                  ) : null}
                </Link>
              );
            })}
          </div>
        );
      })}
    </>
  );
}

/**
 * Notes as three centered columns (client reference image): lowercase gold
 * headers over serif italic note names. Values come straight from the
 * scent story's existing notes fields — copy untouched.
 */

/**
 * Scent switcher — Boy Smells in-PDP pivot: browse other worlds without
 * back-nav. Only channel-verified live product handles are listed.
 * "You wear X, try Y" bridge: the first live crossSell entry from the current
 * story (ignoring 'sampler') becomes a suggested next world — named in a
 * serif line above the pills and moved to the front of the row.
 */
function ScentSwitcher({current}: {current: string}) {
  const stories = SCENT_STORIES as Record<string, any>;
  const realHandles = REAL_PRODUCT_HANDLES as Record<string, string>;
  const currentTitle: string | undefined = stories[current]?.title;
  const suggested: string | undefined = (
    (stories[current]?.crossSell ?? []) as string[]
  ).find((h) => h !== 'sampler' && Boolean(realHandles[h]) && h !== current);
  const entries = Object.entries(realHandles).filter(
    ([storyHandle]) => storyHandle !== current,
  );
  // Suggested world leads the pill row.
  const others = suggested
    ? [
        ...entries.filter(([storyHandle]) => storyHandle === suggested),
        ...entries.filter(([storyHandle]) => storyHandle !== suggested),
      ]
    : entries;
  if (!others.length) return null;
  return (
    <nav className="switcher" aria-label="The House">
      <span className="switcher__eyebrow">The House</span>
      {suggested && currentTitle ? (
        <p className="switcher__bridge">
          Wearing {currentTitle}? Try{' '}
          <Link to={`/products/${realHandles[suggested]}`} prefetch="intent">
            {stories[suggested]?.title ?? suggested}
          </Link>{' '}
          next.
        </p>
      ) : null}
      <div className="switcher__row">
        {others.map(([storyHandle, realHandle]) => (
          <Link
            key={storyHandle}
            to={`/products/${realHandle}`}
            prefetch="intent"
            className="switcher__pill"
          >
            {stories[storyHandle]?.title ?? storyHandle}
          </Link>
        ))}
      </div>
    </nav>
  );
}

/**
 * "Complete the ritual" — Riddle Oil pattern: the only bordered, image-bearing
 * card in the buy box. One-tap checkboxes, delta pricing from live data,
 * variant-level lines added alongside the main product.
 */
function RitualUpsell({
  recs,
  addOns,
  setAddOns,
  label = 'Complete the ritual — one scent',
}: {
  recs: any[];
  addOns: Record<string, any>;
  setAddOns: (a: Record<string, any>) => void;
  label?: string;
}) {
  const valid = (recs ?? []).filter(
    (r) => r?.variants?.nodes?.[0]?.availableForSale,
  );
  if (!valid.length) return null;

  const saving = valid.reduce((n, r) => {
    const v = r.variants.nodes[0];
    const c = v.compareAtPrice ? parseFloat(v.compareAtPrice.amount) : 0;
    const p = parseFloat(v.price.amount);
    return addOns[r.id] && c > p ? n + (c - p) : n;
  }, 0);

  return (
    <div className="ritual" data-label={label}>
      {valid.map((rec) => {
        const v = rec.variants.nodes[0];
        const checked = Boolean(addOns[rec.id]);
        return (
          <label className="add-row" key={rec.id}>
            {rec.featuredImage ? (
              <img
                className="add-row__thumb"
                src={rec.featuredImage.url}
                alt={rec.featuredImage.altText ?? rec.title}
                loading="lazy"
              />
            ) : (
              <span className="add-row__thumb" />
            )}
            <span className="add-row__label">{rec.title}</span>
            <span className="add-row__price">
              {v.compareAtPrice &&
              parseFloat(v.compareAtPrice.amount) > parseFloat(v.price.amount) ? (
                <s>
                  <Money data={v.compareAtPrice} />
                </s>
              ) : null}
              +<Money data={v.price} />
            </span>
            <input
              type="checkbox"
              checked={checked}
              onChange={() => {
                const next = {...addOns};
                if (checked) delete next[rec.id];
                else
                  next[rec.id] = {
                    variantId: v.id,
                    amount: v.price.amount,
                  };
                setAddOns(next);
              }}
            />
          </label>
        );
      })}
      {saving > 0 ? (
        <div className="ritual__total">
          <span className="save">
            Your ritual · Save ${Math.round(saving)}
          </span>
        </div>
      ) : null}
    </div>
  );
}

/**
 * Main ATC — adds the selected variant + any checked ritual add-ons in one tap.
 * `bar` (buycard only): lore.world full-width bar — label left, live <Money>
 * price right, compareAt struck after it. sticky-atc + buy-final keep the
 * current centered style.
 */
function MainAtc({
  lines,
  available,
  total,
  currency,
  withAddOns,
  compact = false,
  bar = false,
  compareAt = null,
  save = 0,
}: {
  lines: Array<{merchandiseId: string; quantity: number}>;
  available: boolean;
  total: number;
  currency: string;
  withAddOns: boolean;
  compact?: boolean;
  bar?: boolean;
  compareAt?: any;
  save?: number;
}) {
  const {open} = useAside();
  // Sold out ⇒ black notify capture instead of a dead button (David 2026-07-18).
  if (!available) {
    return <NotifyMe variantId={lines[0]?.merchandiseId ?? ''} bar={bar} />;
  }
  return (
    <CartForm
      route="/cart"
      inputs={{lines}}
      action={CartForm.ACTIONS.LinesAdd}
    >
      {(fetcher: FetcherWithComponents<any>) => (
        <button
          type="submit"
          className={`btn btn--ink${bar ? ' atc--bar' : ''}`}
          disabled={!available || fetcher.state !== 'idle'}
          onClick={() => open('cart')}
          style={compact ? {minHeight: 48} : undefined}
        >
          {!available ? (
            'Sold out'
          ) : fetcher.state !== 'idle' ? (
            'Adding…'
          ) : bar ? (
            <>
              <span className="atc__label">
                {withAddOns ? 'Add the ritual' : 'Add to cart'}
              </span>
              <span className="atc__price">
                <Money
                  data={{amount: total.toFixed(2), currencyCode: currency as any}}
                />
                {compareAt ? (
                  <s>
                    <Money data={compareAt} />
                  </s>
                ) : null}
                {save > 0 ? (
                  <span className="save-chip">Save ${save}</span>
                ) : null}
              </span>
            </>
          ) : (
            <>
              {withAddOns ? 'Add the ritual' : 'Add to cart'}
              {!compact ? (
                <>
                  {' — '}
                  <Money
                    data={{amount: total.toFixed(2), currencyCode: currency as any}}
                  />
                </>
              ) : null}
            </>
          )}
        </button>
      )}
    </CartForm>
  );
}

/**
 * Retail availability alert — driven by the lbh.retail_callout product
 * metafield (set per product in Shopify admin; empty = hidden). Signup posts
 * to Klaviyo's public client-subscription API using the list ID from the
 * lbh.retail_signup_list_id metafield (Klaviyo only — locked rule).
 */
function RetailAlert({
  callout,
  listId,
  companyId,
  productHandle,
  logo,
}: {
  callout: string;
  listId: string;
  companyId: string;
  productHandle: string;
  logo?: {url: string; width?: number; height?: number; altText?: string | null} | null;
}) {
  const [open, setOpen] = useState(false);
  const [state, setState] = useState<'idle' | 'sending' | 'done' | 'error'>(
    'idle',
  );
  const configured = Boolean(listId && companyId);

  async function subscribe(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const email = new FormData(e.currentTarget).get('email');
    if (!email || !configured) return;
    setState('sending');
    try {
      const res = await fetch(
        `https://a.klaviyo.com/client/subscriptions/?company_id=${encodeURIComponent(companyId)}`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            revision: '2024-10-15',
          },
          body: JSON.stringify({
            data: {
              type: 'subscription',
              attributes: {
                profile: {
                  data: {
                    type: 'profile',
                    attributes: {email: String(email).trim()},
                  },
                },
                custom_source: `Retail availability alert — ${productHandle}`,
              },
              relationships: {
                list: {data: {type: 'list', id: listId}},
              },
            },
          }),
        },
      );
      setState(res.ok || res.status === 202 ? 'done' : 'error');
    } catch {
      setState('error');
    }
  }

  return (
    <div className="retail-alert">
      {!open ? (
        <button
          type="button"
          className="retail-alert__card"
          onClick={() => setOpen(true)}
        >
          <RetailMark logo={logo} callout={callout} />
          <span className="retail-alert__copy">
            <b>{callout}</b>
            <small>Sign up to be alerted</small>
          </span>
          <span className="retail-alert__chev" aria-hidden="true">
            ›
          </span>
        </button>
      ) : state === 'done' ? (
        <div className="retail-alert__card retail-alert__card--static" role="status">
          <RetailMark logo={logo} callout={callout} />
          <span className="retail-alert__copy">
            <b>You’re on the list.</b>
            <small>We’ll email you the moment it hits shelves.</small>
          </span>
        </div>
      ) : (
        <form className="retail-alert__form" onSubmit={subscribe}>
          <label className="sr-only" htmlFor="retail-email">
            Email address
          </label>
          <input
            id="retail-email"
            name="email"
            type="email"
            required
            autoComplete="email"
            placeholder="Email address"
            autoFocus
          />
          <button
            type="submit"
            className="btn btn--ink"
            disabled={state === 'sending' || !configured}
          >
            {state === 'sending' ? 'Adding…' : 'Alert me'}
          </button>
          {!configured ? (
            <small className="retail-alert__note" role="status">
              Alerts open soon — check back shortly.
            </small>
          ) : state === 'error' ? (
            <small className="retail-alert__note" role="alert">
              Something hiccuped — try again?
            </small>
          ) : null}
        </form>
      )}
    </div>
  );
}

/**
 * Retail mark priority: uploaded lbh.retail_logo asset → "ULTA" wordmark
 * (nominative, when the callout names Ulta) → generic store icon.
 */
function RetailMark({
  logo,
  callout,
}: {
  logo?: {url: string; altText?: string | null} | null;
  callout: string;
}) {
  if (logo?.url) {
    return (
      <img
        className="retail-alert__logo"
        src={logo.url}
        alt={logo.altText ?? 'Retailer logo'}
        height={20}
        loading="lazy"
      />
    );
  }
  if (/ulta/i.test(callout)) {
    return (
      <span className="retail-alert__wordmark" aria-label="Ulta Beauty">
        ULTA
      </span>
    );
  }
  return <RetailStoreIcon />;
}

function RetailStoreIcon() {
  return (
    <svg
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M3 9l1.5-5h15L21 9" />
      <path d="M3 9h18v2a3 3 0 0 1-3 3H6a3 3 0 0 1-3-3V9z" />
      <path d="M5 14v6h14v-6" />
      <path d="M9 20v-4h6v4" />
    </svg>
  );
}


/**
 * Category-education PDP for non-fragrance products (body wash, deo, cream…).
 * Riddle Oil-style education flow, all on light/cream — every module driven
 * by CATEGORY_EDUCATION and rendered only when the category defines it.
 * Category 'other' (e.g. mock.shop products) degrades gracefully to
 * gallery + buy card + description + reviews.
 */
/**
 * Plain-PDP gallery — full-screen scroll-snap pager over ALL product media
 * images (falls back to the variant image), with tap-able pagination dots.
 */
function PlainGallery({product, fallback}: {product: any; fallback: any}) {
  const trackRef = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);
  const imgs = (((product as any).media?.nodes ?? []) as any[])
    .filter((m) => m.__typename === 'MediaImage' && m.image?.url)
    .map((m) => m.image);
  const list = imgs.length ? imgs : fallback?.url ? [fallback] : [];
  if (!list.length) return null;
  return (
    <div className="plain-gallery">
      <div
        className="plain-gallery__track"
        ref={trackRef}
        onScroll={() => {
          const el = trackRef.current;
          if (!el || !el.clientWidth) return;
          const i = Math.round(el.scrollLeft / el.clientWidth);
          if (i !== active) setActive(i);
        }}
      >
        {list.map((img: any, i: number) => (
          <img
            key={img.url}
            className="plain-gallery__slide"
            src={img.url}
            alt={img.altText ?? product.title}
            width={img.width ?? 1200}
            height={img.height ?? 1500}
            loading={i === 0 ? 'eager' : 'lazy'}
          />
        ))}
      </div>
      {list.length > 1 ? (
        <div className="plain-gallery__dots" aria-label="Product images">
          {list.map((img: any, i: number) => (
            <button
              key={img.url}
              type="button"
              className={`plain-gallery__dot${i === active ? ' on' : ''}`}
              aria-label={`Image ${i + 1} of ${list.length}`}
              aria-current={i === active}
              onClick={() =>
                trackRef.current?.scrollTo({
                  left: i * (trackRef.current?.clientWidth ?? 0),
                  behavior: 'smooth',
                })
              }
            />
          ))}
        </div>
      ) : null}
    </div>
  );
}

function PlainPdp({
  product,
  selectedVariant,
  buyCard,
  cat,
}: {
  product: any;
  selectedVariant: any;
  buyCard: React.ReactNode;
  cat: string;
}) {
  const edu = (CATEGORY_EDUCATION as Record<string, any>)[cat] ?? {};
  const founders = cat === 'bodyWash' ? BRAND_EDUCATION.foundersStory : null;
  const {clairscent} = BRAND_EDUCATION;

  return (
    <div className="route-plain route-plain--product">
      {/* 1 — gallery: full-screen paginated media carousel (David 2026-07-18) */}
      <PlainGallery product={product} fallback={selectedVariant?.image} />

      {/* 2 — buy card (keeps ritual recs) */}
      {buyCard}

      {/* 3 — why is this special */}
      {edu.whySpecial ? (
        <Reveal as="section" className="edu-sec">
          <h2 className="edu-h2">{edu.whySpecial.heading}</h2>
          <div className="edu-tiles">
            {edu.whySpecial.tiles.map((t: any) => (
              <div className="edu-tile" key={t.title}>
                <b>{t.title}</b>
                <p>{t.body}</p>
              </div>
            ))}
          </div>
        </Reveal>
      ) : null}

      {/* 4 — formulation diagram: badges + ingredient callouts */}
      {edu.diagram ? (
        <Reveal as="section" className="edu-sec">
          <span className="eyebrow">{edu.diagram.kicker}</span>
          <h2 className="edu-h2">{edu.diagram.heading}</h2>
          <div className="edu-badges">
            {edu.diagram.badges.map((b: string) => (
              <span className="edu-badge" key={b}>
                {b}
              </span>
            ))}
          </div>
          <div className="edu-callouts">
            {edu.diagram.callouts.map((c: any) => (
              <div className="edu-callout" key={c.name}>
                <b>{c.name}</b>
                <span>{c.body}</span>
              </div>
            ))}
          </div>
        </Reveal>
      ) : null}

      {/* 5 — how to use, numbered steps */}
      {edu.howTo ? (
        <Reveal as="section" className="edu-sec">
          <h2 className="edu-h2">{edu.howTo.heading}</h2>
          <ol className="edu-steps">
            {edu.howTo.steps.map((s: any, i: number) => (
              <li key={s.name}>
                <span className="edu-step__num">{i + 1}</span>
                <div>
                  <b>
                    {s.name}
                    {s.crossSell ? (
                      <Link className="edu-step__link" to="/collections/all">
                        Explore →
                      </Link>
                    ) : null}
                  </b>
                  <p>{s.body}</p>
                </div>
              </li>
            ))}
          </ol>
        </Reveal>
      ) : null}

      {/* 6 — dermatologist stats (body wash) */}
      {edu.dermStats ? (
        <Reveal as="section" className="edu-sec">
          <h2 className="edu-h2">{edu.dermStats.heading}</h2>
          <div className="edu-stats">
            {edu.dermStats.stats.map((s: any) => (
              <div className="edu-stat" key={s.stat}>
                <b>{s.stat}</b>
                <span>{s.body}</span>
              </div>
            ))}
          </div>
        </Reveal>
      ) : null}

      {/* 7 — claims grid (deodorant) */}
      {edu.claimsGrid ? (
        <Reveal as="section" className="edu-sec">
          <span className="eyebrow">{edu.claimsGrid.kicker}</span>
          <h2 className="edu-h2">{edu.claimsGrid.heading}</h2>
          <div className="edu-claims">
            {edu.claimsGrid.claims.map((c: string) => (
              <span className="edu-badge" key={c}>
                {c}
              </span>
            ))}
          </div>
        </Reveal>
      ) : null}

      {/* 8 — skin-science rows (deodorant) */}
      {edu.science ? (
        <Reveal as="section" className="edu-sec">
          <h2 className="edu-h2">{edu.science.heading}</h2>
          <p className="edu-sub">{edu.science.sub}</p>
          <div className="edu-callouts">
            {edu.science.items.map((it: any) => (
              <div className="edu-callout" key={it.name}>
                <b>{it.name}</b>
                <span>{it.body}</span>
              </div>
            ))}
          </div>
        </Reveal>
      ) : null}

      {/* 9 — comparison: us vs traditional (body wash) */}
      {edu.comparison ? (
        <Reveal as="section" className="edu-sec">
          <h2 className="edu-h2">{edu.comparison.heading}</h2>
          <p className="edu-sub">{edu.comparison.sub}</p>
          <div className="edu-compare">
            <div className="edu-compare__col edu-compare__col--ours">
              <b>Laurel Bath House</b>
              <ul>
                {edu.comparison.ours.map((x: string) => (
                  <li key={x}>
                    <span className="tick">✓</span>
                    {x}
                  </li>
                ))}
              </ul>
            </div>
            <div className="edu-compare__col">
              <b>Traditional body wash</b>
              <ul>
                {edu.comparison.theirs.map((x: string) => (
                  <li key={x}>
                    <span className="cross">✗</span>
                    {x}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </Reveal>
      ) : null}

      {/* 10 — founders story (body wash only): horizontal snap-scroll slides */}
      {founders ? (
        <Reveal as="section" className="edu-sec">
          <span className="eyebrow">{founders.kicker}</span>
          <h2 className="edu-h2">{founders.heading}</h2>
          <div className="edu-founders" aria-label="The founders story">
            {founders.slides.map((slide, i) => (
              <div className="edu-founders__card" key={i}>
                <span className="edu-founders__num">
                  {i + 1} / {founders.slides.length}
                </span>
                <p>{slide}</p>
              </div>
            ))}
          </div>
          <div className="edu-founders__signoff">— {founders.signoff}</div>
        </Reveal>
      ) : null}

      {/* 11 — Clairscent, the one dark card on the page */}
      {cat !== 'other' ? (
        <Reveal as="section" className="edu-sec">
          <div className="edu-clairscent">
            <span className="eyebrow">{clairscent.kicker}</span>
            <h2>{clairscent.heading}</h2>
            <div className="edu-clairscent__sub">{clairscent.sub}</div>
            <p>{clairscent.body}</p>
            <img
              src={clairscent.gif}
              alt="Clairscent bio-based odor eating technology"
              width={1500}
              height={1125}
              loading="lazy"
            />
          </div>
        </Reveal>
      ) : null}

      {/* 12 — FAQs (body wash), native disclosure */}
      {edu.faqs ? (
        <Reveal as="section" className="edu-sec">
          <h2 className="edu-h2">Questions, answered.</h2>
          {edu.faqs.map((f: any) => (
            <details className="edu-faq" key={f.q}>
              <summary>{f.q}</summary>
              <p>{f.a}</p>
            </details>
          ))}
        </Reveal>
      ) : null}

      {/* 12b — full INCI list, native disclosure (body wash + deodorant) */}
      {edu.inci ? (
        <details className="edu-inci">
          <summary>Ingredients (INCI)</summary>
          <div className="edu-inci__body">
            <p>{edu.inci.list}</p>
            <p className="edu-inci__note">{edu.inci.note}</p>
          </div>
        </details>
      ) : null}

      {/* 13 — merchant description */}
      {product.descriptionHtml ? (
        <div
          style={{font: '400 14px/1.7 var(--sans)', color: 'var(--muted)', marginTop: 22}}
          dangerouslySetInnerHTML={{__html: product.descriptionHtml}}
        />
      ) : null}

      {/* 14 — reviews */}
      <KlaviyoProductReviews productId={product.id} />
    </div>
  );
}

const SD_COMPLEMENTARY_QUERY = `#graphql
  query LbhSdComplementary($country: CountryCode, $language: LanguageCode, $handle: String!)
  @inContext(country: $country, language: $language) {
    product(handle: $handle) {
      sdComplementary: metafield(namespace: "shopify--discovery--product_recommendation", key: "complementary_products") {
        references(first: 6) {
          nodes {
            ... on Product {
              id
              handle
              title
              featuredImage { url altText }
              variants(first: 1) {
                nodes {
                  id
                  availableForSale
                  price { amount currencyCode }
                  compareAtPrice { amount currencyCode }
                }
              }
            }
          }
        }
      }
    }
  }
` as const;

const PRODUCT_VARIANT_FRAGMENT = `#graphql
  fragment ProductVariant on ProductVariant {
    availableForSale
    compareAtPrice { amount currencyCode }
    id
    image { __typename id url altText width height }
    price { amount currencyCode }
    product { title handle }
    selectedOptions { name value }
    sku
    title
    unitPrice { amount currencyCode }
    quantityAvailable
    sellingPlanAllocations(first: 10) {
      nodes {
        sellingPlan { id name }
        priceAdjustments {
          price { amount currencyCode }
          compareAtPrice { amount currencyCode }
        }
      }
    }
  }
` as const;

const PRODUCT_FRAGMENT = `#graphql
  fragment Product on Product {
    id
    title
    vendor
    handle
    productType
    descriptionHtml
    description
    encodedVariantExistence
    encodedVariantAvailability
    options {
      name
      optionValues {
        name
        firstSelectableVariant { ...ProductVariant }
        swatch { color image { previewImage { url } } }
      }
    }
    selectedOrFirstAvailableVariant(selectedOptions: $selectedOptions, ignoreUnknownOptions: true, caseInsensitiveMatch: true) {
      ...ProductVariant
    }
    adjacentVariants(selectedOptions: $selectedOptions) { ...ProductVariant }
    seo { description title }
    media(first: 20) {
      nodes {
        __typename
        ... on MediaImage { id alt image { url altText width height } }
        ... on Video { id alt previewImage { url } sources { url mimeType } }
      }
    }
    sellingPlanGroups(first: 5) {
      nodes {
        name
        appName
        sellingPlans(first: 5) {
          nodes {
            id
            name
            priceAdjustments {
              adjustmentValue {
                ... on SellingPlanPercentagePriceAdjustment { adjustmentPercentage }
              }
            }
          }
        }
      }
    }
    retailCallout: metafield(namespace: "lbh", key: "retail_callout") { value }
    retailListId: metafield(namespace: "lbh", key: "retail_signup_list_id") { value }
    identityLine: metafield(namespace: "lbh", key: "identity_line") { value }
    retailLogo: metafield(namespace: "lbh", key: "retail_logo") {
      reference { ... on MediaImage { image { url width height altText } } }
    }
    heroBottle: metafield(namespace: "lbh", key: "hero_bottle") {
      reference { ... on MediaImage { image { url width height altText } } }
    }
    heroBackground: metafield(namespace: "lbh", key: "hero_background") {
      reference { ... on MediaImage { image { url width height altText } } }
    }
    inspoImages: metafield(namespace: "lbh", key: "inspo_images") {
      references(first: 2) {
        nodes {
          ... on MediaImage {
            image { url width height }
          }
        }
      }
    }
    # The Five Dimensions (fragrance PDPs) — lbh_dimensions namespace.
    # metafields(identifiers:) returns nulls for unset keys; filtered in
    # FiveDimensions. Content lives entirely in Shopify admin.
    dimensions: metafields(identifiers: [
      {namespace: "lbh_dimensions", key: "dimensions_intro"},
      {namespace: "lbh_dimensions", key: "texture_copy"},
      {namespace: "lbh_dimensions", key: "texture_scale"},
      {namespace: "lbh_dimensions", key: "texture_image"},
      {namespace: "lbh_dimensions", key: "temperature_copy"},
      {namespace: "lbh_dimensions", key: "temperature_scale"},
      {namespace: "lbh_dimensions", key: "temperature_image"},
      {namespace: "lbh_dimensions", key: "weight_copy"},
      {namespace: "lbh_dimensions", key: "weight_scale"},
      {namespace: "lbh_dimensions", key: "weight_image"},
      {namespace: "lbh_dimensions", key: "presence_copy"},
      {namespace: "lbh_dimensions", key: "presence_scale"},
      {namespace: "lbh_dimensions", key: "presence_image"},
      {namespace: "lbh_dimensions", key: "character_copy"},
      {namespace: "lbh_dimensions", key: "character_image"}
    ]) {
      key
      value
      reference {
        ... on MediaImage {
          image { url width height altText }
        }
      }
    }
  }
  ${PRODUCT_VARIANT_FRAGMENT}
` as const;

const PRODUCT_QUERY = `#graphql
  query Product(
    $country: CountryCode
    $handle: String!
    $language: LanguageCode
    $selectedOptions: [SelectedOptionInput!]!
  ) @inContext(country: $country, language: $language) {
    product(handle: $handle) { ...Product }
  }
  ${PRODUCT_FRAGMENT}
` as const;

const RECOMMENDATIONS_QUERY = `#graphql
  query LbhPairRecommendations(
    $country: CountryCode
    $language: LanguageCode
    $handle: String
  ) @inContext(country: $country, language: $language) {
    productRecommendations(productHandle: $handle, intent: COMPLEMENTARY) {
      id
      handle
      title
      featuredImage { url altText }
      variants(first: 1) {
        nodes {
          id
          availableForSale
          price { amount currencyCode }
          compareAtPrice { amount currencyCode }
        }
      }
    }
  }
` as const;
