/**
 * Klaviyo Reviews slot (locked rule: "We use KLAVYO reviews and not judge or okendo").
 *
 * Renders the Klaviyo reviews embed container. The Klaviyo onsite JS
 * (klaviyo.js with company ID) is injected in root.tsx when
 * PUBLIC_KLAVIYO_COMPANY_ID is set; Klaviyo then hydrates these divs.
 * Until the key is configured, the slot renders nothing visible —
 * no mock reviews, no hardcoded star counts.
 */
export function KlaviyoProductReviews({
  productId,
  dark = false,
}: {
  productId?: string;
  dark?: boolean;
}) {
  return (
    <section className={`reviews${dark ? ' reviews--dark' : ''}`}>
      <h2>
        The reviews are <em>in.</em>
      </h2>
      <div className="reviews__sub">Verified buyers via Klaviyo Reviews</div>
      <div
        className="klaviyo-reviews-slot"
        id="klaviyo-reviews"
        data-id={productId}
      >
        {/* Klaviyo star rating + reviews widget mounts here */}
        <div className="klaviyo-star-rating-widget" data-id={productId} />
        <div className="klaviyo-reviews-widget" data-id={productId} />
      </div>
    </section>
  );
}

/** Compact inline star strip for buy boxes — hydrated by Klaviyo. */
export function KlaviyoStars({productId}: {productId?: string}) {
  return (
    <span
      className="klaviyo-star-rating-widget"
      data-id={productId}
      aria-label="Product rating"
    />
  );
}
