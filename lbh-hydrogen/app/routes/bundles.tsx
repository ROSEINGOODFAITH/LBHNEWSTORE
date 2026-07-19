/**
 * /bundles — the folder system (BUILD-3, wireframe-approved).
 *
 * Doron-Supply-inspired "folder" metaphor: curated kraft folders (live pack
 * SKUs from the channel) + a mix & match builder wired to REAL Shopify
 * tiered DISCOUNT CODES (BUNDLE15 @ 2–3 / BUNDLE25 @ 4–5 / BUNDLE40 @ 6+ —
 * min-quantity-gated, combinability-verified in admin; the old automatic
 * discounts are deactivated so ONLY this builder flow earns the tiers).
 * "Checkout folder" posts to this route's action, which adds all tray lines
 * AND applies the earned tier's code server-side in one round trip.
 * Tier constants live in app/lib/bundle-config.js and mirror those codes;
 * every computed saving is an estimate until the code is applied. No
 * hardcoded prices — all money renders live via <Money>. Sold-out items
 * never render.
 *
 * Deep links: /bundles?add=handle1,handle2 pre-fills the folder tray
 * (client-side, after hydration — SSR renders with an empty tray).
 */
import {useEffect, useMemo, useRef, useState} from 'react';
import {
  Link,
  data,
  useFetcher,
  useLoaderData,
  useSearchParams,
  type HeadersFunction,
} from 'react-router';
import {Money} from '@shopify/hydrogen';
import type {Route} from './+types/bundles';
import {useAside} from '~/components/Aside';
import {
  BUNDLE_TIERS,
  CURATED_BUNDLE_HANDLES,
  tierForCount,
  nextTierForCount,
} from '~/lib/bundle-config';
import {productCategory} from '~/lib/category-education';

export const meta: Route.MetaFunction = () => [
  {title: 'Bundle & Save | Laurel Bath House'},
  {
    name: 'description',
    content:
      'Choose a curated folder or build your own — the more you add, the deeper the discount, applied to your folder at checkout.',
  },
];

const PRODUCT_CARD_FRAGMENT = `#graphql
  fragment BundleCard on Product {
    id
    handle
    title
    productType
    description
    featuredImage { url altText width height }
    images(first: 3) { nodes { url altText width height } }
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

const BUNDLES_QUERY = `#graphql
  ${PRODUCT_CARD_FRAGMENT}
  query BundlesPage(
    ${CURATED_BUNDLE_HANDLES.map((_, i) => `$h${i}: String!`).join('\n    ')}
    $country: CountryCode
    $language: LanguageCode
  ) @inContext(country: $country, language: $language) {
    ${CURATED_BUNDLE_HANDLES.map(
      (_, i) => `c${i}: product(handle: $h${i}) { ...BundleCard }`,
    ).join('\n    ')}
    grid: products(first: 50, sortKey: BEST_SELLING) {
      nodes { ...BundleCard }
    }
  }
`;

type BundleProduct = {
  id: string;
  handle: string;
  title: string;
  productType?: string | null;
  description?: string | null;
  featuredImage?: {url: string; altText?: string | null} | null;
  images?: {nodes: Array<{url: string; altText?: string | null}>} | null;
  variants: {
    nodes: Array<{
      id: string;
      availableForSale: boolean;
      price: {amount: string; currencyCode: any};
      compareAtPrice?: {amount: string; currencyCode: any} | null;
    }>;
  };
};

const TABS = [
  {num: '01', key: 'all', label: 'All'},
  {num: '02', key: 'fragrance', label: 'Fragrance'},
  {num: '03', key: 'bodyWash', label: 'Body Wash'},
  {num: '04', key: 'deodorant', label: 'Deodorant'},
  {num: '05', key: 'bodyCream', label: 'Body Cream'},
  {num: '06', key: 'samplers', label: 'Samplers'},
] as const;

function isSampler(p: BundleProduct) {
  return (
    p.handle.includes('discovery') || /sampler/i.test(p.title ?? '')
  );
}

function gridCategory(p: BundleProduct): string {
  if (isSampler(p)) return 'samplers';
  return productCategory(p.handle, p.productType) as string;
}

const CATEGORY_LABEL: Record<string, string> = {
  fragrance: 'Fragrance',
  bodyWash: 'Body Wash',
  deodorant: 'Deodorant',
  bodyCream: 'Body Cream',
  samplers: 'Samplers',
};

export const headers: HeadersFunction = ({actionHeaders}) => actionHeaders;

/**
 * "Checkout folder" action — adds every tray line to the cart, then applies
 * the earned tier's discount code (BUNDLE15/25/40) server-side in one POST.
 * Codes are min-quantity-gated in Shopify, so a stale/wrong code simply
 * yields $0 off rather than an invalid cart.
 */
export async function action({request, context}: Route.ActionArgs) {
  const {cart} = context;
  const formData = await request.formData();

  let lines: Array<{merchandiseId: string; quantity: number}> = [];
  try {
    lines = JSON.parse(
      String(formData.get('lines') ?? '[]'),
    ) as typeof lines;
  } catch {
    lines = [];
  }
  if (!lines.length) {
    return data(
      {cart: null, errors: [{message: 'Empty folder'}], appliedCode: null},
      {status: 400},
    );
  }

  const result = await cart.addLines(lines);

  const code = String(formData.get('code') ?? '');
  const validCodes = new Set(BUNDLE_TIERS.map((t) => t.code));
  let finalResult = result;
  if (code && validCodes.has(code)) {
    finalResult = await cart.updateDiscountCodes([code]);
  }

  const cartId = finalResult?.cart?.id ?? result?.cart?.id;
  const respHeaders = cartId ? cart.setCartId(cartId) : new Headers();

  return data(
    {
      cart: finalResult?.cart ?? result?.cart,
      errors: finalResult?.errors ?? result?.errors,
      appliedCode: code || null,
      analytics: {cartId},
    },
    {headers: respHeaders},
  );
}

export async function loader({context, request}: Route.LoaderArgs) {
  const {storefront} = context;
  const variables: Record<string, string> = {};
  CURATED_BUNDLE_HANDLES.forEach((h, i) => (variables[`h${i}`] = h));
  const data: any = await storefront.query(BUNDLES_QUERY, {variables});

  const live = (p: BundleProduct | null | undefined) =>
    p && p.variants?.nodes?.[0]?.availableForSale ? p : null;

  // Curated folders — only handles that resolve AND are available for sale.
  const seen = new Set<string>();
  const folders: BundleProduct[] = [];
  CURATED_BUNDLE_HANDLES.forEach((_, i) => {
    const p = live(data[`c${i}`]);
    if (p && !seen.has(p.handle)) {
      seen.add(p.handle);
      folders.push(p);
    }
  });

  // Builder grid — live products, minus multi-pack/bundle SKUs (samplers stay,
  // they have their own tab), minus anything uncategorized.
  const packHandles = new Set(CURATED_BUNDLE_HANDLES);
  const grid: BundleProduct[] = (data.grid?.nodes ?? [])
    .map(live)
    .filter(Boolean)
    .filter((p: BundleProduct) => !packHandles.has(p.handle) || isSampler(p))
    .filter((p: BundleProduct) => gridCategory(p) !== 'other');

  // ?add=handle1,handle2 deep-link → resolve to grid/folder products.
  const url = new URL(request.url);
  const addParam = url.searchParams.get('add') ?? '';
  const wanted = addParam.split(',').map((s) => s.trim()).filter(Boolean);
  const pool = [...grid, ...folders];
  const preAdd = wanted
    .map((h) => pool.find((p) => p.handle === h))
    .filter(Boolean) as BundleProduct[];

  return {folders, grid, preAdd};
}

/* ---------- tray state helpers ---------- */

type TrayItem = {
  handle: string;
  title: string;
  image?: string;
  variantId: string;
  amount: number;
  currencyCode: string;
};

function toTrayItem(p: BundleProduct): TrayItem | null {
  const v = p.variants?.nodes?.[0];
  if (!v?.availableForSale) return null;
  return {
    handle: p.handle,
    title: p.title,
    image: p.featuredImage?.url,
    variantId: v.id,
    amount: parseFloat(v.price.amount),
    currencyCode: v.price.currencyCode,
  };
}

function money(amount: number, currencyCode: string) {
  return {amount: amount.toFixed(2), currencyCode} as any;
}

const packCount = (title: string, handle: string) => {
  const m = /(\d+)[\s-]*pack/i.exec(`${title} ${handle}`);
  return m ? parseInt(m[1], 10) : null;
};

const firstSentence = (s?: string | null) => {
  if (!s) return null;
  const t = s.trim().split(/(?<=[.!?])\s/)[0] ?? '';
  return t.length > 140 ? `${t.slice(0, 137)}…` : t || null;
};

/* ---------- page ---------- */

export default function BundlesPage() {
  const {folders, grid, preAdd} = useLoaderData<typeof loader>();
  const {open: openAside} = useAside();
  const [tab, setTab] = useState<(typeof TABS)[number]['key']>('all');
  const [tray, setTray] = useState<TrayItem[]>([]);
  // Curated folders carousel (David 2026-07-18): max 4, swipe + dots.
  const folderTrackRef = useRef<HTMLDivElement>(null);
  const [folderPage, setFolderPage] = useState(0);
  const [searchParams] = useSearchParams();
  const checkoutFetcher = useFetcher<typeof action>();

  // Open the cart aside once the folder (lines + tier code) has been added.
  const wasSubmitting = useRef(false);
  useEffect(() => {
    if (checkoutFetcher.state !== 'idle') {
      wasSubmitting.current = true;
      return;
    }
    if (wasSubmitting.current && checkoutFetcher.data?.cart) {
      wasSubmitting.current = false;
      openAside('cart');
    }
  }, [checkoutFetcher.state, checkoutFetcher.data, openAside]);

  // Deep-link pre-fill — after hydration only (SSR tray stays empty).
  useEffect(() => {
    if (!preAdd.length) return;
    setTray((cur) => {
      if (cur.length) return cur;
      return preAdd
        .map(toTrayItem)
        .filter(Boolean) as TrayItem[];
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchParams.get('add')]);

  const toggle = (p: BundleProduct) => {
    const item = toTrayItem(p);
    if (!item) return;
    setTray((cur) =>
      cur.some((t) => t.handle === item.handle)
        ? cur.filter((t) => t.handle !== item.handle)
        : [...cur, item],
    );
  };

  const count = tray.length;
  const tier = tierForCount(count);
  const next = nextTierForCount(count);
  const currencyCode = tray[0]?.currencyCode ?? 'USD';
  const subtotal = tray.reduce((s, t) => s + t.amount, 0);
  const savings = tier ? subtotal * tier.pct : 0;
  const lines = tray.map((t) => ({merchandiseId: t.variantId, quantity: 1}));

  const visible = useMemo(
    () =>
      tab === 'all'
        ? grid
        : grid.filter((p: BundleProduct) => gridCategory(p) === tab),
    [grid, tab],
  );

  return (
    <div className="bnd">
      {/* ============ HERO ============ */}
      <header className="bnd-hero grain">
        <span className="eyebrow">Save up to 40%</span>
        <h1 className="bnd-hero__title">
          Bundle &amp; <em>Save.</em>
        </h1>
        <p className="bnd-hero__sub">
          More in your ritual, less out of your wallet. Choose a curated folder
          — or build your own.
        </p>
        <div className="bnd-hero__chips" aria-hidden="true">
          <span>[ bundle &amp; save ]</span>
          <span>[ same scent ]</span>
          <span>[ less $$ ]</span>
        </div>
      </header>

      {/* ============ CURATED FOLDERS ============ */}
      {folders.length ? (
        <section className="bnd-sec" aria-labelledby="bnd-folders-h">
          <span className="eyebrow">The filing cabinet</span>
          <h2 id="bnd-folders-h" className="bnd-h2">
            Curated <em>folders.</em>
          </h2>
          <div
            className="bnd-folders"
            ref={folderTrackRef}
            onScroll={() => {
              const el = folderTrackRef.current;
              if (!el || !el.children.length) return;
              const w =
                (el.children[0] as HTMLElement).offsetWidth +
                parseFloat(getComputedStyle(el).columnGap || '0');
              const i = Math.round(el.scrollLeft / (w || 1));
              if (i !== folderPage) setFolderPage(i);
            }}
          >
            {folders.slice(0, 4).map((p: BundleProduct) => {
              const v = p.variants.nodes[0];
              const price = parseFloat(v.price.amount);
              const compare = v.compareAtPrice
                ? parseFloat(v.compareAtPrice.amount)
                : 0;
              const saveAmt = compare > price ? compare - price : 0;
              const n = packCount(p.title, p.handle);
              const contents = firstSentence(p.description);
              const thumbs = p.images?.nodes?.length
                ? p.images.nodes
                : p.featuredImage
                  ? [p.featuredImage]
                  : [];
              return (
                <article className="bnd-folder" key={p.handle}>
                  <span className="bnd-folder__tab" aria-hidden="true" />
                  <div className="bnd-folder__body">
                    <div className="bnd-folder__head">
                      <h3 className="bnd-folder__name">{p.title}</h3>
                      {saveAmt > 0 ? (
                        <span className="bnd-folder__save">
                          Save <Money data={money(saveAmt, v.price.currencyCode)} withoutTrailingZeros />
                        </span>
                      ) : null}
                    </div>
                    {contents ? (
                      <p className="bnd-folder__contents">{contents}</p>
                    ) : null}
                    {thumbs.length ? (
                      <div className="bnd-folder__thumbs">
                        {thumbs.slice(0, 3).map((img, i) => (
                          <img
                            key={i}
                            src={img.url}
                            alt={img.altText ?? p.title}
                            loading="lazy"
                            width={72}
                            height={90}
                          />
                        ))}
                      </div>
                    ) : null}
                    <div className="bnd-folder__price">
                      <span className="price-inline">
                        <Money data={v.price} />
                        {compare > price ? (
                          <s>
                            <Money data={v.compareAtPrice!} />
                          </s>
                        ) : null}
                      </span>
                      {n && n > 1 ? (
                        <small className="bnd-folder__per">
                          <Money
                            data={money(price / n, v.price.currencyCode)}
                          />{' '}
                          each · {n} units
                        </small>
                      ) : null}
                    </div>
                    <Link
                      className="bnd-folder__cta"
                      to={`/products/${p.handle}`}
                      prefetch="intent"
                    >
                      Open folder →
                    </Link>
                  </div>
                </article>
              );
            })}
          </div>
          {folders.length > 1 ? (
            <div className="bnd-folders__dots" aria-label="Bundle folders">
              {folders.slice(0, 4).map((p: BundleProduct, i: number) => (
                <button
                  key={p.handle}
                  type="button"
                  className={`bnd-folders__dot${i === folderPage ? ' on' : ''}`}
                  aria-label={`Folder ${i + 1} of ${Math.min(folders.length, 4)}`}
                  aria-current={i === folderPage}
                  onClick={() => {
                    const el = folderTrackRef.current;
                    if (!el || !el.children.length) return;
                    const w =
                      (el.children[0] as HTMLElement).offsetWidth +
                      parseFloat(getComputedStyle(el).columnGap || '0');
                    el.scrollTo({left: i * w, behavior: 'smooth'});
                  }}
                />
              ))}
            </div>
          ) : null}
        </section>
      ) : null}

      {/* ============ MIX & MATCH ============ */}
      <section className="bnd-sec bnd-build" aria-labelledby="bnd-build-h">
        <span className="eyebrow">Mix &amp; match</span>
        <h2 id="bnd-build-h" className="bnd-h2">
          Build your <em>own.</em>
        </h2>
        <p className="bnd-build__sub">
          Pick 2 or more. The more you add, the deeper the discount — we apply
          your bundle code when you check out the folder.
        </p>

        <div className="bnd-tiers" role="list" aria-label="Discount tiers">
          {BUNDLE_TIERS.map((t) => (
            <span
              role="listitem"
              key={t.label}
              className={`bnd-tier${tier?.label === t.label ? ' bnd-tier--on' : ''}`}
            >
              <b>{t.label}</b> — {t.range}
            </span>
          ))}
        </div>

        <div className="bnd-tabs" role="tablist" aria-label="Filter products">
          {TABS.map((t) => (
            <button
              key={t.key}
              role="tab"
              aria-selected={tab === t.key}
              className={`bnd-tab reset${tab === t.key ? ' bnd-tab--on' : ''}`}
              onClick={() => setTab(t.key)}
            >
              <small>{t.num}</small> {t.label}
            </button>
          ))}
        </div>

        <div className="bnd-grid">
          {visible.map((p: BundleProduct) => {
            const v = p.variants.nodes[0];
            const inTray = tray.some((t) => t.handle === p.handle);
            const cat = CATEGORY_LABEL[gridCategory(p)] ?? '';
            return (
              <article
                className={`bnd-card${inTray ? ' bnd-card--in' : ''}`}
                key={p.handle}
              >
                <Link
                  to={`/products/${p.handle}`}
                  prefetch="intent"
                  className="bnd-card__media"
                  tabIndex={-1}
                >
                  {p.featuredImage ? (
                    <img
                      src={p.featuredImage.url}
                      alt={p.featuredImage.altText ?? p.title}
                      loading="lazy"
                      width={160}
                      height={200}
                    />
                  ) : (
                    <span className="bnd-card__blank" />
                  )}
                </Link>
                <h3 className="bnd-card__name">{p.title}</h3>
                <p className="bnd-card__meta">
                  {cat ? <span>{cat} · </span> : null}
                  <Money data={v.price} />
                </p>
                <button
                  type="button"
                  className={`bnd-card__add reset${inTray ? ' bnd-card__add--in' : ''}`}
                  aria-pressed={inTray}
                  onClick={() => toggle(p)}
                >
                  {inTray ? '✓ In folder' : '+ Add'}
                </button>
              </article>
            );
          })}
        </div>
        {!visible.length ? (
          <p className="bnd-empty">Nothing in this drawer yet.</p>
        ) : null}
      </section>

      {/* ============ STICKY FOLDER TRAY ============ */}
      {count > 0 ? (
        <aside className="bnd-tray" aria-label="Your folder">
          <div className="bnd-tray__row">
            <div className="bnd-tray__thumbs" aria-hidden="true">
              {tray.slice(0, 4).map((t) =>
                t.image ? (
                  <img key={t.handle} src={t.image} alt="" width={36} height={44} />
                ) : (
                  <span key={t.handle} className="bnd-tray__blankthumb" />
                ),
              )}
              {count > 4 ? (
                <span className="bnd-tray__more">+{count - 4}</span>
              ) : null}
            </div>
            <div className="bnd-tray__meta">
              <b>
                {count} item{count === 1 ? '' : 's'}
                {tier ? ` · ${tier.label} unlocked` : ''}
              </b>
              <small>
                {next
                  ? `${next.min - count} more for ${next.label}`
                  : 'Deepest discount unlocked'}
              </small>
            </div>
          </div>
          <div className="bnd-tray__meter" aria-hidden="true">
            <span
              style={{
                width: next
                  ? `${Math.min(100, (count / next.min) * 100)}%`
                  : '100%',
              }}
            />
          </div>
          <div className="bnd-tray__math">
            <span>
              Total <Money data={money(subtotal, currencyCode)} />
            </span>
            {tier ? (
              <span className="bnd-tray__save">
                Save ~<Money data={money(savings, currencyCode)} /> — code{' '}
                {tier.code} applied at checkout
              </span>
            ) : (
              <span>Add {2 - count} more to unlock 15%</span>
            )}
          </div>
          <button
            type="button"
            className="btn btn--ink bnd-tray__cta"
            disabled={checkoutFetcher.state !== 'idle'}
            onClick={() =>
              checkoutFetcher.submit(
                {lines: JSON.stringify(lines), code: tier?.code ?? ''},
                {method: 'post', action: '/bundles'},
              )
            }
          >
            {checkoutFetcher.state !== 'idle'
              ? 'Adding…'
              : `Checkout folder (${count})`}
          </button>
        </aside>
      ) : null}
    </div>
  );
}
