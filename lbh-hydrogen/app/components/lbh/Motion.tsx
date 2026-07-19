/**
 * LBH motion primitives — implements David's motion spec:
 * - FadingVideo: rAF-driven video crossfade loop (no CSS transitions, manual loop)
 * - BlurText: word-by-word blur-in on viewport entry
 * - Reveal: scroll blur-reveal wrapper
 * - Marquee / Ticker: infinite horizontal loops
 * All respect prefers-reduced-motion via CSS.
 */
import {useEffect, useRef, type ReactNode, type CSSProperties} from 'react';

const FADE_MS = 500;
const FADE_OUT_LEAD = 0.55;

/**
 * Media slot: gradient/image Ken Burns fallback + optional crossfading video.
 * Drop a video URL into `videoSrc` (or scent-stories worldMeta.videoSrc) — that's it.
 */
export function FadingVideo({
  videoSrc,
  gradient,
  imageUrl,
  className = '',
}: {
  videoSrc?: string;
  gradient?: string;
  imageUrl?: string;
  className?: string;
}) {
  const slotRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const slot = slotRef.current;
    if (!slot || !videoSrc) return;

    const v = document.createElement('video');
    v.muted = true;
    v.playsInline = true;
    v.autoplay = true;
    v.preload = 'auto';
    v.setAttribute('muted', '');
    v.setAttribute('playsinline', '');
    v.src = videoSrc;
    v.style.opacity = '0';
    slot.appendChild(v);

    let raf: number | null = null;
    let fadingOut = false;

    function fadeTo(target: number, dur: number) {
      if (raf) cancelAnimationFrame(raf);
      const start = parseFloat(v.style.opacity) || 0;
      let t0: number | null = null;
      function step(ts: number) {
        if (t0 === null) t0 = ts;
        const p = Math.min((ts - t0) / dur, 1);
        v.style.opacity = String(start + (target - start) * p);
        if (p < 1) raf = requestAnimationFrame(step);
      }
      raf = requestAnimationFrame(step);
    }

    const onLoaded = () => {
      v.style.opacity = '0';
      v.play().catch(() => {});
      fadeTo(1, FADE_MS);
    };
    const onTime = () => {
      const rem = v.duration - v.currentTime;
      if (!fadingOut && rem <= FADE_OUT_LEAD && rem > 0) {
        fadingOut = true;
        fadeTo(0, FADE_MS);
      }
    };
    const onEnded = () => {
      v.style.opacity = '0';
      setTimeout(() => {
        v.currentTime = 0;
        v.play().catch(() => {});
        fadingOut = false;
        fadeTo(1, FADE_MS);
      }, 100);
    };

    v.addEventListener('loadeddata', onLoaded);
    v.addEventListener('timeupdate', onTime);
    v.addEventListener('ended', onEnded);

    return () => {
      if (raf) cancelAnimationFrame(raf);
      v.removeEventListener('loadeddata', onLoaded);
      v.removeEventListener('timeupdate', onTime);
      v.removeEventListener('ended', onEnded);
      v.remove();
    };
  }, [videoSrc]);

  return (
    <div ref={slotRef} className={`media-slot ${className}`}>
      {imageUrl ? (
        <img className="kb-img kb" src={imageUrl} alt="" loading="eager" />
      ) : (
        <div className="kb" style={{background: gradient}} />
      )}
    </div>
  );
}

/** Word-by-word blur-in headline. */
export function BlurText({
  text,
  as: Tag = 'h1',
  className = '',
}: {
  text: string;
  as?: any;
  className?: string;
}) {
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const spans = el.querySelectorAll<HTMLElement>('.blur-word');
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (!e.isIntersecting) return;
          spans.forEach((s, i) => {
            setTimeout(() => s.classList.add('in'), i * 100);
          });
          io.unobserve(el);
        });
      },
      {threshold: 0.1},
    );
    io.observe(el);
    return () => io.disconnect();
  }, [text]);

  const words = text.trim().split(/\s+/);
  return (
    <Tag ref={ref} className={className} aria-label={text}>
      {words.map((w, i) => (
        <span key={i} className="blur-word" aria-hidden="true">
          {w}
          {i < words.length - 1 ? ' ' : ''}
        </span>
      ))}
    </Tag>
  );
}

/**
 * Focus line — playful word-by-word pop (BlurText pattern, overshoot ease).
 * Each word starts blurred/rotated/scaled down and springs crisp with a 90ms
 * stagger on viewport entry. Reduced motion renders static via CSS.
 */
export function FocusLine({
  text,
  as: Tag = 'p',
  className = '',
}: {
  text: string;
  as?: any;
  className?: string;
}) {
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const spans = el.querySelectorAll<HTMLElement>('.focus-word');
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (!e.isIntersecting) return;
          spans.forEach((s, i) => {
            setTimeout(() => s.classList.add('in'), i * 90);
          });
          io.unobserve(el);
        });
      },
      {threshold: 0.3},
    );
    io.observe(el);
    return () => io.disconnect();
  }, [text]);

  const words = text.trim().split(/\s+/);
  return (
    <Tag ref={ref} className={className} aria-label={text}>
      {words.map((w, i) => (
        <span key={i} aria-hidden="true">
          <span className="focus-word">{w}</span>
          {i < words.length - 1 ? ' ' : ''}
        </span>
      ))}
    </Tag>
  );
}

/** Scroll blur-reveal wrapper. */
export function Reveal({
  children,
  className = '',
  as: Tag = 'div',
  style,
}: {
  children: ReactNode;
  className?: string;
  as?: any;
  style?: CSSProperties;
}) {
  const ref = useRef<HTMLElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) {
            e.target.classList.add('in');
            io.unobserve(e.target);
          }
        });
      },
      {threshold: 0.12},
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return (
    <Tag ref={ref} className={`reveal ${className}`} style={style}>
      {children}
    </Tag>
  );
}

/** Announcement marquee (items doubled for the seamless loop). */
export function Marquee({items}: {items: string[]}) {
  const doubled = [...items, ...items];
  return (
    <div className="marquee" aria-hidden="true">
      <div className="marquee__track">
        {doubled.map((t, i) => (
          <span key={i}>{t}</span>
        ))}
      </div>
    </div>
  );
}

/** Ambient serif ticker for world PDPs (note names). */
export function Ticker({items}: {items: string[]}) {
  const row = [...items, ...items];
  return (
    <div className="ticker" aria-hidden="true">
      <div className="ticker__track">
        {row.map((t, i) => (
          <span key={i}>
            {t}
            <span style={{margin: '0 0 0 40px'}}>·</span>
          </span>
        ))}
      </div>
    </div>
  );
}
