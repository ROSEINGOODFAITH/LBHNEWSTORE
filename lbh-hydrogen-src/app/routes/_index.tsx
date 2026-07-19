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
import {Suspense} from 'react';
import {Money, Analytics} from '@shopify/hydrogen';
import type {Route} from './+types/_index';
import {
  LbhProductCard,
  QuickAdd,
  type CardProduct,
} from '~/components/lbh/LbhProductCard';
import {FadingVideo, BlurText, Reveal} from '~/components/lbh/Motion';
import {KlaviyoProductReviews} from '~/components/lbh/KlaviyoReviews';
import {resolveScentStory} from '~/lib/scent-stories';
import {
  HOME_COLLECTIONS,
  HOME_FALLBACK_HANDLES,
  TRUST_ITEMS,
} from '~/lib/home-config';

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
    },
  });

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
  const {hero, fragrances, bundles, crossSell, samplers} =
    useLoaderData<typeof loader>();

  return (
    <div className="home">
      {hero ? <HeroWorld product={hero} /> : null}

      <div className="trust-strip">
        {TRUST_ITEMS.map((t, i) => (
          <span key={t}>
            {i > 0 ? <span aria-hidden="true">· </span> : null}
            {t}
          </span>
        ))}
      </div>

      <section className="rail">
        <div className="shead">
          <h2>
            Trending <em>now.</em>
          </h2>
          <Link to="/collections/all">All →</Link>
        </div>
        <div className="rail__scroll">
          {fragrances.map((p, i) => (
            <LbhProductCard
              key={p.id}
              product={p}
              sticker={i === 0 ? '★ No. 2' : i === 1 ? '★ No. 3' : undefined}
            />
          ))}
        </div>
      </section>

      {samplers ? <SamplersBlock product={samplers} /> : null}

      {bundles.length ? <SetsSection bundles={bundles} /> : null}

      <WorldsPortal products={[hero, ...fragrances].filter(Boolean) as CardProduct[]} />

      {crossSell.length ? (
        <section className="duo">
          <div className="shead" style={{padding: 0}}>
            <h2>
              Wear it. <em>Then live in it.</em>
            </h2>
          </div>
          <div className="duo__grid">
            {crossSell.map((p, i) => (
              <LbhProductCard
                key={p.id}
                product={p}
                small
                sticker={i === 0 ? 'The viral one' : undefined}
                stickerTone="sage"
              />
            ))}
          </div>
        </section>
      ) : null}

      <KlaviyoProductReviews />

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
    <header className="hero">
      <FadingVideo
        videoSrc={story?.worldMeta?.videoSrc}
        gradient={story?.worldMeta?.gradient}
        imageUrl={product.featuredImage?.url}
      />
      <div className="hero__scrim" />
      <div className="hero__content">
        <span className="hero__proof">40,000+ happy customers · Made in LA</span>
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
            <QuickAdd
              variantId={variant.id}
              available={variant.availableForSale}
              label="Add to cart"
              small={false}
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

function SamplersBlock({product}: {product: CardProduct}) {
  const variant = product.selectedOrFirstAvailableVariant;
  return (
    <Reveal as="section" className="samplers">
      <span className="eyebrow">★ Try before you commit ★</span>
      <h2>Meet the Samplers.</h2>
      <p>
        The whole house in miniature — the zero-risk way in. Find your scent,
        then go full size.
      </p>
      {variant ? (
        <QuickAdd
          variantId={variant.id}
          available={variant.availableForSale}
          label="Get the Samplers"
        />
      ) : null}
      <div style={{marginTop: 10, textAlign: 'center'}}>
        <span
          className="price-inline"
          style={{font: 'italic 400 16px/1 var(--serif)', color: 'var(--cream)'}}
        >
          {variant?.price ? <Money data={variant.price} /> : null}
        </span>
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
        Sets stack the house for less. Savings shown are live from the shop —
        when a set goes on sale, this page already knows.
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
          Pick a <em>door.</em>
        </h2>
        <Link to="/collections/all">All worlds →</Link>
      </div>
      <div className="worlds">
        {worlds.map(({product, story}) => (
          <Link key={product.id} className="world" to={`/products/${product.handle}`}>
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
  ) @inContext(country: $country, language: $language) {
    heroCollection: collection(handle: $heroCollection) {
      products(first: 1) { nodes { ...LbhCardProduct } }
    }
    fragCollection: collection(handle: $fragCollection) {
      products(first: 8) { nodes { ...LbhCardProduct } }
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
