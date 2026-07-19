/**
 * The Five Dimensions — liner-note edition.
 * Metafield-driven sensory portrait for fragrance PDPs (namespace
 * lbh_dimensions, per product in Shopify admin). Styled like the liner notes
 * on a record sleeve: one image plate, a numbered track list with inline
 * scale dots, hairline rules — copy clamped to one line until tapped.
 * Character stays the visual finale. Renders nothing when no dimension
 * has copy (graceful absence).
 */
import {useEffect, useRef, useState, type CSSProperties} from 'react';

const SCALE_DIMENSIONS = [
  {key: 'texture', label: 'Texture', poles: ['Soft', 'Sharp']},
  {key: 'temperature', label: 'Temperature', poles: ['Cool', 'Warm']},
  {key: 'weight', label: 'Weight', poles: ['Airy', 'Dense']},
  {key: 'presence', label: 'Presence', poles: ['Intimate', 'Room-Filling']},
] as const;

const DEFAULT_INTRO =
  'A composition described not by its notes, but by how it lives on you.';

type DimImage = {
  url: string;
  width?: number | null;
  height?: number | null;
  altText?: string | null;
};

function clampScale(n: number): number {
  return Math.min(100, Math.max(0, Math.round(n)));
}

function parseScale(raw?: string | null): number | null {
  if (raw == null || String(raw).trim() === '') return null;
  const direct = Number(raw);
  if (Number.isFinite(direct)) return clampScale(direct);
  try {
    const parsed = JSON.parse(String(raw)) as {
      value?: string | number;
      scale_min?: string | number;
      scale_max?: string | number;
    };
    const v = Number(parsed?.value);
    if (!Number.isFinite(v)) return null;
    const min = Number(parsed?.scale_min ?? 0);
    const max = Number(parsed?.scale_max ?? 100);
    if (Number.isFinite(min) && Number.isFinite(max) && max > min) {
      return clampScale(((v - min) / (max - min)) * 100);
    }
    return clampScale(v);
  } catch {
    return null;
  }
}

function useInView<T extends HTMLElement>() {
  const ref = useRef<T>(null);
  const [inView, setInView] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) {
            setInView(true);
            io.unobserve(e.target);
          }
        });
      },
      {threshold: 0.35},
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return {ref, inView};
}

/** Inline liner-note scale: tiny pole caps flanking a hairline with a gold dot. */
function InlineScale({
  value,
  poles,
}: {
  value: number;
  poles: readonly [string, string];
}) {
  const {ref, inView} = useInView<HTMLSpanElement>();
  const pos = clampScale(value);
  return (
    <span
      ref={ref}
      className={`dim-scale${inView ? ' in' : ''}`}
      style={{'--pos': `${pos}%`} as CSSProperties}
      role="img"
      aria-label={`${poles[0]} to ${poles[1]} — ${pos} of 100 toward ${poles[1]}`}
    >
      <span className="dim-scale__pole" aria-hidden="true">
        {poles[0]}
      </span>
      <span className="dim-scale__track" aria-hidden="true">
        <span className="dim-scale__dot" />
      </span>
      <span className="dim-scale__pole" aria-hidden="true">
        {poles[1]}
      </span>
    </span>
  );
}

/**
 * One numbered track row — a true accordion: the writing is hidden until
 * the row is tapped, then unfolds (grid-rows animation, filing-drawer feel).
 */
function TrackRow({
  index,
  label,
  poles,
  copy,
  scale,
}: {
  index: number;
  label: string;
  poles: readonly [string, string];
  copy: string;
  scale: number | null;
}) {
  const [open, setOpen] = useState(false);
  return (
    <li className="dim-track">
      <button
        type="button"
        className="dim-track__head"
        aria-expanded={open}
        onClick={() => setOpen(!open)}
      >
        <span className="dim-track__no" aria-hidden="true">
          {String(index).padStart(2, '0')}
        </span>
        <span className="dim-track__name">{label}</span>
        {scale != null ? <InlineScale value={scale} poles={poles} /> : null}
        <span
          className={`dim-track__toggle${open ? ' open' : ''}`}
          aria-hidden="true"
        >
          +
        </span>
      </button>
      <div className={`dim-track__panel${open ? ' open' : ''}`}>
        <div>
          <p className="dim-track__copy">{copy}</p>
        </div>
      </div>
    </li>
  );
}

export function FiveDimensions({
  product,
  collage,
}: {
  product: any;
  collage?: string[];
}) {
  const fields = new Map<string, any>();
  for (const m of (product?.dimensions ?? []) as any[]) {
    if (m?.key) fields.set(m.key, m);
  }

  const text = (key: string): string | null => {
    const v = fields.get(key)?.value;
    return typeof v === 'string' && v.trim() ? v.trim() : null;
  };
  const image = (key: string): DimImage | null => {
    const img = fields.get(key)?.reference?.image;
    return img?.url ? (img as DimImage) : null;
  };

  const tracks = SCALE_DIMENSIONS.map((dim) => ({
    ...dim,
    copy: text(`${dim.key}_copy`),
    scale: parseScale(fields.get(`${dim.key}_scale`)?.value),
    img: image(`${dim.key}_image`),
  })).filter((dim) => Boolean(dim.copy));

  const characterCopy = text('character_copy');
  const characterImg = image('character_image');

  const collageImgs = (collage ?? []).filter(Boolean).slice(0, 4);
  if (!tracks.length && !characterCopy && !collageImgs.length) return null;

  const intro = text('dimensions_intro') ?? DEFAULT_INTRO;
  // The plate: first dimension image available; imagery carries the module.
  const plate = tracks.map((t) => t.img).find(Boolean) ?? null;

  return (
    <section className="act dim">
      {collageImgs.length ? (
        <div className="dim-backdrop" aria-hidden="true">
          <img src={collageImgs[0]} alt="" loading="lazy" />
        </div>
      ) : null}
      <div className="dim-mast" aria-hidden="true">
        <span>Fragrance Liner Notes</span>
        <span>The Five Dimensions</span>
      </div>
      <h2 className="dim-intro">{intro}</h2>

      <div className="dim-sleeve">
        {plate ? (
          <div className="dim-plate grain">
            <img
              src={plate.url}
              alt={plate.altText ?? `${product?.title ?? ''} — sensory plate`}
              width={plate.width ?? 1200}
              height={plate.height ?? 1500}
              loading="lazy"
            />
          </div>
        ) : null}

        {tracks.length || characterCopy ? (
          <ol className="dim-tracks">
            {tracks.map((dim, i) => (
              <TrackRow
                key={dim.key}
                index={i + 1}
                label={dim.label}
                poles={dim.poles}
                copy={dim.copy as string}
                scale={dim.scale}
              />
            ))}
            {/* Character rides as track 05 — same accordion row as the other
                four (David 2026-07-18: no big finale block). No scale poles. */}
            {characterCopy ? (
              <TrackRow
                key="character"
                index={tracks.length + 1}
                label="Character"
                poles={['', ''] as const}
                copy={characterCopy}
                scale={null}
              />
            ) : null}
          </ol>
        ) : null}
      </div>
    </section>
  );
}
