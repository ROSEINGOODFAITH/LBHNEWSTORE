/* ============================================================
   LBH v2 — shared JS
   Cart (localStorage, tier discounts, free-ship bar) ·
   FadingVideo (rAF crossfade per motion spec) ·
   BlurText · scroll reveals · sticky ATC · ritual price math
   ============================================================ */
(function () {
  'use strict';

  /* ---------------- FadingVideo ----------------
     Custom rAF crossfade, no CSS transitions, manual loop.
     Usage: <div class="media-slot" data-video-src="URL"><div class="kb"></div></div>
     If data-video-src is empty, the .kb gradient (Ken Burns) stays. */
  var FADE_MS = 500, FADE_OUT_LEAD = 0.55;

  function initFadingVideo(slot) {
    var src = slot.getAttribute('data-video-src');
    if (!src) return;
    var v = document.createElement('video');
    v.muted = true; v.playsInline = true; v.autoplay = true; v.preload = 'auto';
    v.setAttribute('muted', ''); v.setAttribute('playsinline', '');
    v.src = src; v.style.opacity = '0';
    slot.appendChild(v);

    var raf = null, fadingOut = false;

    function fadeTo(target, dur) {
      if (raf) cancelAnimationFrame(raf);
      var start = parseFloat(v.style.opacity) || 0, t0 = null;
      function step(ts) {
        if (t0 === null) t0 = ts;
        var p = Math.min((ts - t0) / dur, 1);
        v.style.opacity = String(start + (target - start) * p);
        if (p < 1) raf = requestAnimationFrame(step);
      }
      raf = requestAnimationFrame(step);
    }

    v.addEventListener('loadeddata', function () {
      v.style.opacity = '0';
      v.play().catch(function () {});
      fadeTo(1, FADE_MS);
    });
    v.addEventListener('timeupdate', function () {
      var rem = v.duration - v.currentTime;
      if (!fadingOut && rem <= FADE_OUT_LEAD && rem > 0) { fadingOut = true; fadeTo(0, FADE_MS); }
    });
    v.addEventListener('ended', function () {
      v.style.opacity = '0';
      setTimeout(function () {
        v.currentTime = 0; v.play().catch(function () {});
        fadingOut = false; fadeTo(1, FADE_MS);
      }, 100);
    });
  }
  document.querySelectorAll('.media-slot[data-video-src]').forEach(initFadingVideo);

  /* ---------------- BlurText (word-by-word) ---------------- */
  document.querySelectorAll('[data-blur-text]').forEach(function (el) {
    var words = el.textContent.trim().split(/\s+/);
    el.innerHTML = words.map(function (w) {
      return '<span class="blur-word">' + w + '</span>';
    }).join(' ');
    var spans = el.querySelectorAll('.blur-word');
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (!e.isIntersecting) return;
        spans.forEach(function (s, i) {
          setTimeout(function () { s.classList.add('in'); }, i * 100);
        });
        io.unobserve(el);
      });
    }, { threshold: 0.1 });
    io.observe(el);
  });

  /* ---------------- scroll reveals ---------------- */
  var rio = new IntersectionObserver(function (es) {
    es.forEach(function (e) {
      if (e.isIntersecting) { e.target.classList.add('in'); rio.unobserve(e.target); }
    });
  }, { threshold: 0.12 });
  document.querySelectorAll('.reveal').forEach(function (el) { rio.observe(el); });

  /* ---------------- Cart ---------------- */
  var SHIP_FREE = 29;
  function load() { try { return JSON.parse(localStorage.getItem('lbh-cart-v2')) || []; } catch (e) { return []; } }
  function save(items) { localStorage.setItem('lbh-cart-v2', JSON.stringify(items)); }

  var cart = {
    items: load(),
    add: function (item) {
      var found = this.items.find(function (i) { return i.id === item.id; });
      if (found) found.qty += 1; else this.items.push(Object.assign({ qty: 1 }, item));
      save(this.items); render(); bumpPills();
    },
    remove: function (id) {
      this.items = this.items.filter(function (i) { return i.id !== id; });
      save(this.items); render();
    },
    count: function () { return this.items.reduce(function (n, i) { return n + i.qty; }, 0); },
    subtotal: function () { return this.items.reduce(function (n, i) { return n + i.price * i.qty; }, 0); },
    tierDiscount: function () {
      var c = this.count();
      return c >= 4 ? 0.20 : c === 3 ? 0.15 : c === 2 ? 0.10 : 0;
    },
    total: function () { return this.subtotal() * (1 - this.tierDiscount()); }
  };
  window.cart = cart;

  function bumpPills() {
    document.querySelectorAll('.cart-pill em').forEach(function (e) {
      e.textContent = cart.count();
      e.classList.add('pop');
      setTimeout(function () { e.classList.remove('pop'); }, 320);
    });
  }

  function render() {
    document.querySelectorAll('.cart-pill em').forEach(function (e) { e.textContent = cart.count(); });
    var lines = document.getElementById('cartLines');
    if (!lines) return;
    if (!cart.items.length) {
      lines.innerHTML = '<div class="cart-empty">The house is empty. For now.</div>';
    } else {
      lines.innerHTML = cart.items.map(function (i) {
        return '<div class="cart-line">' +
          '<div class="cart-line__thumb" style="background:' + (i.art || 'var(--cream-deep)') + '"></div>' +
          '<div class="cart-line__label">' + i.name + '<small>' + (i.meta || '') + (i.qty > 1 ? ' · ×' + i.qty : '') + '</small></div>' +
          '<span class="cart-line__price">$' + (i.price * i.qty).toFixed(0) + '</span>' +
          '<button aria-label="Remove" data-remove="' + i.id + '">✕</button></div>';
      }).join('');
      lines.querySelectorAll('[data-remove]').forEach(function (b) {
        b.addEventListener('click', function () { cart.remove(b.getAttribute('data-remove')); });
      });
    }
    var fill = document.getElementById('shipFill'), label = document.getElementById('shipLabel');
    if (fill && label) {
      var sub = cart.subtotal();
      fill.style.width = Math.min(sub / SHIP_FREE * 100, 100) + '%';
      label.textContent = sub >= SHIP_FREE ? 'Free shipping unlocked. Naturally.' :
        'You’re $' + (SHIP_FREE - sub).toFixed(0) + ' from free shipping.';
    }
    var tierEl = document.getElementById('cartTier');
    if (tierEl) {
      var c = cart.count(), d = cart.tierDiscount();
      tierEl.textContent = d > 0
        ? 'House discount: ' + (d * 100) + '% off applied' + (c < 4 ? ' — add ' + (c === 2 ? 1 : 1) + ' more for ' + (c === 2 ? 15 : 20) + '%' : '')
        : c === 1 ? 'Add a 2nd item — 10% off everything' : '';
    }
    var ck = document.getElementById('checkoutBtn');
    if (ck) ck.textContent = 'Checkout · $' + cart.total().toFixed(0);
  }

  /* add buttons: data-add + data-id/name/price/meta/art */
  document.querySelectorAll('[data-add]').forEach(function (b) {
    b.addEventListener('click', function (ev) {
      ev.preventDefault(); ev.stopPropagation();
      cart.add({
        id: b.getAttribute('data-id') || b.getAttribute('data-name'),
        name: b.getAttribute('data-name') || 'Item',
        price: parseFloat(b.getAttribute('data-price') || '0'),
        meta: b.getAttribute('data-meta') || '',
        art: b.getAttribute('data-art') || ''
      });
      if (b.classList.contains('qadd')) {
        var t = b.textContent;
        b.classList.add('added'); b.textContent = 'Added ✓';
        setTimeout(function () { b.classList.remove('added'); b.textContent = t; }, 1600);
      }
    });
  });

  /* drawer */
  document.querySelectorAll('[data-open-drawer]').forEach(function (b) {
    b.addEventListener('click', function () { document.body.classList.add('drawer-open'); render(); });
  });
  document.querySelectorAll('[data-close-drawer]').forEach(function (b) {
    b.addEventListener('click', function () { document.body.classList.remove('drawer-open'); });
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') document.body.classList.remove('drawer-open');
  });

  /* ---------------- ritual price math (PDP) ---------------- */
  var ritual = document.querySelector('[data-ritual]');
  if (ritual) {
    var base = parseFloat(ritual.getAttribute('data-base'));
    var boxes = ritual.querySelectorAll('input[type=checkbox]');
    var tot = document.getElementById('ritTotal'), sv = document.getElementById('ritSave');
    var atc = document.getElementById('mainAtc'), sticky = document.getElementById('stickyPrice');
    function recalc() {
      var extra = 0, saveAmt = 0;
      boxes.forEach(function (c) {
        if (c.checked) { extra += parseFloat(c.dataset.price); saveAmt += parseFloat(c.dataset.save || 0); }
      });
      var t = base + extra;
      if (tot) tot.textContent = '$' + t;
      if (sv) sv.textContent = saveAmt ? 'saving $' + saveAmt : '';
      if (atc) {
        atc.textContent = extra ? 'Add the ritual — $' + t : 'Add to cart — $' + base;
        atc.setAttribute('data-price', t);
        atc.setAttribute('data-name', extra ? 'The Full Cannoli (ritual)' : 'Cannoli Eau de Parfum');
      }
      if (sticky) sticky.textContent = '$' + t;
    }
    boxes.forEach(function (c) { c.addEventListener('change', recalc); });
    recalc();
  }

  /* ---------------- sticky ATC ---------------- */
  var mainAtc = document.getElementById('mainAtc'), stickyBar = document.getElementById('stickyAtc');
  if (mainAtc && stickyBar) {
    var sio = new IntersectionObserver(function (entries) {
      stickyBar.classList.toggle('show', !entries[0].isIntersecting);
    }, { threshold: 0 });
    sio.observe(mainAtc);
  }

  render();
})();
