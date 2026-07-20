import type {CartApiQueryFragment} from 'storefrontapi.generated';
import type {CartLayout} from '~/components/CartMain';
import {
  CartForm,
  Money,
  ShopPayButton,
  type OptimisticCart,
} from '@shopify/hydrogen';
import {Suspense, useEffect, useId, useRef, useState} from 'react';
import {Await, Link, useFetcher, useRouteLoaderData} from 'react-router';
import type {RootLoader} from '~/root';
import {QuickAdd} from '~/components/lbh/LbhProductCard';
import {nextTierForCount, tierForCount} from '~/lib/bundle-config';
import {useAside} from '~/components/Aside';

type CartSummaryProps = {
  cart: OptimisticCart<CartApiQueryFragment | null>;
  layout: CartLayout;
  /** Deferred {samplers, wash, deo} upsell products (drawer only). */
  crossSell?: Promise<any>;
};

export function CartSummary({cart, layout, crossSell}: CartSummaryProps) {
  const className =
    layout === 'page' ? 'cart-summary-page' : 'cart-summary-aside';
  const summaryId = useId();
  const discountsHeadingId = useId();
  const discountCodeInputId = useId();
  const giftCardHeadingId = useId();
  const giftCardInputId = useId();

  // Total savings vs full price: Σ max(compareAt, price)/qty × qty across
  // lines MINUS the discounted cart total — covers compare-at markdowns AND
  // applied codes in one number (David 2026-07-19: "show SAVINGS above
  // subtotal — this card would be $54 savings").
  const lines: any[] = (cart?.lines?.nodes ?? []) as any[];
  const fullTotal = lines.reduce((n: number, l: any) => {
    const per = parseFloat(l?.cost?.amountPerQuantity?.amount ?? '0');
    const cmp = parseFloat(l?.cost?.compareAtAmountPerQuantity?.amount ?? '0');
    return n + Math.max(per, cmp) * (l?.quantity ?? 1);
  }, 0);
  const cartTotal = parseFloat(
    cart?.cost?.totalAmount?.amount ?? cart?.cost?.subtotalAmount?.amount ?? '0',
  );
  const totalSavings = fullTotal - cartTotal;
  const savingsCurrency = cart?.cost?.subtotalAmount?.currencyCode ?? 'USD';

  return (
    <div aria-labelledby={summaryId} className={className}>
      <CartAutoTier cart={cart} />
      <h4 id={summaryId}>Totals</h4>
      {totalSavings > 0.009 ? (
        <dl role="group" className="cart-subtotal cart-savingsrow">
          <dt>Savings</dt>
          <dd>
            −
            <Money
              as="span"
              data={{
                amount: totalSavings.toFixed(2),
                currencyCode: savingsCurrency as any,
              }}
            />
          </dd>
        </dl>
      ) : null}
      <dl role="group" className="cart-subtotal">
        <dt>Subtotal</dt>
        <dd>
          {cart?.cost?.subtotalAmount?.amount ? (
            <Money as="span" data={cart?.cost?.subtotalAmount} />
          ) : (
            '-'
          )}
        </dd>
      </dl>
      {(() => {
        // Live savings — subtotal minus discounted total (David 2026-07-19:
        // shown at the code row AND as its own line).
        const sub = parseFloat(cart?.cost?.subtotalAmount?.amount ?? '0');
        const total = parseFloat(
          cart?.cost?.totalAmount?.amount ??
            cart?.cost?.subtotalAmount?.amount ??
            '0',
        );
        const saved = sub - total;
        const currency = cart?.cost?.subtotalAmount?.currencyCode ?? 'USD';
        const savedMoney =
          saved > 0.009
            ? {amount: saved.toFixed(2), currencyCode: currency as any}
            : null;
        return (
          <CartDiscounts
            discountCodes={cart?.discountCodes}
            discountsHeadingId={discountsHeadingId}
            discountCodeInputId={discountCodeInputId}
            saved={savedMoney}
          />
        );
      })()}
      {/* Estimated total + live savings (David 2026-07-19) — real cart cost
          fields only; the saved line renders only when a discount bites. */}
      {(() => {
        const sub = parseFloat(cart?.cost?.subtotalAmount?.amount ?? '0');
        const total = parseFloat(
          cart?.cost?.totalAmount?.amount ??
            cart?.cost?.subtotalAmount?.amount ??
            '0',
        );
        const saved = sub - total;
        const currency = cart?.cost?.subtotalAmount?.currencyCode ?? 'USD';
        if (!cart?.cost?.totalAmount?.amount) return null;
        return (
          <>
            <dl role="group" className="cart-subtotal cart-esttotal">
              <dt>Estimated total</dt>
              <dd>
                <Money as="span" data={cart.cost.totalAmount} />
              </dd>
            </dl>
            {saved > 0.009 ? (
              <p className="cart-saved">
                You&rsquo;re saving{' '}
                <Money
                  as="span"
                  data={{
                    amount: saved.toFixed(2),
                    currencyCode: currency as any,
                  }}
                />
              </p>
            ) : null}
          </>
        );
      })()}
      {/* Samplers upsell at the Discounts area + tier-logic "You may also
          love" (David 2026-07-19, notes 4/5). Drawer only. */}
      {crossSell ? (
        <Suspense fallback={null}>
          <Await resolve={crossSell}>
            {(products: any) => <CartUpsells cart={cart} products={products} />}
          </Await>
        </Suspense>
      ) : null}
      {/* Gift-card section removed entirely — David 2026-07-19: "We don't
          have gift cards". CartGiftCard stays in this file, dormant, for
          when they exist. */}
      {/* David 2026-07-19 (note 3). */}
      <p className="cart-taxnote">
        Taxes, discounts and shipping calculated at checkout
      </p>
      <CartCheckoutActions checkoutUrl={cart?.checkoutUrl} cart={cart} />
    </div>
  );
}

/**
 * Drawer upsells (David 2026-07-19):
 * 1. Samplers row at the Discounts area (hidden once a sampler is in cart).
 * 2. "You may also love" — ONE-CLICK cart upgrade using the bundle-tier
 *    logic: suggests the first candidate not already in the cart and frames
 *    it as reaching the next tier. Codes stay builder-gated (standing rule) —
 *    the tier % is applied in /bundles, never silently here.
 */
function CartUpsells({
  cart,
  products,
}: {
  cart: OptimisticCart<CartApiQueryFragment | null>;
  products: any;
}) {
  const {close} = useAside();
  if (!products) return null;
  const lines: any[] = cart?.lines?.nodes ?? [];
  const qty = cart?.totalQuantity ?? 0;
  if (!lines.length) return null;
  const inCart = (p: any) =>
    Boolean(
      p &&
        lines.some(
          (l: any) => l?.merchandise?.product?.handle === p.handle,
        ),
    );

  const samplers = products.samplers;
  const showSamplers =
    samplers &&
    !inCart(samplers) &&
    !lines.some((l: any) =>
      `${l?.merchandise?.product?.title ?? ''}`.toLowerCase().includes('sampler'),
    );

  // "You may also love" candidate — first upsell product not in the cart
  // (and not the samplers row shown above).
  const candidate = [products.wash, products.deo].find(
    (p: any) => p && !inCart(p) && p.variants?.nodes?.[0]?.availableForSale,
  );
  const next = nextTierForCount(qty);
  const current = tierForCount(qty);

  return (
    <>
      {showSamplers ? (
        <UpsellRow
          product={samplers}
          title="Fine Fragrance Discovery Samplers"
          sub="Complete the house"
        />
      ) : null}
      {candidate ? (
        <div className="cart-upgrade">
          <span className="cart-upgrade__eyebrow">You may also love</span>
          <UpsellRow
            product={candidate}
            title={candidate.title}
            sub={
              next
                ? qty + 1 >= next.min
                  ? `Brings your cart to ${qty + 1} items — unlocks ${next.label} off in the bundle builder`
                  : `Brings your cart to ${qty + 1} items — ${next.label} off unlocks at ${next.min}`
                : `Your cart already qualifies for ${current?.label ?? ''} off in the bundle builder`
            }
          />
          {/* Tier progress bar (David 2026-07-19) — mirrors the free-shipping
              bar above; fills toward the NEXT tier's item count. */}
          {next ? (
            <>
              <div className="cart-tierbar" aria-hidden="true">
                <i style={{width: `${Math.min((qty / next.min) * 100, 100)}%`}} />
              </div>
              <div className="cart-tierbar__label" role="status">
                Add {next.min - qty} more item{next.min - qty === 1 ? '' : 's'}{' '}
                to unlock {next.label}
              </div>
            </>
          ) : (
            <>
              <div className="cart-tierbar" aria-hidden="true">
                <i style={{width: '100%'}} />
              </div>
              <div className="cart-tierbar__label" role="status">
                Top tier unlocked — {current?.label ?? '40%'} off in the builder
              </div>
            </>
          )}
          {current ? (
            <Link
              className="cart-upgrade__link"
              to="/bundles"
              onClick={close}
              prefetch="intent"
            >
              Apply your {current.label} in the builder →
            </Link>
          ) : null}
        </div>
      ) : null}
    </>
  );
}

function UpsellRow({
  product,
  title,
  sub,
}: {
  product: any;
  title: string;
  sub: string;
}) {
  const variant = product?.variants?.nodes?.[0];
  if (!variant) return null;
  return (
    <div className="cart-xsell">
      {product.featuredImage ? (
        <img
          className="cart-xsell__thumb"
          src={product.featuredImage.url}
          alt={product.featuredImage.altText ?? product.title}
          width={44}
          height={44}
          loading="lazy"
        />
      ) : (
        <span className="cart-xsell__thumb" aria-hidden="true" />
      )}
      <span className="cart-xsell__copy">
        <b>{title}</b>
        <small>{sub}</small>
      </span>
      <QuickAdd
        variantId={variant.id}
        available={variant.availableForSale}
        small
        label="＋ Add"
        price={variant.price ?? null}
      />
    </div>
  );
}

/**
 * AUTO-APPLIES the bundle-tier code by cart quantity (David 2026-07-19:
 * "Added 3 items… Did the discount not apply?" — supersedes the earlier
 * builder-gated ruling for the cart). BUNDLE15 @2+, BUNDLE25 @4+, BUNDLE40
 * @6+, removed below 2. Never touches a manually entered non-BUNDLE code.
 * Renders nothing.
 */
function CartAutoTier({
  cart,
}: {
  cart: OptimisticCart<CartApiQueryFragment | null>;
}) {
  const fetcher = useFetcher();
  const lastAttempt = useRef<string>('');
  const qty = cart?.totalQuantity ?? 0;
  const tier = tierForCount(qty);
  const desired: string[] = tier?.code ? [tier.code] : [];
  const allCodes: string[] = (cart?.discountCodes ?? []).map((d: any) =>
    (d.code ?? '').toUpperCase(),
  );
  const bundleCodes = allCodes.filter((c) => /^BUNDLE(15|25|40)$/.test(c));
  const foreignCodes = allCodes.filter((c) => !/^BUNDLE(15|25|40)$/.test(c));

  useEffect(() => {
    if (!cart?.id) return;
    if (fetcher.state !== 'idle') return;
    // Respect manually entered non-bundle codes — never clobber them.
    if (foreignCodes.length) return;
    const want = desired.join(',');
    const have = bundleCodes.join(',');
    if (want === have) return;
    // One attempt per (qty, want) signature — if Shopify rejects the code,
    // don't loop.
    const sig = `${qty}:${want}`;
    if (lastAttempt.current === sig) return;
    lastAttempt.current = sig;
    fetcher.submit(
      {
        [CartForm.INPUT_NAME]: JSON.stringify({
          action: CartForm.ACTIONS.DiscountCodesUpdate,
          inputs: {discountCodes: desired},
        }),
      },
      {method: 'POST', action: '/cart'},
    );
  }, [cart?.id, qty, desired.join(','), bundleCodes.join(','), foreignCodes.length, fetcher]);

  return null;
}

function CartCheckoutActions({
  checkoutUrl,
  cart,
}: {
  checkoutUrl?: string;
  cart?: OptimisticCart<CartApiQueryFragment | null>;
}) {
  const rootData = useRouteLoaderData<RootLoader>('root');
  const publicStoreDomain = (rootData as any)?.publicStoreDomain as
    | string
    | undefined;
  if (!checkoutUrl) return null;

  // Shop Pay express checkout for the same cart lines (David 2026-07-19).
  // Note: Shop Pay checkouts from variant lists apply automatic discounts
  // only — manual codes ride the regular "Checkout securely" path.
  const idsAndQty = (cart?.lines?.nodes ?? [])
    .map((l: any) =>
      l?.merchandise?.id && l?.quantity
        ? {id: l.merchandise.id, quantity: l.quantity}
        : null,
    )
    .filter(Boolean) as {id: string; quantity: number}[];

  return (
    <>
      <a
        href={checkoutUrl}
        target="_self"
        className="btn btn--ink cart-checkout"
      >
        <svg
          width="12"
          height="14"
          viewBox="0 0 12 14"
          fill="none"
          aria-hidden="true"
        >
          <rect
            x="1"
            y="6"
            width="10"
            height="7"
            rx="1.5"
            stroke="currentColor"
            strokeWidth="1.5"
          />
          <path
            d="M3.5 6V4a2.5 2.5 0 0 1 5 0v2"
            stroke="currentColor"
            strokeWidth="1.5"
          />
        </svg>
        Checkout securely
      </a>
      {publicStoreDomain && idsAndQty.length ? (
        <div className="shoppay-wrap cart-shoppay">
          <ShopPayButton
            variantIdsAndQuantities={idsAndQty}
            storeDomain={
              publicStoreDomain.startsWith('http')
                ? publicStoreDomain
                : `https://${publicStoreDomain}`
            }
          />
        </div>
      ) : null}
    </>
  );
}

function CartDiscounts({
  discountCodes,
  discountsHeadingId,
  discountCodeInputId,
  saved,
}: {
  discountCodes?: CartApiQueryFragment['discountCodes'];
  discountsHeadingId: string;
  discountCodeInputId: string;
  /** Live savings from the applied code(s) — shown beside the code chip. */
  saved?: {amount: string; currencyCode: any} | null;
}) {
  const codes: string[] =
    discountCodes
      ?.filter((discount) => discount.applicable)
      ?.map(({code}) => code) || [];

  return (
    <section aria-label="Discounts">
      <h4 id={discountsHeadingId}>Discounts</h4>

      {/* Have existing discount, display it with a remove option */}
      {codes.length > 0 ? (
        <UpdateDiscountForm>
          <div
            className="cart-discount"
            role="group"
            aria-labelledby={discountsHeadingId}
          >
            <code>{codes?.join(', ')}</code>
            {saved ? (
              <span className="cart-discount__save">
                −<Money as="span" data={saved} />
              </span>
            ) : null}
            <button
              type="submit"
              aria-label="Remove discount"
              className="cart-remove"
            >
              Remove
            </button>
          </div>
        </UpdateDiscountForm>
      ) : null}

      {/* Show an input to apply a discount (slim — David 2026-07-19: 50% smaller) */}
      <UpdateDiscountForm discountCodes={codes}>
        <div className="cart-code-row cart-code-row--slim">
          <label htmlFor={discountCodeInputId} className="sr-only">
            Discount code
          </label>
          <input
            id={discountCodeInputId}
            type="text"
            name="discountCode"
            placeholder="Discount code"
          />
          <button
            type="submit"
            aria-label="Apply discount code"
            className="btn btn--ghost"
          >
            Apply
          </button>
        </div>
      </UpdateDiscountForm>
    </section>
  );
}

function UpdateDiscountForm({
  discountCodes,
  children,
}: {
  discountCodes?: string[];
  children: React.ReactNode;
}) {
  return (
    <CartForm
      route="/cart"
      action={CartForm.ACTIONS.DiscountCodesUpdate}
      inputs={{
        discountCodes: discountCodes || [],
      }}
    >
      {children}
    </CartForm>
  );
}

function CartGiftCard({
  giftCardCodes,
  giftCardHeadingId,
  giftCardInputId,
}: {
  giftCardCodes: CartApiQueryFragment['appliedGiftCards'] | undefined;
  giftCardHeadingId: string;
  giftCardInputId: string;
}) {
  const giftCardCodeInput = useRef<HTMLInputElement>(null);
  const removeButtonRefs = useRef<Map<string, HTMLButtonElement>>(new Map());
  const previousCardIdsRef = useRef<string[]>([]);
  const giftCardAddFetcher = useFetcher({key: 'gift-card-add'});
  const [removedCardIndex, setRemovedCardIndex] = useState<number | null>(null);

  useEffect(() => {
    if (giftCardAddFetcher.data) {
      if (giftCardCodeInput.current !== null) {
        giftCardCodeInput.current.value = '';
      }
    }
  }, [giftCardAddFetcher.data]);

  useEffect(() => {
    const currentCardIds = giftCardCodes?.map((card) => card.id) || [];

    if (removedCardIndex !== null && giftCardCodes) {
      const focusTargetIndex = Math.min(
        removedCardIndex,
        giftCardCodes.length - 1,
      );
      const focusTargetCard = giftCardCodes[focusTargetIndex];
      const focusButton = focusTargetCard
        ? removeButtonRefs.current.get(focusTargetCard.id)
        : null;

      if (focusButton) {
        focusButton.focus();
      } else if (giftCardCodeInput.current) {
        giftCardCodeInput.current.focus();
      }

      setRemovedCardIndex(null);
    }

    previousCardIdsRef.current = currentCardIds;
  }, [giftCardCodes, removedCardIndex]);

  const handleRemoveClick = (cardId: string) => {
    const index = previousCardIdsRef.current.indexOf(cardId);
    if (index !== -1) {
      setRemovedCardIndex(index);
    }
  };

  return (
    <section aria-label="Gift cards">
      {/* "Gift cards" heading removed — David 2026-07-19 (note 1); the slim
          code row stays (aria labels keep it accessible). */}
      <span id={giftCardHeadingId} className="sr-only">
        Gift cards
      </span>

      {giftCardCodes && giftCardCodes.length > 0 && (
        <dl aria-labelledby={giftCardHeadingId}>
          {giftCardCodes.map((giftCard) => (
            <dd key={giftCard.id} className="cart-discount">
              <RemoveGiftCardForm
                giftCardId={giftCard.id}
                lastCharacters={giftCard.lastCharacters}
                onRemoveClick={() => handleRemoveClick(giftCard.id)}
                buttonRef={(el: HTMLButtonElement | null) => {
                  if (el) {
                    removeButtonRefs.current.set(giftCard.id, el);
                  } else {
                    removeButtonRefs.current.delete(giftCard.id);
                  }
                }}
              >
                <code>***{giftCard.lastCharacters}</code>
                &nbsp;
                <Money data={giftCard.amountUsed} />
              </RemoveGiftCardForm>
            </dd>
          ))}
        </dl>
      )}

      <AddGiftCardForm fetcherKey="gift-card-add">
        {/* Slim variant — David 2026-07-19 (note 2): "much much smaller". */}
        <div className="cart-code-row cart-code-row--gift">
          <label htmlFor={giftCardInputId} className="sr-only">
            Gift card code
          </label>
          <input
            id={giftCardInputId}
            type="text"
            name="giftCardCode"
            placeholder="Gift card code"
            ref={giftCardCodeInput}
          />
          <button
            type="submit"
            disabled={giftCardAddFetcher.state !== 'idle'}
            aria-label="Apply gift card code"
            className="btn btn--ghost"
          >
            Apply
          </button>
        </div>
      </AddGiftCardForm>
    </section>
  );
}

function AddGiftCardForm({
  fetcherKey,
  children,
}: {
  fetcherKey?: string;
  children: React.ReactNode;
}) {
  return (
    <CartForm
      fetcherKey={fetcherKey}
      route="/cart"
      action={CartForm.ACTIONS.GiftCardCodesAdd}
    >
      {children}
    </CartForm>
  );
}

function RemoveGiftCardForm({
  giftCardId,
  lastCharacters,
  children,
  onRemoveClick,
  buttonRef,
}: {
  giftCardId: string;
  lastCharacters: string;
  children: React.ReactNode;
  onRemoveClick?: () => void;
  buttonRef?: (el: HTMLButtonElement | null) => void;
}) {
  return (
    <CartForm
      route="/cart"
      action={CartForm.ACTIONS.GiftCardCodesRemove}
      inputs={{
        giftCardCodes: [giftCardId],
      }}
    >
      {children}
      &nbsp;
      <button
        type="submit"
        aria-label={`Remove gift card ending in ${lastCharacters}`}
        onClick={onRemoveClick}
        ref={buttonRef}
        className="cart-remove"
      >
        Remove
      </button>
    </CartForm>
  );
}
