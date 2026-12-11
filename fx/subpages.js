/* Sub-page micro-interactions: cursor-following "View" pill, sliding chip indicator, hero parallax. */
(() => {
  'use strict';
  const d = document;
  if (!d.body || !d.body.classList.contains('subpage')) return;
  const rm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;

  // one delegated listener; rAF-throttled
  if (fine && !rm) {
    let t = null, x = 0, y = 0, raf = 0;
    d.addEventListener('pointermove', (e) => {
      const b = e.target.closest && e.target.closest('.g-btn');
      if (!b) return;
      t = b; const r = b.getBoundingClientRect(); x = e.clientX - r.left; y = e.clientY - r.top;
      if (!raf) raf = requestAnimationFrame(() => { raf = 0; t.style.setProperty('--mx', x + 'px'); t.style.setProperty('--my', y + 'px'); });
    }, { passive: true });
  }

  // chip indicator
  const bar = d.querySelector('.chip-inner');
  if (bar) {
    const ink = d.createElement('span'); ink.className = 'chip-ink'; ink.setAttribute('aria-hidden', 'true');
    bar.prepend(ink);
    const chips = [...bar.querySelectorAll('.chip')];
    const place = () => {
      const a = bar.querySelector('.chip.active');
      d.body.classList.toggle('chip-ink-on', !!a);
      if (!a) return;
      ink.style.transform = `translateX(${a.offsetLeft}px) scaleX(${a.offsetWidth / 100})`;
      if (!rm) { const c = a.offsetLeft - (bar.clientWidth - a.offsetWidth) / 2; bar.scrollTo({ left: c, behavior: 'smooth' }); }
    };
    chips.forEach((c) => new MutationObserver(place).observe(c, { attributes: true, attributeFilter: ['class'] }));
    addEventListener('resize', place, { passive: true });
    place();
  }

  // hero parallax
  const hero = d.querySelector('.sub-hero');
  if (hero && !rm) {
    let busy = false;
    addEventListener('scroll', () => {
      if (busy || scrollY > 700) return;
      busy = true;
      requestAnimationFrame(() => { busy = false; hero.style.setProperty('--py', (scrollY * .12).toFixed(1)); });
    }, { passive: true });
  }
})();
