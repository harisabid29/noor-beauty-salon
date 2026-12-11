/* Gallery -> order bridge. Adds "Add to order" to every gallery card and the lightbox, plus a floating order tray.
   Shares the draft in localStorage with /order (order.js). Photo ids from gallery-data.js, service codes from data.js. */
(() => {
  const DRAFT = 'noor_order_draft_v1', BAG = 'noor_salon_selected_ids_v1', MAX = 4;
  const ITEMS = [...SERVICES.map((s) => ({ code: s.code, name: s.name, cat: s.category, id: s.id })), ...PACKAGES.map((p) => ({ code: p.code, name: p.name, cat: 'packages', id: p.id }))];
  const by = Object.fromEntries(ITEMS.map((i) => [i.code, i]));
  const suggest = { m: ['mehndi'], k: ['bridal', 'packages'], h: ['hair', 'bridal'] };
  const $ = (s, r = document) => r.querySelector(s);
  const h = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
  const read = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } };
  const write = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} };

  const get = () => {
    const d = read(DRAFT, null) || {};
    d.items = (d.items || []).filter((i) => by[i.code]).map((i) => ({ code: i.code, refs: (i.refs || []).filter((r) => galleryPhoto(r)), note: i.note || '' }));
    if (!d.items.length) d.items = read(BAG, []).map((id) => ITEMS.find((i) => i.id === id)).filter(Boolean).map((i) => ({ code: i.code, refs: [], note: '' }));
    return d;
  };
  const put = (d) => { write(DRAFT, d); write(BAG, d.items.map((i) => by[i.code].id)); refresh(); };
  const holders = (d, pid) => d.items.filter((i) => i.refs.includes(pid));
  const photoCount = (d) => d.items.reduce((n, i) => n + i.refs.length, 0);

  /* ---------- tray ---------- */
  const tray = h('a', 'o-tray'); tray.href = '/order'; tray.hidden = true;
  document.body.append(tray);
  const renderTray = () => {
    const d = get(), p = photoCount(d);
    tray.hidden = !d.items.length;
    tray.textContent = '';
    const txt = h('span', 'o-tray-txt'); txt.append(h('b', '', 'Your order'), h('small', '', `${d.items.length} service${d.items.length === 1 ? '' : 's'} · ${p} photo${p === 1 ? '' : 's'}`));
    tray.append(txt, h('span', 'o-tray-go', 'Review →'));
  };

  /* ---------- toast (top layer so it shows above the lightbox) ---------- */
  const toast = h('div', 'o-toast2'); toast.setAttribute('popover', 'manual'); toast.setAttribute('role', 'status'); document.body.append(toast);
  let tt;
  const say = (msg, actions = []) => {
    toast.textContent = ''; toast.append(h('span', '', msg));
    actions.forEach(([label, fn]) => { const b = h('button', '', label); b.type = 'button'; b.onclick = () => { fn(); toast.hidePopover?.(); }; toast.append(b); });
    toast.showPopover?.(); clearTimeout(tt); tt = setTimeout(() => toast.hidePopover?.(), 5000);
  };

  /* ---------- attach sheet ---------- */
  const dlg = h('dialog', 'att'); dlg.setAttribute('aria-labelledby', 'att-title');
  document.body.append(dlg);
  dlg.addEventListener('click', (e) => { if (e.target === dlg) dlg.close(); });
  let cur = '';
  const openSheet = (pid) => { cur = pid; renderSheet(); if (!dlg.open) dlg.showModal(); };
  const renderSheet = () => {
    const p = galleryPhoto(cur), d = get(); dlg.textContent = '';
    const head = h('header', 'att-head'), im = h('img'); im.src = p.src; im.alt = ''; head.append(im);
    const t = h('div'); const title = h('h2', '', d.items.length ? 'Attach this look to your order' : 'What is this look for?'); title.id = 'att-title';
    t.append(title, h('p', '', `${p.label} · ${p.display}`)); head.append(t);
    const x = h('button', 'att-x', '×'); x.type = 'button'; x.setAttribute('aria-label', 'Close'); x.onclick = () => dlg.close(); head.append(x);
    dlg.append(head);
    if (d.items.length) {
      dlg.append(h('p', 'att-lbl', 'Tap a service to attach or remove this photo'));
      const ul = h('ul', 'att-list');
      d.items.forEach((i) => {
        const on = i.refs.includes(cur), full = !on && i.refs.length >= MAX, li = h('li'), b = h('button', 'att-row' + (on ? ' on' : '')); b.type = 'button'; b.disabled = full; b.setAttribute('aria-pressed', on);
        const body = h('span', 'att-body'); body.append(h('b', '', by[i.code].name), h('small', '', full ? 'Full (4 of 4 photos)' : `${i.refs.length} of ${MAX} photos`));
        b.append(h('span', 'att-tick', on ? '✓' : '+'), body, h('span', 'o-code', i.code));
        b.onclick = () => { const dd = get(), it = dd.items.find((z) => z.code === i.code); it.refs = on ? it.refs.filter((r) => r !== cur) : [...it.refs, cur]; put(dd); renderSheet(); };
        li.append(b); ul.append(li);
      });
      dlg.append(ul);
    }
    const have = new Set(d.items.map((i) => i.code));
    const pri = suggest[p.group.g];
    const sugg = ITEMS.filter((i) => pri.includes(i.cat) && !have.has(i.code)).sort((a, b) => pri.indexOf(a.cat) - pri.indexOf(b.cat)).slice(0, 5);
    if (sugg.length) {
      dlg.append(h('p', 'att-lbl', d.items.length ? 'Or add another service for this look' : 'Pick a service to start your order'));
      const row = h('div', 'att-chips');
      sugg.forEach((s) => { const b = h('button', 'o-chip', '+ ' + s.name); b.type = 'button'; b.onclick = () => { const dd = get(); dd.items.push({ code: s.code, refs: [cur], note: '' }); put(dd); renderSheet(); }; row.append(b); });
      dlg.append(row);
    }
    const foot = h('footer', 'att-foot'), n = photoCount(d);
    const go = h('a', 'btn-primary', d.items.length ? 'Review my order →' : 'Open order page →'); go.href = '/order';
    const more = h('button', 'btn-outline-gold', 'Keep browsing'); more.type = 'button'; more.onclick = () => dlg.close();
    foot.append(more, go); dlg.append(foot);
  };

  /* ---------- entry points ---------- */
  const handle = (pid) => {
    if (!galleryPhoto(pid)) return;
    const d = get(), mine = holders(d, pid);
    if (mine.length || d.items.length !== 1) return openSheet(pid);
    const it = d.items[0]; if (it.refs.length >= MAX) return openSheet(pid);
    it.refs.push(pid); put(d);
    say(`Added to ${by[it.code].name}`, [['Undo', () => { const dd = get(); const z = dd.items.find((q) => q.code === it.code); z.refs = z.refs.filter((r) => r !== pid); put(dd); }], ['Change', () => openSheet(pid)]]);
  };
  const label = (btn, pid) => {
    const mine = holders(get(), pid), on = mine.length > 0;
    btn.classList.toggle('on', on); btn.setAttribute('aria-pressed', on);
    btn.textContent = on ? `✓ In your order${mine.length === 1 ? ' · ' + mine[0].code : ''}` : '+ Add to order';
  };
  const cards = [...document.querySelectorAll('.g-item')].map((f) => ({ f, pid: galleryIdFromAnchor(f.id) })).filter((c) => c.pid);
  cards.forEach(({ f, pid }) => { const b = h('button', 'g-order'); b.type = 'button'; b.dataset.pid = pid; b.onclick = () => handle(pid); f.append(b); });
  const lbo = $('#lb-order');
  const lbPid = () => (lbo ? new URL(lbo.href, location.href).searchParams.get('ref') : null);
  if (lbo) {
    lbo.addEventListener('click', (e) => { e.preventDefault(); handle(lbPid()); });
    new MutationObserver(() => refresh()).observe(lbo, { attributes: true, attributeFilter: ['href'] });
  }
  function refresh() {
    renderTray();
    document.querySelectorAll('.g-order').forEach((b) => label(b, b.dataset.pid));
    if (lbo && lbPid()) { const mine = holders(get(), lbPid()); lbo.textContent = mine.length ? '✓ In your order' : '+ Add to my order'; }
    if (dlg.open) renderSheet();
  }
  addEventListener('storage', refresh);
  refresh();
})();
