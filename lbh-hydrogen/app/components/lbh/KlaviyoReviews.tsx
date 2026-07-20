/**
 * Klaviyo Reviews slot (locked rule: "We use KLAVYO reviews and not judge or okendo").
 *
 * Renders the Klaviyo reviews embed container. The Klaviyo onsite JS
 * (klaviyo.js with company ID) is injected in root.tsx when
 * PUBLIC_KLAVIYO_COMPANY_ID is set; Klaviyo then hydrates these divs.
 * Until the key is configured, the slot renders nothing visible —
 * no mock reviews, no hardcoded star counts.
 *
 * 2026-07-19 (David notes 2–4): the staged ReviewsStrip lives INSIDE this
 * section (below the heading, above the widget slot) — never floating above
 * it — and an "Add Review" button proxies the Klaviyo widget's own
 * write-review control once the widget hydrates.
 */
import {ReviewsStrip} from '~/components/lbh/ReviewsStrip';

function numericId(gid?: string): string | undefined {
  return gid ? gid.split('/').pop() : undefined;
}

function AddReviewButton() {
  return (
    <button
      type="button"
      className="revs-add"
      onClick={() => {
        const root = document.getElementById('klaviyo-reviews');
        // Klaviyo's embedded widget ships its own "Write a Review" control —
        // forward the click when it has hydrated; otherwise bring the widget
        // area into view (it carries the form once live on the real domain).
        const controls = root
          ? Array.from(root.querySelectorAll('button, a'))
          : [];
        const target = controls.find((el) =>
          /write|review/i.test(el.textContent ?? ''),
        );
        if (target instanceof HTMLElement) target.click();
        else root?.scrollIntoView({behavior: 'smooth', block: 'start'});
      }}
    >
      Add Review
    </button>
  );
}

export function KlaviyoProductReviews({
  productId,
  dark = false,
}: {
  productId?: string;
  dark?: boolean;
}) {
  const id = numericId(productId);
  return (
    <section className={`reviews${dark ? ' reviews--dark' : ''}`}>
      <h2>
        The reviews are <em>in.</em>
      </h2>
      <div className="reviews__sub">Verified buyers via Klaviyo Reviews</div>
      <ReviewsStrip dark={dark} />
      {/* Add Review proxies the PRODUCT widget's write-review flow — without
          a productId (homepage) there's nothing to review against, so the
          button only renders on PDPs (David 2026-07-19). Store-wide reviews
          need an "All Reviews" widget created in Klaviyo admin — its embed
          wires into the slot below once David supplies it. */}
      {id ? <AddReviewButton /> : null}
      <div
        className="klaviyo-reviews-slot"
        id="klaviyo-reviews"
        data-id={id}
      >
        {/* Klaviyo star rating + reviews widget mounts here */}
        <div className="klaviyo-star-rating-widget" data-id={id} />
        <div className="klaviyo-reviews-widget" data-id={id} />
      </div>
    </section>
  );
}

/** Compact inline star strip for buy boxes — hydrated by Klaviyo. */
export function KlaviyoStars({productId}: {productId?: string}) {
  return (
    <span
      className="klaviyo-star-rating-widget"
      data-id={numericId(productId)}
      aria-label="Product rating"
    />
  );
}
