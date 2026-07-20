/**
 * WashPdp — the lab notebook of the same house.
 * Body-wash PDP template: light paper ground, sans-dominant science,
 * serif italic reserved for scent moments. Approved section order (final):
 * buy box → proof band → craft/INCI → why special → formula → Clairscent →
 * cinema + scent → us vs them → reviews → ritual rail → safety net.
 *
 * All prices render from live Storefront data (<Money>). Subscription %s
 * come from live sellingPlan priceAdjustments — never hardcoded.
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
import {
  CATEGORY_EDUCATION,
  BRAND_EDUCATION,
} from '~/lib/category-education';
import {SCENT_HANDLE_ALIASES, SCENT_STORIES} from '~/lib/scent-stories';
import {WASH_CONFIG, WASH_SHARED} from '~/lib/wash-config';
import {FREE_SHIPPING_THRESHOLD} from '~/lib/home-config';

type MoneyV2 = {amount: string; currencyCode: any};

type WashExtras = {
  siblings: any[];
  pack: any | null;
  duo: any | null;
  discovery: any | null;
} | null;

/* Plain-English glosses layered under the verbatim INCI names (additive only). */
const INCI_GLOSSES: Record<string, string> = {
  'Water (Aqua)': 'the base of every honest wash',
  'Sodium C14-16 Olefin Sulfonate': 'the primary cleanser that builds the lather',
  'Cocamidopropyl Hydroxysultaine': 'coconut-derived foam booster',
  Niacinamide: 'vitamin B3 — refines and restores skin',
  'Lauryl Glucoside': 'ultra-mild sugar-and-coconut cleanser',
  Gluconolactone: 'the gentlest exfoliating acid (a PHA)',
  'Sodium Benzoate': 'food-grade preservative that keeps the bottle fresh',
  'Potassium Sorbate': 'food-grade preservative, nothing more',
  'Guar Hydroxypropyltrimonium Chloride': 'plant gum that makes the gel silky',
  Fragrance: 'the fine-fragrance blend — the scent moment',
  'Sodium Chloride': 'sea salt, to thicken the gel naturally',
  'Citric Acid': 'keeps the pH balanced for skin',
};

function planPct(plan: any): number {
  const v = plan?.priceAdjustments?.[0]?.adjustmentValue;
  return typeof v?.adjustmentPercentage === 'number' ? v.adjustmentPercentage : 0;
}

export function WashPdp({
  product,
  selectedVariant,
  story,
  recommendations,
  washExtras,
}: {
  product: any;
  selectedVariant: any;
  story: any | null;
  recommendations: Promise<any[]>;
  washExtras: Promise<WashExtras>;
}) {
  const edu = (CATEGORY_EDUCATION as any).bodyWash;
  const {clairscent} = BRAND_EDUCATION as any;
  const cfg = (WASH_CONFIG as Record<string, any>)[product.handle] ?? null;
  const rootData = useRouteLoaderData<RootLoader>('root');
  const publicStoreDomain = (rootData as any)?.publicStoreDomain;
  const {open: openAside} = useAside();

  /* ---- subscription (Seal Subscriptions preferred) ------------------- */
  const groups: any[] = product.sellingPlanGroups?.nodes ?? [];
  const group =
    groups.find((g: any) => g.appName === 'Seal Subscriptions') ??
    groups.find((g: any) => /soap[\s-]?scribe/i.test(g.name ?? '')) ??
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
  const activePlan =
    plans.find((p: any) => p.id === planId) ?? bestPlan ?? null;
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

  /* ---- gallery: media, video (if any) forced to slide 2 -------------- */
  const media = useMemo(() => {
    const nodes: any[] = product.media?.nodes ?? [];
    const images = nodes.filter((m: any) => m.__typename === 'MediaImage');
    const videos = nodes.filter((m: any) => m.__typename === 'Video');
    const out: any[] = [...images];
    if (videos.length) out.splice(1, 0, videos[0]);
    // Per-scent explore-page lifestyle shot as an extra slide (verified asset).
    if (cfg?.heroImage) {
      out.push({
        __typename: 'MediaImage',
        id: 'wash-framer-hero',
        image: {url: cfg.heroImage, altText: product.title},
      });
    }
    return out;
  }, [product.media, cfg, product.title]);

  /* ---- copy fragments ------------------------------------------------ */
  const sizeLabel =
    selectedVariant.title && selectedVariant.title !== 'Default Title'
      ? selectedVariant.title
      : null;
  const scentLine =
    (story?.worldMeta as any)?.marqueeLine ??
    story?.kicker ??
    (story ? story.heroChips.join(' · ') : null);
  const moodImage =
    (story?.worldMeta as any)?.inspoImages?.[0] ??
    (story?.worldMeta as any)?.interstitial?.img ??
    (story?.worldMeta as any)?.closerImage ??
    (story?.worldMeta as any)?.heroBackground ??
    null;

  const atc = (compact = false) =>
    !selectedVariant.availableForSale ? (
      <NotifyMe variantId={selectedVariant.id} />
    ) : (
    <CartForm route="/cart" inputs={{lines}} action={CartForm.ACTIONS.LinesAdd}>
      {(fetcher: FetcherWithComponents<any>) => (
        <button
          type="submit"
          className={`btn btn--ink wash-atc${compact ? ' wash-atc--compact' : ''}`}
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
                <span className="wash-atc__price">
                  <Money as="span" data={displayPrice} />
                  {subOn && selectedVariant.price ? (
                    <s>
                      <Money as="span" data={selectedVariant.price} />
                    </s>
                  ) : null}
                  {/* One-time on sale → struck compare-at (David notes 8/16). */}
                  {!subOn &&
                  selectedVariant.compareAtPrice &&
                  parseFloat(selectedVariant.compareAtPrice.amount) >
                    parseFloat(selectedVariant.price?.amount ?? '0') ? (
                    <s>
                      <Money as="span" data={selectedVariant.compareAtPrice} />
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
    <div className="wash">
      {/* ============ 1 · BUY BOX ============ */}
      <section className="wash-buy" ref={buyRef}>
        {media.length ? (
          <div className="wash-gallery" aria-label="Product media">
            {media.map((m: any, i: number) =>
              m.__typename === 'Video' ? (
                <video
                  key={m.id ?? i}
                  className="wash-gallery__slide"
                  src={m.sources?.[0]?.url}
                  poster={m.previewImage?.url}
                  muted
                  loop
                  playsInline
                  autoPlay
                  aria-label="Product video"
                />
              ) : m.image ? (
                <div className="wash-gallery__slide" key={m.id ?? i}>
                  {m.id === 'wash-framer-hero' ? (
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

        <h1 className="wash-title">
          <em>{cfg?.displayTitle ?? story?.title ?? product.title}</em>
        </h1>
        <div className="wash-kind">
          HYBRID SKINCARE BODY WASH{sizeLabel ? ` · ${sizeLabel}` : ''}
          {cfg?.qualifier ? ` · ${cfg.qualifier}` : ''}
        </div>
        <div className="wash-stars">
          <KlaviyoStars productId={product.id} />
        </div>
        {story ? (
          <div className="wash-chips">
            {story.heroChips.map((c: string) => (
              <span className="wash-chip" key={c}>
                {c}
              </span>
            ))}
          </div>
        ) : null}
        {cfg?.introLine ? (
          <p className="wash-intro">{cfg.introLine}</p>
        ) : null}

        {/* scent swatch row — the other live body washes */}
        <Suspense fallback={null}>
          <Await resolve={washExtras}>
            {(extras: WashExtras) => {
              const sibs = (extras?.siblings ?? []).filter(
                (s: any) => s?.variants?.nodes?.[0]?.availableForSale,
              );
              if (sibs.length < 2) return null;
              return (
                <nav className="wash-swatches" aria-label="Body wash scents">
                  {sibs.map((s: any) => {
                    const alias = (SCENT_HANDLE_ALIASES as any)[s.handle];
                    const t =
                      (SCENT_STORIES as any)[alias]?.title ?? s.title;
                    const current = s.handle === product.handle;
                    const swatchSrc =
                      (WASH_CONFIG as Record<string, any>)[s.handle]
                        ?.swatchImage ?? s.featuredImage?.url;
                    return (
                      <Link
                        key={s.handle}
                        to={`/products/${s.handle}`}
                        prefetch="intent"
                        className={`wash-swatch${current ? ' wash-swatch--on' : ''}`}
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
                          <span className="wash-swatch__blank" />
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

        {/* pack-savings line — only when the pack SKU resolves & is live */}
        <Suspense fallback={null}>
          <Await resolve={washExtras}>
            {(extras: WashExtras) => {
              const pack = extras?.pack;
              const v = pack?.variants?.nodes?.[0];
              if (!pack || !v?.availableForSale)
                return (
                  <Link
                    className="wash-packline"
                    to={`/bundles?add=${product.handle}`}
                    prefetch="intent"
                  >
                    ↳ Bundle &amp; save up to 40%
                  </Link>
                );
              const m = /(\d+)[\s-]*pack/i.exec(pack.title ?? '');
              const packName = m ? `${m[1]}-pack` : 'multi-pack';
              const shipsFree =
                parseFloat(v.price?.amount ?? '0') >= FREE_SHIPPING_THRESHOLD;
              return (
                <Link
                  className="wash-packline"
                  to={`/products/${pack.handle}`}
                  prefetch="intent"
                >
                  ↳ Save with the {packName}
                  {shipsFree ? ' — ships free' : ''}
                </Link>
              );
            }}
          </Await>
        </Suspense>

        {/* purchase option radio cards — only when a live plan exists */}
        {plans.length ? (
          <div
            className="wash-options"
            role="radiogroup"
            aria-label="Purchase options"
          >
            <label
              className={`wash-option${subOn ? ' wash-option--on' : ''}`}
            >
              <input
                type="radio"
                name="wash-purchase"
                checked={subOn}
                onChange={() => setMode('sub')}
              />
              <span className="wash-option__head">
                <b>Subscribe &amp; Save {activePct || bestPct}%</b>
                {subPrice ? (
                  <span className="wash-option__price">
                    <Money as="span" data={subPrice} />
                    {selectedVariant.price ? (
                      <s>
                        <Money as="span" data={selectedVariant.price} />
                      </s>
                    ) : null}
                  </span>
                ) : null}
              </span>
              {subOn ? (
                <span className="wash-option__body">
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
                    Minimum of 2 deliveries required, then skip, pause, or
                    cancel anytime.
                  </small>
                </span>
              ) : null}
            </label>
            <label
              className={`wash-option${!subOn ? ' wash-option--on' : ''}`}
            >
              <input
                type="radio"
                name="wash-purchase"
                checked={!subOn}
                onChange={() => setMode('one')}
              />
              <span className="wash-option__head">
                <b>One-time purchase</b>
                {selectedVariant.price ? (
                  <span className="wash-option__price">
                    <Money as="span" data={selectedVariant.price} />
                    {/* On sale → struck compare-at (David note 7). */}
                    {selectedVariant.compareAtPrice &&
                    parseFloat(selectedVariant.compareAtPrice.amount) >
                      parseFloat(selectedVariant.price?.amount ?? '0') ? (
                      <s>
                        <Money
                          as="span"
                          data={selectedVariant.compareAtPrice}
                        />
                      </s>
                    ) : null}
                  </span>
                ) : null}
              </span>
            </label>
          </div>
        ) : (
          <div className="wash-plainprice">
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
        <p className="wash-micro">
          {subOn
            ? 'Cancel anytime, no login maze · Free 30-day returns'
            : 'Free 30-day returns — return it if it’s not the right fit'}
        </p>
        <ul className="wash-trust">
          <li>Free ship ${FREE_SHIPPING_THRESHOLD}+</li>
          <li>Coconut-derived clean</li>
          <li>Made in Los Angeles</li>
        </ul>

        {/* complete the scent — same-scent EDP duo */}
        <Suspense fallback={null}>
          <Await resolve={washExtras}>
            {(extras: WashExtras) => {
              const duo = extras?.duo;
              const v = duo?.variants?.nodes?.[0];
              if (!duo || !v?.availableForSale) return null;
              return (
                <div className="wash-duo">
                  <span className="eyebrow">Complete the scent</span>
                  <div className="wash-duo__card">
                    {duo.featuredImage ? (
                      <img
                        src={duo.featuredImage.url}
                        alt={duo.featuredImage.altText ?? duo.title}
                        loading="lazy"
                        width={64}
                        height={80}
                      />
                    ) : null}
                    <span className="wash-duo__copy">
                      <b>{duo.title}</b>
                      <small>The same scent, worn as eau de parfum</small>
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

      {/* ============ 2 · PROOF BAND ============ */}
      {edu.dermStats ? (
        <Reveal as="section" className="wash-proof grain">
          <span className="eyebrow">{edu.dermStats.heading}</span>
          <div className="wash-proof__row">
            {edu.dermStats.stats.map((s: any) => (
              <div className="wash-stat" key={s.stat}>
                <CountUp value={s.stat} />
                <span>{s.body}</span>
              </div>
            ))}
          </div>
          <p className="wash-proof__foot">Over 40,000+ bottles sold</p>
        </Reveal>
      ) : null}

      {/* ============ 3 · CRAFT / SEALS + INCI ============ */}
      <Reveal as="section" className="wash-sec">
        <span className="eyebrow">
          Twelve ingredients. That&rsquo;s the whole list.
        </span>
        <div className="wash-seals" aria-label="Standards">
          {[
            ['Clairscent', 'Inside', true],
            ['EWG', 'Verified', false],
            ['Yuka', 'Rated', false],
            ['Vegan', 'Cruelty-Free', false],
            ['Made in', 'Los Angeles', false],
            ['Derm', 'Tested', false],
          ].map(([a, b, gold]) => (
            <span
              className={`wash-seal${gold ? ' wash-seal--gold' : ''}`}
              key={`${a}-${b}`}
            >
              <b>{a as string}</b>
              <small>{b as string}</small>
            </span>
          ))}
        </div>
        <details className="wash-acc">
          <summary>Every ingredient, explained</summary>
          <div className="wash-acc__body">
            <ul className="wash-inci">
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
            <p className="wash-inci__note">{edu.inci.note}</p>
          </div>
        </details>
        {edu.howTo ? (
          <details className="wash-acc">
            <summary>{edu.howTo.heading}</summary>
            <div className="wash-acc__body">
              <ol className="wash-steps">
                {edu.howTo.steps.map((s: any, i: number) => (
                  <li key={s.name}>
                    <b>
                      {i + 1}. {s.name}
                    </b>
                    <p>{s.body}</p>
                  </li>
                ))}
              </ol>
            </div>
          </details>
        ) : null}
        <details className="wash-acc">
          <summary>Shipping &amp; returns</summary>
          <div className="wash-acc__body">
            <p>
              Free US shipping over ${FREE_SHIPPING_THRESHOLD}. 30-day returns —
              return it if it&rsquo;s not the right fit. Hand-filled in Los
              Angeles and shipped fast from the house.
            </p>
          </div>
        </details>
      </Reveal>

      {/* ============ 4 · WHY SPECIAL (verbatim explore copy) ============ */}
      <Reveal as="section" className="wash-sec">
        <span className="eyebrow">{edu.whySpecial.heading}</span>
        <div className="wash-ledger">
          {edu.whySpecial.tiles.map((t: any) => (
            <div className="wash-row" key={t.title}>
              <b>{t.title}</b>
              <span>{t.body}</span>
            </div>
          ))}
        </div>
        {/* "Can't pick a scent?" upsell — moved up here from the bottom
            safety net per David 2026-07-19 ("Add the upsale here"); copy
            his, verbatim. Discovery = Body Wash Discovery Set (live). */}
        <Suspense fallback={null}>
          <Await resolve={washExtras}>
            {(extras: WashExtras) => {
              const d = extras?.discovery;
              const v = d?.variants?.nodes?.[0];
              if (!d || !v?.availableForSale) return null;
              return (
                <div className="wash-duo wash-safety">
                  <span className="eyebrow">Can&rsquo;t pick a scent?</span>
                  <div className="wash-duo__card">
                    {d.featuredImage ? (
                      <img
                        src={d.featuredImage.url}
                        alt={d.featuredImage.altText ?? d.title}
                        loading="lazy"
                        width={64}
                        height={80}
                      />
                    ) : null}
                    <span className="wash-duo__copy">
                      <b>{d.title}</b>
                      <small>
                        Try the bodywash discovery set with 2 of our most
                        popular scents.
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
      </Reveal>

      {/* ============ 5 · ENTER A SMARTER LATHER — pour panel ============ */}
      <Reveal as="section" className="wash-pour grain">
        <span className="eyebrow">{edu.diagram.kicker}</span>
        <h2 className="wash-h2 wash-pour__h">Enter A Smarter Lather</h2>
        <div className="wash-pour__badges">
          {edu.diagram.badges.map((b: string) => (
            <span key={b}>{b}</span>
          ))}
        </div>
        <div className="wash-pour__stage">
          <img
            className="wash-pour__stream"
            src={WASH_SHARED.pourImage}
            alt=""
            aria-hidden="true"
            width={708}
            height={1270}
            loading="lazy"
          />
          <div className="wash-pour__callouts">
            {[
              ['PH Balancers', 'Keep a healthy skin barrier.'],
              // "Sodium OS" renders as Coconut Cleansers (locked rule) —
              // verbatim benefit line preserved.
              ['Coconut Cleansers', 'Deep hydration that mirrors the skin’s own moisture system.'],
              ['Fatty Acid Water', 'Coconut-derived hydration that soothes skin.'],
              ['Multi-Oil Complex', 'Silky blend that wraps skin in deep moisture.'],
              ['Niacinamide', 'To refine, restore, and reveal smoother skin with every wash.'],
              ['Gluconolactone (PHA)', 'The gentlest exfoliating acid.'],
            ].map(([t, b], i: number) => (
              <Reveal
                as="div"
                key={t}
                className={`wash-pour__co wash-pour__co--${i % 2 ? 'r' : 'l'}`}
              >
                <b>{t}</b>
                <span>{b}</span>
              </Reveal>
            ))}
          </div>
        </div>
      </Reveal>

      {/* ============ 5b · HYBRID CALLOUT ============ */}
      <Reveal as="section" className="wash-sec wash-hybrid">
        <h2 className="wash-h2">
          Laurel Bath House&rsquo;s Revolutionary{' '}
          <em className="wash-hybrid__u">Hybrid</em> Body Wash.
        </h2>
        <div className="wash-hybrid__card">
          <span className="wash-hybrid__pill">
            Designed and engineered to ensure the very best clean.
          </span>
          {[
            ['💧', 'Skincare-Infused Formula', 'for healthier skin'],
            ['⚖️', 'PH-Balanced Cleansing', 'no harsh stripping'],
            ['🤌', 'Clean, Natural Ingredients', 'ethical & locally made'],
            ['♻️', 'Sophisticated scent experiences', 'with a fun, irreverent personality'],
            ['⚡', 'Premium Quality', 'for an accessible price'],
          ].map(([icon, t, b]) => (
            <div className="wash-hybrid__row" key={t}>
              <span className="wash-hybrid__icon" aria-hidden="true">
                {icon}
              </span>
              <span>
                <b>{t}</b>
                <small>{b}</small>
              </span>
            </div>
          ))}
        </div>
      </Reveal>

      {/* ============ 6 · CLAIRSCENT ============ */}
      <Reveal as="section" className="wash-dark grain">
        <span className="eyebrow">Proprietary technology</span>
        <h2 className="wash-h2 wash-h2--dark">
          <em>Meet Clairscent.</em>
        </h2>
        <p className="wash-dark__body">{clairscent.body}</p>
        <p className="wash-dark__line">
          The same technology that powers our deodorant.
        </p>
        {(WASH_SHARED.clairscentGif || clairscent.gif) ? (
          <img
            className="wash-dark__gif"
            src={WASH_SHARED.clairscentGif || clairscent.gif}
            alt="Clairscent bio-based odor eating technology"
            width={1500}
            height={1125}
            loading="lazy"
          />
        ) : null}
      </Reveal>

      {/* ============ 7 · CINEMA + SCENT ============ */}
      {story ? (
        <>
          <Reveal as="section" className="wash-cinema grain">
            {moodImage ? (
              <img src={moodImage} alt="" aria-hidden="true" loading="lazy" />
            ) : null}
            <span className="wash-cinema__scrim" aria-hidden="true" />
            {scentLine ? (
              <p className="wash-cinema__line">
                <em>{scentLine}</em>
              </p>
            ) : null}
            {/* Scent notes under the line — David 2026-07-19 (note 12). */}
            {story ? (
              <p className="wash-cinema__notes">
                {[story.notes.top, story.notes.heart, story.notes.base].join(
                  ' · ',
                )}
              </p>
            ) : null}
          </Reveal>
          <section className="wash-sec">
            <details className="wash-acc wash-acc--scent">
              <summary>The Scent</summary>
              <div className="wash-acc__body">
                {(story.story as string[]).map((p: string) => (
                  <p key={p.slice(0, 32)}>{p}</p>
                ))}
                <div className="wash-notes">
                  {(
                    [
                      ['Top', story.notes.top],
                      ['Heart', story.notes.heart],
                      ['Base', story.notes.base],
                    ] as const
                  ).map(([label, note]) => (
                    <div className="wash-row" key={label}>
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

      {/* ============ 8 · US VS THEM — hills backdrop + stamped table ============ */}
      <Reveal as="section" className="wash-vs grain">
        <img
          className="wash-vs__bg"
          src={WASH_SHARED.vsImage}
          alt=""
          aria-hidden="true"
          loading="lazy"
        />
        <span className="wash-vs__scrim" aria-hidden="true" />
        <div className="wash-vs__inner">
          <h2 className="wash-h2 wash-vs__h">
            {edu.comparison.heading} <em>{edu.comparison.sub}</em>
          </h2>
          <div className="wash-vs__table">
            <div className="wash-vs__col">
              <b className="wash-vs__head">Traditional Body Wash</b>
              <ul>
                {edu.comparison.theirs.map((x: string) => (
                  <li key={x}>
                    <span className="wash-vs__x" aria-hidden="true">
                      ✕
                    </span>
                    {x}
                  </li>
                ))}
              </ul>
            </div>
            <div className="wash-vs__col wash-vs__col--ours">
              <b className="wash-vs__head wash-vs__head--serif">
                [ Laurel Bath House ]
              </b>
              <ul>
                {edu.comparison.ours.map((x: string) => (
                  <li key={x}>
                    <span className="wash-vs__c" aria-hidden="true">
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

      {/* ============ 9 · REVIEWS ============ */}
      <KlaviyoProductReviews productId={product.id} />

      {/* ============ 10 · COMPLETE THE RITUAL ============ */}
      <Suspense fallback={null}>
        <Await resolve={recommendations}>
          {(recs: any[]) => {
            const valid = (recs ?? []).filter(
              (r: any) =>
                r?.variants?.nodes?.[0]?.availableForSale &&
                r.handle !== product.handle,
            );
            if (!valid.length) return null;
            return (
              <section className="wash-sec">
                <span className="eyebrow">Complete the ritual</span>
                <div className="wash-rail">
                  {valid.slice(0, 4).map((r: any) => {
                    const v = r.variants.nodes[0];
                    return (
                      <div className="wash-rail__card" key={r.id}>
                        <Link to={`/products/${r.handle}`} prefetch="intent">
                          {r.featuredImage ? (
                            <img
                              src={r.featuredImage.url}
                              alt={r.featuredImage.altText ?? r.title}
                              loading="lazy"
                            />
                          ) : null}
                          <b>{r.title}</b>
                        </Link>
                        <QuickAdd
                          variantId={v.id}
                          available={v.availableForSale}
                          small
                          price={v.price}
                          compareAt={v.compareAtPrice}
                        />
                      </div>
                    );
                  })}
                </div>
              </section>
            );
          }}
        </Await>
      </Suspense>

      {/* ============ 11 · SAFETY NET ============ */}
      <section className="wash-sec">
        {edu.faqs ? (
          <>
          <h2 className="wash-faq-h">Body Wash FAQ</h2>
          <div className="wash-faqs">
            {edu.faqs.map((f: any) => (
              <details className="wash-acc" key={f.q}>
                <summary>{f.q}</summary>
                <div className="wash-acc__body">
                  <p>{f.a}</p>
                </div>
              </details>
            ))}
          </div>
          </>
        ) : null}
      </section>

      {/* ============ STICKY ATC ============ */}
      <div className={`sticky-atc wash-sticky${stickyShown ? ' show' : ''}`}>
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
          <span className="p__name">{story?.title ?? product.title}</span>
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

/**
 * Count-up stat (David 2026-07-18): SSR renders the final value; on first
 * scroll into view the numeric part counts up over ~900ms (ease-out cubic).
 * Prefix/suffix ("%", "★", "4.9") preserved; reduced-motion stays static.
 */
function CountUp({value}: {value: string}) {
  const ref = useRef<HTMLElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const m = /^([^\d]*)([\d.]+)(.*)$/.exec(value);
    if (!m) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const [, pre, numStr, suf] = m;
    const target = parseFloat(numStr);
    const decimals = numStr.includes('.') ? numStr.split('.')[1].length : 0;
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        // Root cause (David 2026-07-19 "add animation"): during initial load,
        // pre-image layout puts the proof band inside the viewport for a
        // moment, the observer fires, and the count-up finishes before the
        // user ever scrolls there. Ignore intersections in the settle window.
        if (performance.now() < 1800) return;
        io.disconnect();
        setTimeout(() => {
          const t0 = performance.now();
          const dur = 1100;
          const step = (t: number) => {
            const p = Math.min(1, (t - t0) / dur);
            const eased = 1 - Math.pow(1 - p, 3);
            el.textContent = `${pre}${(target * eased).toFixed(decimals)}${suf}`;
            if (p < 1) requestAnimationFrame(step);
          };
          el.textContent = `${pre}${(0).toFixed(decimals)}${suf}`;
          requestAnimationFrame(step);
        }, 300);
      },
      {threshold: 0.4},
    );
    io.observe(el);
    return () => io.disconnect();
  }, [value]);
  return <b ref={ref}>{value}</b>;
}
