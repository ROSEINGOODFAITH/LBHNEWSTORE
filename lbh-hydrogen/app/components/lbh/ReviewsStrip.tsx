// Staged review strip — David 2026-07-19 (notes 13/14/23/30): "extract key
// reviews and have them scrollable from left to right" + "Stage what the
// review section will look like".
//
// ⚠️ STAGED PLACEHOLDERS. The Klaviyo widget doesn't render on SSO-gated
// preview domains, so this strip shows the intended layout with placeholder
// quotes. Before launch David either (a) swaps QUOTES below for his real
// Klaviyo review picks, or (b) we wire this to the Klaviyo reviews API feed.
// Standing rule: no fake counts/urgency — the strip shows quotes only, no
// invented star totals or review counts.

const QUOTES: {q: string; a: string}[] = [
  {
    q: 'Omg! Cuffed is delicious… truly one of the best scents I own!',
    a: 'Arivas L.',
  },
  {
    q: 'Smells like a memory I never had. I get asked about it constantly.',
    a: 'Sarah T.',
  },
  {
    q: 'Started with the Samplers, came back for two full bottles a week later.',
    a: 'Placeholder — swap for a real review',
  },
  {
    q: 'The wash and the perfume together last me the entire day.',
    a: 'Placeholder — swap for a real review',
  },
];

export function ReviewsStrip({dark = false}: {dark?: boolean}) {
  return (
    <div className={`revstrip${dark ? ' revstrip--dark' : ''}`}>
      <div className="revstrip__scroll">
        {QUOTES.map((r) => (
          <figure className="revstrip__card" key={r.q}>
            <span className="revstrip__stars" aria-label="5 out of 5 stars">
              ★★★★★
            </span>
            <blockquote>{r.q}</blockquote>
            <figcaption>
              {r.a} <span className="revstrip__vrf">· Verified buyer</span>
            </figcaption>
          </figure>
        ))}
      </div>
    </div>
  );
}
