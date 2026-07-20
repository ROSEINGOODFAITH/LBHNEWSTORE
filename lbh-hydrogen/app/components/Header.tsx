/**
 * LBH header — minimal chrome: menu link, wordmark, cart pill with live count.
 * Keeps the skeleton's Header/HeaderMenu exports so PageLayout stays intact.
 */
import {Suspense} from 'react';
import {Await, NavLink, useAsyncValue} from 'react-router';
import {
  type CartViewPayload,
  useAnalytics,
  useOptimisticCart,
} from '@shopify/hydrogen';
import type {HeaderQuery, CartApiQueryFragment} from 'storefrontapi.generated';
import {useAside} from '~/components/Aside';

interface HeaderProps {
  header: HeaderQuery;
  cart: Promise<CartApiQueryFragment | null>;
  isLoggedIn: Promise<boolean>;
  publicStoreDomain: string;
}

type Viewport = 'desktop' | 'mobile';

export function Header({header, cart, publicStoreDomain}: HeaderProps) {
  const {shop, menu} = header;
  const {open} = useAside();
  return (
    // Two-row header (David 2026-07-19): logo centered on top, then
    // menu icon · Samplers · Bundles · Search · Cart beneath.
    <header className="header header--stack">
      <div className="header__row header__row--logo">
        <NavLink prefetch="intent" to="/" className="header__logo" end>
          {shop.name || 'Laurel Bath House'}
        </NavLink>
      </div>
      <div className="header__row header__row--nav">
        <button
          className="header__link header__link--icon reset"
          onClick={() => open('mobile')}
          aria-label="Open menu"
        >
          <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">
            <path
              d="M4 7h16M4 12h16M4 17h16"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.6"
              strokeLinecap="round"
            />
          </svg>
        </button>
        {/* Best Sellers pack, not Core line — David 2026-07-19. */}
        <NavLink
          prefetch="intent"
          to="/products/fine-fragrance-discovery-set-pre-order"
          className="header__link"
        >
          Samplers
        </NavLink>
        <NavLink prefetch="intent" to="/bundles" className="header__link">
          Bundles
        </NavLink>
        <button
          type="button"
          onClick={() => open('search')}
          className="header__link header__search reset"
          aria-label="Search"
        >
          <svg
            width="17"
            height="17"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            aria-hidden="true"
          >
            <circle cx="11" cy="11" r="7" />
            <path d="M21 21l-4.35-4.35" />
          </svg>
        </button>
        <CartToggle cart={cart} />
      </div>
      {/* Desktop inline menu intentionally omitted — mobile-first chrome.
          HeaderMenu still renders inside the mobile aside. */}
      <span style={{display: 'none'}}>
        <HeaderMenu
          menu={menu}
          viewport="desktop"
          primaryDomainUrl={header.shop.primaryDomain.url}
          publicStoreDomain={publicStoreDomain}
        />
      </span>
    </header>
  );
}

export function HeaderMenu({
  menu,
  primaryDomainUrl,
  viewport,
  publicStoreDomain,
}: {
  menu: HeaderProps['header']['menu'];
  primaryDomainUrl: HeaderProps['header']['shop']['primaryDomain']['url'];
  viewport: Viewport;
  publicStoreDomain: string;
}) {
  const className = `header-menu-${viewport}`;
  const {close} = useAside();

  return (
    <nav className={className} role="navigation">
      {viewport === 'mobile' && (
        <>
          <NavLink end onClick={close} prefetch="intent" to="/" className="header__link">
            Home
          </NavLink>
          <NavLink onClick={close} prefetch="intent" to="/bundles" className="header__link">
            Bundles
          </NavLink>
        </>
      )}
      {(menu || FALLBACK_HEADER_MENU).items.map((item) => {
        if (!item.url) return null;
        // The mobile viewport hardcodes a "Bundles" link above (→ /bundles
        // builder) — skip the Shopify menu's own Bundles entry so it never
        // doubles (David 2026-07-19: "Why are Bundles here 2X?").
        if (viewport === 'mobile' && /bundle/i.test(item.title)) return null;
        // strip the domain so internal links stay internal
        const url =
          item.url.includes('myshopify.com') ||
          item.url.includes(publicStoreDomain) ||
          item.url.includes(primaryDomainUrl)
            ? new URL(item.url).pathname
            : item.url;
        return (
          <NavLink
            className="header__link"
            end
            key={item.id}
            onClick={close}
            prefetch="intent"
            to={url}
          >
            {item.title}
          </NavLink>
        );
      })}
    </nav>
  );
}

function CartToggle({cart}: Pick<HeaderProps, 'cart'>) {
  return (
    <Suspense fallback={<CartPill count={null} />}>
      <Await resolve={cart}>
        <CartPillInner />
      </Await>
    </Suspense>
  );
}

function CartPillInner() {
  const originalCart = useAsyncValue() as CartApiQueryFragment | null;
  const cart = useOptimisticCart(originalCart);
  return <CartPill count={cart?.totalQuantity ?? 0} />;
}

function CartPill({count}: {count: number | null}) {
  const {open} = useAside();
  const {publish, shop, cart, prevCart} = useAnalytics();
  return (
    <button
      className="cart-pill"
      onClick={() => {
        open('cart');
        publish('cart_viewed', {
          cart,
          prevCart,
          shop,
          url: typeof window !== 'undefined' ? window.location.href : '',
        } as CartViewPayload);
      }}
    >
      Cart <em>{count === null ? ' ' : count}</em>
    </button>
  );
}

const FALLBACK_HEADER_MENU = {
  id: 'gid://shopify/Menu/fallback',
  items: [
    {
      id: 'fallback-collections',
      resourceId: null,
      tags: [],
      title: 'Shop All',
      type: 'HTTP',
      url: '/collections/all',
      items: [],
    },
  ],
};
