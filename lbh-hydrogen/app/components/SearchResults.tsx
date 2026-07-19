import {Link} from 'react-router';
import {Image, Money, Pagination} from '@shopify/hydrogen';
import {urlWithTrackingParams, type RegularSearchReturn} from '~/lib/search';

type SearchItems = RegularSearchReturn['result']['items'];
type PartialSearchResult<ItemType extends keyof SearchItems> = Pick<
  SearchItems,
  ItemType
> &
  Pick<RegularSearchReturn, 'term'>;

type SearchResultsProps = RegularSearchReturn & {
  children: (args: SearchItems & {term: string}) => React.ReactNode;
};

export function SearchResults({
  term,
  result,
  children,
}: Omit<SearchResultsProps, 'error' | 'type'>) {
  if (!result?.total) {
    return null;
  }

  return children({...result.items, term});
}

SearchResults.Articles = SearchResultsArticles;
SearchResults.Pages = SearchResultsPages;
SearchResults.Products = SearchResultsProducts;
SearchResults.Empty = SearchResultsEmpty;

function SearchResultsArticles({
  term,
  articles,
}: PartialSearchResult<'articles'>) {
  if (!articles?.nodes.length) {
    return null;
  }

  return (
    <div className="search-result">
      <h2>Journal</h2>
      <div className="search-links">
        {articles?.nodes?.map((article) => {
          const articleUrl = urlWithTrackingParams({
            baseUrl: `/blogs/${article.handle}`,
            trackingParams: article.trackingParameters,
            term,
          });

          return (
            <Link prefetch="intent" to={articleUrl} key={article.id}>
              {article.title}
            </Link>
          );
        })}
      </div>
    </div>
  );
}

function SearchResultsPages({term, pages}: PartialSearchResult<'pages'>) {
  if (!pages?.nodes.length) {
    return null;
  }

  return (
    <div className="search-result">
      <h2>Pages</h2>
      <div className="search-links">
        {pages?.nodes?.map((page) => {
          const pageUrl = urlWithTrackingParams({
            baseUrl: `/pages/${page.handle}`,
            trackingParams: page.trackingParameters,
            term,
          });

          return (
            <Link prefetch="intent" to={pageUrl} key={page.id}>
              {page.title}
            </Link>
          );
        })}
      </div>
    </div>
  );
}

function SearchResultsProducts({
  term,
  products,
}: PartialSearchResult<'products'>) {
  if (!products?.nodes.length) {
    return null;
  }

  return (
    <div className="search-result">
      <h2>Products</h2>
      <Pagination connection={products}>
        {({nodes, isLoading, NextLink, PreviousLink}) => {
          const ItemsMarkup = nodes.map((product) => {
            const productUrl = urlWithTrackingParams({
              baseUrl: `/products/${product.handle}`,
              trackingParams: product.trackingParameters,
              term,
            });

            const price = product?.selectedOrFirstAvailableVariant?.price;
            const image = product?.selectedOrFirstAvailableVariant?.image;

            return (
              <Link
                className="pcard"
                prefetch="intent"
                to={productUrl}
                key={product.id}
              >
                <div className="pcard__art">
                  {image && (
                    <Image
                      data={image}
                      alt={product.title}
                      aspectRatio="4/5"
                      sizes="(min-width: 900px) 320px, 45vw"
                    />
                  )}
                </div>
                <div className="pcard__info">
                  <p className="pcard__name">{product.title}</p>
                  <div className="pcard__row">
                    <span className="pcard__price">
                      {price && <Money data={price} />}
                    </span>
                  </div>
                </div>
              </Link>
            );
          });

          return (
            <div>
              <PreviousLink className="btn btn--ghost pagination-link">
                {isLoading ? 'Loading…' : <span>↑ Load previous</span>}
              </PreviousLink>
              <div className="products-grid">{ItemsMarkup}</div>
              <NextLink className="btn btn--ghost pagination-link">
                {isLoading ? 'Loading…' : <span>Load more ↓</span>}
              </NextLink>
            </div>
          );
        }}
      </Pagination>
    </div>
  );
}

function SearchResultsEmpty() {
  return (
    <div className="search-empty">
      <p>
        Nothing in the house by that name — try another word, or wander the
        shelves instead.
      </p>
      <Link className="btn btn--ghost" to="/collections/all">
        Browse everything
      </Link>
    </div>
  );
}
