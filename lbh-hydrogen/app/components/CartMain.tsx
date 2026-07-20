import {useOptimisticCart} from '@shopify/hydrogen';
import {Link} from 'react-router';
import type {CartApiQueryFragment} from 'storefrontapi.generated';
import {useAside} from '~/components/Aside';
import {CartLineItem, type CartLine} from '~/components/CartLineItem';
import {CartSummary} from './CartSummary';

export type CartLayout = 'page' | 'aside';

export type CartMainProps = {
  cart: CartApiQueryFragment | null;
  layout: CartLayout;
  /** Deferred upsell products ({samplers, wash, deo}) for the drawer summary. */
  crossSell?: Promise<any>;
};

export type LineItemChildrenMap = {[parentId: string]: CartLine[]};
/** Returns a map of all line items and their children. */
function getLineItemChildrenMap(lines: CartLine[]): LineItemChildrenMap {
  const children: LineItemChildrenMap = {};
  for (const line of lines) {
    if ('parentRelationship' in line && line.parentRelationship?.parent) {
      const parentId = line.parentRelationship.parent.id;
      if (!children[parentId]) children[parentId] = [];
      children[parentId].push(line);
    }
    if ('lineComponents' in line) {
      const lineChildren = getLineItemChildrenMap(line.lineComponents);
      for (const [parentId, childIds] of Object.entries(lineChildren)) {
        if (!children[parentId]) children[parentId] = [];
        children[parentId].push(...childIds);
      }
    }
  }
  return children;
}
/**
 * The main cart component that displays the cart items and summary.
 * It is used by both the /cart route and the cart aside dialog.
 */
export function CartMain({layout, cart: originalCart, crossSell}: CartMainProps) {
  // The useOptimisticCart hook applies pending actions to the cart
  // so the user immediately sees feedback when they modify the cart.
  const cart = useOptimisticCart(originalCart);

  const linesCount = Boolean(cart?.lines?.nodes?.length || 0);
  const withDiscount =
    cart &&
    Boolean(cart?.discountCodes?.filter((code) => code.applicable)?.length);
  const className = `cart-main ${withDiscount ? 'with-discount' : ''}`;
  const cartHasItems = cart?.totalQuantity ? cart.totalQuantity > 0 : false;
  const childrenMap = getLineItemChildrenMap(cart?.lines?.nodes ?? []);

  return (
    <section
      className={className}
      aria-label={layout === 'page' ? 'Cart page' : 'Cart drawer'}
    >
      <CartEmpty hidden={linesCount} layout={layout} />
      <div className="cart-details">
        <p id="cart-lines" className="sr-only">
          Line items
        </p>
        <div>
          <ul aria-labelledby="cart-lines">
            {(cart?.lines?.nodes ?? []).map((line) => {
              // we do not render non-parent lines at the root of the cart
              if (
                'parentRelationship' in line &&
                line.parentRelationship?.parent
              ) {
                return null;
              }
              return (
                <CartLineItem
                  key={line.id}
                  line={line}
                  layout={layout}
                  childrenMap={childrenMap}
                />
              );
            })}
          </ul>
        </div>
        {/* Text upsell on the cart page only — the drawer gets the one-tap
            cross-sell row (PageLayout CartCrossSellRow) instead. */}
        {cartHasItems && layout === 'page' && <CartUpsell />}
        {cartHasItems && (
          <CartSummary cart={cart} layout={layout} crossSell={crossSell} />
        )}
      </div>
    </section>
  );
}

/**
 * "Complete the house" — quiet upsell row under the line items pointing at
 * the Samplers PDP. Text only; no prices rendered (locked rule).
 */
function CartUpsell() {
  const {close} = useAside();
  return (
    <Link
      className="cart-upsell"
      to="/products/fine-fragrance-discovery-set-pre-order"
      onClick={close}
      prefetch="intent"
    >
      <small>Complete the house</small>
      <b>Fine Fragrance Discovery Samplers →</b>
    </Link>
  );
}

function CartEmpty({
  hidden = false,
}: {
  hidden: boolean;
  layout?: CartMainProps['layout'];
}) {
  const {close} = useAside();
  return (
    <div hidden={hidden} className="cart-empty-state">
      <p className="cart-empty">
        Your cart is empty — and the shelves are full.
      </p>
      <Link
        className="btn btn--ink"
        to="/collections/all"
        onClick={close}
        prefetch="viewport"
      >
        Shop all
      </Link>
      <Link
        className="cart-empty__alt"
        to="/products/fine-fragrance-discovery-set-pre-order"
        onClick={close}
        prefetch="intent"
      >
        Or start with the Samplers →
      </Link>
      {/* David 2026-07-19: Shipsurance assurance line under the button. */}
      <p className="cart-insure">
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
          <path d="M12 2l8 4v6c0 5-3.5 8.5-8 10-4.5-1.5-8-5-8-10V6l8-4z" />
          <path d="M9 12l2 2 4-4" />
        </svg>
        Free Shipping Insurance applied, provided by SHIPSURANCE
      </p>
    </div>
  );
}
