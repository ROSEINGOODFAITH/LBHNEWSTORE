/**
 * Klaviyo Reviews slot (locked rule: "We use KLAVYO reviews and not judge or okendo").
 *
 * Renders the Klaviyo reviews embed container. The Klaviyo onsite JS
 * (klaviyo.js with company ID) is injected in root.tsx when
 * PUBLIC_KLAVIYO_COMPANY_ID is set; Klaviyo then hydrates these divs.
 * Until the key is configured, the slot renders nothing visible —
 * no mock reviews, no hardcoded star counts.
 */
function numericId(gid?: string): string | undefined {
  return gid ? gid.split('/').pop() : undefined;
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
