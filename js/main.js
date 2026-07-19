/* ============================================================
   LAUREL BATH HOUSE — main.js
   Theme toggle · Cart state · Cart drawer · Tier ladder ·
   ATC sync · Form validation · Quiz · Configurator
   ============================================================ */

(function () {
  'use strict';

  /* ── THEME ────────────────────────────── */
  var d = localStorage.getItem('lbh-theme') ||
    (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
  var root = document.documentElement;
  root.setAttribute('data-theme', d);

  function setTheme(next) {
    d = next;
    root.setAttribute('data-theme', d);
    localStorage.setItem('lbh-theme', d);
    document.querySelectorAll('[data-theme-toggle]').forEach(paintIcon);
  }

  function paintIcon(btn) {
    if (!btn) return;
    btn.setAttribute('aria-label', d === 'dark' ? 'Switch to light mode' : 'Switch to dark mode');
    btn.innerHTML = d === 'dark'
      ? '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="5"/><path d="M12 1v2M12 21v2M4.22 4.22l1.42 1.42M18.36 18.36l1.42 1.42M1 12h2M21 12h2M4.22 19.78l1.42-1.42M18.36 5.64l1.42-1.42"/></svg>'
      : '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>';
  }

  document.querySelectorAll('[data-theme-toggle]').forEach(function (btn) {
    paintIcon(btn);
    btn.addEventListener('click', function () { setTheme(d === 'dark' ? 'light' : 'dark'); });
  });

  /* ── CART STATE ──────────────────────── */
  var cart = {
    items: JSON.parse(localStorage.getItem('lbh-cart') || '[]'),
    FREE_SHIP_THRESHOLD: 75,

    save: function () {
      localStorage.setItem('lbh-cart', JSON.stringify(this.items));
    },

    add: function (item) {
      var existing = this.items.find(function (i) { return i.id === item.id; });
      if (existing) { existing.qty += 1; }
      else { this.items.push(Object.assign({ qty: 1 }, item)); }
      this.save();
      this.render();
      openCartDrawer();
    },

    remove: function (id) {
      this.items = this.items.filter(function (i) { return i.id !== id; });
      this.save();
      this.render();
    },

    total: function () {
      return this.items.reduce(function (s, i) { return s + i.price * i.qty; }, 0);
    },

    count: function () {
      return this.items.reduce(function (s, i) { return s + i.qty; }, 0);
    },

    tierDiscount: function () {
      var n = this.count();
      if (n >= 4) return 0.20;
      if (n >= 3) return 0.15;
      if (n >= 2) return 0.10;
      return 0;
    },

    render: function () {
      this._updateCount();
      this._updateDrawer();
    },

    _updateCount: function () {
      var c = this.count();
      document.querySelectorAll('.nav__cart-count').forEach(function (el) {
        el.textContent = c;
      });
      document.querySelectorAll('[data-cart-count]').forEach(function (el) {
        el.textContent = c;
      });
    },

    _updateDrawer: function () {
      var body = document.querySelector('.cart-drawer__body');
      if (!body) return;
      var self = this;
      var items = this.items;
      var total = this.total();
      var discount = this.tierDiscount();
      var discountedTotal = total * (1 - discount);
      var toFreeShip = Math.max(0, this.FREE_SHIP_THRESHOLD - discountedTotal);
      var shipPct = Math.min(100, (discountedTotal / this.FREE_SHIP_THRESHOLD) * 100);
      var tierPct = Math.min(100, (this.count() / 4) * 100);

      if (items.length === 0) {
        body.innerHTML = '<div class="cart-empty"><p>Your bag is empty.</p><a href="shop.html" class="btn btn--outline">SHOP NOW</a></div>';
        this._updateFooter(0, 0);
        return;
      }

      var html = '';

      // tier progress
      html += '<div class="cart-tier">' +
        '<div class="cart-tier__head">★ VOLUME LOVE — STACK THE HOUSE</div>' +
        '<div class="cart-tier__bar"><div class="cart-tier__fill" style="width:' + tierPct + '%"></div></div>' +
        '<div class="cart-tier__label">' +
          (discount > 0
            ? 'You\'re saving <strong>' + Math.round(discount * 100) + '%</strong> — ' + (this.count() < 4 ? 'add ' + (4 - this.count()) + ' more for 20% off' : 'max discount unlocked!')
            : 'Add 2+ items to unlock volume savings') +
        '</div></div>';

      // shipping progress
      html += '<div class="cart-ship">' +
        '<div class="cart-ship__head">★ FREE U.S. SHIPPING OVER $75</div>' +
        '<div class="cart-ship__bar"><div class="cart-ship__fill" style="width:' + shipPct + '%"></div></div>' +
        '<div class="cart-ship__label">' +
          (toFreeShip > 0 ? '$' + toFreeShip.toFixed(0) + ' away from free shipping' : '✓ Free shipping unlocked!') +
        '</div></div>';

      // items
      items.forEach(function (item) {
        html += '<div class="cart-item">' +
          '<div class="cart-item__art" style="background:' + (item.color || '#f5ecdc') + '"><span>' + item.name + '</span></div>' +
          '<div><div class="cart-item__name">' + item.name + '</div><div class="cart-item__type">' + item.type + ' · qty ' + item.qty + '</div></div>' +
          '<div><div class="cart-item__price">$' + (item.price * item.qty).toFixed(0) + '</div>' +
          '<button class="cart-item__remove" data-remove="' + item.id + '" aria-label="Remove ' + item.name + '">✕</button></div>' +
          '</div>';
      });

      // discovery set upsell if not in cart
      var hasDiscovery = items.find(function (i) { return i.id === 'discovery-set'; });
      if (!hasDiscovery) {
        html += '<div class="cart-upsell">' +
          '<div class="cart-upsell__label">★ YOU MIGHT ALSO WANT</div>' +
          '<div class="cart-upsell__text">Not sure what else? Try the Discovery Set — 3 samples + $20 credit.</div>' +
          '<button class="btn btn--small btn--outline" data-upsell="discovery">ADD DISCOVERY SET · $25</button>' +
          '</div>';
      }

      body.innerHTML = html;

      // bind remove buttons
      body.querySelectorAll('[data-remove]').forEach(function (btn) {
        btn.addEventListener('click', function () { self.remove(btn.dataset.remove); });
      });

      // bind upsell
      var upsellBtn = body.querySelector('[data-upsell]');
      if (upsellBtn) {
        upsellBtn.addEventListener('click', function () {
          self.add({ id: 'discovery-set', name: 'Discovery Set', type: '3 × 2mL + $20 credit', price: 25, color: '#f4b8c2' });
        });
      }

      this._updateFooter(discountedTotal, discount);
    },

    _updateFooter: function (total, discount) {
      var footer = document.querySelector('.cart-subtotal__amount');
      if (footer) footer.textContent = '$' + total.toFixed(2);
      var savings = document.querySelector('.cart-savings-note');
      if (savings) {
        savings.style.display = discount > 0 ? 'block' : 'none';
        savings.textContent = 'Volume discount applied: ' + Math.round(discount * 100) + '% off';
      }
    }
  };

  /* ── CART DRAWER ─────────────────────── */
  function openCartDrawer() {
    var drawer = document.querySelector('.cart-drawer');
    var overlay = document.querySelector('.cart-overlay');
    if (drawer) drawer.classList.add('open');
    if (overlay) overlay.classList.add('open');
    document.body.style.overflow = 'hidden';
    cart.render();
  }

  function closeCartDrawer() {
    var drawer = document.querySelector('.cart-drawer');
    var overlay = document.querySelector('.cart-overlay');
    if (drawer) drawer.classList.remove('open');
    if (overlay) overlay.classList.remove('open');
    document.body.style.overflow = '';
  }

  document.addEventListener('click', function (e) {
    if (e.target.closest('.nav__cart') || e.target.closest('[data-open-cart]')) {
      e.preventDefault();
      openCartDrawer();
    }
    if (e.target.closest('.cart-drawer__close') || e.target.closest('.cart-overlay')) {
      closeCartDrawer();
    }
  });

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') closeCartDrawer();
  });

  /* ── ATC SYNC (PDP) ──────────────────── */
  var prices  = ['$90.00', '$168.00', '$216.00', '$76.50/mo'];
  var labels  = ['ADD TO BAG', 'ADD DUO TO BAG', 'CONFIGURE BUNDLE', 'START SUBSCRIPTION'];
  var amounts = [90, 168, 216, 76.50];

  var radios   = document.querySelectorAll('input[name="buy"]');
  var atcPrice = document.querySelector('.atc__price');
  var atcLabel = document.querySelector('.atc__label');
  var selectedVariantIdx = 0;

  radios.forEach(function (r, i) {
    r.addEventListener('change', function () {
      selectedVariantIdx = i;
      if (atcPrice) atcPrice.textContent = prices[i];
      if (atcLabel) atcLabel.textContent = labels[i];
      // sync sticky ATC
      var stickyPrice = document.querySelector('.atc-sticky .atc__price');
      var stickyLabel = document.querySelector('.atc-sticky .atc__label');
      if (stickyPrice) stickyPrice.textContent = prices[i];
      if (stickyLabel) stickyLabel.textContent = labels[i];
    });
  });

  /* ── ATC BUTTON ──────────────────────── */
  document.addEventListener('click', function (e) {
    var btn = e.target.closest('.atc');
    if (!btn) return;
    if (btn.classList.contains('atc--waitlist')) return; // pre-order, don't add
    var name   = document.querySelector('.pdp__title')?.textContent?.trim() || 'Fragrance';
    var type   = ['50ML EDP', 'Daily Ritual Duo', 'Bundle of 3', 'Subscribe & Save'][selectedVariantIdx] || '50ML EDP';
    var price  = amounts[selectedVariantIdx] || 90;
    var artEl  = document.querySelector('.pdp__media');
    var color  = artEl ? window.getComputedStyle(artEl).getPropertyValue('--scent-color') : '#f4b8c2';
    cart.add({ id: name.toLowerCase().replace(/\s+/g, '-') + '-' + selectedVariantIdx, name: name, type: type, price: price, color: '#e08a99' });
  });

  /* ── TIER LADDER (PDP highlight) ──────── */
  function updatePDPTiers() {
    var n = cart.count();
    document.querySelectorAll('.tiers__row .tier').forEach(function (el, i) {
      el.classList.toggle('tier--active', (i === 0 && n >= 2) || (i === 1 && n >= 3) || (i === 2 && n >= 4));
    });
  }
  updatePDPTiers();

  /* ── EMAIL FORMS ─────────────────────── */
  document.querySelectorAll('.capture__form, .capture-form').forEach(function (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var input = form.querySelector('input[type="email"]');
      if (!input || !input.value.includes('@')) {
        input && input.setCustomValidity('Please enter a valid email');
        input && input.reportValidity();
        return;
      }
      var btn = form.querySelector('button');
      if (btn) { btn.textContent = '✓ YOU\'RE IN'; btn.disabled = true; }
      input.value = '';
      var success = form.closest('[class*="capture"]')?.querySelector('.form-success');
      if (success) success.style.display = 'block';
    });
  });

  /* ── QUIZ ───────────────────────────── */
  var quizData = [
    {
      q: "When do you actually smell best?",
      opts: ["Morning shower, clean slate", "Mid-afternoon, full swing", "Night out, fully deployed", "Honestly, never — fix that"]
    },
    {
      q: "Pick a Saturday.",
      opts: ["Farmers market, cold brew, dogs", "Dark bar, low lights, someone interesting", "Couch, game on, not moving", "Beach. Obviously beach."]
    },
    {
      q: "Which scent word do you actually like?",
      opts: ["Woody / smoky", "Fresh / clean", "Sweet / warm", "Spicy / bold"]
    },
    {
      q: "What's your relationship with getting ready?",
      opts: ["10 minutes, done, confident", "45 minutes, considered, intentional", "Shower is getting ready", "It depends on who I'm meeting"]
    },
    {
      q: "Be honest — what are you shopping for?",
      opts: ["Something she'll love on me", "Something I'll love on me", "A gift for someone I actually like", "Replace the bottle I almost finished"]
    }
  ];

  var quizMap = {
    '0,0': 'rocket-moon', '0,1': 'cuffed', '0,2': 'mourning-wood', '0,3': 'banana-hammock',
    '2,0': 'mourning-wood', '2,1': 'nudie', '2,2': 'cannoli', '2,3': 'cuffed',
    'default': 'mourning-wood'
  };

  var quizWrap = document.querySelector('.quiz-wrap');
  if (quizWrap) initQuiz();

  function initQuiz() {
    var answers = [];
    var current = 0;
    var container = document.querySelector('.quiz-questions');
    var result    = document.querySelector('.quiz-result');
    var pips      = document.querySelectorAll('.quiz-pip');
    if (!container) return;

    function renderQ(idx) {
      var data = quizData[idx];
      container.innerHTML =
        '<div class="quiz-q active">' +
        '<div class="quiz-q__num">Q' + (idx + 1) + ' OF ' + quizData.length + '</div>' +
        '<div class="quiz-q__text">' + data.q + '</div>' +
        '<div class="quiz-options">' +
        data.opts.map(function (opt, oi) {
          return '<button class="quiz-option" data-idx="' + oi + '">' + opt + '</button>';
        }).join('') +
        '</div></div>';

      container.querySelectorAll('.quiz-option').forEach(function (btn) {
        btn.addEventListener('click', function () {
          answers.push(parseInt(btn.dataset.idx));
          pips[idx] && pips[idx].classList.add('done');
          if (idx < quizData.length - 1) {
            current++;
            renderQ(current);
          } else {
            showResult();
          }
        });
      });
    }

    function showResult() {
      container.style.display = 'none';
      var key = answers[0] + ',' + answers[2];
      var scent = quizMap[key] || quizMap['default'];
      var scents = {
        'mourning-wood': { name: 'Mourning Wood', sub: 'Oud, cedar, rose. Named appropriately.', color: 'linear-gradient(160deg, #2d1a1a, #7a3545)', link: 'products/mourning-wood.html' },
        'cuffed':        { name: 'Cuffed', sub: 'Leather, raspberry, tobacco. This one gets you invited back.', color: 'linear-gradient(160deg, #3d2a14, #8b5e30)', link: 'products/cuffed.html' },
        'rocket-moon':   { name: 'Rocket Moon', sub: 'Pink peppercorn, amber, Egyptian orange flower.', color: 'linear-gradient(160deg, #12121f, #e8762a)', link: 'products/rocket-moon.html' },
        'banana-hammock':{ name: 'Banana Hammock', sub: 'Bergamot, coconut, teak wood. Yes, that\'s the name.', color: 'linear-gradient(160deg, #1a4d35, #c8a730)', link: 'products/banana-hammock.html' },
        'cannoli':       { name: 'Cannoli', sub: 'Sicilian lemon, pistachio, cinnamon milk.', color: 'linear-gradient(160deg, #3d5e2a, #d4c9a8)', link: 'products/cannoli.html' },
        'nudie':         { name: 'Nudie', sub: 'Bergamot, jasmine, sambac musk. The clean one.', color: 'linear-gradient(160deg, #e8e0d0, #b6c4a3)', link: 'products/nudie.html' }
      };
      var s = scents[scent] || scents['mourning-wood'];
      if (result) {
        result.style.display = 'block';
        result.querySelector('.quiz-result__title').textContent = s.name;
        result.querySelector('.quiz-result__sub').textContent = s.sub;
        var art = result.querySelector('.quiz-result__art');
        if (art) art.style.background = s.color;
        var shopBtn = result.querySelector('[data-quiz-shop]');
        if (shopBtn) shopBtn.href = s.link;
      }
    }

    renderQ(0);
  }

  /* ── CONFIGURATOR ──────────────────── */
  var configurator = document.querySelector('.configurator');
  if (configurator) initConfigurator();

  function initConfigurator() {
    var MAX = 3;
    var UNIT_PRICE = 90;
    var BUNDLE_PRICE = 216; // 3 × $90 × (1 - 20%)

    var selected = [];
    var currentStep = 0;

    var scents = [
      { id: 'mourning-wood', name: 'Mourning Wood', notes: 'Oud · Cedar · Rose', price: 90, color: 'linear-gradient(160deg, #2d1a1a, #7a3545)' },
      { id: 'cuffed',        name: 'Cuffed', notes: 'Leather · Raspberry · Tobacco', price: 90, color: 'linear-gradient(160deg, #3d2a14, #8b5e30)' },
      { id: 'araki-40',      name: 'Araki 40', notes: 'Almond · Cherry Blossom · Black Cherry', price: 90, color: 'linear-gradient(160deg, #f4b8c2, #e08a99)' },
      { id: 'rocket-moon',   name: 'Rocket Moon', notes: 'Pink Peppercorn · Amber · Egyptian Orange Flower', price: 90, color: 'linear-gradient(160deg, #12121f, #e8762a)' },
      { id: 'banana-hammock',name: 'Banana Hammock', notes: 'Bergamot · Coconut · Teak Wood', price: 90, color: 'linear-gradient(160deg, #1a4d35, #c8a730)' },
      { id: 'cannoli',       name: 'Cannoli', notes: 'Sicilian Lemon · Pistachio · Cinnamon Milk', price: 90, color: 'linear-gradient(160deg, #3d5e2a, #d4c9a8)' }
    ];

    function renderStep() {
      // update step indicators
      document.querySelectorAll('.config-step').forEach(function (el, i) {
        el.classList.toggle('config-step--active', i === currentStep);
        el.classList.toggle('config-step--done', i < currentStep);
      });

      // panels
      document.querySelectorAll('.config-panel').forEach(function (el, i) {
        el.classList.toggle('active', i === currentStep);
      });

      // step 1: scent grid
      if (currentStep === 0) {
        var grid = document.querySelector('.config-scent-grid');
        if (!grid) return;
        grid.innerHTML = scents.map(function (s) {
          var isSelected = selected.find(function (x) { return x.id === s.id; });
          return '<div class="config-card' + (isSelected ? ' selected' : '') + '" data-scent="' + s.id + '">' +
            '<div class="config-card__art" style="background:' + s.color + '"></div>' +
            '<div class="config-card__name">' + s.name + '</div>' +
            '<div class="config-card__notes">' + s.notes + '</div>' +
            '<div class="config-card__price">$' + s.price + '</div>' +
            '</div>';
        }).join('');

        grid.querySelectorAll('.config-card').forEach(function (card) {
          card.addEventListener('click', function () {
            var id = card.dataset.scent;
            var already = selected.findIndex(function (x) { return x.id === id; });
            if (already > -1) {
              selected.splice(already, 1);
              card.classList.remove('selected');
            } else if (selected.length < MAX) {
              selected.push(scents.find(function (s) { return s.id === id; }));
              card.classList.add('selected');
            }
            updateSidebar();
          });
        });
      }

      // step 2: size — already rendered in HTML, just update sidebar
      if (currentStep === 1) {
        // no-op; size cards handle their own click state
      }

      // step 3: review — populate the review list from selected scents
      if (currentStep === 2) {
        var reviewList = document.getElementById('config-review-list');
        if (reviewList) {
          if (selected.length === 0) {
            reviewList.innerHTML = '<p style="opacity:.4; font-size:.85rem;">No scents selected yet. Go back and pick some.</p>';
          } else {
            reviewList.innerHTML = selected.map(function (s) {
              return '<div class="config-review-item">' +
                '<div class="config-review-item__art" style="background:' + s.color + '"></div>' +
                '<div>' +
                  '<div class="config-review-item__name">' + s.name + '</div>' +
                  '<div class="config-review-item__notes">' + s.notes + '</div>' +
                '</div>' +
                '<div style="margin-left:auto;font-family:\'Press Start 2P\',monospace;font-size:9px;">$72</div>' +
                '</div>';
            }).join('');
          }
        }
      }

      updateSidebar();
    }

    function updateSidebar() {
      var slots = document.querySelectorAll('.config-slot');
      slots.forEach(function (slot, i) {
        if (selected[i]) {
          slot.classList.add('filled');
          slot.querySelector('[data-slot-name]').textContent = selected[i].name;
        } else {
          slot.classList.remove('filled');
          slot.querySelector('[data-slot-name]').textContent = 'Choose a scent…';
        }
      });

      var priceEl = document.querySelector('.config-savings__price');
      var saveEl  = document.querySelector('.config-savings__you-save');
      var retailTotal = selected.length * UNIT_PRICE;
      var bundlePrice = selected.length === 3 ? BUNDLE_PRICE : selected.length * UNIT_PRICE * 0.9;
      if (priceEl) priceEl.textContent = '$' + bundlePrice.toFixed(0);
      if (saveEl) saveEl.textContent = selected.length === 3 ? 'You save $' + (retailTotal - BUNDLE_PRICE).toFixed(0) + ' (24% off)' : 'Select ' + (3 - selected.length) + ' more for max savings';

      var atcConfig = document.querySelector('.config-atc');
      if (atcConfig) {
        atcConfig.disabled = selected.length < 3;
        atcConfig.textContent = selected.length < 3 ? 'PICK ' + (3 - selected.length) + ' MORE' : 'ADD BUNDLE TO BAG · $' + BUNDLE_PRICE;
      }
    }

    // nav
    document.querySelector('[data-config-next]')?.addEventListener('click', function () {
      if (currentStep === 0 && selected.length < 1) return;
      if (currentStep < 2) { currentStep++; renderStep(); }
    });
    document.querySelector('[data-config-back]')?.addEventListener('click', function () {
      if (currentStep > 0) { currentStep--; renderStep(); }
    });

    // config ATC
    document.querySelector('.config-atc')?.addEventListener('click', function () {
      if (selected.length < 3) return;
      selected.forEach(function (s) {
        cart.add({ id: s.id + '-bundle', name: s.name, type: '50ML EDP (Bundle)', price: BUNDLE_PRICE / 3, color: '#e08a99' });
      });
    });

    renderStep();
  }

  /* ── MOBILE NAV TOGGLE ─────────────── */
  var menuToggle = document.querySelector('[data-menu-toggle]');
  var mobileMenu = document.querySelector('.nav__mobile');
  if (menuToggle && mobileMenu) {
    menuToggle.addEventListener('click', function () {
      var open = mobileMenu.classList.toggle('open');
      menuToggle.setAttribute('aria-expanded', open);
    });
  }

  /* ── STICKY ATC (mobile PDP) ─────────── */
  var stickyATC = document.querySelector('.atc-sticky');
  var mainATC   = document.querySelector('.atc:not(.atc-sticky .atc)');
  if (stickyATC && mainATC) {
    var io = new IntersectionObserver(function (entries) {
      stickyATC.style.display = entries[0].isIntersecting ? 'none' : 'flex';
    }, { threshold: 0.1 });
    io.observe(mainATC);
  }

  /* ── SCROLL ANIMATIONS ──────────────── */
  if ('IntersectionObserver' in window) {
    var fadeEls = document.querySelectorAll('.scent-card, .rev, .pair, .bundle-card, .journal-card, .cat');
    fadeEls.forEach(function (el) {
      el.style.opacity = '0';
      el.style.transform = 'translateY(16px)';
      el.style.transition = 'opacity 0.4s ease, transform 0.4s ease';
    });
    var fadeIO = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.style.opacity = '1';
          entry.target.style.transform = 'translateY(0)';
          fadeIO.unobserve(entry.target);
        }
      });
    }, { threshold: 0.1 });
    fadeEls.forEach(function (el) { fadeIO.observe(el); });
  }

  /* ── THUMB SWITCHER (PDP) ──────────── */
  document.querySelectorAll('.pdp__thumbs').forEach(function (row) {
    row.querySelectorAll('.pdp__thumb').forEach(function (btn) {
      btn.addEventListener('click', function () {
        row.querySelectorAll('.pdp__thumb').forEach(function (b) { b.classList.remove('pdp__thumb--active'); });
        btn.classList.add('pdp__thumb--active');
      });
    });
  });

  /* ── FILTER PILLS (collection page) ── */
  document.querySelectorAll('.filter-pill').forEach(function (pill) {
    pill.addEventListener('click', function () {
      var group = pill.dataset.filterGroup || 'default';
      document.querySelectorAll('.filter-pill[data-filter-group="' + group + '"]').forEach(function (p) { p.classList.remove('active'); });
      pill.classList.add('active');
      var filter = pill.dataset.filter;
      document.querySelectorAll('[data-filter-target]').forEach(function (el) {
        if (filter === 'all' || el.dataset.filterTarget === filter) {
          el.style.display = '';
        } else {
          el.style.display = 'none';
        }
      });
    });
  });

  /* ── INIT ─────────────────────────── */
  cart.render();

})();
