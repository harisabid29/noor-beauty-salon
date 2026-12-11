/* Motion + wayfinding for every page: scroll progress, word-rise headings, image unveil, parallax,
   homepage section rail, back-to-top, and "explore more" cards on sub-pages. Motion parts skip on reduced-motion. */
(() => {
  const rm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const mk = (tag, cls, html) => { const e = document.createElement(tag); e.className = cls; if (html) e.innerHTML = html; return e; };
  const sub = document.body.classList.contains('subpage');
  const path = location.pathname.replace(/\.html$/, '').replace(/\/$/, '') || '/';
  const smooth = rm ? 'auto' : 'smooth';

  // Scroll progress bar + back-to-top
  const bar = mk('div', 'scroll-progress'); bar.setAttribute('aria-hidden', 'true');
  const top = mk('button', 'to-top', '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m5 15 7-7 7 7"/></svg>');
  top.type = 'button'; top.setAttribute('aria-label', 'Back to top');
  top.onclick = () => scrollTo({ top: 0, behavior: smooth });
  document.body.append(bar, top);

  // Homepage section rail: where am I, jump anywhere
  if (!sub && document.getElementById('services')) {
    const secs = [['top', 'Top'], ['services', 'Services'], ['packages', 'Bridal packages'], ['gallery', 'Gallery'], ['ideas', 'Ideas'], ['sanctuary', 'Our studio'], ['reviews', 'Reviews'], ['visit', 'Visit us']];
    const rail = mk('nav', 'section-rail'); rail.setAttribute('aria-label', 'Page sections');
    secs.forEach(([id, label]) => {
      const a = mk('a', 'rail-dot', `<span>${label}</span>`); a.href = '#' + (id === 'top' ? '' : id); a.dataset.id = id; a.setAttribute('aria-label', label);
      if (id === 'top') a.onclick = (e) => { e.preventDefault(); scrollTo({ top: 0, behavior: smooth }); };
      rail.append(a);
    });
    document.body.append(rail);
    const dots = new Map($$('.rail-dot', rail).map((d) => [d.dataset.id, d]));
    const setActive = (id) => dots.forEach((d, k) => { d.classList.toggle('on', k === id); k === id ? d.setAttribute('aria-current', 'location') : d.removeAttribute('aria-current'); });
    setActive('top');
    const so = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) setActive(e.target.id); }), { rootMargin: '-45% 0px -50% 0px' });
    secs.slice(1).forEach(([id]) => { const s = document.getElementById(id); if (s) so.observe(s); });
    const gal = document.getElementById('gallery'); // full-bleed section: step aside while it is on screen
    if (gal) new IntersectionObserver((es) => rail.classList.toggle('rail-away', es[0].isIntersecting), { threshold: 0.25 }).observe(gal);
    new IntersectionObserver((es) => { if (es[0].isIntersecting) setActive('top'); }, { rootMargin: '0px 0px -60% 0px' }).observe(document.querySelector('.hero-showcase') || document.body);
  }

  // Sub-pages: always show the way to the rest of the site
  if (sub) {
    const pages = [['/mehndi-designs', 'Mehndi designs', '/assets/gallery/mehndi/bridal/1.webp', 'Bridal, Arabic, simple, back-hand, feet'],
      ['/makeup-looks', 'Makeup looks', '/assets/gallery/makeup/barat/1.webp', 'Barat, walima, mehndi night, nikkah, party'],
      ['/hair-work', 'Hair ideas', '/assets/gallery/hair/colour/1.webp', 'Colour, keratin, cuts, curls, bridal'],
      ['/brow-shapes', 'Eyebrow shapes', '/assets/gallery/brows/shapes/1.webp', 'Soft arch, high arch, straight, rounded & feathered'],
      ['/about', 'About our studio', '/assets/images/studio-angle-wide.webp', 'Ladies-only, private, in Ghani Akbar Town'],
      ['/#services', 'Services and prices', '/assets/images/card-bridal-glam.webp', 'Estimated ranges, confirmed on WhatsApp']]
      .filter((p) => p[0] !== path);
    const foot = document.querySelector('footer');
    if (foot) {
      const s = mk('section', 'explore-more');
      s.setAttribute('aria-label', 'Explore more');
      s.innerHTML = '<div class="container"><h2 data-reveal>Looking for something else?</h2><div class="explore-grid">' +
        pages.map((p) => `<a class="explore-card" data-reveal href="${p[0]}"><img src="${p[2]}" alt="" loading="lazy" /><span class="explore-body"><strong>${p[1]}</strong><span>${p[3]}</span></span></a>`).join('') + '</div></div>';
      foot.before(s);
    }
  }

  // Scroll progress + back-to-top visibility (one rAF loop)
  let tick = false;
  const par = new Set();
  const frame = () => {
    tick = false;
    const h = document.documentElement, max = h.scrollHeight - innerHeight, y = scrollY;
    bar.style.transform = `scaleX(${max > 0 ? Math.min(y / max, 1) : 0})`;
    top.classList.toggle('show', y > 900);
    par.forEach((img) => {
      const r = img.parentElement.getBoundingClientRect();
      const p = (r.top + r.height / 2 - innerHeight / 2) / innerHeight; // -1..1
      img.style.translate = `0 ${(-p * 7).toFixed(2)}%`;
    });
  };
  const req = () => { if (!tick) { tick = true; requestAnimationFrame(frame); } };
  addEventListener('scroll', req, { passive: true }); addEventListener('resize', req); frame();

  if (rm || !('IntersectionObserver' in window)) return;

  const style = document.createElement('style');
  style.textContent = '.rv{opacity:0;transform:translateY(26px);transition:opacity .8s cubic-bezier(.22,1,.36,1),transform .8s cubic-bezier(.22,1,.36,1);transition-delay:var(--rv-d,0ms)}.rv.rv-in{opacity:1;transform:none}';
  document.head.appendChild(style);

  // Fade-rise with sibling stagger
  const auto = '.section-header,.step-item,.service-card,.package-card,.gallery-card,.sanctuary-body,.review-card,.visit-card,.reviews-cta,.hero-copy>*:not(h1),.sub-hero .container>*:not(h1),.idea-card,.explore-card';
  const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('rv-in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -8% 0px', threshold: 0.1 });
  const tag = () => $$(`[data-reveal],${auto}`).forEach((el) => {
    if (el.classList.contains('rv')) return;
    const sibs = [...el.parentElement.children].filter((c) => c.matches(`[data-reveal],${auto}`));
    el.style.setProperty('--rv-d', `${Math.min(sibs.indexOf(el), 5) * 70}ms`);
    el.classList.add('rv'); io.observe(el);
  });
  tag();
  $$('#services-grid,#packages-grid,#reviews-grid').forEach((g) => new MutationObserver(tag).observe(g, { childList: true }));

  // Headlines rise word by word
  const split = (node, n) => {
    if (node.nodeType === 3) {
      const frag = document.createDocumentFragment();
      node.textContent.split(/(\s+)/).forEach((t) => {
        if (!t) return;
        if (/^\s+$/.test(t)) { frag.append(t); return; }
        const w = mk('span', 'wd'), i = document.createElement('span'); i.textContent = t; i.style.setProperty('--i', n.i++); w.append(i); frag.append(w);
      });
      node.replaceWith(frag);
    } else [...node.childNodes].forEach((c) => split(c, n));
  };
  const wio = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('wds-in'); wio.unobserve(e.target); } }), { rootMargin: '0px 0px -10% 0px' });
  $$('.hero-title,.section-header h2,.g-head h2,.sub-hero h1,.explore-more h2,.sub-cta-card h2').forEach((h) => { split(h, { i: 0 }); h.classList.add('wds'); wio.observe(h); });

  // Image unveil + parallax
  const uio = new IntersectionObserver((es) => es.forEach((e) => {
    if (!e.isIntersecting) return;
    e.target.classList.add('unveil-in'); uio.unobserve(e.target);
    setTimeout(() => e.target.classList.remove('unveil', 'unveil-in'), 1900);
  }), { rootMargin: '0px 0px -6% 0px', threshold: 0.05 });
  $$('.g-btn img,.gallery-card img,.idea-card img,.hero-main-photo img,.explore-card img').forEach((img) => { img.classList.add('unveil'); uio.observe(img); });
  const pio = new IntersectionObserver((es) => es.forEach((e) => e.isIntersecting ? par.add(e.target) : par.delete(e.target)), { rootMargin: '10% 0px' });
  $$('.gallery-card img,.idea-card img,.hero-main-photo img,.sanctuary-section img').forEach((img) => { img.style.scale = '1.14'; pio.observe(img); });
})();
