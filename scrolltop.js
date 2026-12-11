/* Gravity scroll button: arrow points down = next section, flips up at the last section = back to top. */
(() => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const NS = 'http://www.w3.org/2000/svg', C = 2 * Math.PI * 22;
  const b = document.createElement('button');
  b.className = 'scrolltop'; b.type = 'button'; b.setAttribute('aria-label', 'Scroll to next section'); b.tabIndex = -1;
  b.innerHTML = `<svg viewBox="0 0 52 52" aria-hidden="true"><circle class="st-track" cx="26" cy="26" r="22"/><circle class="st-ring" cx="26" cy="26" r="22" stroke-dasharray="${C}" stroke-dashoffset="${C}"/></svg><svg class="st-arrow" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 19V6M6 12l6-6 6 6"/></svg><span class="st-pct" aria-hidden="true"></span>`;
  document.body.append(b);
  const ring = b.querySelector('.st-ring'), pct = b.querySelector('.st-pct');

  let abort = false, shown = false, y = 0, vy = 0, sx = 1, sy = 1, mx = 0, my = 0, raf = 0, busy = false;
  const G = 2600;
  const smooth = reduce ? 'auto' : 'smooth', HDR = 76;
  const NAMES = { services: 'Services', packages: 'Packages', gallery: 'Gallery', ideas: 'Ideas', sanctuary: 'Our studio', reviews: 'Reviews', visit: 'Visit us' };
  const els = [...document.querySelectorAll('main section')];
  const foot = document.querySelector('footer');
  const nameOf = e => NAMES[e.id] || (e.matches('.how-it-works') ? 'How it works' : e.matches('footer') ? 'Footer' : 'Next');
  // cached section offsets: no layout reads per scroll frame (ponytail: refresh on resize / body height change)
  let tops = [], end = 0, pending = -1, cur = 0, tipT = 0, lastLabel = '';
  const measure = () => { tops = els.map(e => e.getBoundingClientRect().top + scrollY); end = Math.max(0, (foot ? foot.getBoundingClientRect().top + scrollY : document.documentElement.scrollHeight) - innerHeight); }; // end = scrollY where footer starts to show; button never goes past it
  measure(); addEventListener('resize', measure);
  if ('ResizeObserver' in window) new ResizeObserver(measure).observe(document.body);
  const label = b.appendChild(Object.assign(document.createElement('span'), { className: 'st-label', ariaHidden: 'true' }));
  const svcI = els.findIndex(e => e.id === 'services');
  const isSvc = y => svcI >= 0 && y >= tops[svcI] - HDR - 8 && y < (tops[svcI + 1] ?? Infinity) - HDR - 8;
  let up = false;
  const paint = () => { b.style.transform = `translate(${mx}px,${y + my}px) scale(${sx},${sy})`; };

  // gravity loop: drop, bounce w/ restitution, squash on impact, spring squash back
  function sim(t0) {
    let last = t0;
    const step = t => {
      const dt = Math.min((t - last) / 1000, 0.032); last = t;
      vy += G * dt; y += vy * dt;
      if (y >= 0) {
        y = 0;
        if (vy > 120) { sy = 1 - Math.min(vy / 2400, .35); sx = 2 - sy; }
        vy = -vy * .42;
        if (Math.abs(vy) < 90) vy = 0;
      }
      sx += (1 - sx) * Math.min(dt * 14, 1); sy += (1 - sy) * Math.min(dt * 14, 1);
      paint();
      if (y < 0 || vy || Math.abs(sy - 1) > .003) raf = requestAnimationFrame(step);
      else { sx = sy = 1; paint(); raf = 0; }
    };
    raf = requestAnimationFrame(step);
  }
  function show() {
    shown = true; b.classList.add('on'); b.tabIndex = 0;
    cancelAnimationFrame(raf); b.style.opacity = '';
    if (reduce) { y = 0; paint(); return; }
    y = -Math.min(innerHeight * .6, 420); vy = 0; sim(performance.now());
  }
  function hide() {
    shown = false; b.classList.remove('on'); b.tabIndex = -1;
    cancelAnimationFrame(raf); raf = 0; y = 0; mx = my = 0; sx = sy = 1; paint();
  }

  // sparks that arc up then fall under gravity
  function sparks() {
    if (reduce) return;
    const r = b.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height / 2;
    for (let i = 0; i < 14; i++) {
      const s = document.createElement('i'); s.className = 'st-spark';
      s.style.cssText = `left:${cx}px;top:${cy + 16}px;width:${3 + Math.random() * 4}px;height:${3 + Math.random() * 4}px`;
      document.body.append(s);
      const dx = (Math.random() - .5) * 120, up = 30 + Math.random() * 70, fall = 140 + Math.random() * 160;
      s.animate([
        { transform: 'translate(0,0) scale(1)', opacity: 1 },
        { transform: `translate(${dx * .6}px,${up}px) scale(1)`, opacity: 1, offset: .3, easing: 'cubic-bezier(.5,0,1,.6)' },
        { transform: `translate(${dx}px,${up + fall}px) scale(.2)`, opacity: 0 }
      ], { duration: 650 + Math.random() * 450, easing: 'cubic-bezier(.2,.7,.4,1)', delay: Math.random() * 120 }).finished.then(() => s.remove(), () => s.remove());
    }
  }

  // click: crouch, rocket up (accelerating), page eases to top
  function launch() {
    if (busy) return;
    if (reduce) { scrollTo(0, 0); return; }
    busy = true; abort = false; cancelAnimationFrame(raf); b.classList.add('flying');
    const from = scrollY, dur = Math.min(1500, Math.max(650, from / 4)), t0 = performance.now(), crouch = 130;
    const ease = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
    sparks();
    const step = t => {
      if (abort) { busy = false; b.classList.remove('flying'); sx = sy = 1; show(); return; }
      const e = t - t0;
      if (e < crouch) { const k = e / crouch; sy = 1 - .25 * k; sx = 1 + .2 * k; }
      else {
        const k = Math.min((e - crouch) / dur, 1);
        sy = 1.25; sx = .85; y = -(k * k) * (innerHeight + 120);
        scrollTo(0, from * (1 - ease(k)));
        if (k < 1 && !(Math.random() * 6 | 0)) sparks();
        if (k >= 1) { busy = false; b.classList.remove('flying'); scrollTo(0, 0); sx = sy = 1; show(); return; }
      }
      paint(); requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }
  // down: button gets shoved down, squashes, springs back while page glides to next section
  function hop() {
    const max = end, from = pending >= 0 ? pending : scrollY, inSvc = isSvc(from);
    if (from >= max - 8) return launch();
    // tall section: scroll ~one screen through it; short: land on next section top. Rapid taps chain from last target.
    const nxt = tops.map(t => t - HDR).find(t => t > from + 8) ?? max;
    // smart step: first card row cut off by the viewport bottom snaps to just under the header, so it shows whole with the next row peeking below
    const rows = !inSvc ? [] : [...document.querySelectorAll('#services .service-card')]
      .map(c => { // clear the fixed header AND the section's sticky title (services/ideas) so the row isn't hidden under them
        const r = c.getBoundingClientRect(), h = c.closest('section')?.querySelector('h2'), cs = h && getComputedStyle(h);
        const stuck = cs && cs.position === 'sticky' ? parseFloat(cs.top) + h.offsetHeight + parseFloat(cs.marginBottom || 0) : 0;
        return [r.top + scrollY - Math.max(HDR, stuck) - 16, r.bottom + scrollY];
      })
      .filter(([t, bot]) => bot > from + innerHeight + 4 && t > from + 40).sort((x, y) => x[0] - y[0]);
    pending = Math.min(nxt, inSvc ? (rows.length ? rows[0][0] : Infinity) : Infinity, inSvc ? from + innerHeight * .9 : Infinity, max); // smart stepping only inside Services; other sections jump section to section
    scrollTo({ top: pending, behavior: smooth });
    if (reduce || busy) return;
    cancelAnimationFrame(raf); y = 0; vy = 520; sy = .8; sx = 1.15; sim(performance.now());
  }
  b.addEventListener('click', () => (up ? launch() : hop()));
  addEventListener('scrollend', () => { pending = -1; });
  // user takes over: stop launch, forget pending glide target
  ['wheel', 'touchstart', 'keydown'].forEach(t => addEventListener(t, () => { abort = true; pending = -1; }, { passive: true }));

  // magnetic pull toward cursor (fine pointers only)
  if (!reduce && matchMedia('(pointer:fine)').matches) {
    addEventListener('pointermove', e => {
      if (!shown || busy || raf) return;
      const r = b.getBoundingClientRect(), dx = e.clientX - (r.left + r.width / 2 - mx), dy = e.clientY - (r.top + r.height / 2 - my);
      const d = Math.hypot(dx, dy), pull = d < 90 ? (1 - d / 90) * .35 : 0;
      mx = dx * pull; my = dy * pull; paint();
    }, { passive: true });
  }

  let tick = 0;
  const onScroll = () => {
    if (tick) return;
    tick = requestAnimationFrame(() => {
      tick = 0; if (busy) return;
      const max = document.documentElement.scrollHeight - innerHeight, p = max > 0 ? Math.min(scrollY / max, 1) : 0;
      ring.style.strokeDashoffset = C * (1 - p); pct.textContent = Math.round(p * 100) + '%';
      cur = 0; tops.forEach((t, i) => { if (t <= scrollY + HDR + 40) cur = i; });
      if (pending >= 0 && Math.abs(scrollY - pending) < 4) pending = -1;
      const u = scrollY >= end - 8, text = u ? 'Back to top' : isSvc(scrollY) && (!els[cur + 1] || tops[cur + 1] - scrollY > innerHeight * .95) ? 'Keep scrolling' : els[cur + 1] ? nameOf(els[cur + 1]) : 'Keep scrolling';
      if (u !== up) { up = u; b.classList.toggle('up', up); }
      if (text !== lastLabel) { // pill names the destination; flashes on change so touch users see it too
        lastLabel = text; label.textContent = text; b.setAttribute('aria-label', u ? text : 'Scroll to ' + text);
        b.classList.add('tip'); clearTimeout(tipT); tipT = setTimeout(() => b.classList.remove('tip'), 2200);
      }
      // dodge footer: ride its top edge
      b.style.setProperty('--lift', foot ? Math.max(0, innerHeight - foot.getBoundingClientRect().top) + 'px' : '0px');
      if (!shown) show();
    });
  };
  addEventListener('scroll', onScroll, { passive: true }); onScroll();
})();
