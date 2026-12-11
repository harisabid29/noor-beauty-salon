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
