/**
 * LBH page layout — marquee + header + cart aside (with free-shipping bar)
 * + mobile menu aside. Search aside removed (mobile-first, minimal chrome).
 */
import {Await, useAsyncValue} from 'react-router';
import {Suspense} from 'react';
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
import {ANNOUNCEMENTS, FREE_SHIPPING_THRESHOLD} from '~/lib/home-config';

interface PageLayoutProps {
  cart: Promise<CartApiQueryFragment | null>;
  footer: Promise<FooterQuery | null>;
  header: HeaderQuery;
  isLoggedIn: Promise<boolean>;
  publicStoreDomain: string;
  children?: React.ReactNode;
}

export function PageLayout({
  cart,
  children = null,
  footer,
  header,
  isLoggedIn,
  publicStoreDomain,
}: PageLayoutProps) {
  return (
    <Aside.Provider>
      <CartAside cart={cart} />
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
      <main>{children}</main>
      <Footer
        footer={footer}
        header={header}
        publicStoreDomain={publicStoreDomain}
      />
    </Aside.Provider>
  );
}

function CartAside({cart}: {cart: PageLayoutProps['cart']}) {
  return (
    <Aside type="cart" heading="Your house">
      <Suspense fallback={<p className="cart-empty">Opening the cart…</p>}>
        <Await resolve={cart}>
          <CartAsideInner />
        </Await>
      </Suspense>
    </Aside>
  );
}

function CartAsideInner() {
  const originalCart = useAsyncValue() as CartApiQueryFragment | null;
  const cart = useOptimisticCart(originalCart);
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
    </>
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
