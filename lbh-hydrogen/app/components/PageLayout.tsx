/**
 * LBH page layout — marquee + header + cart aside (with free-shipping bar)
 * + mobile menu aside. Search aside removed (mobile-first, minimal chrome).
 */
import {Await, Link, useAsyncValue} from 'react-router';
import {Suspense, useId} from 'react';
import {
  SEARCH_ENDPOINT,
  SearchFormPredictive,
} from '~/components/SearchFormPredictive';
import {SearchResultsPredictive} from '~/components/SearchResultsPredictive';
import {useOptimisticCart, Money} from '@shopify/hydrogen';
import type {
  CartApiQueryFragment,
  FooterQuery,
  HeaderQuery,
} from 'storefrontapi.generated';
import {Aside} from '~/components/Aside';
import {Footer} from '~/components/Footer';
import {Header, HeaderMenu} from '~/components/Header';
import {CartMain} from '~/components/CartMain';
import {Marquee} from '~/components/lbh/Motion';
import {FeedbackOverlay} from '~/components/lbh/FeedbackOverlay';
import {QuickAdd} from '~/components/lbh/LbhProductCard';
import {ANNOUNCEMENTS, FREE_SHIPPING_THRESHOLD} from '~/lib/home-config';

interface PageLayoutProps {
  cart: Promise<CartApiQueryFragment | null>;
  footer: Promise<FooterQuery | null>;
  header: HeaderQuery;
  isLoggedIn: Promise<boolean>;
  publicStoreDomain: string;
  /** Deferred Samplers product for the cart-drawer cross-sell (null on failure). */
  crossSell?: Promise<any>;
  children?: React.ReactNode;
}

export function PageLayout({
  cart,
  children = null,
  footer,
  header,
  isLoggedIn,
  publicStoreDomain,
  crossSell,
}: PageLayoutProps) {
  return (
    <Aside.Provider>
      <a className="skip-link" href="#main-content">
        Skip to content
      </a>
      <CartAside cart={cart} crossSell={crossSell} />
      <SearchAside />
      <MobileMenuAside header={header} publicStoreDomain={publicStoreDomain} />
      <Marquee items={ANNOUNCEMENTS} />
      {header && (
        <Header
          header={header}
          cart={cart}
          isLoggedIn={isLoggedIn}
          publicStoreDomain={publicStoreDomain}
        />
      )}
      <main id="main-content">{children}</main>
      <Footer
        footer={footer}
        header={header}
        publicStoreDomain={publicStoreDomain}
      />
      <FeedbackOverlay />
    </Aside.Provider>
  );
}

function CartAside({
  cart,
  crossSell,
}: {
  cart: PageLayoutProps['cart'];
  crossSell?: PageLayoutProps['crossSell'];
}) {
  return (
    <Aside type="cart" heading="Your house">
      <Suspense fallback={<p className="cart-empty">Opening the cart…</p>}>
        <Await resolve={cart}>
          <CartAsideInner crossSell={crossSell} />
        </Await>
      </Suspense>
    </Aside>
  );
}

function CartAsideInner({crossSell}: {crossSell?: PageLayoutProps['crossSell']}) {
  const originalCart = useAsyncValue() as CartApiQueryFragment | null;
  const cart = useOptimisticCart(originalCart);
  const lines = cart?.lines?.nodes ?? [];
  // Hide the cross-sell when the Samplers set is already in the cart.
  const hasSampler = lines.some((line: any) =>
    `${line?.merchandise?.product?.title ?? ''} ${line?.merchandise?.title ?? ''}`
      .toLowerCase()
      .includes('sampler'),
  );
  const subtotal = parseFloat(cart?.cost?.subtotalAmount?.amount ?? '0');
  const currency = cart?.cost?.subtotalAmount?.currencyCode ?? 'USD';
  const remaining = Math.max(FREE_SHIPPING_THRESHOLD - subtotal, 0);
  const pct = Math.min((subtotal / FREE_SHIPPING_THRESHOLD) * 100, 100);

  return (
    <>
      <div className="ship-bar" aria-hidden="true">
        <i style={{width: `${pct}%`}} />
      </div>
      <div className="ship-label" role="status">
        {subtotal <= 0 ? (
          <>Free US shipping over{' '}
            <Money
              withoutTrailingZeros
              data={{
                amount: String(FREE_SHIPPING_THRESHOLD),
                currencyCode: currency as any,
              }}
            />
          </>
        ) : remaining > 0 ? (
          <>
            You’re{' '}
            <Money
              data={{amount: remaining.toFixed(2), currencyCode: currency as any}}
            />{' '}
            from free shipping.
          </>
        ) : (
          'Free shipping unlocked. Naturally.'
        )}
      </div>
      <CartMain cart={originalCart} layout="aside" />
      {lines.length > 0 && !hasSampler && crossSell ? (
        <Suspense fallback={null}>
          <Await resolve={crossSell}>
            {(product: any) => <CartCrossSellRow product={product} />}
          </Await>
        </Suspense>
      ) : null}
    </>
  );
}

/**
 * One-tap cross-sell row in the cart drawer — the Samplers set (the AOV lever).
 * Live price only via <Money> inside QuickAdd; renders nothing when the
 * deferred query resolved to null or the variant is missing.
 */
function CartCrossSellRow({product}: {product: any}) {
  const variant = product?.variants?.nodes?.[0];
  if (!product || !variant) return null;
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
        <b>Fine Fragrance Discovery Samplers</b>
        <small>Complete the house</small>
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

/** Predictive search panel — searches in place, no page navigation needed. */
function SearchAside() {
  const queriesDatalistId = useId();
  return (
    <Aside type="search" heading="Search the house">
      <div className="predictive-search">
        <SearchFormPredictive>
          {({fetchResults, goToSearch, inputRef}) => (
            <div className="predictive-search__form">
              <input
                name="q"
                onChange={fetchResults}
                onFocus={fetchResults}
                placeholder="Search scents, sets, rituals…"
                ref={inputRef}
                type="search"
                list={queriesDatalistId}
                aria-label="Search"
              />
              <button className="btn btn--ink" onClick={goToSearch}>
                Search
              </button>
            </div>
          )}
        </SearchFormPredictive>
        <SearchResultsPredictive>
          {({items, total, term, state, closeSearch}) => {
            const {products, queries} = items;
            if (state === 'loading' && term.current) {
              return <p className="predictive-search__status">Searching…</p>;
            }
            if (!total) {
              return <SearchResultsPredictive.Empty term={term} />;
            }
            return (
              <>
                <SearchResultsPredictive.Queries
                  queries={queries}
                  queriesDatalistId={queriesDatalistId}
                />
                <SearchResultsPredictive.Products
                  products={products}
                  closeSearch={closeSearch}
                  term={term}
                />
                {term.current && total ? (
                  <Link
                    className="predictive-search__all"
                    onClick={closeSearch}
                    to={`${SEARCH_ENDPOINT}?q=${term.current}`}
                  >
                    View all results for <q>{term.current}</q> →
                  </Link>
                ) : null}
              </>
            );
          }}
        </SearchResultsPredictive>
      </div>
    </Aside>
  );
}

function MobileMenuAside({
  header,
  publicStoreDomain,
}: {
  header: PageLayoutProps['header'];
  publicStoreDomain: PageLayoutProps['publicStoreDomain'];
}) {
  return (
    header.menu &&
    header.shop.primaryDomain?.url && (
      <Aside type="mobile" heading="Menu">
        <HeaderMenu
          menu={header.menu}
          viewport="mobile"
          primaryDomainUrl={header.shop.primaryDomain.url}
          publicStoreDomain={publicStoreDomain}
        />
      </Aside>
    )
  );
}
