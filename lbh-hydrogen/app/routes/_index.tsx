/**
 * LBH homepage — fused A+B+C design.
 *
 * A (speed): hero bestseller buyable in the first viewport, quick-add on every card.
 * B (AOV): named sets with live compare-at savings, Samplers as the risk-reversal door.
 * C (worlds): portal rail into world PDPs.
 *
 * COLLECTION-DRIVEN (locked rule): sections read Shopify collections first
 * (homepage-hero / homepage-fragrances / homepage-bundles / homepage-cross-sell),
 * falling back to channel-verified handles. Prices come exclusively from the
 * Storefront API — nothing is hardcoded.
 */
import {Await, Link, useLoaderData} from 'react-router';
import type {FetcherWithComponents} from 'react-router';
import {Suspense, useEffect, useState} from 'react';
import type {FormEvent} from 'react';
import {Money, Analytics, CartForm} from '@shopify/hydrogen';
import type {Route} from './+types/_index';
import {
  LbhProductCard,
  QuickAdd,
  type CardProduct,
} from '~/components/lbh/LbhProductCard';
import {FadingVideo, BlurText, Reveal} from '~/components/lbh/Motion';
import {KlaviyoProductReviews} from '~/components/lbh/KlaviyoReviews';
import {resolveScentStory} from '~/lib/scent-stories';
import {useAside} from '~/components/Aside';
import {
  HOME_COLLECTIONS,
  HOME_FALLBACK_HANDLES,
  CATEGORY_TILES,
  TRUST_ITEMS,
  PULSE_LAUNCH,
  VALUES_BANNER,
  KLAVIYO_COMPANY_ID,
} from '~/lib/home-config';
import {BRAND_EDUCATION, productCategory} from '~/lib/category-education';

export const meta: Route.MetaFunction = () => {
  return [
    {title: 'Laurel Bath House | Custom-crafted scents. Universally adored.'},
    {
      name: 'description',
      content:
        'Fine fragrance, body wash and serum deodorant. Hand-filled in Los Angeles.',
    },
  ];
};

export async function loader(args: Route.LoaderArgs) {
  const deferredData = loadDeferredData(args);
  const criticalData = await loadCriticalData(args);
  return {...deferredData, ...criticalData};
}

async function loadCriticalData({context}: Route.LoaderArgs) {
  const {storefront} = context;

  const data: any = await storefront.query(HOME_QUERY, {
    variables: {
      heroCollection: HOME_COLLECTIONS.hero,
      fragCollection: HOME_COLLECTIONS.fragrances,
      bundleCollection: HOME_COLLECTIONS.bundles,
      crossCollection: HOME_COLLECTIONS.crossSell,
      heroHandle: HOME_FALLBACK_HANDLES.hero,
      samplersHandle: HOME_FALLBACK_HANDLES.samplers,
      f1: HOME_FALLBACK_HANDLES.fragrances[0],
      f2: HOME_FALLBACK_HANDLES.fragrances[1],
      f3: HOME_FALLBACK_HANDLES.fragrances[2],
      f4: HOME_FALLBACK_HANDLES.fragrances[3],
      b1: HOME_FALLBACK_HANDLES.bundles[0],
      b2: HOME_FALLBACK_HANDLES.bundles[1],
      b3: HOME_FALLBACK_HANDLES.bundles[2],
      c1: HOME_FALLBACK_HANDLES.crossSell[0],
      c2: HOME_FALLBACK_HANDLES.crossSell[1],
      t1: CATEGORY_TILES[0].handle,
      t2: CATEGORY_TILES[1].handle,
      t3: CATEGORY_TILES[2].handle,
      t4: CATEGORY_TILES[3].handle,
    },
  });

  // Category tiles link to their collection only when it exists on the shop —
  // otherwise the tile falls back to /collections/all (guaranteed no 404s).
  const tileExists = [data.t1c, data.t2c, data.t3c, data.t4c];
  const categoryTiles = CATEGORY_TILES.map((tile, i) => ({
    title: tile.title,
    img: tile.img,
    href: tileExists[i]?.handle
      ? `/collections/${tileExists[i].handle}`
      : '/collections/all',
  }));

  const pick = (collection: any, fallbacks: any[]): CardProduct[] => {
    const fromCollection = collection?.products?.nodes ?? [];
    const list = fromCollection.length
      ? fromCollection
      : fallbacks.filter(Boolean);
    return list.map(normalizeCard);
  };

  const hero =
    normalizeCard(data.heroCollection?.products?.nodes?.[0] ?? data.hero) ??
    null;

  return {
    hero,
    fragrances: pick(data.fragCollection, [data.f1, data.f2, data.f3, data.f4]),
    bundles: pick(data.bundleCollection, [data.b1, data.b2, data.b3]),
    crossSell: pick(data.crossCollection, [data.c1, data.c2]),
    samplers: data.samplers ? normalizeCard(data.samplers) : null,
    categoryTiles,
  };
}

function loadDeferredData(_args: Route.LoaderArgs) {
  return {};
}

/** Map a Storefront product node onto the CardProduct shape. */
function normalizeCard(node: any): CardProduct | null {
  if (!node) return null;
  const variant = node.variants?.nodes?.[0] ?? null;
  return {
    id: node.id,
    handle: node.handle,
    title: node.title,
    featuredImage: node.featuredImage,
    priceRange: node.priceRange,
    compareAtPriceRange: node.compareAtPriceRange,
    selectedOrFirstAvailableVariant: variant
      ? {
          id: variant.id,
          availableForSale: variant.availableForSale,
          price: variant.price,
          compareAtPrice: variant.compareAtPrice,
        }
      : null,
  };
}

export default function Homepage() {
  const {hero, fragrances, bundles, crossSell, samplers, categoryTiles} =
    useLoaderData<typeof loader>();

  return (
    <div className="home">
      {/* v4 (David-approved 2026-07-18): Pulse launch hero → press → values
          band → trending → Explore The House → samplers → head-to-toe ritual
          → reviews. Trust strip, brand-edu, worlds portal, claims marquee and
          duo removed from home (brand-edu copy → About Us, BUILD-5). */}
      <PulseLaunchHero />


      {/* "As seen in" — real press logo SVGs from the live site. */}
      <div className="press">
        <span className="press__eyebrow">As seen in</span>
        <div className="press__scroll">
          {/* Doubled row = seamless left-to-right marquee (David note 2). */}
          <div className="press__row press__row--marquee">
            {[...BRAND_EDUCATION.pressLogos, ...BRAND_EDUCATION.pressLogos].map(
              (logo, i) => (
                <img
                  key={logo.src + i}
                  src={logo.src}
                  alt=""
                  width={Math.round((logo.w * 24) / logo.h)}
                  height={24}
                  loading="lazy"
                />
              ),
            )}
          </div>
        </div>
        <span className="press__also">
          Also stocked at Nordstrom, FWRD, Revolve, and soon Ulta in-store.
        </span>
      </div>

      <ValuesBanner />

      <section className="rail" id="trending">
        <div className="shead">
          <h2>
            Now trending <em>at the House.</em>
          </h2>
          <Link to="/collections/functional-fragrance">Every scent →</Link>
        </div>
        <div className="rail__scroll">
          {fragrances.slice(0, 5).map((p, i) => (
            <LbhProductCard
              key={p.id}
              product={p}
              sticker={i <= 2 ? `★ No. ${i + 1}` : undefined}
            />
          ))}
        </div>
      </section>

      <CategoryTiles tiles={categoryTiles} />

      {samplers ? <SamplersBlock product={samplers} /> : null}

      <RitualHome no1={fragrances[0]} extras={crossSell} />

      {/* Reviews — staged strip + Add Review button live INSIDE
          KlaviyoProductReviews (David 2026-07-19: reviews belong in the
          reviews section, not floating above it). */}
      <section className="revs-wrap">
        <KlaviyoProductReviews />
      </section>

      <StickyShop product={fragrances[0]} />

      <Analytics.CollectionView
        data={{collection: {id: 'homepage', handle: 'homepage'}}}
      />
    </div>
  );
}

function HeroWorld({product}: {product: CardProduct}) {
  const story = resolveScentStory(product.handle);
  const variant = product.selectedOrFirstAvailableVariant;
  const price = variant?.price;
  const compareAt = variant?.compareAtPrice;
  const onSale =
    compareAt && price && parseFloat(compareAt.amount) > parseFloat(price.amount);

  return (
    <header className="hero grain">
      <FadingVideo
        videoSrc={story?.worldMeta?.videoSrc}
        gradient={story?.worldMeta?.gradient}
        imageUrl={product.featuredImage?.url}
      />
      <div className="hero__scrim" />
      <div className="hero__content">
        <span className="hero__proof">
          40,000+ happy customers · Hand-filled in Los Angeles
        </span>
        <span className="hero__tag">{story?.worldMeta?.eraTag ?? ''}</span>
        <BlurText text={`${story?.title ?? product.title}.`} as="h1" />
        <p className="hero__line">
          {story?.kicker ?? story?.editionMeta ?? ''}
        </p>
        <Reveal className="hero__buy">
          <div className="hero__buyrow">
            <span className="name">{product.title}</span>
            <span className="price price-inline">
              {price ? <Money data={price} /> : null}
              {onSale && compareAt ? (
                <s>
                  <Money data={compareAt} />
                </s>
              ) : null}
            </span>
          </div>
          <div className="hero__meta">
            {story ? story.heroChips.join(' · ') : product.title}
          </div>
          {variant ? (
            <HeroAtc
              variantId={variant.id}
              available={variant.availableForSale}
            />
          ) : null}
          <div className="hero__cta-row">
            <Link className="btn btn--ghost" to={`/products/${product.handle}`}>
              Enter the world →
            </Link>
          </div>
        </Reveal>
      </div>
    </header>
  );
}

/**
 * Hero add-to-cart — full .btn treatment so the primary action outweighs
 * the secondary "Enter the world" ghost (owner note #2).
 */
function HeroAtc({
  variantId,
  available,
}: {
  variantId: string;
  available: boolean;
}) {
  const {open} = useAside();
  return (
    <CartForm
      route="/cart"
      inputs={{lines: [{merchandiseId: variantId, quantity: 1}]}}
      action={CartForm.ACTIONS.LinesAdd}
    >
      {(fetcher: FetcherWithComponents<any>) => (
        <button
          type="submit"
          className="btn btn--ink"
          disabled={!available || fetcher.state !== 'idle'}
          onClick={() => open('cart')}
        >
          <span aria-live="polite">
            {!available
              ? 'Sold out'
              : fetcher.state !== 'idle'
                ? 'Adding…'
                : 'Add to cart'}
          </span>
        </button>
      )}
    </CartForm>
  );
}

/** Shop-by-category tiles — hrefs pre-validated by the loader (no 404s). */
function CategoryTiles({
  tiles,
}: {
  tiles: Array<{title: string; href: string; img: string}>;
}) {
  return (
    <section className="cats">
      <div className="shead">
        <span className="eyebrow">Four ways to wear a world</span>
        <h2>
          Explore <em>The House.</em>
        </h2>
        <p className="cats__sub">
          Every scent world, in every form — perfume to shower to skin.
        </p>
      </div>
      <div className="cats__grid">
        {tiles.map((tile) => (
          <Link key={tile.title} className="cat-tile" to={tile.href} prefetch="intent">
            <img src={tile.img} alt="" width={558} height={558} loading="lazy" />
            <h3>{tile.title}</h3>
            <span>Shop {tile.title.split(' ').pop()!.toLowerCase()} →</span>
          </Link>
        ))}
      </div>
    </section>
  );
}

/** Brand education — statement, ingredient tiles, mission. Copy verbatim from BRAND_EDUCATION. */
function BrandEducation() {
  const {statement, ingredientTiles, mission} = BRAND_EDUCATION;
  return (
    <section className="brand-edu">
      <div className="brand-edu__inner">
        <Reveal>
          <span className="eyebrow">{statement.kicker}</span>
          <h2>{statement.heading}</h2>
          <p className="brand-edu__body">{statement.body}</p>
        </Reveal>
        <Reveal className="ing-grid">
          {ingredientTiles.map((tile) => (
            <div className="ing-tile" key={tile.label}>
              <img src={tile.img} alt="" width={558} height={558} loading="lazy" />
              <span>{tile.label}</span>
            </div>
          ))}
        </Reveal>
        <Reveal className="brand-edu__mission">
          <span className="eyebrow">{mission.kicker}</span>
          <h3>{mission.heading}</h3>
          <p>{mission.body}</p>
        </Reveal>
      </div>
    </section>
  );
}

/** Claims marquee — light bordered variant, items from BRAND_EDUCATION. */
function ClaimsMarquee() {
  const items = BRAND_EDUCATION.claimsMarquee;
  const doubled = [...items, ...items];
  return (
    <div className="marquee marquee--light" aria-hidden="true">
      <div className="marquee__track">
        {doubled.map((t, i) => (
          <span key={i}>
            {t} <span aria-hidden="true">•</span>
          </span>
        ))}
      </div>
    </div>
  );
}

function SamplersBlock({product}: {product: CardProduct}) {
  const variant = product.selectedOrFirstAvailableVariant;
  return (
    <Reveal as="section" className="samplers">
      <div className="samplers__row">
        <div className="samplers__text">
          <span className="eyebrow">★ Try before you commit ★</span>
          <h2>Discover The Best Sellers.</h2>
          <p>Our 4 best selling scents. In one sample kit.</p>
          {variant ? (
            <div className="samplers__cta">
              <QuickAdd
                variantId={variant.id}
                available={variant.availableForSale}
                label="Add the Best Sellers"
                price={variant.price ?? null}
              />
            </div>
          ) : null}
        </div>
        {product.featuredImage ? (
          <img
            className="samplers__img"
            src={product.featuredImage.url}
            alt={product.featuredImage.altText ?? product.title}
            width={product.featuredImage.width ?? 96}
            height={product.featuredImage.height ?? 96}
            loading="lazy"
          />
        ) : null}
      </div>
    </Reveal>
  );
}

function SetsSection({bundles}: {bundles: CardProduct[]}) {
  return (
    <section className="sets">
      <div className="shead" style={{padding: 0}}>
        <h2>
          Nothing here travels <em>alone.</em>
        </h2>
      </div>
      <p className="sets__intro">
        Sets stack the house for less — savings update live from the shop.
      </p>
      {bundles.map((b, i) => {
        const variant = b.selectedOrFirstAvailableVariant;
        const price = variant?.price;
        const compareAt = variant?.compareAtPrice;
        const saving =
          price && compareAt
            ? Math.round(parseFloat(compareAt.amount) - parseFloat(price.amount))
            : 0;
        return (
          <Reveal
            as="article"
            key={b.id}
            className={`set-card${i === 0 ? ' set-card--featured' : ''}`}
          >
            {i === 0 ? <span className="set-card__flag">Best value</span> : null}
            <Link to={`/products/${b.handle}`} prefetch="intent">
              <div className="set-card__art">
                {b.featuredImage ? (
                  <img
                    src={b.featuredImage.url}
                    alt={b.featuredImage.altText ?? b.title}
                    loading="lazy"
                  />
                ) : null}
              </div>
            </Link>
            <div className="set-card__body">
              <h3>{b.title}.</h3>
              <div className="savebar">
                {price ? (
                  <b>
                    <Money data={price} />
                  </b>
                ) : null}
                {compareAt && saving > 0 ? (
                  <>
                    <s>
                      <Money data={compareAt} />
                    </s>
                    <span className="pill-badge">Save ${saving}</span>
                  </>
                ) : null}
              </div>
              {variant ? (
                <QuickAdd
                  variantId={variant.id}
                  available={variant.availableForSale}
                  label="Add the set"
                />
              ) : null}
            </div>
          </Reveal>
        );
      })}
    </section>
  );
}

function WorldsPortal({products}: {products: CardProduct[]}) {
  const worlds = products
    .map((p) => ({product: p, story: resolveScentStory(p.handle)}))
    .filter((w) => w.story)
    .slice(0, 4);
  if (!worlds.length) return null;
  return (
    <section className="worlds-sec" id="worlds">
      <div className="shead">
        <h2>
          Explore <em>The House.</em>
        </h2>
        <Link to="/collections/all">All worlds →</Link>
      </div>
      <div className="worlds">
        {worlds.map(({product, story}) => (
          <Link key={product.id} className="world grain" to={`/products/${product.handle}`}>
            <FadingVideo
              videoSrc={story!.worldMeta?.videoSrc}
              gradient={story!.worldMeta?.gradient}
              imageUrl={product.featuredImage?.url}
            />
            <div className="world__scrim" />
            <span className="world__tag">{story!.worldMeta?.eraTag}</span>
            <h3>{story!.title}.</h3>
            <p>{story!.kicker ?? story!.founderProse.split('.')[0] + '.'}</p>
            <span className="enter">Enter the world →</span>
          </Link>
        ))}
      </div>
    </section>
  );
}

const CARD_PRODUCT_FRAGMENT = `#graphql
  fragment LbhCardProduct on Product {
    id
    handle
    title
    featuredImage {
      url
      altText
      width
      height
    }
    priceRange {
      minVariantPrice { amount currencyCode }
    }
    compareAtPriceRange {
      minVariantPrice { amount currencyCode }
    }
    variants(first: 1) {
      nodes {
        id
        availableForSale
        price { amount currencyCode }
        compareAtPrice { amount currencyCode }
      }
    }
  }
` as const;

const HOME_QUERY = `#graphql
  query LbhHome(
    $country: CountryCode
    $language: LanguageCode
    $heroCollection: String!
    $fragCollection: String!
    $bundleCollection: String!
    $crossCollection: String!
    $heroHandle: String!
    $samplersHandle: String!
    $f1: String! $f2: String! $f3: String! $f4: String!
    $b1: String! $b2: String! $b3: String!
    $c1: String! $c2: String!
    $t1: String! $t2: String! $t3: String! $t4: String!
  ) @inContext(country: $country, language: $language) {
    t1c: collection(handle: $t1) { handle }
    t2c: collection(handle: $t2) { handle }
    t3c: collection(handle: $t3) { handle }
    t4c: collection(handle: $t4) { handle }
    heroCollection: collection(handle: $heroCollection) {
      products(first: 1) { nodes { ...LbhCardProduct } }
    }
    fragCollection: collection(handle: $fragCollection) {
      # Auto best-sellers (David 2026-07-18): Shopify computes the ranking —
      # today's No. 1 leads, reordering itself as sales shift.
      products(first: 5, sortKey: BEST_SELLING) { nodes { ...LbhCardProduct } }
    }
    bundleCollection: collection(handle: $bundleCollection) {
      products(first: 6) { nodes { ...LbhCardProduct } }
    }
    crossCollection: collection(handle: $crossCollection) {
      products(first: 4) { nodes { ...LbhCardProduct } }
    }
    hero: product(handle: $heroHandle) { ...LbhCardProduct }
    samplers: product(handle: $samplersHandle) { ...LbhCardProduct }
    f1: product(handle: $f1) { ...LbhCardProduct }
    f2: product(handle: $f2) { ...LbhCardProduct }
    f3: product(handle: $f3) { ...LbhCardProduct }
    f4: product(handle: $f4) { ...LbhCardProduct }
    b1: product(handle: $b1) { ...LbhCardProduct }
    b2: product(handle: $b2) { ...LbhCardProduct }
    b3: product(handle: $b3) { ...LbhCardProduct }
    c1: product(handle: $c1) { ...LbhCardProduct }
    c2: product(handle: $c2) { ...LbhCardProduct }
  }
  ${CARD_PRODUCT_FRAGMENT}
` as const;

/**
 * Pulse launch hero (homepage v4, David-approved 2026-07-18). Config-driven —
 * Pulse is UNLISTED in Shopify so there's no storefront query and no price
 * shown (no live-price rule in play). Email capture reuses the proven Klaviyo
 * client-subscription pattern; renders a "list opens soon" fallback until
 * PULSE_LAUNCH.klaviyoListId is supplied.
 */
function PulseLaunchHero() {
  const p = PULSE_LAUNCH;
  const [state, setState] = useState<'idle' | 'sending' | 'done' | 'error'>(
    'idle',
  );
  const configured = Boolean(p.klaviyoListId && KLAVIYO_COMPANY_ID);

  async function subscribe(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const email = new FormData(e.currentTarget).get('email');
    if (!email || !configured) return;
    setState('sending');
    try {
      const res = await fetch(
        `https://a.klaviyo.com/client/subscriptions/?company_id=${encodeURIComponent(KLAVIYO_COMPANY_ID)}`,
        {
          method: 'POST',
          headers: {'Content-Type': 'application/json', revision: '2024-10-15'},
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
                custom_source: 'Pulse launch waitlist — homepage hero',
              },
              relationships: {
                list: {data: {type: 'list', id: p.klaviyoListId}},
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
    <header className="plaunch grain" style={{background: p.gradient}}>
      {/* Full-bleed campaign image IS the banner (David note 1). */}
      <img
        className="plaunch__bg"
        src={p.image}
        alt=""
        aria-hidden="true"
        loading="eager"
      />
      <div className="plaunch__scrim" aria-hidden="true" />
      <div className="plaunch__content">
      <span className="plaunch__era">{p.eraTag}</span>
      <h1 className="plaunch__name">{p.title}.</h1>
      <p className="plaunch__notes">{p.notes}</p>
      <p className="plaunch__kick">{p.kicker}</p>
      <div className="plaunch__cap">
        <p className="plaunch__lbl">
          The Countdown to August is on! Get on the list now!
        </p>
        {state === 'done' ? (
          <p className="plaunch__ok" role="status">
            You&rsquo;re on the list. Talk soon.
          </p>
        ) : (
          <form className="plaunch__row" onSubmit={subscribe}>
            <input
              name="email"
              type="email"
              required
              placeholder="Email address"
              autoComplete="email"
              aria-label="Email address"
            />
            <button type="submit" disabled={state === 'sending' || !configured}>
              {state === 'sending' ? 'Adding…' : 'Add me'}
            </button>
          </form>
        )}
        {state === 'error' ? (
          <small className="plaunch__sub" role="alert">
            Something hiccuped — try again.
          </small>
        ) : null}
      </div>
      <div className="plaunch__links">
        {p.exploreUrl ? (
          <a href={p.exploreUrl}>Preview the world →</a>
        ) : (
          <span aria-hidden="true" />
        )}
        <a href="#trending">Shop bestsellers ↓</a>
      </div>
      </div>
    </header>
  );
}

/** Values banner — David's claims VERBATIM + founders sign-off (v4). */
function ValuesBanner() {
  return (
    <section
      className="vals"
      aria-label="What makes Laurel Bath House different"
    >
      {VALUES_BANNER.lines.map((line, i) => (
        <Reveal
          as="p"
          key={line}
          className="vals__line"
          style={{transitionDelay: `${i * 140}ms`}}
        >
          {line}
        </Reveal>
      ))}
      <Reveal as="p" className="vals__tag" style={{transitionDelay: '460ms'}}>
        {VALUES_BANNER.tagline}
      </Reveal>
      <Reveal as="p" className="vals__from" style={{transitionDelay: '580ms'}}>
        {VALUES_BANNER.from}
      </Reveal>
    </section>
  );
}

/**
 * "One world, head to toe." — live No.1 EDP + cross-category rows with
 * live-price math; the 15% story routes to the /bundles builder (codes never
 * apply inline — standing rule).
 */
function RitualHome({no1, extras}: {no1?: CardProduct; extras: CardProduct[]}) {
  const rows = [no1, ...extras].filter(Boolean).slice(0, 3) as CardProduct[];
  if (rows.length < 2) return null;
  const priceOf = (p: CardProduct) =>
    parseFloat(
      p.selectedOrFirstAvailableVariant?.price?.amount ??
        p.priceRange?.minVariantPrice?.amount ??
        '0',
    );
  const currency =
    rows[0].selectedOrFirstAvailableVariant?.price?.currencyCode ??
    rows[0].priceRange?.minVariantPrice?.currencyCode ??
    'USD';
  const total = rows.reduce((n, p) => n + priceOf(p), 0);
  const est = total * 0.85;
  return (
    <Reveal as="section" className="rithome">
      <span className="eyebrow">Make it a set</span>
      <h2>
        One House, <em>head to toe.</em>
      </h2>
      <p className="rithome__sub">
        Your scent, in every form — to touch all day.
      </p>
      {rows.map((p, ri) => {
        // Title keywords first (collection items can carry unmapped handles —
        // David caught the deo labeled as EDP), category map as fallback.
        const t = p.title.toLowerCase();
        const cat = productCategory(p.handle, '');
        const type =
          t.includes('deodorant') || cat === 'deodorant'
            ? {icon: 'deo', label: 'Deodorant'}
            : t.includes('wash') || cat === 'bodyWash'
              ? {icon: 'wash', label: 'Body Wash'}
              : t.includes('cream') || cat === 'bodyCream'
                ? {icon: 'cream', label: 'Body Cream'}
                : {icon: 'edp', label: 'Eau de Parfum'};
        // Struck compare-at when the live variant is discounted (David
        // notes 6–8) — same source of truth as the collection cards.
        const rowCompareAt =
          p.selectedOrFirstAvailableVariant?.compareAtPrice ?? null;
        const rowDiscounted =
          rowCompareAt && parseFloat(rowCompareAt.amount) > priceOf(p);
        return (
        <div
          className="rithome__row"
          key={p.id}
          style={{transitionDelay: `${ri * 130}ms`, zIndex: rows.length - ri}}
        >
          {p.featuredImage ? (
            <img
              src={p.featuredImage.url}
              alt={p.featuredImage.altText ?? p.title}
              width={58}
              height={70}
              loading="lazy"
            />
          ) : (
            <span className="rithome__blank" />
          )}
          <span className="rithome__txt">
            <b>{p.title}</b>
            <span className="rithome__type">
              <TypeIcon name={type.icon} />
              {type.label}
            </span>
          </span>
          <span className="rithome__pr">
            {rowDiscounted ? (
              <s>
                <Money as="span" data={rowCompareAt} withoutTrailingZeros />
              </s>
            ) : null}
            <Money
              as="span"
              data={{
                amount: priceOf(p).toFixed(2),
                currencyCode: currency as any,
              }}
              withoutTrailingZeros
            />
          </span>
        </div>
        );
      })}
      <p className="rithome__total">
        <s>
          <Money
            as="span"
            data={{amount: total.toFixed(2), currencyCode: currency as any}}
          />
        </s>{' '}
        →{' '}
        <b>
          <Money
            as="span"
            data={{amount: est.toFixed(2), currencyCode: currency as any}}
          />
        </b>{' '}
        in the builder (15%)
      </p>
      <Link className="rithome__cta" to="/bundles" prefetch="intent">
        Add This Bundle →
      </Link>
    </Reveal>
  );
}

/** Product-type icons for the ritual rows (David note: express the format). */
function TypeIcon({name}: {name: string}) {
  const paths: Record<string, React.ReactNode> = {
    // EDP — spray bottle with mist
    edp: (
      <>
        <rect x="8" y="10" width="8" height="11" rx="2" />
        <path d="M10 10V7h4v3M11 4h2M16.5 5.5l1.5-1M17.5 8h2M16.5 2.8l.6-1.4" />
      </>
    ),
    // Body wash — pump bottle
    wash: (
      <>
        <rect x="7.5" y="9" width="9" height="12" rx="2" />
        <path d="M10.5 9V6.5h3V9M12 6.5V4h4" />
      </>
    ),
    // Deodorant — stick with dome
    deo: (
      <>
        <rect x="8" y="9" width="8" height="12" rx="2" />
        <path d="M8 9c0-3 8-3 8 0" />
      </>
    ),
    // Cream — jar
    cream: (
      <>
        <rect x="6.5" y="10" width="11" height="10" rx="2.5" />
        <path d="M7.5 7.5h9v2.5h-9z" />
      </>
    ),
  };
  return (
    <svg
      width="14"
      height="14"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {paths[name] ?? paths.edp}
    </svg>
  );
}

/**
 * Sticky mini-shop bar — the page's commerce anchor now that the hero sells
 * nothing yet. Shows the live No.1; appears once the Pulse hero scrolls out.
 */
function StickyShop({product}: {product?: CardProduct}) {
  const [shown, setShown] = useState(false);
  useEffect(() => {
    const heroEl = document.querySelector('.plaunch');
    if (!heroEl) return;
    const io = new IntersectionObserver(
      ([e]) => setShown(!e.isIntersecting),
      {threshold: 0},
    );
    io.observe(heroEl);
    return () => io.disconnect();
  }, []);
  const v = product?.selectedOrFirstAvailableVariant;
  if (!product || !v) return null;
  return (
    <div className={`home-sticky${shown ? ' show' : ''}`}>
      {product.featuredImage ? (
        <img
          className="home-sticky__thumb"
          src={product.featuredImage.url}
          alt=""
          aria-hidden="true"
          width={34}
          height={40}
          loading="lazy"
        />
      ) : null}
      <div className="home-sticky__meta">
        <span className="home-sticky__nm">No.1 · {product.title}</span>
        <span className="home-sticky__pp">
          {v.price ? <Money data={v.price} withoutTrailingZeros /> : null}
        </span>
      </div>
      <QuickAdd
        variantId={v.id}
        available={v.availableForSale}
        label="Add to Bag"
      />
    </div>
  );
}
