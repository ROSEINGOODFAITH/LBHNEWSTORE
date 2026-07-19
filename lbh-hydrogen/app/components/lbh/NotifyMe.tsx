import {useState} from 'react';
import type {FormEvent} from 'react';
import {KLAVIYO_COMPANY_ID} from '~/lib/home-config';

/**
 * Sold-out notify — black ink "Notify Me When Available" expanding to an
 * inline email capture wired to Klaviyo BACK-IN-STOCK subscriptions
 * (variant-level; Klaviyo's Shopify catalog sync maps the ID, and subscribers
 * are released automatically on restock). Global component (David
 * 2026-07-18: "we want that button to actually collect emails") — used by
 * the fragrance MainAtc, collection/product cards, and the wash/deo/cream
 * ATCs. `compact` = card-sized.
 */
export function NotifyMe({
  variantId,
  bar = false,
  compact = false,
}: {
  variantId: string;
  bar?: boolean;
  compact?: boolean;
}) {
  const [state, setState] = useState<
    'idle' | 'form' | 'sending' | 'done' | 'error'
  >('idle');

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const email = new FormData(e.currentTarget).get('email');
    const numericId = variantId.split('/').pop();
    if (!email || !numericId) return;
    setState('sending');
    try {
      const res = await fetch(
        `https://a.klaviyo.com/client/back-in-stock-subscriptions/?company_id=${encodeURIComponent(KLAVIYO_COMPANY_ID)}`,
        {
          method: 'POST',
          headers: {'Content-Type': 'application/json', revision: '2024-10-15'},
          body: JSON.stringify({
            data: {
              type: 'back-in-stock-subscription',
              attributes: {
                profile: {
                  data: {
                    type: 'profile',
                    attributes: {email: String(email).trim()},
                  },
                },
                channels: ['EMAIL'],
              },
              relationships: {
                variant: {
                  data: {
                    type: 'catalog-variant',
                    id: `$shopify:::$default:::${numericId}`,
                  },
                },
              },
            },
          }),
        },
      );
      setState(res.ok || res.status === 202 ? 'done' : 'error');
    } catch {
      setState('error');
    }
  }

  if (state === 'done') {
    return (
      <p className={`notify-ok${compact ? ' notify-ok--sm' : ''}`} role="status">
        {compact
          ? 'On the list ✓'
          : "You're on the list — we'll email you the moment it's back."}
      </p>
    );
  }
  if (state !== 'idle') {
    return (
      <form
        className={`notify-form${compact ? ' notify-form--sm' : ''}`}
        onSubmit={submit}
      >
        <input
          name="email"
          type="email"
          required
          placeholder="Email address"
          aria-label="Email address"
          autoComplete="email"
        />
        <button type="submit" disabled={state === 'sending'}>
          {state === 'sending' ? 'Adding…' : 'Notify me'}
        </button>
        {state === 'error' ? (
          <small className="notify-err" role="alert">
            Hiccup — try again.
          </small>
        ) : null}
      </form>
    );
  }
  return (
    <button
      type="button"
      className={`btn notify-btn${bar ? ' atc--bar' : ''}${compact ? ' notify-btn--sm' : ''}`}
      onClick={() => setState('form')}
    >
      Notify Me When Available
    </button>
  );
}
