/**
 * LBH product card with one-tap quick add (Concept A).
 * Prices render EXCLUSIVELY from live Storefront API data via <Money> —
 * never from hardcoded strings (locked rule, July 8 2026).
 */
import {Link, type FetcherWithComponents} from 'react-router';
import {Image, Money, CartForm} from '@shopify/hydrogen';
import {useAside} from '~/components/Aside';
import {resolveScentStory} from '~/lib/scent-stories';

type MoneyLike = {amount: string; currencyCode: any};

export type CardProduct = {
  id: string;
  handle: string;
  title: string;
  featuredImage?: {
    url: string;
    altText?: string | null;
    width?: number;
    height?: number;
  } | null;
  priceRange?: {minVariantPrice: MoneyLike} | null;
  compareAtPriceRange?: {
    minVariantPrice: MoneyLike;
  } | null;
  selectedOrFirstAvailableVariant?: {
    id: string;
    availableForSale: boolean;
    price: MoneyLike;
    compareAtPrice?: MoneyLike | null;
  } | null;
};

/** One-tap add: CartForm lines-add with LBH pill styling. Opens the cart aside. */
export function QuickAdd({
  variantId,
  available,
  small,
  label,
}: {
  variantId: string;
  available: boolean;
  small?: boolean;
  label?: string;
}) {
  const {open} = useAside();
  return (
    <CartForm
      route="/cart"
      inputs={{lines: [{merchandiseId: variantId, quantity: 1}]}}
      action={CartForm.ACTIONS.LinesAdd}
    >
      {(fetcher: FetcherWithComponents<any>) => (
        <button
          type="submit"
          className={`qadd${small ? ' qadd--sm' : ''}`}
          disabled={!available || fetcher.state !== 'idle'}
          onClick={() => open('cart')}
        >
          {!available
            ? 'Sold out'
            : fetcher.state !== 'idle'
              ? 'Added ✓'
              : (label ?? (small ? 'Add' : 'Quick add'))}
        </button>
      )}
    </CartForm>
  );
}

export function LbhProductCard({
  product,
  sticker,
  stickerTone,
  small = false,
}: {
  product: CardProduct;
  sticker?: string;
  stickerTone?: 'pink' | 'sage';
  small?: boolean;
}) {
  const variant = product.selectedOrFirstAvailableVariant;
  const story = resolveScentStory(product.handle);
  const price = variant?.price ?? product.priceRange?.minVariantPrice;
  const compareAt =
    variant?.compareAtPrice ??
    (product.compareAtPriceRange?.minVariantPrice?.amount &&
    parseFloat(product.compareAtPriceRange.minVariantPrice.amount) >
      parseFloat(price?.amount ?? '0')
      ? product.compareAtPriceRange.minVariantPrice
      : null);
  const onSale =
    compareAt && price && parseFloat(compareAt.amount) > parseFloat(price.amount);

  return (
    <article className="pcard">
      <Link
        to={`/products/${product.handle}`}
        prefetch="intent"
        aria-label={product.title}
      >
        <div className="pcard__art">
          {product.featuredImage ? (
            <Image
              data={product.featuredImage}
              sizes="(min-width: 900px) 300px, 60vw"
              loading="lazy"
            />
          ) : null}
          {sticker ? (
            <span
              className={`sticker${stickerTone === 'sage' ? ' sticker--sage' : ''}`}
            >
              {sticker}
            </span>
          ) : null}
        </div>
      </Link>
      <div className="pcard__info">
        <div className="pcard__name" style={small ? {fontSize: 18} : undefined}>
          {story?.title ?? product.title}
        </div>
        <div className="pcard__notes">
          {story ? story.heroChips.join(' · ') : ' '}
        </div>
        <div className="pcard__row">
          <span className="pcard__price">
            {price ? <Money data={price} /> : <span aria-hidden="true">—</span>}
            {onSale && compareAt ? (
              <s>
                <Money data={compareAt} />
              </s>
            ) : null}
          </span>
          {variant ? (
            <QuickAdd
              variantId={variant.id}
              available={variant.availableForSale}
              small={small}
            />
          ) : null}
        </div>
      </div>
    </article>
  );
}
