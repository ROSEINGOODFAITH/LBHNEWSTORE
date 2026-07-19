/**
 * LBH footer — email capture (Klaviyo-ready form) + menu + brand line.
 */
import {Suspense} from 'react';
import {Await, NavLink} from 'react-router';
import type {FooterQuery, HeaderQuery} from 'storefrontapi.generated';

interface FooterProps {
  footer: Promise<FooterQuery | null>;
  header: HeaderQuery;
  publicStoreDomain: string;
}

export function Footer({footer: footerPromise, header, publicStoreDomain}: FooterProps) {
  return (
    <>
      <section className="capture">
        <span className="eyebrow">★ Stay in the house ★</span>
        <h2>You come first.</h2>
        <p>New chapters, restocks, and the occasional bad joke.</p>
        {/* Klaviyo signup form: replace with the embed for your list, or wire
            this form's action to Klaviyo's /client/subscriptions endpoint. */}
        <form
          method="post"
          action="/api/subscribe"
          onSubmit={(e) => e.preventDefault()}
        >
          <input
            type="email"
            name="email"
            placeholder="Email address"
            required
            aria-label="Email address"
          />
          <button className="btn btn--cream" type="submit">
            Join →
          </button>
        </form>
      </section>
      <footer className="footer">
        <Suspense fallback={null}>
          <Await resolve={footerPromise}>
            {(footer) => (
              <>
                {footer?.menu && header.shop.primaryDomain?.url ? (
                  <FooterMenu
                    menu={footer.menu}
                    primaryDomainUrl={header.shop.primaryDomain.url}
                    publicStoreDomain={publicStoreDomain}
                  />
                ) : null}
              </>
            )}
          </Await>
        </Suspense>
        <div className="pad">
          Laurel Bath House · Los Angeles
          <br />
          Not all natural brands have the same mission.
        </div>
      </footer>
    </>
  );
}

function FooterMenu({
  menu,
  primaryDomainUrl,
  publicStoreDomain,
}: {
  menu: NonNullable<FooterQuery['menu']>;
  primaryDomainUrl: string;
  publicStoreDomain: string;
}) {
  return (
    <nav className="footer-menu" role="navigation">
      {menu.items.map((item) => {
        if (!item.url) return null;
        const url =
          item.url.includes('myshopify.com') ||
          item.url.includes(publicStoreDomain) ||
          item.url.includes(primaryDomainUrl)
            ? new URL(item.url).pathname
            : item.url;
        const isExternal = !url.startsWith('/');
        return isExternal ? (
          <a href={url} key={item.id} rel="noopener noreferrer" target="_blank">
            {item.title}
          </a>
        ) : (
          <NavLink end key={item.id} prefetch="intent" to={url}>
            {item.title}
          </NavLink>
        );
      })}
    </nav>
  );
}
