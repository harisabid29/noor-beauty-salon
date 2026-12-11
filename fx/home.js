/* ---- hero ---- */
(() => {
  const hero = document.querySelector('.hero-showcase');
  if (!hero) return;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Highlights rule draws in when visible (touch + desktop)
  const hl = hero.querySelector('.hero-highlights');
  if (hl) {
    if (!('IntersectionObserver' in window)) hl.classList.add('hx-in');
    else {
      const io = new IntersectionObserver((es) => { if (es[0].isIntersecting) { hl.classList.add('hx-in'); io.disconnect(); } }, { threshold: 0.6 });
      io.observe(hl);
    }
  }

  if (reduce || !matchMedia('(hover:hover) and (pointer:fine)').matches) return;

  // Photo: spotlight + layered depth
  const photo = hero.querySelector('.hero-main-photo');
  const stage = hero.querySelector('.hero-visual-stage');
  if (photo && stage) {
    const spot = document.createElement('div');
    spot.className = 'hx-spot'; spot.setAttribute('aria-hidden', '1');
    photo.insertBefore(spot, photo.querySelector('.hero-photo-scrim'));
    const img = photo.querySelector('.hero-slide-wrap');
    const inset = stage.querySelector('.hero-inset-card');
    const pill = photo.querySelector('.hero-photo-pill');
    let raf = 0, nx = 0, ny = 0, px = 50, py = 50;
    const draw = () => {
      raf = 0;
      spot.style.setProperty('--hx-x', px + '%'); spot.style.setProperty('--hx-y', py + '%');
      if (img) img.style.transform = `translate3d(${(-nx * 10).toFixed(1)}px,${(-ny * 4).toFixed(1)}px,0)`;
      if (inset) inset.style.transform = `translate3d(${(nx * 14).toFixed(1)}px,${(ny * 10).toFixed(1)}px,0)`;
      if (pill) pill.style.transform = `translate3d(${(nx * 5).toFixed(1)}px,${(ny * 4).toFixed(1)}px,0)`;
    };
    const go = () => { if (!raf) raf = requestAnimationFrame(draw); };
    const ease = 'transform .5s cubic-bezier(.22,1,.36,1)';
    [img, inset, pill].forEach((el) => el && (el.style.transition = ease));
    stage.addEventListener('pointermove', (e) => {
      const r = photo.getBoundingClientRect();
      px = ((e.clientX - r.left) / r.width) * 100; py = ((e.clientY - r.top) / r.height) * 100;
      nx = Math.max(-1, Math.min(1, px / 50 - 1)); ny = Math.max(-1, Math.min(1, py / 50 - 1));
      go();
    }, { passive: true });
    stage.addEventListener('pointerleave', () => { nx = ny = 0; go(); }, { passive: true });
  }

  // Magnetic CTAs + chips (uses `translate`, so hover transforms still work)
  const sel = '.hero-cta-group a';
  let cur = null, mraf = 0, mx = 0, my = 0;
  const pull = () => {
    mraf = 0;
    if (!cur) return;
    const r = cur.getBoundingClientRect();
    const dx = mx - (r.left + r.width / 2), dy = my - (r.top + r.height / 2);
    cur.style.translate = `${(dx * 0.18).toFixed(1)}px ${(dy * 0.28).toFixed(1)}px`;
  };
  const rest = (el) => { if (el) { el.style.transition = 'translate .45s cubic-bezier(.22,1,.36,1), background-color .2s, color .2s, border-color .2s, transform .2s, box-shadow .25s'; el.style.translate = ''; } };
  hero.addEventListener('pointermove', (e) => {
    const t = e.target.closest ? e.target.closest(sel) : null;
    if (t !== cur) { rest(cur); cur = t; if (cur) cur.style.transition = 'background-color .2s, color .2s, border-color .2s, transform .2s, box-shadow .25s'; }
    if (!cur) return;
    mx = e.clientX; my = e.clientY;
    if (!mraf) mraf = requestAnimationFrame(pull);
  }, { passive: true });
  hero.addEventListener('pointerleave', () => { rest(cur); cur = null; }, { passive: true });
})();

/* ---- steps ---- */
(() => {
  const grid = document.querySelector('.how-it-works .steps-grid');
  if (!grid) return;
  const items = [...grid.querySelectorAll('.step-item')];
  const segs = items.map((it, i) => {
    if (i === items.length - 1) return null;
    const s = document.createElement('span'); s.className = 'fx-seg'; s.setAttribute('aria-hidden', 'true');
    s.append(document.createElement('i')); it.append(s); return s.firstChild;
  });
  const set = (t) => items.forEach((it, i) => {
    it.classList.toggle('fx-on', t > i + 0.1);
    if (segs[i]) segs[i].style.setProperty('--f', Math.min(1, Math.max(0, t - i - 0.3)).toFixed(3));
  });
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) { set(items.length + 1); return; }

  let tick = false;
  const update = () => {
    tick = false;
    const r = grid.getBoundingClientRect(), vh = innerHeight;
    const raw = (vh * 0.88 - r.top) / Math.min(Math.max(r.height, 200), vh * 0.5);
    set(Math.min(1, Math.max(0, raw)) * (items.length + 0.2));
  };
  const req = () => { if (!tick) { tick = true; requestAnimationFrame(update); } };
  addEventListener('scroll', req, { passive: true });
  addEventListener('resize', req, { passive: true });
  update();

  // cursor-follow spotlight (hover devices only)
  if (matchMedia('(hover:hover) and (pointer:fine)').matches) {
    let p = null;
    grid.addEventListener('pointermove', (e) => {
      const it = e.target.closest && e.target.closest('.step-item'); if (!it) return;
      p = [it, e.clientX, e.clientY];
      if (!tick) { tick = true; requestAnimationFrame(() => { tick = false; if (!p) return; const b = p[0].getBoundingClientRect(); p[0].style.setProperty('--mx', p[1] - b.left + 'px'); p[0].style.setProperty('--my', p[2] - b.top + 'px'); update(); }); }
    }, { passive: true });
  }
})();

/* ---- services ---- */
(function () {
  'use strict';
  var grid = document.getElementById('services-grid');
  var tabs = document.getElementById('category-tabs');
  if (!grid || !tabs) return;
  var rm = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* 1. Cursor spotlight (delegated, rAF) */
  var raf = 0, ev = null;
  grid.addEventListener('pointermove', function (e) {
    if (e.pointerType === 'touch') return;
    ev = e;
    if (raf) return;
    raf = requestAnimationFrame(function () {
      raf = 0;
      var card = ev.target.closest && ev.target.closest('.service-card');
      if (!card) return;
      var r = card.getBoundingClientRect();
      card.style.setProperty('--mx', (ev.clientX - r.left) + 'px');
      card.style.setProperty('--my', (ev.clientY - r.top) + 'px');
    });
  }, { passive: true });

  /* 2. Toggle feedback + keyboard focus restore (app.js re-renders every card) */
  var lastId = null, viaKey = false;
  function note(e) {
    var c = e.target.closest && e.target.closest('.service-card');
    lastId = c ? c.dataset.serviceId : null;
    viaKey = e.type === 'keydown';
  }
  grid.addEventListener('click', note, true);
  grid.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') note(e); }, true);
  new MutationObserver(function () {
    if (!lastId) return;
    var card = grid.querySelector('.service-card[data-service-id="' + lastId + '"]');
    var key = viaKey;
    lastId = null; viaKey = false;
    if (!card) return;
    if (key) card.focus({ preventScroll: true });
    if (!rm) {
      card.classList.add('fx-pop');
      setTimeout(function () { card.classList.remove('fx-pop'); }, 800);
    }
  }).observe(grid, { childList: true });

  /* 3. Sliding tab pill (FLIP from previous active tab) */
  var prev = null; // {x, w} relative to tabs content
  function activeTab() { return tabs.querySelector('.cat-tab.active'); }
  function measure(t) { return { x: t.offsetLeft, w: t.offsetWidth }; }
  function place() {
    var t = activeTab();
    if (!t) return;
    var cur = measure(t);
    var pill = document.createElement('span');
    pill.className = 'fx-pill';
    pill.setAttribute('aria-hidden', 'true');
    t.classList.add('fx-has-pill');
    t.insertBefore(pill, t.firstChild);
    if (prev && !rm && prev.x !== cur.x && pill.animate) {
      pill.animate([
        { transform: 'translateX(' + (prev.x - cur.x) + 'px) scaleX(' + (prev.w / cur.w) + ')' },
        { transform: 'none' }
      ], { duration: 420, easing: 'cubic-bezier(.22,1,.36,1)' });
    }
    // keep active tab visible in scrollable row
    var l = cur.x - 16, r = cur.x + cur.w + 16;
    if (l < tabs.scrollLeft || r > tabs.scrollLeft + tabs.clientWidth) {
      tabs.scrollTo({ left: l, behavior: rm ? 'auto' : 'smooth' });
    }
    prev = cur;
  }
  var mo = new MutationObserver(place);
  mo.observe(tabs, { childList: true });
  place();
})();

/* ---- packages ---- */
(() => {
  const grid = document.getElementById('packages-grid');
  if (!grid) return;
  const rm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = matchMedia('(hover:hover) and (pointer:fine)').matches;
  const seen = new Set(); // card indexes already revealed: re-renders must not replay
  grid.classList.add('fx-ready');

  const io = 'IntersectionObserver' in window ? new IntersectionObserver((es) => {
    es.forEach((e) => {
      if (!e.isIntersecting) return;
      e.target.classList.add('fx-in');
      seen.add(e.target.dataset.fxi);
      io.unobserve(e.target);
    });
  }, { threshold: 0.3 }) : null;

  const prep = () => [...grid.querySelectorAll('.package-card')].forEach((c, n) => {
    if (c.dataset.fxi != null) return;
    c.dataset.fxi = n;
    c.querySelectorAll('.package-pill').forEach((p, i) => p.style.setProperty('--i', i));
    if (seen.has(String(n)) || !io) c.classList.add('fx-in', 'fx-done');
    else io.observe(c);
  });
  new MutationObserver(prep).observe(grid, { childList: true });
  prep();

  if (!fine || rm) return;
  let card = null, raf = 0, ev;
  const frame = () => {
    raf = 0;
    if (!card) return;
    const r = card.getBoundingClientRect();
    const x = (ev.clientX - r.left) / r.width, y = (ev.clientY - r.top) / r.height;
    card.style.setProperty('--ry', ((x - .5) * 7).toFixed(2) + 'deg');
    card.style.setProperty('--rx', ((.5 - y) * 5).toFixed(2) + 'deg');
    card.style.setProperty('--gx', (x * 100).toFixed(1) + '%');
    card.style.setProperty('--gy', (y * 100).toFixed(1) + '%');
  };
  const reset = (c) => { c.classList.remove('fx-tilt'); c.style.removeProperty('--rx'); c.style.removeProperty('--ry'); };
  grid.addEventListener('pointermove', (e) => {
    if (e.pointerType !== 'mouse') return;
    const c = e.target.closest('.package-card');
    if (card && card !== c) reset(card);
    card = c; ev = e;
    if (!c) return;
    c.classList.add('fx-tilt');
    if (!raf) raf = requestAnimationFrame(frame);
  }, { passive: true });
  grid.addEventListener('pointerleave', () => { if (card) reset(card); card = null; }, { passive: true });
})();

/* ---- gallery ---- */
(() => {
  const box = document.querySelector('#gallery .editorial-gallery');
  if (!box) return;
  const cards = [...box.querySelectorAll('.gallery-card')];
  if (!cards.length) return;
  const wide = () => matchMedia('(min-width:720px)').matches;
  let cur = null;
  const set = (c) => {
    if (c === cur) return;
    cur = c;
    cards.forEach((x) => x.classList.toggle('is-active', x === c));
  };
  cards.forEach((c, i) => {
    c.tabIndex = 0;
    c.setAttribute('role', 'group');
    c.setAttribute('aria-label', `Gallery ${i + 1} of ${cards.length}`);
  });
  set(cards[0]);

  // desktop: hover/focus/tap expands; leaving keeps last panel open (no flicker between panels)
  box.addEventListener('pointerover', (e) => {
    const c = e.target.closest('.gallery-card');
    if (c && wide() && e.pointerType === 'mouse') set(c);
  }, { passive: true });
  box.addEventListener('click', (e) => { const c = e.target.closest('.gallery-card'); if (c && wide()) set(c); });
  box.addEventListener('focusin', (e) => { const c = e.target.closest('.gallery-card'); if (c) set(c); });
  box.addEventListener('keydown', (e) => {
    const i = cards.indexOf(e.target);
    if (i < 0 || !wide()) return;
    const n = e.key === 'ArrowRight' ? i + 1 : e.key === 'ArrowLeft' ? i - 1 : -1;
    if (cards[n]) { e.preventDefault(); cards[n].focus(); }
  });

  // mobile: card most centered in the scroller becomes active
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver((es) => {
      if (wide()) return;
      es.forEach((e) => { if (e.isIntersecting) set(e.target); });
    }, { root: box, threshold: 0.6 });
    cards.forEach((c) => io.observe(c));
  }
})();

/* ---- ideas ---- */
(function () {
  'use strict';
  var grid = document.querySelector('#ideas .ideas-grid');
  if (!grid) return;
  var G = 'assets/gallery/';
  var PEEK = {
    '/mehndi-designs': ['mehndi/arabic/1', 'mehndi/simple/1', 'mehndi/back-hand/1'],
    '/makeup-looks': ['makeup/walima/1', 'makeup/nikkah/1', 'makeup/party/1'],
    '/hair-work': ['hair/bridal/1', 'hair/curls/1', 'hair/keratin/1']
  };
  var ARROW = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 17 17 7M8 7h9v9"/></svg>';
  var cards = Array.prototype.slice.call(grid.querySelectorAll('.idea-card'));
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

  function load(card) {
    if (card._loaded) return;
    card._loaded = true;
    Array.prototype.forEach.call(card.querySelectorAll('.idea-peek img'), function (i) { i.src = i.getAttribute('data-src'); });
  }

  cards.forEach(function (card) {
    var list = PEEK[card.getAttribute('href')];
    var a = document.createElement('span');
    a.className = 'idea-arrow'; a.setAttribute('aria-hidden', 'true'); a.innerHTML = ARROW;
    card.appendChild(a);
    if (list) {
      var p = document.createElement('span');
      p.className = 'idea-peek'; p.setAttribute('aria-hidden', 'true');
      list.forEach(function (n, k) {
        var im = document.createElement('img');
        im.alt = ''; im.decoding = 'async'; im.setAttribute('data-src', G + n + '.webp'); im.style.setProperty('--k', k);
        p.appendChild(im);
      });
      card.appendChild(p);
    }
  });

  var fine = window.matchMedia && matchMedia('(hover: hover) and (pointer: fine)');
  if (fine && fine.matches) {
    // desktop: peek on hover + cursor spotlight (rAF throttled)
    var raf = 0, cur = null, x = 0, y = 0;
    grid.addEventListener('pointerover', function (e) {
      var c = e.target.closest ? e.target.closest('.idea-card') : null;
      if (c) load(c);
    }, { passive: true });
    grid.addEventListener('pointermove', function (e) {
      var c = e.target.closest ? e.target.closest('.idea-card') : null;
      if (!c || reduce) return;
      cur = c; x = e.clientX; y = e.clientY;
      if (raf) return;
      raf = requestAnimationFrame(function () {
        raf = 0;
        var r = cur.getBoundingClientRect();
        cur.style.setProperty('--mx', (x - r.left) + 'px');
        cur.style.setProperty('--my', (y - r.top) + 'px');
      });
    }, { passive: true });
    grid.addEventListener('focusin', function (e) { var c = e.target.closest && e.target.closest('.idea-card'); if (c) load(c); });
  } else if ('IntersectionObserver' in window) {
    // touch: peek fans out when a card is centred in view
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (e.isIntersecting) load(e.target);
        e.target.classList.toggle('is-peek', e.isIntersecting);
      });
    }, { rootMargin: '-30% 0px -30% 0px' });
    cards.forEach(function (c) { io.observe(c); });
  }
})();

/* ---- sanctuary ---- */
(function () {
  'use strict';
  var sec = document.getElementById('sanctuary');
  var img = document.getElementById('sanctuary-main-img');
  var label = document.getElementById('sanctuary-angle-label');
  var wrap = img && img.parentElement;
  var thumbs = sec && sec.querySelector('.studio-angle-thumbs');
  if (!sec || !img || !wrap || !thumbs) return;
  var btns = Array.prototype.slice.call(thumbs.querySelectorAll('.studio-angle-btn'));
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  var fine = window.matchMedia('(hover:hover) and (pointer:fine)');
  var gal = wrap.parentElement;
  gal.classList.add('sx-on');

  // crossfade ghost + Ken Burns on angle change
  var last = img.getAttribute('src');
  new MutationObserver(function () {
    var cur = img.getAttribute('src');
    if (cur === last) return;
    if (!reduce.matches) {
      var g = document.createElement('img');
      g.className = 'sx-ghost'; g.alt = ''; g.setAttribute('aria-hidden', 'true'); g.src = last;
      g.style.scale = img.style.scale; g.style.translate = img.style.translate;
      wrap.insertBefore(g, label);
      var rm = function () { if (g.parentNode) g.parentNode.removeChild(g); };
      g.addEventListener('animationend', rm); setTimeout(rm, 1200);
      img.classList.remove('sx-kb'); void img.offsetWidth; img.classList.add('sx-kb');
      img.addEventListener('animationend', function f() { img.classList.remove('sx-kb'); img.removeEventListener('animationend', f); });
    }
    last = cur;
  }).observe(img, { attributes: true, attributeFilter: ['src'] });

  // badge slides in when label text changes
  if (label) new MutationObserver(function () {
    if (reduce.matches) return;
    label.classList.remove('sx-badge-in'); void label.offsetWidth; label.classList.add('sx-badge-in');
  }).observe(label, { childList: true, characterData: true, subtree: true });

  // cursor pan + spotlight (rAF)
  var raf = 0, px = 0, py = 0, pend = false;
  function paint() {
    raf = 0;
    var r = wrap.getBoundingClientRect();
    var nx = (px - r.left) / r.width, ny = (py - r.top) / r.height;
    gal.style.setProperty('--sx-x', ((0.5 - nx) * 28).toFixed(1) + 'px');
    gal.style.setProperty('--sx-y', ((0.5 - ny) * 20).toFixed(1) + 'px');
    wrap.style.setProperty('--sx-mx', (nx * r.width).toFixed(0) + 'px');
    wrap.style.setProperty('--sx-my', (ny * r.height).toFixed(0) + 'px');
  }
  wrap.addEventListener('pointermove', function (e) {
    if (e.pointerType !== 'mouse' || !fine.matches || reduce.matches) return;
    px = e.clientX; py = e.clientY;
    if (!raf) raf = requestAnimationFrame(paint);
  }, { passive: true });
  wrap.addEventListener('pointerleave', function () {
    if (raf) { cancelAnimationFrame(raf); raf = 0; }
    gal.style.setProperty('--sx-x', '0px'); gal.style.setProperty('--sx-y', '0px');
  }, { passive: true });

  // sliding active frame
  var frame = document.createElement('span');
  frame.className = 'sx-frame'; frame.setAttribute('aria-hidden', 'true');
  thumbs.appendChild(frame);
  function place() {
    var a = thumbs.querySelector('.studio-angle-btn.is-active');
    if (!a) return;
    frame.style.width = (a.offsetWidth + 6) + 'px'; frame.style.height = (a.offsetHeight + 6) + 'px';
    frame.style.transform = 'translate3d(' + (a.offsetLeft - 3) + 'px,' + (a.offsetTop - 3) + 'px,0)';
    frame.classList.add('sx-ready');
  }
  btns.forEach(function (b) {
    new MutationObserver(place).observe(b, { attributes: true, attributeFilter: ['class'] });
  });
  window.addEventListener('resize', place, { passive: true });
  window.addEventListener('load', place);
  place();

  // swipe on touch: delegates to app.js click handler
  var sx = 0, sy = 0, tracking = false;
  wrap.addEventListener('touchstart', function (e) {
    var t = e.touches[0]; sx = t.clientX; sy = t.clientY; tracking = e.touches.length === 1;
  }, { passive: true });
  wrap.addEventListener('touchend', function (e) {
    if (!tracking) return; tracking = false;
    var t = e.changedTouches[0], dx = t.clientX - sx, dy = t.clientY - sy;
    if (Math.abs(dx) < 45 || Math.abs(dx) < Math.abs(dy) * 1.5) return;
    var i = btns.findIndex(function (b) { return b.classList.contains('is-active'); });
    var n = btns[(i + (dx < 0 ? 1 : btns.length - 1)) % btns.length];
    if (n) n.click();
  }, { passive: true });
})();

/* ---- reviews ---- */
/* Reviews fx: in-view star shimmer + 4.9 / 123 count-up, cursor spotlight (delegated), pause marquee while touching. */
(() => {
  const sec = document.getElementById('reviews');
  if (!sec) return;
  const grid = document.getElementById('reviews-grid');
  const rm = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Count-up on eyebrow numbers; final text restored exactly.
  const eb = sec.querySelector('.eyebrow');
  const countUp = () => {
    if (!eb || rm) return;
    const orig = eb.textContent, m = orig.match(/(\d+\.\d)\D+(\d+)/);
    if (!m) return;
    const r = parseFloat(m[1]), n = parseInt(m[2], 10), t0 = performance.now();
    const step = (t) => {
      const k = Math.min(1, (t - t0) / 1400), e = 1 - Math.pow(1 - k, 3);
      eb.textContent = k >= 1 ? orig : orig.replace(m[1], (r * e).toFixed(1)).replace(new RegExp('\\b' + m[2] + '\\b'), Math.round(n * e));
      if (k < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  };
  new IntersectionObserver((es, io) => {
    if (es[0].isIntersecting) { sec.classList.add('rv-in'); countUp(); io.disconnect(); }
  }, { threshold: 0.25 }).observe(sec);

  if (!grid) return;
  // Spotlight follows the cursor (delegated, survives re-render)
  let raf = 0, ev = null;
  grid.addEventListener('pointermove', (e) => {
    if (e.pointerType !== 'mouse') return;
    ev = e;
    raf = raf || requestAnimationFrame(() => {
      raf = 0;
      const c = ev.target.closest && ev.target.closest('.review-card');
      if (!c) return;
      const b = c.getBoundingClientRect();
      c.style.setProperty('--mx', ev.clientX - b.left + 'px');
      c.style.setProperty('--my', ev.clientY - b.top + 'px');
    });
  }, { passive: true });
  // Touch: hold to pause the drifting marquee so a card can be read
  const on = () => grid.classList.add('rv-pausing'), off = () => grid.classList.remove('rv-pausing');
  grid.addEventListener('touchstart', on, { passive: true });
  ['touchend', 'touchcancel'].forEach((t) => grid.addEventListener(t, () => setTimeout(off, 1200), { passive: true }));
})();

/* ---- visit ---- */
(function () {
  'use strict';
  var card = document.querySelector('.visit-card');
  if (!card) return;
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Open-now badge (Asia/Karachi, daily 08:00-22:00)
  var rows = card.querySelectorAll('.contact-row');
  var hours = rows[2] && rows[2].querySelector('dd');
  if (hours) {
    var b = document.createElement('div');
    b.className = 'fx-open';
    b.setAttribute('role', 'status');
    hours.appendChild(b);
    var upd = function () {
      var h = 12, m = 0;
      try {
        var p = new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Karachi', hour: 'numeric', minute: 'numeric', hourCycle: 'h23' }).formatToParts(new Date());
        p.forEach(function (x) { if (x.type === 'hour') h = +x.value; if (x.type === 'minute') m = +x.value; });
      } catch (e) { return; }
      var open = h >= 8 && h < 22;
      b.classList.toggle('is-closed', !open);
      b.innerHTML = '<i></i>' + (open ? (h >= 21 ? 'Open now · Closing soon at 10 PM' : 'Open now · Closes 10 PM') : 'Closed · Opens 8 AM');
    };
    upd();
    setInterval(upd, 60000);
  }

  // In-view stagger (works on touch too)
  var items = card.querySelectorAll('.contact-row,.social-pill');
  items.forEach(function (el, i) { el.style.setProperty('--i', i); });
  if (!reduce && 'IntersectionObserver' in window) {
    card.classList.add('fx-ready');
    var io = new IntersectionObserver(function (e) {
      if (e[0].isIntersecting) { card.classList.add('fx-in'); io.disconnect(); }
    }, { threshold: 0.2 });
    io.observe(card);
  }

  // Pointer effects: spotlight + magnetic buttons (mouse only)
  if (reduce || !window.matchMedia('(hover:hover) and (pointer:fine)').matches) return;
  var raf = 0, ev = null;
  var btns = card.querySelectorAll('.visit-actions a');
  card.addEventListener('pointermove', function (e) {
    ev = e;
    if (raf) return;
    raf = requestAnimationFrame(function () {
      raf = 0;
      var r = card.getBoundingClientRect();
      card.style.setProperty('--sx', (ev.clientX - r.left) + 'px');
      card.style.setProperty('--sy', (ev.clientY - r.top) + 'px');
      card.classList.add('fx-spot');
      btns.forEach(function (a) {
        var q = a.getBoundingClientRect();
        var dx = ev.clientX - (q.left + q.width / 2), dy = ev.clientY - (q.top + q.height / 2);
        var near = Math.abs(dx) < q.width / 2 + 40 && Math.abs(dy) < q.height / 2 + 40;
        a.style.setProperty('--mx', near ? dx * 0.18 + 'px' : '0px');
        a.style.setProperty('--my', near ? dy * 0.28 + 'px' : '0px');
      });
    });
  }, { passive: true });
  card.addEventListener('pointerleave', function () {
    card.classList.remove('fx-spot');
    btns.forEach(function (a) { a.style.setProperty('--mx', '0px'); a.style.setProperty('--my', '0px'); });
  }, { passive: true });
})();

