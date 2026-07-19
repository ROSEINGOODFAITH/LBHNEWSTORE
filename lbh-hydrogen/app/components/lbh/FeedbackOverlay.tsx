/**
 * Review-mode feedback overlay — PREVIEW BUILDS ONLY.
 * Lets David click any element and pin a note to it; notes persist in
 * localStorage and export to the clipboard as structured markdown to paste
 * back to Claude for fixes.
 *
 * Enabled automatically on *.myshopify.dev (Oxygen previews) and localhost,
 * or force with ?feedback=1 (persists); disable with ?feedback=0.
 * Never renders on the production domain.
 */
import {useEffect, useRef, useState} from 'react';

type Note = {
  id: string;
  page: string;
  selector: string;
  snippet: string;
  note: string;
  viewport: string;
  ts: string;
};

const LS_KEY = 'lbh-review-notes';
const LS_ENABLED = 'lbh-review-enabled';

function cssPath(el: Element): string {
  const parts: string[] = [];
  let node: Element | null = el;
  while (node && node !== document.body && parts.length < 5) {
    let part = node.tagName.toLowerCase();
    const cls = Array.from(node.classList)
      .filter((c) => !c.startsWith('fb-'))
      .slice(0, 2);
    if (cls.length) part += '.' + cls.join('.');
    parts.unshift(part);
    node = node.parentElement;
  }
  return parts.join(' > ');
}

export function FeedbackOverlay() {
  const [enabled, setEnabled] = useState(false);
  const [open, setOpen] = useState(false);
  const [picking, setPicking] = useState(false);
  const [notes, setNotes] = useState<Note[]>([]);
  const [draft, setDraft] = useState<{selector: string; snippet: string} | null>(null);
  const [copied, setCopied] = useState(false);
  const textRef = useRef<HTMLTextAreaElement>(null);

  // enable/disable detection (client only)
  useEffect(() => {
    const host = window.location.hostname;
    const params = new URLSearchParams(window.location.search);
    if (params.get('feedback') === '0') {
      localStorage.setItem(LS_ENABLED, '0');
      setEnabled(false);
      return;
    }
    const forced =
      params.get('feedback') === '1' || localStorage.getItem(LS_ENABLED) === '1';
    const previewHost =
      host.endsWith('.myshopify.dev') || host === 'localhost' || host.endsWith('.trycloudflare.com');
    if (params.get('feedback') === '1') localStorage.setItem(LS_ENABLED, '1');
    setEnabled(previewHost || forced);
    try {
      setNotes(JSON.parse(localStorage.getItem(LS_KEY) || '[]') as Note[]);
    } catch {
      setNotes([]);
    }
  }, []);

  // element picking
  useEffect(() => {
    if (!picking) return;
    let lastEl: HTMLElement | null = null;
    const over = (e: MouseEvent) => {
      const t = e.target as HTMLElement;
      if (t.closest('.fb-ui')) return;
      if (lastEl) lastEl.style.outline = '';
      lastEl = t;
      t.style.outline = '2px dashed #e08a99';
    };
    const click = (e: MouseEvent) => {
      const t = e.target as HTMLElement;
      if (t.closest('.fb-ui')) return;
      e.preventDefault();
      e.stopPropagation();
      if (lastEl) lastEl.style.outline = '';
      setDraft({
        selector: cssPath(t),
        snippet: (t.textContent || '').trim().slice(0, 60),
      });
      setPicking(false);
    };
    document.addEventListener('mouseover', over, true);
    document.addEventListener('click', click, true);
    return () => {
      document.removeEventListener('mouseover', over, true);
      document.removeEventListener('click', click, true);
      if (lastEl) lastEl.style.outline = '';
    };
  }, [picking]);

  useEffect(() => {
    if (draft && textRef.current) textRef.current.focus();
  }, [draft]);

  if (!enabled) return null;

  const save = (arr: Note[]) => {
    setNotes(arr);
    localStorage.setItem(LS_KEY, JSON.stringify(arr));
  };

  const addNote = () => {
    const text = textRef.current?.value.trim();
    if (!text || !draft) return;
    save([
      ...notes,
      {
        id: String(Date.now()),
        page: window.location.pathname,
        selector: draft.selector,
        snippet: draft.snippet,
        note: text,
        viewport: `${window.innerWidth}×${window.innerHeight}`,
        ts: new Date().toISOString().slice(0, 16),
      },
    ]);
    setDraft(null);
  };

  const copyAll = async () => {
    const md = notes
      .map(
        (n, i) =>
          `${i + 1}. [${n.page}] (${n.viewport}) ${n.selector}${
            n.snippet ? ` — "${n.snippet}"` : ''
          }\n   → ${n.note}`,
      )
      .join('\n');
    await navigator.clipboard.writeText(
      `LBH review notes (${notes.length}):\n${md}`,
    );
    setCopied(true);
    setTimeout(() => setCopied(false), 1600);
  };

  return (
    <div className="fb-ui">
      {/* launcher */}
      <button
        className="fb-launch"
        onClick={() => setOpen(!open)}
        aria-label="Review notes"
      >
        ✎ Notes{notes.length ? ` · ${notes.length}` : ''}
      </button>

      {picking ? <div className="fb-hint">Tap the thing that's wrong…</div> : null}

      {open ? (
        <div className="fb-panel">
          <div className="fb-panel__head">
            <b>Review notes</b>
            <button onClick={() => setOpen(false)} aria-label="Close">✕</button>
          </div>
          <button
            className="fb-add"
            onClick={() => {
              setOpen(false);
              setPicking(true);
            }}
          >
            ＋ Add note (then tap an element)
          </button>
          <div className="fb-list">
            {notes.length === 0 ? (
              <p className="fb-empty">No notes yet. Tap "Add note", then tap anything on the page.</p>
            ) : (
              notes.map((n) => (
                <div key={n.id} className="fb-note">
                  <small>
                    {n.page} · {n.selector}
                  </small>
                  <p>{n.note}</p>
                  <button
                    onClick={() => save(notes.filter((x) => x.id !== n.id))}
                    aria-label="Delete note"
                  >
                    Delete
                  </button>
                </div>
              ))
            )}
          </div>
          {notes.length ? (
            <div className="fb-actions">
              <button className="fb-copy" onClick={copyAll}>
                {copied ? 'Copied ✓ — paste to Claude' : 'Copy all for Claude'}
              </button>
              <button className="fb-clear" onClick={() => save([])}>
                Clear
              </button>
            </div>
          ) : null}
        </div>
      ) : null}

      {draft ? (
        <div className="fb-modal">
          <div className="fb-modal__card">
            <small>{draft.selector}</small>
            {draft.snippet ? <em>"{draft.snippet}"</em> : null}
            <textarea
              ref={textRef}
              placeholder="What's wrong here? (spacing, copy, image, size…)"
              rows={3}
            />
            <div className="fb-actions">
              <button className="fb-copy" onClick={addNote}>Save note</button>
              <button className="fb-clear" onClick={() => setDraft(null)}>Cancel</button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
