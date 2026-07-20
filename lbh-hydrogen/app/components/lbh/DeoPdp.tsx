/**
 * DeoPdp — the precision instrument of the same house.
 * Deodorant PDP template: spec-sheet science on paper ground, mono for
 * numbers/labels, serif italic only for scent moments. Approved section order:
 * buy box → ledger → confession → diagram → serum reframe → Clairscent →
 * scent cinema + timeline → us vs them → spec sheet → reviews →
 * routine ladder → safety net. Sticky ATC throughout.
 *
 * STRICT ISOLATION: rendered only when productCategory === 'deodorant'.
 * All prices render from live Storefront data (<Money>). Subscription %s
 * come from live sellingPlan priceAdjustments — never hardcoded. If no Seal
 * group exists on the product, the subscription cards simply do not render.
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
import {CATEGORY_EDUCATION} from '~/lib/category-education';
import {SCENT_HANDLE_ALIASES, SCENT_STORIES} from '~/lib/scent-stories';
import {DEO_CONFIG, DEO_SHARED} from '~/lib/deo-config';
import {FREE_SHIPPING_THRESHOLD} from '~/lib/home-config';

type MoneyV2 = {amount: string; currencyCode: any};

type DeoExtras = {
  siblings: any[];
  packs: any[];
  discovery: any | null;
  duoWash: any | null;
  duoEdp: any | null;
  cream: any | null;
} | null;

/* Plain-English glosses under the verbatim INCI names (additive only). */
const INCI_GLOSSES: Record<string, string> = {
  'Caprylic/Capric Triglyceride (Coconut-Derived Emollient)':
    'the silky coconut base that glides on',
  'Tapioca Starch (Plant-Based Moisture Absorber)':
    'cassava-derived — soaks up moisture naturally',
  'Ozokerite (Natural Mineral Wax)': 'holds the serum in solid form',
  'Magnesium Hydroxide (Odor-Neutralizing Mineral)':
    'the odor-neutralizing mineral workhorse',
  'Magnesium Carbonate (Natural pH Balancer)':
    'keeps the formula skin-pH friendly',
  'Fragrance (From Natural Essential Oils)':
    'the fine-fragrance blend — your signature scent',
  'Lavandin Oil (Lavandula Hybrida)': 'antimicrobial botanical oil',
  'Piroctone Olamine (Gentle Skin Conditioner)':
    'the power ingredient — controls the root cause of body odor',
};

function planPct(plan: any): number {
  const v = plan?.priceAdjustments?.[0]?.adjustmentValue;
  return typeof v?.adjustmentPercentage === 'number' ? v.adjustmentPercentage : 0;
}

/** Per-stick price for an n-stick pack, from the live pack price. */
function perStick(price: MoneyV2, n: number): MoneyV2 {
  return {
    amount: (parseFloat(price.amount) / n).toFixed(2),
    currencyCode: price.currencyCode,
  };
}

/** Stick count from a pack product title ("2 PACK | …" → 2). */
function packCount(title: string): number {
  const m = /(\d+)\s*pack/i.exec(title ?? '');
  return m ? parseInt(m[1], 10) : 3;
}

export function DeoPdp({
  product,
  selectedVariant,
  story,
  deoExtras,
}: {
  product: any;
  selectedVariant: any;
  story: any | null;
  deoExtras: Promise<DeoExtras>;
}) {
  const edu = (CATEGORY_EDUCATION as any).deodorant;
  const cfg = (DEO_CONFIG as Record<string, any>)[product.handle] ?? null;
  const {open: openAside} = useAside();
  const rootData = useRouteLoaderData<RootLoader>('root');
  const publicStoreDomain = (rootData as any)?.publicStoreDomain;
  const scentTitle = story?.title ?? product.title;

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
        id: 'deo-framer-hero',
        image: {url: cfg.heroImage, altText: product.title},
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
          className={`btn btn--ink deo-atc${compact ? ' deo-atc--compact' : ''}`}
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
                <span className="deo-atc__price">
                  <Money data={displayPrice} />
                  {subOn && selectedVariant.price ? (
                    <s>
                      <Money data={selectedVariant.price} />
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
    <div className="deo">
      {/* ============ 1 · BUY BOX ============ */}
      <section className="deo-buy" ref={buyRef}>
        {media.length ? (
          <div className="deo-gallery" aria-label="Product media">
            {media.map((m: any, i: number) =>
              m.__typename === 'Video' ? (
                <video
                  key={m.id ?? i}
                  className="deo-gallery__slide"
                  src={m.sources?.[0]?.url}
                  poster={m.previewImage?.url}
                  muted
                  loop
                  playsInline
                  autoPlay
                  aria-label="Product video"
                />
              ) : m.image ? (
                <div className="deo-gallery__slide" key={m.id ?? i}>
                  {m.id === 'deo-framer-hero' ? (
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

        <span className="eyebrow">Solid Serum Deodorant</span>
        <h1 className="deo-title">
          <em>{scentTitle}</em>
        </h1>
        <div className="deo-spec-line">
          solid serum · 72-hr protection · aluminum: none · baking soda: none
        </div>
        <div className="deo-stars">
          <KlaviyoStars productId={product.id} />
        </div>
        {story ? (
          <div className="deo-chips">
            {story.heroChips.map((c: string) => (
              <span className="deo-chip" key={c}>
                {c}
              </span>
            ))}
          </div>
        ) : null}

        {/* scent swatch row — the other live deodorant scents */}
        <Suspense fallback={null}>
          <Await resolve={deoExtras}>
            {(extras: DeoExtras) => {
              const sibs = extras?.siblings ?? [];
              if (sibs.length < 2) return null;
              return (
                <nav className="deo-swatches" aria-label="Deodorant scents">
                  {sibs.map((s: any) => {
                    const alias = (SCENT_HANDLE_ALIASES as any)[s.handle];
                    const t = (SCENT_STORIES as any)[alias]?.title ?? s.title;
                    const current = s.handle === product.handle;
                    const swatchSrc =
                      (DEO_CONFIG as Record<string, any>)[s.handle]
                        ?.swatchImage ?? s.featuredImage?.url;
                    return (
                      <Link
                        key={s.handle}
                        to={`/products/${s.handle}`}
                        prefetch="intent"
                        className={`deo-swatch${current ? ' deo-swatch--on' : ''}`}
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
                          <span className="deo-swatch__blank" />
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

        {/* pack ladder — 1 stick (this page) + live pack SKUs */}
        <Suspense fallback={null}>
          <Await resolve={deoExtras}>
            {(extras: DeoExtras) => {
              const live = [
                ...(extras?.packs ?? []),
                ...(extras?.discovery && extras.discovery.handle === '3-pack-discovery-pack'
                  ? [extras.discovery]
                  : []),
              ].filter((p: any) => p?.variants?.nodes?.[0]?.availableForSale);
              return (
                <div className="deo-ladder" aria-label="Pack options">
                  <div className="deo-tile deo-tile--on">
                    <b>1 stick</b>
                    <span className="deo-tile__price">
                      {selectedVariant.price ? (
                        <Money data={selectedVariant.price} />
                      ) : null}
                    </span>
                    <small>this scent</small>
                  </div>
                  {live.map((p: any) => {
                    const v = p.variants.nodes[0];
                    const n = packCount(p.title);
                    const each = v.price ? perStick(v.price, n) : null;
                    const shipsFree =
                      parseFloat(v.price?.amount ?? '0') >=
                      FREE_SHIPPING_THRESHOLD;
                    const isDiscovery = p.handle === '3-pack-discovery-pack';
                    return (
                      <Link
                        key={p.handle}
                        to={`/products/${p.handle}`}
                        prefetch="intent"
                        className="deo-tile"
                      >
                        <b>{isDiscovery ? 'Discovery' : `${n}-pack`}</b>
                        <span className="deo-tile__price">
                          {v.price ? <Money data={v.price} /> : null}
                        </span>
                        {each ? (
                          <small>
                            <Money data={each} /> / stick
                          </small>
                        ) : null}
                        {shipsFree ? (
                          <em className="deo-tile__chip">ships free</em>
                        ) : null}
                      </Link>
                    );
                  })}
                  {!live.some(
                    (p: any) => p.handle === '3-pack-discovery-pack',
                  ) ? (
                    <Link
                      to={`/bundles?add=${product.handle}`}
                      prefetch="intent"
                      className="deo-tile"
                    >
                      <b>Discovery</b>
                      <small>build your own folder</small>
                    </Link>
                  ) : null}
                </div>
              );
            }}
          </Await>
        </Suspense>

        {/* purchase option radio cards — only when a live plan exists */}
        {plans.length ? (
          <div
            className="deo-options"
            role="radiogroup"
            aria-label="Purchase options"
          >
            <label className={`deo-option${subOn ? ' deo-option--on' : ''}`}>
              <input
                type="radio"
                name="deo-purchase"
                checked={subOn}
                onChange={() => setMode('sub')}
              />
              <span className="deo-option__head">
                <b>Subscribe &amp; Save {activePct || bestPct}%</b>
                {subPrice ? (
                  <span className="deo-option__price">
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
                <span className="deo-option__body">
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
                    A stick lasts about 8 weeks. We show up right before you
                    run out. Skip, pause, or cancel anytime.
                  </small>
                </span>
              ) : null}
            </label>
            <label className={`deo-option${!subOn ? ' deo-option--on' : ''}`}>
              <input
                type="radio"
                name="deo-purchase"
                checked={!subOn}
                onChange={() => setMode('one')}
              />
              <span className="deo-option__head">
                <b>One-time purchase</b>
                {selectedVariant.price ? (
                  <span className="deo-option__price">
                    <Money data={selectedVariant.price} />
                  </span>
                ) : null}
              </span>
            </label>
          </div>
        ) : (
          <div className="deo-plainprice">
            {selectedVariant.price ? <Money data={selectedVariant.price} /> : null}
            {selectedVariant.compareAtPrice &&
            parseFloat(selectedVariant.compareAtPrice.amount) >
              parseFloat(selectedVariant.price?.amount ?? '0') ? (
              <s>
                <Money data={selectedVariant.compareAtPrice} />
              </s>
            ) : null}
          </div>
        )}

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
        <ul className="deo-trust">
          <li>⚡ Ships in less than 8 hours</li>
          <li>🌿 EWG Verified</li>
          <li>🐰 Vegan &amp; cruelty-free</li>
        </ul>

        {/* complete the ritual — same-scent wash (EDP fallback) */}
        <Suspense fallback={null}>
          <Await resolve={deoExtras}>
            {(extras: DeoExtras) => {
              const wash = extras?.duoWash;
              const duo = wash ?? extras?.duoEdp;
              const v = duo?.variants?.nodes?.[0];
              if (!duo || !v?.availableForSale) return null;
              return (
                <div className="deo-duo">
                  <span className="eyebrow">Complete the ritual</span>
                  <div className="deo-duo__card">
                    {duo.featuredImage ? (
                      <img
                        src={duo.featuredImage.url}
                        alt={duo.featuredImage.altText ?? duo.title}
                        loading="lazy"
                        width={64}
                        height={80}
                      />
                    ) : null}
                    <span className="deo-duo__copy">
                      <b>{duo.title}</b>
                      <small>
                        {wash
                          ? `${scentTitle} Body Wash — same scent`
                          : 'The same scent, worn as eau de parfum'}
                      </small>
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

      {/* ============ 2 · THE LEDGER ============ */}
      <Reveal as="section" className="deo-ledger grain">
        <span className="eyebrow">The ledger</span>
        <div className="deo-ledger__row">
          {[
            ['0', 'aluminum'],
            ['0', 'baking soda'],
            ['72hr', 'odor control'],
            ['EWG', 'verified'],
          ].map(([n, cap]) => (
            <div className="deo-ledger__cell" key={cap}>
              <b>{n}</b>
              <span>{cap}</span>
            </div>
          ))}
        </div>
      </Reveal>

      {/* ============ 3 · CONFESSION ============ */}
      <Reveal as="section" className="deo-confession">
        <p className="deo-confession__line">
          <em>
            &ldquo;If you&rsquo;ve been let down by natural deodorant, well, so
            have we.&rdquo;
          </em>
        </p>
        <span className="eyebrow">Our secret ingredient ↓</span>
      </Reveal>

      {/* ============ 4 · DIAGRAM ============ */}
      <Reveal as="section" className="deo-diagram grain">
        <span className="eyebrow">{edu.diagram.kicker}</span>
        <h2 className="deo-h2 deo-diagram__h">Enter A Smarter Deo</h2>
        <div className="deo-diagram__stage">
          <img
            className="deo-diagram__stick"
            src={DEO_SHARED.stickCutout}
            alt="Cutaway of the solid serum deodorant stick"
            width={395}
            height={673}
            loading="lazy"
          />
          <div className="deo-diagram__callouts">
            {[
              [
                'Piroctone Olamine',
                'Clinically proven — controls the root cause of body odor, safely and effectively.',
              ],
              ['PH Balancers', 'Keep a healthy skin barrier.'],
              [
                'Antimicrobial Oils',
                'Neutralize odor-causing bacteria for 72 hours.',
              ],
              ['Cassava Plant', 'Naturally absorbs moisture.'],
            ].map(([t, b], i: number) => (
              <Reveal
                as="div"
                key={t}
                className={`deo-diagram__co deo-diagram__co--${i % 2 ? 'r' : 'l'}`}
                style={{transitionDelay: `${i * 90}ms`}}
              >
                <b>{t}</b>
                <span>{b}</span>
              </Reveal>
            ))}
          </div>
        </div>
        <div className="deo-diagram__badges">
          <span>🌿 EWG Verified</span>
          <span>💪 Extra Strength Odor Killers</span>
          <span>🚫 No Aluminum</span>
        </div>
      </Reveal>

      {/* ============ 5 · SERUM REFRAME ============ */}
      <Reveal as="section" className="deo-sec">
        <span className="eyebrow">pH balanced serum</span>
        <h2 className="deo-h2">
          All Skin Deserves Balance —{' '}
          <em className="deo-h2__u">even the pits.</em>
        </h2>
        <div className="deo-rows">
          {[
            ['Microbiome-first', 'Reduces irritation & breakouts.'],
            ['Piroctone Olamine', 'Controls overgrown bacteria.'],
            [
              'Cassava Root & Magnesium',
              'Lock in moisture, neutralize odor.',
            ],
            ['Coconut Emollients', 'Calm, soothe, reduce reactivity.'],
          ].map(([t, b]) => (
            <div className="deo-row" key={t}>
              <b>{t}</b>
              <span>{b}</span>
            </div>
          ))}
        </div>
      </Reveal>

      {/* ============ 6 · CLAIRSCENT ============ */}
      <Reveal as="section" className="deo-dark grain">
        <span className="eyebrow">More than off-the-shelf ingredients</span>
        <h2 className="deo-h2 deo-h2--dark">
          <em>Meet Clairscent.</em>
        </h2>
        <p className="deo-dark__body">
          Bio-based odor eating technology — eliminates odor-causing molecules.
          Doesn&rsquo;t mask. The same tech powers our body wash.
        </p>
        <img
          className="deo-dark__gif"
          src={DEO_SHARED.clairscentGif}
          alt="Clairscent bio-based odor eating technology"
          width={1500}
          height={1125}
          loading="lazy"
        />
      </Reveal>

      {/* ============ 7 · SCENT CINEMA + TIMELINE ============ */}
      {story ? (
        <>
          <Reveal as="section" className="deo-cinema grain">
            {moodImage ? (
              <img src={moodImage} alt="" aria-hidden="true" loading="lazy" />
            ) : null}
            <span className="deo-cinema__scrim" aria-hidden="true" />
            {scentLine ? (
              <p className="deo-cinema__line">
                <em>{scentLine}</em>
              </p>
            ) : null}
            <div className="deo-timeline">
              {[
                ['hour 0', `${story.notes.top} lands`],
                ['hour 24', `${story.notes.heart} holds`],
                ['hour 72', 'still working'],
              ].map(([h, n]) => (
                <div className="deo-timeline__cell" key={h}>
                  <b>{h}</b>
                  <span>{n}</span>
                </div>
              ))}
            </div>
          </Reveal>
          <section className="deo-sec">
            <details className="deo-acc deo-acc--scent">
              <summary>The Scent</summary>
              <div className="deo-acc__body">
                {(story.story as string[]).map((p: string) => (
                  <p key={p.slice(0, 32)}>{p}</p>
                ))}
                <div className="deo-rows">
                  {(
                    [
                      ['Top', story.notes.top],
                      ['Heart', story.notes.heart],
                      ['Base', story.notes.base],
                    ] as const
                  ).map(([label, note]) => (
                    <div className="deo-row" key={label}>
                      <b>{label}</b>
                      <span>
                        <em>{note}</em>
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </details>
          </section>
        </>
      ) : null}

      {/* ============ 8 · US VS THEM ============ */}
      <Reveal as="section" className="deo-vs grain">
        <img
          className="deo-vs__bg"
          src={DEO_SHARED.vsImage}
          alt=""
          aria-hidden="true"
          loading="lazy"
        />
        <span className="deo-vs__scrim" aria-hidden="true" />
        <div className="deo-vs__inner">
          <h2 className="deo-h2 deo-vs__h">
            The stick is dead. <em>Long live the serum.</em>
          </h2>
          <div className="deo-vs__table">
            <div className="deo-vs__col">
              <b className="deo-vs__head">Conventional Stick</b>
              <ul>
                {[
                  'Aluminum actives',
                  'Baking soda',
                  'Masks odor with synthetic fragrance',
                  'Strips & irritates',
                  'Reapply by lunch',
                ].map((x: string) => (
                  <li key={x}>
                    <span className="deo-vs__x" aria-hidden="true">
                      ✕
                    </span>
                    {x}
                  </li>
                ))}
              </ul>
            </div>
            <div className="deo-vs__col deo-vs__col--ours">
              <b className="deo-vs__head deo-vs__head--serif">
                [ Solid Serum ]
              </b>
              <ul>
                {[
                  'No aluminum active',
                  'No baking soda',
                  'Eliminates odor molecules — Clairscent',
                  'pH-balanced, microbiome-first serum',
                  '72-hour protection',
                ].map((x: string) => (
                  <li key={x}>
                    <span className="deo-vs__c" aria-hidden="true">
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
      <Reveal as="section" className="deo-sec">
        <span className="eyebrow">Specifications</span>
        <div className="deo-specsheet">
          {(
            [
              ['format', [
                ['type', 'solid serum stick'],
                ['odor control', '72 hours'],
              ]],
              ['actives', [
                ['piroctone olamine', 'root-cause odor control'],
                ['magnesium hydroxide', 'odor-neutralizing mineral'],
                ['tapioca (cassava) starch', 'moisture absorber'],
              ]],
              ['absent', [
                ['aluminum · baking soda · parabens · gluten', 'none'],
              ]],
              ['provenance', [['hand-filled', 'los angeles']]],
            ] as const
          ).map(([groupName, rows]) => (
            <div className="deo-specsheet__group" key={groupName}>
              <span className="deo-specsheet__g">{groupName}</span>
              {rows.map(([k, v]) => (
                <div className="deo-specsheet__row" key={k}>
                  <span>{k}</span>
                  <i aria-hidden="true" />
                  <span>{v}</span>
                </div>
              ))}
            </div>
          ))}
        </div>
        <details className="deo-acc">
          <summary>Full ingredients, explained</summary>
          <div className="deo-acc__body">
            <ul className="deo-inci">
              {String(edu.inci.list)
                .replace(/\.\s*$/, '')
                .split(', ')
                .map((name: string) => (
                  <li key={name}>
                    <b>{name}</b>
                    {INCI_GLOSSES[name] ? (
                      <span> — {INCI_GLOSSES[name]}</span>
                    ) : null}
                  </li>
                ))}
            </ul>
            <p className="deo-inci__note">{edu.inci.note}</p>
          </div>
        </details>
        <details className="deo-acc">
          <summary>Shipping &amp; returns</summary>
          <div className="deo-acc__body">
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

      {/* (11 · routine ladder removed — David 2026-07-18) */}

      {/* ============ 12 · SAFETY NET ============ */}
      <section className="deo-sec">
        <Suspense fallback={null}>
          <Await resolve={deoExtras}>
            {(extras: DeoExtras) => {
              const d = extras?.discovery;
              const v = d?.variants?.nodes?.[0];
              if (!d || !v?.availableForSale) return null;
              return (
                <div className="deo-duo deo-safety">
                  <span className="eyebrow">
                    Can&rsquo;t commit to one scent?
                  </span>
                  <div className="deo-duo__card">
                    {d.featuredImage ? (
                      <img
                        src={d.featuredImage.url}
                        alt={d.featuredImage.altText ?? d.title}
                        loading="lazy"
                        width={64}
                        height={80}
                      />
                    ) : null}
                    <span className="deo-duo__copy">
                      <b>{d.title}</b>
                      <small>
                        {d.handle === '3-pack-discovery-pack'
                          ? 'All the scents — decide on your skin'
                          : 'Try the Samplers before you commit'}
                      </small>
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
        <h2 className="deo-faq-h">Deodorant FAQ</h2>
        <div className="deo-faqs">
          {[
            [
              'Switching from an antiperspirant?',
              'Give it a week or two. Coming off aluminum antiperspirants, your skin rebalances as the blocked ducts clear — the serum keeps it calm and moisturized while that happens.',
            ],
            [
              'Is it okay for sensitive skin?',
              'That’s who it was built for. No baking soda, no aluminum active — a pH-balanced, microbiome-first serum with coconut emollients that calm and soothe.',
            ],
            [
              'What if it’s not for me?',
              '30-day returns. If it’s not the right fit, send it back — no hoops.',
            ],
          ].map(([q, a]) => (
            <details className="deo-acc" key={q}>
              <summary>{q}</summary>
              <div className="deo-acc__body">
                <p>{a}</p>
              </div>
            </details>
          ))}
        </div>
        <p className="deo-signoff">
          FROM THE DIRTY MINDS
          <br />@ LAUREL BATH HOUSE
        </p>
      </section>

      {/* ============ STICKY ATC ============ */}
      <div className={`sticky-atc deo-sticky${stickyShown ? ' show' : ''}`}>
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
