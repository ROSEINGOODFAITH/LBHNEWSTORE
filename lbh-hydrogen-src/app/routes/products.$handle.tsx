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
import {redirect, useLoaderData, Await, Link} from 'react-router';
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
} from '@shopify/hydrogen';
import type {FetcherWithComponents} from 'react-router';
import {redirectIfHandleIsLocalized} from '~/lib/redirect';
import {resolveScentStory} from '~/lib/scent-stories';
import {FadingVideo, BlurText, Reveal, Ticker} from '~/components/lbh/Motion';
import {KlaviyoProductReviews, KlaviyoStars} from '~/components/lbh/KlaviyoReviews';
import {useAside} from '~/components/Aside';
import {FREE_SHIPPING_THRESHOLD} from '~/lib/home-config';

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
  const recommendations = storefront
    .query(RECOMMENDATIONS_QUERY, {
      variables: {handle: params.handle},
    })
    .then((data: any) => data?.productRecommendations ?? [])
    .catch(() => []);

  return {recommendations};
}

export default function Product() {
  const {product, recommendations} = useLoaderData<typeof loader>();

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

  const addOnList = Object.values(addOns);
  const lines = [
    {merchandiseId: selectedVariant.id, quantity: 1},
    ...addOnList.map((a: any) => ({merchandiseId: a.variantId, quantity: 1})),
  ];
  const total =
    parseFloat(selectedVariant.price?.amount ?? '0') +
    addOnList.reduce((n: number, a: any) => n + parseFloat(a.amount), 0);
  const currency = selectedVariant.price?.currencyCode ?? 'USD';

  const buyCard = (
    <div className="buycard" ref={buyCardRef}>
      <div className="buycard__rating">
        <KlaviyoStars productId={product.id} />
      </div>
      <div className="buycard__row">
        <span className="name">{story?.title ?? product.title}</span>
        <span className="price">
          {selectedVariant.price ? <Money data={selectedVariant.price} /> : null}
          {selectedVariant.compareAtPrice &&
          parseFloat(selectedVariant.compareAtPrice.amount) >
            parseFloat(selectedVariant.price?.amount ?? '0') ? (
            <s>
              <Money data={selectedVariant.compareAtPrice} />
            </s>
          ) : null}
        </span>
      </div>
      <div className="buycard__meta">
        {story?.editionMeta ?? product.title}
      </div>

      <VariantPills productOptions={productOptions} />

      <Suspense fallback={null}>
        <Await resolve={recommendations}>
          {(recs: any[]) => (
            <RitualUpsell
              recs={(recs ?? []).slice(0, 2)}
              addOns={addOns}
              setAddOns={setAddOns}
            />
          )}
        </Await>
      </Suspense>

      {!selectedVariant.availableForSale ? (
        <p className="soldout-note">
          Sold out — it happens to the good ones. Check back soon.
        </p>
      ) : null}

      <MainAtc
        lines={lines}
        available={selectedVariant.availableForSale}
        total={total}
        currency={currency}
        withAddOns={addOnList.length > 0}
      />
      <div className="assure">
        <span>Free ship ${FREE_SHIPPING_THRESHOLD}+</span>
        <span>30-day returns</span>
        <span>Vegan · cruelty-free</span>
      </div>
    </div>
  );

  return (
    <div className={story ? 'wpdp' : ''}>
      {story ? (
        <>
          <Ticker items={[story.notes.top, story.notes.heart, story.notes.base]} />
          <header className="wpdp__hero">
            <FadingVideo
              videoSrc={story.worldMeta?.videoSrc}
              gradient={story.worldMeta?.gradient}
              imageUrl={selectedVariant?.image?.url ?? undefined}
            />
            <div className="hero__scrim" />
            <div className="hero__content" style={{position: 'relative', zIndex: 2, marginBottom: 14}}>
              <span className="hero__tag">{story.worldMeta?.eraTag}</span>
              <BlurText text={`${story.title}.`} as="h1" className="hero-title" />
              {story.kicker ? <p className="hero__line">{story.kicker}</p> : null}
            </div>
            {buyCard}
          </header>

          <Reveal as="section" className="act">
            <span className="eyebrow">Act I — The story</span>
            <h2>{story.heroChips[0].toLowerCase()}, and then some.</h2>
            {story.story.map((p: string, i: number) => (
              <p key={i}>{p}</p>
            ))}
            {story.founderProse ? <p className="kicker">{story.founderProse}</p> : null}
          </Reveal>

          <section className="act">
            <span className="eyebrow">Act II — What you’ll smell</span>
            <Reveal as="h2">Three notes, forty-five minutes.</Reveal>
            <Reveal as="p">
              Top lands instantly. The heart takes about fifteen minutes. The
              base is what stays on your skin — and on people’s minds.
            </Reveal>
            {(
              [
                ['Top · first 15 min', story.notes.top],
                ['Heart · the middle hour', story.notes.heart],
                ['Base · what lingers', story.notes.base],
              ] as const
            ).map(([label, note], i) => (
              <Reveal
                as="div"
                key={note}
                className="note-hero"
                style={{background: story.worldMeta?.gradient, filter: `hue-rotate(${i * 14}deg)`}}
              >
                <small>{label}</small>
                <b>{note}</b>
              </Reveal>
            ))}
          </section>

          <Reveal as="section" className="act">
            <span className="eyebrow">Act III — The craft</span>
            <h2>Hand-filled in Los Angeles.</h2>
            <div className="craft">
              <div className="craft__row">
                <div className="craft__ico">LA</div>
                <div>
                  <b>Small batches, filled by hand</b>
                  <span>Made in Los Angeles. Ships fast from the house.</span>
                </div>
              </div>
              <div className="craft__row">
                <div className="craft__ico">50</div>
                <div>
                  <b>{story.editionMeta}</b>
                  <span>Fine fragrance concentration, built to wear close and last long.</span>
                </div>
              </div>
              <div className="craft__row">
                <div className="craft__ico">★</div>
                <div>
                  <b>Clean by default</b>
                  <span>Vegan and cruelty-free. Free from the stuff you screenshot warnings about.</span>
                </div>
              </div>
            </div>
          </Reveal>

          <Suspense fallback={null}>
            <Await resolve={recommendations}>
              {(recs: any[]) =>
                recs && recs.length ? <PairsWellWith rec={recs[0]} /> : null
              }
            </Await>
          </Suspense>

          <KlaviyoProductReviews productId={product.id} dark />

          <section className="buy-final">
            <span className="eyebrow">★ The only exit is through the gift shop ★</span>
            <h2>Take it home.</h2>
            <MainAtc
              lines={lines}
              available={selectedVariant.availableForSale}
              total={total}
              currency={currency}
              withAddOns={addOnList.length > 0}
            />
            <div className="assure">
              <span>30-day returns</span>
              <span>Samplers from the house</span>
              <span>Vegan · cruelty-free</span>
            </div>
          </section>
        </>
      ) : (
        <PlainPdp product={product} selectedVariant={selectedVariant} buyCard={buyCard} />
      )}

      <div className={`sticky-atc${stickyShown ? ' show' : ''}`}>
        <span className="p">
          {selectedVariant.price ? (
            <Money
              data={{amount: total.toFixed(2), currencyCode: currency as any}}
            />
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

/** Simple pill variant selector (50ml / 5ml Mini etc.). */
function VariantPills({productOptions}: {productOptions: any[]}) {
  const visible = productOptions.filter((o) => o.optionValues.length > 1);
  if (!visible.length) return null;
  return (
    <>
      {visible.map((option) => (
        <div className="variant-row" key={option.name}>
          {option.optionValues.map((value: any) => {
            const {
              name,
              handle,
              variantUriQuery,
              selected,
              available,
              exists,
              isDifferentProduct,
            } = value;
            if (isDifferentProduct || !exists) return null;
            return (
              <Link
                key={option.name + name}
                to={`/products/${handle}?${variantUriQuery}`}
                preventScrollReset
                prefetch="intent"
                replace
                className="variant-opt"
                data-on={selected}
                style={{
                  textDecoration: 'none',
                  opacity: available ? 1 : 0.4,
                  display: 'inline-flex',
                  alignItems: 'center',
                }}
              >
                {name}
              </Link>
            );
          })}
        </div>
      ))}
    </>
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
}: {
  recs: any[];
  addOns: Record<string, any>;
  setAddOns: (a: Record<string, any>) => void;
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
    <div className="ritual" data-label="Complete the ritual — one scent, whole bathroom">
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
            <span className="add-row__label">
              {rec.title}
              <small>Pairs with this scent</small>
            </span>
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
          <span>Your ritual</span>
          <span className="save">saving ${Math.round(saving)}</span>
        </div>
      ) : null}
    </div>
  );
}

/** Main ATC — adds the selected variant + any checked ritual add-ons in one tap. */
function MainAtc({
  lines,
  available,
  total,
  currency,
  withAddOns,
  compact = false,
}: {
  lines: Array<{merchandiseId: string; quantity: number}>;
  available: boolean;
  total: number;
  currency: string;
  withAddOns: boolean;
  compact?: boolean;
}) {
  const {open} = useAside();
  return (
    <CartForm
      route="/cart"
      inputs={{lines}}
      action={CartForm.ACTIONS.LinesAdd}
    >
      {(fetcher: FetcherWithComponents<any>) => (
        <button
          type="submit"
          className="btn btn--ink"
          disabled={!available || fetcher.state !== 'idle'}
          onClick={() => open('cart')}
          style={compact ? {minHeight: 48} : undefined}
        >
          {!available ? (
            'Sold out'
          ) : fetcher.state !== 'idle' ? (
            'Adding…'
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

/** Search & Discovery complementary rec, rendered as a single quiet card (Wave 7 UX). */
function PairsWellWith({rec}: {rec: any}) {
  const v = rec?.variants?.nodes?.[0];
  if (!v) return null;
  return (
    <section className="act pairs">
      <span className="eyebrow">Pairs well with</span>
      <Link className="pair-card" to={`/products/${rec.handle}`} prefetch="intent" style={{marginTop: 14}}>
        {rec.featuredImage ? (
          <img src={rec.featuredImage.url} alt={rec.featuredImage.altText ?? rec.title} loading="lazy" />
        ) : null}
        <span>
          <b>{rec.title}</b>
          <span>From the same world</span>
        </span>
        <span className="pair-price">
          <Money data={v.price} />
        </span>
      </Link>
    </section>
  );
}

/** Minimal clean PDP for non-fragrance products (body wash, deo, bundles…). */
function PlainPdp({
  product,
  selectedVariant,
  buyCard,
}: {
  product: any;
  selectedVariant: any;
  buyCard: React.ReactNode;
}) {
  return (
    <div className="route-plain" style={{paddingTop: 24}}>
      {selectedVariant?.image ? (
        <div style={{borderRadius: 22, overflow: 'hidden', marginBottom: 18}}>
          <Image data={selectedVariant.image} sizes="(min-width:900px) 640px, 100vw" />
        </div>
      ) : null}
      {buyCard}
      {product.descriptionHtml ? (
        <div
          style={{font: '400 14px/1.7 var(--sans)', color: 'var(--muted)', marginTop: 22}}
          dangerouslySetInnerHTML={{__html: product.descriptionHtml}}
        />
      ) : null}
    </div>
  );
}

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
  }
` as const;

const PRODUCT_FRAGMENT = `#graphql
  fragment Product on Product {
    id
    title
    vendor
    handle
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
