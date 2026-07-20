/**
 * CreamPdp — "The Drench", the sensorial plate of the same house.
 * Body-cream PDP template: cream/paper ground, serif display for feel moments,
 * gold (#e8c98a via --gold) as the page accent. Approved section order:
 * buy box → the melt → what's inside → results → the craft → Clairscent →
 * scent cinema → us vs them → spec sheet → reviews → routine → safety net.
 * Sticky ATC throughout. NO mono anywhere on this page (deo-only register).
 *
 * STRICT ISOLATION: rendered only when productCategory === 'bodyCream'.
 * All prices render from live Storefront data (<Money>). Subscription %s
 * come from live sellingPlan priceAdjustments — never hardcoded. If no Seal
 * group exists on the product (creams have none yet), the subscription cards
 * simply do not render and the one-time row shows a quiet compareAt strike.
 */
import {Suspense, useEffect, useMemo, useRef, useState} from 'react';
import {Await, Link, useRouteLoaderData} from 'react-router';
import {CartForm, Image, Money, ShopPayButton} from '@shopify/hydrogen';
import type {RootLoader} from '~/root';
import type {FetcherWithComponents} from 'react-router';
import {Reveal} from '~/components/lbh/Motion';
import {NotifyMe} from '~/components/lbh/NotifyMe';
import {QuickAdd} from '~/components/lbh/LbhProductCard';
import {
  KlaviyoProductReviews,
  KlaviyoStars,
} from '~/components/lbh/KlaviyoReviews';
import {useAside} from '~/components/Aside';
import {CREAM_CONFIG, CREAM_SHARED} from '~/lib/cream-config';
import {FREE_SHIPPING_THRESHOLD} from '~/lib/home-config';

type MoneyV2 = {amount: string; currencyCode: any};

type CreamExtras = {
  siblings: any[];
  duoWash: any | null;
  duoDeo: any | null;
  discovery: any | null;
} | null;

function planPct(plan: any): number {
  const v = plan?.priceAdjustments?.[0]?.adjustmentValue;
  return typeof v?.adjustmentPercentage === 'number' ? v.adjustmentPercentage : 0;
}

/* The Melt — 4-frame timing strip (labels + sublabels, approved copy). */
const MELT_FRAMES: Array<[string, string]> = [
  ['0s', 'the dollop'],
  ['15s', 'the melt'],
  ['45s', 'the sheen'],
  ['—', 'absorbed'],
];

/* What's inside — callouts around the jar. Niacinamide copy = David verbatim
   2026-07-19 (note 10); PGA + Retinol added per the same note (names from the
   product label — descriptor lines are drafts, David can edit). */
const INSIDE_CALLOUTS: Array<[string, string]> = [
  [
    'Niacinamide',
    'a multifaceted vitamin B3 compound that helps reduce the appearance of fine lines and pores for brighter, more even skin tone and texture',
  ],
  ['Hyaluronic Acid Complex', 'pulls water in, holds it there'],
  ['(PGA) Polyglutamic Acid', 'a humectant that seals hydration at the surface'],
  ['Retinol', 'vitamin A — supports smoother, renewed-looking skin'],
  ['Sake Rice Ferment', 'the mild renewal, gently resurfaces'],
  ['Calming botanicals', 'calendula · chamomile · lavender (certified organic)'],
];

/* Product details — verbatim from the explore body-cream PRODUCT DETAILS
   icon list (probed 2026-07-19). */
const PRODUCT_DETAILS: string[] = [
  'EWG Verified',
  'No Parabens',
  'Recyclable Packaging',
  'No Artificial Fragrance',
  'Cruelty Free & Vegan',
  'No Baking Soda',
  'No Junk',
  'No Gluten',
];

/* Results — 3 approved ledger rows. */
const RESULT_ROWS: Array<[string, string]> = [
  ['Improves elasticity', "hydrates with a light renewal, won't clog pores"],
  ['No greasy after-feel', 'calms inflammation while deeply hydrating'],
  ['Barrier lock', 'a protective barrier preventing moisture loss'],
];

export function CreamPdp({
  product,
  selectedVariant,
  story,
  creamExtras,
}: {
  product: any;
  selectedVariant: any;
  story: any | null;
  creamExtras: Promise<CreamExtras>;
}) {
  const cfg = (CREAM_CONFIG as Record<string, any>)[product.handle] ?? null;
  const {open: openAside} = useAside();
  const rootData = useRouteLoaderData<RootLoader>('root');
  const publicStoreDomain = (rootData as any)?.publicStoreDomain;
  const unscented = Boolean(cfg?.unscented) || !story;
  const scentTitle = cfg?.displayTitle ?? story?.title ?? product.title;

  /* ---- subscription (Seal Subscriptions preferred) ------------------- */
  const groups: any[] = product.sellingPlanGroups?.nodes ?? [];
  const group =
    groups.find((g: any) => g.appName === 'Seal Subscriptions') ??
    groups[0] ??
    null;
  const allocations: any[] = selectedVariant.sellingPlanAllocations?.nodes ?? [];
  const plans: any[] = (group?.sellingPlans?.nodes ?? []).filter((p: any) =>
    allocations.some((a: any) => a.sellingPlan?.id === p.id),
  );
  const bestPlan = plans.reduce(
    (best: any, p: any) => (planPct(p) > planPct(best ?? p) ? p : (best ?? p)),
    null,
  );
  const [mode, setMode] = useState<'sub' | 'one'>(plans.length ? 'sub' : 'one');
  const [planId, setPlanId] = useState<string>(bestPlan?.id ?? '');
  const activePlan = plans.find((p: any) => p.id === planId) ?? bestPlan ?? null;
  const subOn = mode === 'sub' && Boolean(activePlan);
  const activeAlloc = activePlan
    ? allocations.find((a: any) => a.sellingPlan?.id === activePlan.id)
    : null;
  const subPrice: MoneyV2 | null =
    activeAlloc?.priceAdjustments?.[0]?.price ?? null;
  const bestPct = Math.round(planPct(bestPlan));
  const activePct = Math.round(planPct(activePlan));
  const displayPrice: MoneyV2 | null = subOn
    ? subPrice
    : (selectedVariant.price ?? null);
  const compareAt: MoneyV2 | null =
    selectedVariant.compareAtPrice &&
    parseFloat(selectedVariant.compareAtPrice.amount) >
      parseFloat(selectedVariant.price?.amount ?? '0')
      ? selectedVariant.compareAtPrice
      : null;

  const lines = [
    subOn && activePlan
      ? {
          merchandiseId: selectedVariant.id,
          quantity: 1,
          sellingPlanId: activePlan.id,
        }
      : {merchandiseId: selectedVariant.id, quantity: 1},
  ];

  /* ---- sticky ATC ---------------------------------------------------- */
  const buyRef = useRef<HTMLDivElement>(null);
  const [stickyShown, setStickyShown] = useState(false);
  useEffect(() => {
    const el = buyRef.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([e]) => setStickyShown(!e.isIntersecting),
      {threshold: 0},
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  /* ---- gallery: Shopify media + verified explore hero ---------------- */
  const media = useMemo(() => {
    const nodes: any[] = product.media?.nodes ?? [];
    const images = nodes.filter((m: any) => m.__typename === 'MediaImage');
    const videos = nodes.filter((m: any) => m.__typename === 'Video');
    const out: any[] = [...images];
    if (videos.length) out.splice(1, 0, videos[0]);
    if (cfg?.heroImage) {
      out.push({
        __typename: 'MediaImage',
        id: 'cream-framer-hero',
        image: {url: cfg.heroImage, altText: product.title},
      });
    }
    if (cfg?.lifestyleImage) {
      out.push({
        __typename: 'MediaImage',
        id: 'cream-framer-lifestyle',
        image: {url: cfg.lifestyleImage, altText: product.title},
      });
    }
    return out;
  }, [product.media, cfg, product.title]);

  const moodImage =
    (story?.worldMeta as any)?.inspoImages?.[0] ??
    (story?.worldMeta as any)?.interstitial?.img ??
    (story?.worldMeta as any)?.closerImage ??
    (story?.worldMeta as any)?.heroBackground ??
    null;
  const scentLine =
    (story?.worldMeta as any)?.marqueeLine ??
    story?.kicker ??
    (story ? story.heroChips.join(' · ') : null);

  const atc = (compact = false) =>
    !selectedVariant.availableForSale ? (
      <NotifyMe variantId={selectedVariant.id} />
    ) : (
    <CartForm route="/cart" inputs={{lines}} action={CartForm.ACTIONS.LinesAdd}>
      {(fetcher: FetcherWithComponents<any>) => (
        <button
          type="submit"
          className={`btn btn--ink cream-atc${compact ? ' cream-atc--compact' : ''}`}
          disabled={!selectedVariant.availableForSale || fetcher.state !== 'idle'}
          onClick={() => openAside('cart')}
        >
          {!selectedVariant.availableForSale ? (
            'Sold out'
          ) : fetcher.state !== 'idle' ? (
            'Adding…'
          ) : (
            <>
              <span>{subOn ? 'Add subscription' : 'Add to cart'}</span>
              {displayPrice ? (
                <span className="cream-atc__price">
                  <Money as="span" data={displayPrice} />
                  {subOn && selectedVariant.price ? (
                    <s>
                      <Money as="span" data={selectedVariant.price} />
                    </s>
                  ) : null}
                  {/* One-time on sale → struck compare-at (David note 13). */}
                  {!subOn && compareAt ? (
                    <s>
                      <Money as="span" data={compareAt} />
                    </s>
                  ) : null}
                </span>
              ) : null}
            </>
          )}
        </button>
      )}
    </CartForm>
  );

  return (
    <div className="cream">
      {/* ============ 1 · BUY BOX ============ */}
      <section className="cream-buy" ref={buyRef}>
        {media.length ? (
          <div className="cream-gallery" aria-label="Product media">
            {media.map((m: any, i: number) =>
              m.__typename === 'Video' ? (
                <video
                  key={m.id ?? i}
                  className="cream-gallery__slide"
                  src={m.sources?.[0]?.url}
                  poster={m.previewImage?.url}
                  muted
                  loop
                  playsInline
                  autoPlay
                  aria-label="Product video"
                />
              ) : m.image ? (
                <div className="cream-gallery__slide" key={m.id ?? i}>
                  {typeof m.id === 'string' && m.id.startsWith('cream-framer') ? (
                    <img
                      src={m.image.url}
                      alt={m.image.altText ?? product.title}
                      loading="lazy"
                    />
                  ) : (
                    <Image
                      data={m.image}
                      sizes="(min-width:900px) 640px, 100vw"
                      loading={i === 0 ? 'eager' : 'lazy'}
                    />
                  )}
                </div>
              ) : null,
            )}
          </div>
        ) : null}

        <span className="eyebrow">Daily Drench Body Cream</span>
        <h1 className="cream-title">
          <em>{scentTitle}</em>
        </h1>
        <div className="cream-spec-line">
          350 ml · body + hand · day + night · <b>9 actives</b>
        </div>
        <div className="cream-stars">
          <KlaviyoStars productId={product.id} />
        </div>
        {!unscented && cfg?.notesLine ? (
          <p className="cream-notes">
            <em>{cfg.notesLine}</em>
          </p>
        ) : null}
        {cfg?.introLine ? <p className="cream-intro">{cfg.introLine}</p> : null}

        {/* scent swatch row — every channel body cream, current ringed gold */}
        <Suspense fallback={null}>
          <Await resolve={creamExtras}>
            {(extras: CreamExtras) => {
              const sibs = extras?.siblings ?? [];
              if (sibs.length < 2) return null;
              return (
                <nav className="cream-swatches" aria-label="Body cream scents">
                  {sibs.map((s: any) => {
                    const sCfg =
                      (CREAM_CONFIG as Record<string, any>)[s.handle] ?? null;
                    const t = sCfg?.swatchLabel ?? s.title;
                    const current = s.handle === product.handle;
                    const swatchSrc =
                      sCfg?.swatchImage ?? s.featuredImage?.url;
                    return (
                      <Link
                        key={s.handle}
                        to={`/products/${s.handle}`}
                        prefetch="intent"
                        className={`cream-swatch${current ? ' cream-swatch--on' : ''}`}
                        aria-current={current ? 'page' : undefined}
                      >
                        {swatchSrc ? (
                          <img
                            src={swatchSrc}
                            alt=""
                            loading="lazy"
                            width={56}
                            height={56}
                          />
                        ) : (
                          <span className="cream-swatch__blank" />
                        )}
                        <small>{t}</small>
                      </Link>
                    );
                  })}
                </nav>
              );
            }}
          </Await>
        </Suspense>

        {/* purchase option radio cards — only when a live Seal plan exists */}
        {plans.length ? (
          <div
            className="cream-options"
            role="radiogroup"
            aria-label="Purchase options"
          >
            <label className={`cream-option${subOn ? ' cream-option--on' : ''}`}>
              <input
                type="radio"
                name="cream-purchase"
                checked={subOn}
                onChange={() => setMode('sub')}
              />
              <span className="cream-option__head">
                <b>Subscribe &amp; Save {activePct || bestPct}%</b>
                {subPrice ? (
                  <span className="cream-option__price">
                    <Money data={subPrice} />
                    {selectedVariant.price ? (
                      <s>
                        <Money data={selectedVariant.price} />
                      </s>
                    ) : null}
                  </span>
                ) : null}
              </span>
              {subOn ? (
                <span className="cream-option__body">
                  <select
                    aria-label="Delivery frequency"
                    value={activePlan?.id ?? ''}
                    onChange={(e) => setPlanId(e.target.value)}
                  >
                    {plans.map((p: any) => (
                      <option key={p.id} value={p.id}>
                        {p.name} — save {Math.round(planPct(p))}%
                      </option>
                    ))}
                  </select>
                  <small>
                    A jar lasts 6–8 weeks of daily use. The next one arrives
                    before you scrape the bottom.
                  </small>
                </span>
              ) : null}
            </label>
            <label className={`cream-option${!subOn ? ' cream-option--on' : ''}`}>
              <input
                type="radio"
                name="cream-purchase"
                checked={!subOn}
                onChange={() => setMode('one')}
              />
              <span className="cream-option__head">
                <b>One-time purchase</b>
                {selectedVariant.price ? (
                  <span className="cream-option__price">
                    <Money data={selectedVariant.price} />
                    {compareAt ? (
                      <s>
                        reg. <Money data={compareAt} />
                      </s>
                    ) : null}
                  </span>
                ) : null}
              </span>
            </label>
          </div>
        ) : (
          <div className="cream-plainprice">
            {selectedVariant.price ? (
              <Money as="span" data={selectedVariant.price} />
            ) : null}
            {compareAt ? (
              <s>
                reg. <Money as="span" data={compareAt} />
              </s>
            ) : null}
          </div>
        )}

        {/* Live stock counter (David note 16) — real quantityAvailable only,
            mirroring the explore page's "In stock, Ready To Ship Now." line. */}
        {typeof selectedVariant.quantityAvailable === 'number' &&
        selectedVariant.quantityAvailable > 0 &&
        selectedVariant.availableForSale ? (
          <p className="cream-stock">
            ● {selectedVariant.quantityAvailable} in stock, ready to ship now.
          </p>
        ) : null}
        {atc()}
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
        <p className="cream-micro">30-day Returns</p>
        <ul className="cream-trust">
          <li>⚡ Ships in less than 8 hours</li>
          <li>🧴 Facial-grade actives</li>
          <li>🌴 Made in Los Angeles</li>
        </ul>

        {/* start the ritual — same-scent wash duo */}
        <Suspense fallback={null}>
          <Await resolve={creamExtras}>
            {(extras: CreamExtras) => {
              const wash = extras?.duoWash;
              const v = wash?.variants?.nodes?.[0];
              if (!wash || !v?.availableForSale) return null;
              return (
                <div className="cream-duo">
                  <span className="eyebrow">Start the ritual</span>
                  <div className="cream-duo__card">
                    {wash.featuredImage ? (
                      <img
                        src={wash.featuredImage.url}
                        alt={wash.featuredImage.altText ?? wash.title}
                        loading="lazy"
                        width={64}
                        height={80}
                      />
                    ) : null}
                    <span className="cream-duo__copy">
                      <b>{scentTitle} Body Wash</b>
                      <small>Step 1 — cleanse, same scent</small>
                    </span>
                    <QuickAdd
                      variantId={v.id}
                      available={v.availableForSale}
                      small
                      price={v.price}
                      compareAt={v.compareAtPrice}
                    />
                  </div>
                </div>
              );
            }}
          </Await>
        </Suspense>
      </section>

      {/* ============ 2 · THE MELT ============ */}
      <Reveal as="section" className="cream-melt">
        <span className="eyebrow">The feel</span>
        <h2 className="cream-h2">
          <em className="cream-h2__u">Thick, yet buttery.</em> No greasy
          after-feel.
        </h2>
        <div className="cream-melt__strip">
          {MELT_FRAMES.map(([t, sub], i) => (
            <Reveal
              as="figure"
              key={sub}
              className="cream-melt__frame"
              style={{transitionDelay: `${i * 140}ms`}}
            >
              <img
                src={CREAM_SHARED.meltFrames[i]}
                alt=""
                aria-hidden="true"
                loading="lazy"
                style={{objectPosition: `${18 + i * 22}% center`}}
              />
              <figcaption>
                <b>{t}</b>
                <small>{sub}</small>
              </figcaption>
            </Reveal>
          ))}
        </div>
      </Reveal>

      {/* ============ 3 · WHAT'S INSIDE ============ */}
      <Reveal as="section" className="cream-inside">
        <span className="eyebrow">Powered by nature</span>
        <h2 className="cream-h2">
          <em className="cream-h2__u">Nine actives.</em> One workhorse.
        </h2>
        <div className="cream-inside__stage">
          <img
            className="cream-inside__jar"
            src={CREAM_SHARED.jarCallout}
            alt="Daily Drench body cream with key actives"
            width={526}
            height={526}
            loading="lazy"
          />
          <div className="cream-inside__callouts">
            {INSIDE_CALLOUTS.map(([t, b], i: number) => (
              <Reveal
                as="div"
                key={t}
                className={`cream-inside__co cream-inside__co--${i % 2 ? 'r' : 'l'}`}
                style={{transitionDelay: `${i * 90}ms`}}
              >
                <b>{t}</b>
                <span>{b}</span>
              </Reveal>
            ))}
          </div>
        </div>
      </Reveal>

      {/* ============ 4 · RESULTS ============ */}
      <Reveal as="section" className="cream-sec cream-results">
        <span className="eyebrow">What it does</span>
        <div className="cream-rows">
          {RESULT_ROWS.map(([t, b]) => (
            <div className="cream-row" key={t}>
              <b>{t}</b>
              <span>{b}</span>
            </div>
          ))}
        </div>
      </Reveal>

      {/* ============ 5 · THE CRAFT ============ */}
      <Reveal as="section" className="cream-sec">
        <span className="eyebrow">Non-bleached ingredients · pH balanced</span>
        <h2 className="cream-h2">
          Your skin&rsquo;s microbiome is <em>the missing link.</em>
        </h2>
        {/* Copy starts at "No harsh…" — David 2026-07-19 (note 3). */}
        <p className="cream-body">
          No harsh bleach in our ingredient sourcing — most moisturizers
          bleach their raw ingredients scentless. We keep the natural essence.
        </p>
        {/* Product details — explore-page icon list, verbatim (David note 11). */}
        <ul className="cream-details">
          {PRODUCT_DETAILS.map((x) => (
            <li key={x}>
              <span aria-hidden="true">✓</span> {x}
            </li>
          ))}
        </ul>
      </Reveal>

      {/* ============ 6 · CLAIRSCENT ============ */}
      <Reveal as="section" className="cream-dark grain">
        <span className="eyebrow">Proprietary technology</span>
        <h2 className="cream-h2 cream-h2--dark">
          {unscented ? (
            <em>The unscented one.</em>
          ) : (
            <em>
              Locks the scent <span className="cream-gold">in.</span>
            </em>
          )}
        </h2>
        {unscented ? (
          <p className="cream-dark__body">
            In The Buff skips the scent and keeps the drench — the same nine
            actives, nothing to announce you.
          </p>
        ) : (
          <>
            {/* David 2026-07-19 (note 8), verbatim. */}
            <p className="cream-dark__body">
              Our proprietary bio-derived scent technology. Lock in moisture
              and your signature scent for +24 Hours.
            </p>
            {/* Native 540×675 (probed) — capped at native width, ratio
                reserved so lazy-load never collapses to 0 (David note 9). */}
            <img
              className="cream-dark__gif"
              src={CREAM_SHARED.clairscentGif}
              alt="Clairscent bio-based scent technology"
              width={540}
              height={675}
              loading="lazy"
            />
          </>
        )}
      </Reveal>

      {/* ============ 7 · SCENT CINEMA ============ */}
      {!unscented && story ? (
        <>
          <Reveal as="section" className="cream-cinema grain">
            {moodImage ? (
              <img src={moodImage} alt="" aria-hidden="true" loading="lazy" />
            ) : null}
            <span className="cream-cinema__scrim" aria-hidden="true" />
            {scentLine ? (
              <p className="cream-cinema__line">
                <em>{scentLine}</em>
              </p>
            ) : null}
          </Reveal>
          <section className="cream-sec">
            <details className="cream-acc cream-acc--scent">
              <summary>The Scent</summary>
              <div className="cream-acc__body">
                {(story.story as string[]).map((p: string) => (
                  <p key={p.slice(0, 32)}>{p}</p>
                ))}
              </div>
            </details>
            {/* TOP/HEART/BASE always visible below the dropdown —
                David 2026-07-19 (note 4). */}
            <div className="cream-rows cream-rows--notes">
              {(
                [
                  ['Top', story.notes.top],
                  ['Heart', story.notes.heart],
                  ['Base', story.notes.base],
                ] as const
              ).map(([label, note]) => (
                <div className="cream-row" key={label}>
                  <b>{label}</b>
                  <span>
                    <em>{note}</em>
                  </span>
                </div>
              ))}
            </div>
          </section>
        </>
      ) : cfg?.textureImage ? (
        <Reveal as="section" className="cream-cinema cream-cinema--neutral grain">
          <img src={cfg.textureImage} alt="" aria-hidden="true" loading="lazy" />
        </Reveal>
      ) : null}

      {/* ============ 8 · US VS THEM ============ */}
      <Reveal as="section" className="cream-vs grain">
        <img
          className="cream-vs__bg"
          src={CREAM_SHARED.vsImage}
          alt=""
          aria-hidden="true"
          loading="lazy"
        />
        <span className="cream-vs__scrim" aria-hidden="true" />
        <div className="cream-vs__inner">
          <h2 className="cream-h2 cream-vs__h">
            Most moisturizers clog pores{' '}
            <em>or don&rsquo;t hydrate enough.</em>
          </h2>
          <div className="cream-vs__table">
            <div className="cream-vs__col">
              <b className="cream-vs__head">Most Moisturizers</b>
              <ul>
                {[
                  'Clog pores or under-hydrate',
                  'Greasy after-feel',
                  'Bleached raw ingredients',
                  'Moisturize only',
                  unscented ? 'Synthetic fragrance' : 'Scent fades by noon',
                ].map((x: string) => (
                  <li key={x}>
                    <span className="cream-vs__x" aria-hidden="true">
                      ✕
                    </span>
                    {x}
                  </li>
                ))}
              </ul>
            </div>
            <div className="cream-vs__col cream-vs__col--ours">
              <b className="cream-vs__head cream-vs__head--serif">
                [ Daily Drench ]
              </b>
              <ul>
                {[
                  'Water-based, non-greasy — won’t clog',
                  'Thick, yet buttery',
                  'Non-bleached, natural essence kept',
                  '9 actives — renews & improves elasticity',
                  unscented
                    ? 'Fragrance-free, truly'
                    : 'Signature scent locked 24 hours+',
                ].map((x: string) => (
                  <li key={x}>
                    <span className="cream-vs__c" aria-hidden="true">
                      ✔
                    </span>
                    {x}
                  </li>
                ))}
              </ul>
            </div>
          </div>
          {atc()}
        </div>
      </Reveal>

      {/* ============ 9 · SPEC SHEET ============ */}
      <Reveal as="section" className="cream-sec">
        <span className="eyebrow">Specifications</span>
        <div className="cream-specsheet">
          {(
            [
              ['Format', [
                ['size', '350 ml'],
                ['use', 'body + hand, day + night'],
              ]],
              ['Formula', [
                ['actives', 'nine'],
                ['certified-organic botanicals', 'nine'],
                ...(unscented ? [] : [['scent hold', '24 hours+']]),
              ]],
              ['Provenance', [['hand-filled', 'Los Angeles']]],
            ] as Array<[string, Array<string[]>]>
          ).map(([groupName, rows]) => (
            <div className="cream-specsheet__group" key={groupName}>
              <span className="cream-specsheet__g">{groupName}</span>
              {rows.map(([k, v]) => (
                <div className="cream-specsheet__row" key={k}>
                  <span>{k}</span>
                  <i aria-hidden="true" />
                  <span>{v}</span>
                </div>
              ))}
            </div>
          ))}
        </div>
        <details className="cream-acc">
          <summary>Full ingredients, explained (*CO = certified organic)</summary>
          <div className="cream-acc__body">
            <p className="cream-inci">{CREAM_SHARED.inci}</p>
            <p className="cream-inci__note">{CREAM_SHARED.inciNote}</p>
          </div>
        </details>
        <details className="cream-acc">
          <summary>Shipping &amp; returns</summary>
          <div className="cream-acc__body">
            <p>
              Free US shipping over ${FREE_SHIPPING_THRESHOLD}. 30-day returns
              — return it if it&rsquo;s not the right fit. Hand-filled in Los
              Angeles and shipped fast from the house.
            </p>
          </div>
        </details>
      </Reveal>

      {/* ============ 10 · REVIEWS ============ */}
      <KlaviyoProductReviews productId={product.id} />

      {/* Routine section REMOVED — David 2026-07-19 (note 14). */}

      {/* ============ 12 · SAFETY NET ============ */}
      <section className="cream-sec">
        {/* complete the ritual — same-scent wash + deo, one Add-all form */}
        <Suspense fallback={null}>
          <Await resolve={creamExtras}>
            {(extras: CreamExtras) => {
              const items = [extras?.duoWash, extras?.duoDeo].filter(
                (p: any) => p?.variants?.nodes?.[0]?.availableForSale,
              );
              if (!items.length)
                return (
                  <div className="cream-duo cream-ritual">
                    <span className="eyebrow">Complete the ritual</span>
                    <Link
                      className="btn btn--ghost"
                      to={`/bundles?add=${product.handle}`}
                      prefetch="intent"
                    >
                      Build a same-scent folder →
                    </Link>
                  </div>
                );
              const allLines = items.map((p: any) => ({
                merchandiseId: p.variants.nodes[0].id,
                quantity: 1,
              }));
              return (
                <div className="cream-duo cream-ritual">
                  <span className="eyebrow">Complete the ritual</span>
                  {items.map((p: any) => {
                    const v = p.variants.nodes[0];
                    return (
                      <div className="cream-duo__card" key={p.handle}>
                        {p.featuredImage ? (
                          <img
                            src={p.featuredImage.url}
                            alt={p.featuredImage.altText ?? p.title}
                            loading="lazy"
                            width={64}
                            height={80}
                          />
                        ) : null}
                        <span className="cream-duo__copy">
                          <b>{p.title}</b>
                          <small>Same scent, different step</small>
                        </span>
                        <span className="cream-duo__price">
                          {v.price ? <Money data={v.price} /> : null}
                        </span>
                      </div>
                    );
                  })}
                  <CartForm
                    route="/cart"
                    inputs={{lines: allLines}}
                    action={CartForm.ACTIONS.LinesAdd}
                  >
                    {(fetcher: FetcherWithComponents<any>) => (
                      <button
                        type="submit"
                        className="btn btn--ink cream-addall"
                        disabled={fetcher.state !== 'idle'}
                        onClick={() => openAside('cart')}
                      >
                        {fetcher.state !== 'idle'
                          ? 'Adding…'
                          : `Add all (${items.length})`}
                      </button>
                    )}
                  </CartForm>
                </div>
              );
            }}
          </Await>
        </Suspense>

        {/* can't pick a scent — the Samplers */}
        <Suspense fallback={null}>
          <Await resolve={creamExtras}>
            {(extras: CreamExtras) => {
              const d = extras?.discovery;
              const v = d?.variants?.nodes?.[0];
              if (!d || !v?.availableForSale) return null;
              return (
                <div className="cream-duo cream-safety">
                  <span className="eyebrow">Can&rsquo;t pick a scent?</span>
                  <div className="cream-duo__card">
                    {d.featuredImage ? (
                      <img
                        src={d.featuredImage.url}
                        alt={d.featuredImage.altText ?? d.title}
                        loading="lazy"
                        width={64}
                        height={80}
                      />
                    ) : null}
                    <span className="cream-duo__copy">
                      <b>{d.title}</b>
                      <small>Try the Samplers before you commit</small>
                    </span>
                    <QuickAdd
                      variantId={v.id}
                      available={v.availableForSale}
                      small
                      price={v.price}
                      compareAt={v.compareAtPrice}
                    />
                  </div>
                </div>
              );
            }}
          </Await>
        </Suspense>

        <div className="cream-faqs">
          {[
            [
              'Is it okay for sensitive skin?',
              'The formula is pH balanced and built around calming certified-organic botanicals — calendula, chamomile, lavender — with a mild sake-ferment renewal instead of harsh acids. If your skin runs reactive, In The Buff is the fragrance-free version of the same cream.',
            ],
            [
              'Day or night?',
              'Both. It’s a body + hand daily treatment — light enough under clothes in the morning, rich enough to be the last step at night.',
            ],
            [
              'What if it’s not for me?',
              '30-day returns. If it’s not the right fit, send it back — no hoops.',
            ],
          ].map(([q, a]) => (
            <details className="cream-acc" key={q}>
              <summary>{q}</summary>
              <div className="cream-acc__body">
                <p>{a}</p>
              </div>
            </details>
          ))}
        </div>
      </section>

      {/* ============ STICKY ATC ============ */}
      <div className={`sticky-atc cream-sticky${stickyShown ? ' show' : ''}`}>
        {selectedVariant?.image?.url ? (
          <img
            className="sticky-atc__thumb"
            src={selectedVariant.image.url}
            alt=""
            aria-hidden="true"
            width={40}
            height={48}
            loading="lazy"
          />
        ) : null}
        <span className="p p--stacked">
          <span className="p__name">{scentTitle}</span>
          <span className="p__sub">
            {subOn && activePct ? `Sub −${activePct}%` : 'One-time'}
            {' · '}
            {displayPrice ? <Money data={displayPrice} /> : null}
          </span>
        </span>
        {atc(true)}
      </div>
    </div>
  );
}
