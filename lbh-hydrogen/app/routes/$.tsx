import {Link, data} from 'react-router';
import type {Route} from './+types/$';

export const meta: Route.MetaFunction = () => {
  return [{title: `Laurel Bath House | Page not found`}];
};

export async function loader(_args: Route.LoaderArgs) {
  // Render the styled 404 page below while still returning a 404 status.
  return data(null, {status: 404});
}

export default function CatchAllPage() {
  return (
    <div className="notfound">
      <span className="eyebrow">404</span>
      <h1>Lost in the house.</h1>
      <p>
        This door doesn&rsquo;t lead anywhere — but the good rooms are just
        down the hall.
      </p>
      <div className="notfound__ctas">
        <Link className="btn btn--ink" to="/">
          Home
        </Link>
        <Link className="btn btn--ghost" to="/collections/all">
          Shop all
        </Link>
      </div>
    </div>
  );
}
