/* Shared behaviour for gallery sub-pages: theme, mobile menu, lightbox, category chips. */
(() => {
  const $ = (id) => document.getElementById(id);
  const WA = '923334009561';

  // theme
  const root = document.documentElement, tbtn = $('theme-toggle-btn'), tlabel = $('theme-toggle-label');
  const applyTheme = (t) => {
    root.setAttribute('data-theme', t);
    if (tlabel) tlabel.textContent = t === 'dark' ? 'Light' : 'Dark';
    if (tbtn) tbtn.setAttribute('aria-label', `Switch to ${t === 'dark' ? 'Light' : 'Dark'} Mode`);
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', t === 'dark' ? '#140F12' : '#FDFBF7');
  };
  applyTheme(root.getAttribute('data-theme') || 'light');
  tbtn?.addEventListener('click', () => {
    const next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
    applyTheme(next);
    try { localStorage.setItem('noor_salon_theme_v1', next); } catch {}
  });

  // header + mobile menu
  const header = $('site-header');
  addEventListener('scroll', () => header.classList.toggle('scrolled', scrollY > 24), { passive: true });
  const mbtn = $('mobile-menu-btn'), drawer = $('mobile-nav-drawer');
  const setMenu = (open) => {
    drawer.hidden = !open;
    mbtn.classList.toggle('is-open', open);
    mbtn.setAttribute('aria-expanded', open);
    mbtn.setAttribute('aria-label', open ? 'Close navigation menu' : 'Open navigation menu');
  };
  mbtn?.addEventListener('click', () => setMenu(drawer.hidden));
  drawer?.addEventListener('click', (e) => e.target.closest('a') && setMenu(false));
  document.addEventListener('keydown', (e) => e.key === 'Escape' && !drawer.hidden && setMenu(false));

  const yr = $('footer-year'); if (yr) yr.textContent = new Date().getFullYear();

  // consistent header "My List" button across all pages
  (() => {
    const actions = document.querySelector('.header-actions'), ordLink = actions?.querySelector('.btn-gold-sm');
    if (!actions || $('header-bag-btn')) return;
    const bag = document.createElement('a');
    bag.href = '/order';
    bag.className = 'header-bag-btn';
    bag.id = 'header-bag-btn';
    bag.setAttribute('aria-label', 'View selected services');
    bag.hidden = true;
    bag.innerHTML = '<svg class="bag-icon" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z" /><path d="M3 6h18" /><path d="M16 10a4 4 0 0 1-8 0" /></svg><span class="bag-label">My List</span><span class="bag-count" id="header-bag-count">0</span>';
    if (location.pathname.replace(/\.html$/, '').replace(/\/$/, '') === '/order' && !new URLSearchParams(location.search).has('o')) {
      bag.addEventListener('click', (e) => { e.preventDefault(); $('order')?.scrollIntoView({ behavior: 'smooth' }); });
    }
    if (ordLink) actions.insertBefore(bag, ordLink); else actions.prepend(bag);
    const cntEl = $('header-bag-count');
    const getCount = () => {
      try {
        const d = JSON.parse(localStorage.getItem('noor_order_draft_v1'));
        if (d && Array.isArray(d.items)) return d.items.length;
        const b = JSON.parse(localStorage.getItem('noor_salon_selected_ids_v1'));
        return Array.isArray(b) ? b.length : 0;
      } catch { return 0; }
    };
    const syncBag = () => {
      const c = getCount();
      cntEl.textContent = String(c);
      bag.hidden = !c;
    };
    addEventListener('noor:order-change', syncBag);
    addEventListener('storage', syncBag);
    addEventListener('pageshow', syncBag);
    syncBag();
  })();

  // lightbox
  const items = [...document.querySelectorAll('.g-btn')];
  const lb = $('lightbox'), img = $('lb-img'), cap = $('lb-cap'), wa = $('lb-wa'), ord = $('lb-order');
  let cur = 0;
  const show = (i) => {
    cur = (i + items.length) % items.length;
    const b = items[cur];
    img.src = b.dataset.full;
    img.alt = b.querySelector('img').alt;
    cap.textContent = b.dataset.title;
    const msg = `Assalam o Alaikum Noor Beauty Salon, I like this ${b.dataset.kind} from your website: "${b.dataset.title}"\n${location.origin}${location.pathname}#${b.dataset.id}\nCan I book this? Please share availability and the estimated price.`;
    wa.href = `https://wa.me/${WA}?text=${encodeURIComponent(msg)}`;
    const pid = typeof galleryIdFromAnchor === 'function' && galleryIdFromAnchor(b.dataset.id);
    if (ord) ord.href = pid ? `/order?ref=${pid}` : '/order';
    history.replaceState(null, '', `#${b.dataset.id}`);
  };
  items.forEach((b, i) => b.addEventListener('click', () => { show(i); lb.showModal(); document.body.style.overflow = 'hidden'; }));
  $('lb-prev')?.addEventListener('click', () => show(cur - 1));
  $('lb-next')?.addEventListener('click', () => show(cur + 1));
  $('lb-close')?.addEventListener('click', () => lb.close());
  lb?.addEventListener('click', (e) => { if (e.target === lb) lb.close(); });
  lb?.addEventListener('close', () => { document.body.style.overflow = ''; });
  lb?.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowLeft') show(cur - 1);
    if (e.key === 'ArrowRight') show(cur + 1);
  });
  // swipe
  let x0 = null;
  lb?.addEventListener('touchstart', (e) => { x0 = e.touches[0].clientX; }, { passive: true });
  lb?.addEventListener('touchend', (e) => {
    if (x0 === null) return;
    const dx = e.changedTouches[0].clientX - x0; x0 = null;
    if (Math.abs(dx) > 50) show(cur + (dx < 0 ? 1 : -1));
  });
  // open a shared link (#section-N)
  const hit = location.hash && document.querySelector(`.g-btn[data-id="${location.hash.slice(1)}"]`);
  if (hit) hit.scrollIntoView({ block: 'center' });

  // highlight the category chip for the section in view
  const chips = [...document.querySelectorAll('.chip')];
  if (chips.length && 'IntersectionObserver' in window) {
    const so = new IntersectionObserver((es) => es.forEach((e) => {
      if (e.isIntersecting) chips.forEach((c) => c.classList.toggle('active', c.getAttribute('href') === `#${e.target.id}`));
    }), { rootMargin: '-35% 0px -55% 0px' });
    chips.forEach((c) => { const s = document.querySelector(c.getAttribute('href')); if (s) so.observe(s); });
  }
})();
