import {redirect} from 'react-router';

/**
 * Legacy filtered-collection URLs (Shopify Online Store tag-filter format,
 * e.g. /collections/functional-fragrance/perfume+fragrance+spray — these come
 * from admin nav menu items and old links) have no Hydrogen equivalent and
 * were 404ing (David 2026-07-18: "Menu — Fine Fragrance leads nowhere").
 * Permanently redirect any such URL to the bare collection.
 */
export async function loader({params}: {params: {handle: string}}) {
  return redirect(`/collections/${params.handle}`, 301);
}

export default function CollectionFilterRedirect() {
  return null;
}
