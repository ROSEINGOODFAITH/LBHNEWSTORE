import {Link} from 'react-router';
import {CartForm, Image, Money} from '@shopify/hydrogen';
import type {FetcherWithComponents} from 'react-router';
import type {
  ProductItemFragment,
  CollectionItemFragment,
  RecommendedProductFragment,
} from 'storefrontapi.generated';
import {useVariantUrl} from '~/lib/variants';
import {useAside} from '~/components/Aside';
import {NotifyMe} from '~/components/lbh/NotifyMe';

/**
 * Product card — live savings tag + strike (when the query supplies
 * compareAtPriceRange) and a quick-add button (when it supplies the first
 * variant). Queries that omit those fields simply render the classic card,
 * so home rows and older grids are unaffected.
 */
export function ProductItem({
  product,
  loading,
}: {
  product:
    | CollectionItemFragment
    | ProductItemFragment
    | RecommendedProductFragment;
  loading?: 'eager' | 'lazy';
}) {
  const variantUrl = useVariantUrl(product.handle);
  const image = product.featuredImage;
  const p = product as any;
  // Flagship pricing (David 2026-07-18): show the HIGHEST-priced variant
  // (the 50ml bottle, not the 5ml Mini) + its discount when one exists.
  const min = (product.priceRange as any)?.maxVariantPrice ??
    product.priceRange?.minVariantPrice;
  const cmp =
    p.compareAtPriceRange?.maxVariantPrice ??
    p.compareAtPriceRange?.minVariantPrice;
  const hasSave =
    cmp && min && parseFloat(cmp.amount) > parseFloat(min.amount);
  const save = hasSave
    ? Math.round(parseFloat(cmp.amount) - parseFloat(min.amount))
    : 0;
  // Quick-add must match the displayed flagship price — pick the variant
  // whose price equals maxVariantPrice; fall back to first available.
  const nodes: any[] = p.variants?.nodes ?? [];
  const variant =
    nodes.find(
      (v) =>
        v?.price?.amount != null &&
        min?.amount != null &&
        parseFloat(v.price.amount) === parseFloat(min.amount) &&
        v.availableForSale,
    ) ??
    nodes.find((v) => v?.availableForSale) ??
    nodes[0];

  return (
    <div className="pcard">
      <Link
        className="pcard__link"
        key={product.id}
        prefetch="intent"
        to={variantUrl}
      >
        <div className="pcard__art">
          {image && (
            <Image
              alt={image.altText || product.title}
              aspectRatio="4/5"
              data={image}
              loading={loading}
              sizes="(min-width: 900px) 320px, 50vw"
            />
          )}
          {hasSave ? (
            <span className="sticker pcard__savetag">Save ${save}</span>
          ) : null}
        </div>
        <div className="pcard__info">
          <p className="pcard__name">{product.title}</p>
          <div className="pcard__row">
            <span className="pcard__price">
              {min ? <Money data={min} /> : null}
              {hasSave ? (
                <s>
                  <Money data={cmp} />
                </s>
              ) : null}
            </span>
          </div>
        </div>
      </Link>
      {variant?.id ? (
        <div className="pcard__qadd-wrap">
          <PcardQuickAdd
            variantId={variant.id}
            available={Boolean(variant.availableForSale)}
          />
        </div>
      ) : null}
    </div>
  );
}

function PcardQuickAdd({
  variantId,
  available,
}: {
  variantId: string;
  available: boolean;
}) {
  const {open} = useAside();
  // Sold out ⇒ real back-in-stock capture, not a dead button (David).
  if (!available) {
    return <NotifyMe variantId={variantId} compact />;
  }
  return (
    <CartForm
      route="/cart"
      inputs={{lines: [{merchandiseId: variantId, quantity: 1}]}}
      action={CartForm.ACTIONS.LinesAdd}
    >
      {(fetcher: FetcherWithComponents<any>) => (
        <button
          type="submit"
          className="qadd pcard__qadd"
          disabled={!available || fetcher.state !== 'idle'}
          onClick={() => open('cart')}
        >
          {!available
            ? 'Notify me when available'
            : fetcher.state !== 'idle'
              ? 'Adding…'
              : '+ Quick add'}
        </button>
      )}
    </CartForm>
  );
}
