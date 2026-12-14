/* Order wizard + order-link viewer. No backend: the whole order lives in the link (?o=...).
   Short ids: order NR-XXXX, service code (B1, H2, P1 ... from data.js), photo id (mbr3, bsh1 ... from gallery-data.js). */
(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const h = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
  const HIST = 'noor_order_history_v1', DRAFT = 'noor_order_draft_v1', SAVED = 'noor_order_saved_v1', BAG = 'noor_salon_selected_ids_v1';
  const MAX_REFS = 4, STEPS = 5, MAX_ITEMS = 12;
  const ITEMS = [
    ...SERVICES.map((s) => ({ code: s.code, name: s.name, desc: s.desc, min: s.min, max: s.max, img: s.image, cat: s.category, catLabel: s.categoryLabel, id: s.id, refs: s.refs || null, refCat: s.refCat || 0, noteHint: s.noteHint || '' })),
    ...PACKAGES.map((p) => ({ code: p.code, name: p.name, desc: p.tag, min: p.min, max: p.max, img: p.image, cat: 'packages', catLabel: 'Packages', id: p.id, refs: p.refs || null, refCat: p.refCat || 0, noteHint: p.noteHint || '' })),
  ];
  const byCode = Object.fromEntries(ITEMS.map((i) => [i.code, i]));
  const canRef = (it) => Array.isArray(it?.refs) && it.refs.length > 0;
  const hasVisual = () => st.items.some((i) => canRef(byCode[i.code]));
  const activeSteps = () => (hasVisual() ? [1, 2, 3, 4, 5] : [1, 2, 4, 5]);
  const pkr = (n) => n.toLocaleString('en-PK');
  const range = (a, b) => (a === b ? `PKR ${pkr(a)}` : `PKR ${pkr(a)} – ${pkr(b)}`);
  const read = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } };
  const write = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} };
  const toast = (msg) => { const t = $('#o-toast'); t.textContent = msg; t.hidden = false; clearTimeout(toast.t); toast.t = setTimeout(() => { t.hidden = true; }, 2400); };
  const validRefs = (a) => [...new Set(a)].filter((r) => galleryPhoto(r)).slice(0, MAX_REFS);

  /* ---------- link encoding ---------- */
  const enc = (o) => btoa(String.fromCharCode(...new TextEncoder().encode(JSON.stringify(o)))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  const dec = (s) => { try { return JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), (c) => c.charCodeAt(0)))); } catch { return null; } };
  const toPayload = (o) => [1, o.id, o.name, o.phone, o.date, o.time, o.area, o.notes, o.items.map((i) => [i.code, i.refs.join('.'), i.note || ''])];
  const fromPayload = (a) => {
    if (!Array.isArray(a) || a[0] !== 1 || !Array.isArray(a[8])) return null;
    const s = (v, n) => (typeof v === 'string' ? v.slice(0, n) : '');
    const items = a[8].filter((x) => Array.isArray(x) && byCode[x[0]]).map((x) => ({ code: x[0], refs: validRefs(s(x[1], 80).split('.')), note: s(x[2], 200) }));
    return { id: s(a[1], 12), name: s(a[2], 60), phone: s(a[3], 20), date: /^\d{4}-\d{2}-\d{2}$/.test(a[4]) ? a[4] : '', time: /^\d{2}:\d{2}$/.test(a[5]) ? a[5] : '', area: s(a[6], 80), notes: s(a[7], 600), items };
  };
  const linkOf = (o) => `${location.origin}/order?o=${enc(toPayload(o))}`;
  const newId = () => 'NR-' + Array.from({ length: 4 }, () => 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'[Math.floor(Math.random() * 32)]).join('');

  /* ---------- formatting ---------- */
  const dateLabel = (d) => (d ? new Date(d + 'T00:00').toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' }) : '');
  const timeLabel = (t) => { if (!t) return ''; const [H, M] = t.split(':').map(Number); return `${H % 12 || 12}:${String(M).padStart(2, '0')} ${H < 12 ? 'AM' : 'PM'}`; };
  const waNumber = (p) => { const d = (p || '').replace(/\D/g, ''); return d.startsWith('0') ? '92' + d.slice(1) : d; };
  const totals = (o) => o.items.reduce((t, i) => ({ min: t.min + byCode[i.code].min, max: t.max + byCode[i.code].max }), { min: 0, max: 0 });
  const refText = (r) => { const p = galleryPhoto(r); return p.group.g === 'b' ? `${p.label} [${p.display}]` : p.display; };

  const message = (o) => {
    const L = [`*New booking ${o.id}*`, 'Noor Beauty Salon · online booking', ''];
    L.push(`*Customer:* ${o.name}${o.phone ? ` (${o.phone})` : ''}`);
    const when = [dateLabel(o.date), timeLabel(o.time)].filter(Boolean).join(' · ');
    if (when) L.push(`*When:* ${when}`);
    if (o.area) L.push(`*Where:* ${o.area}`);
    o.items.forEach((i, n) => {
      const it = byCode[i.code];
      L.push('', `*${n + 1}. ${it.name}* [${it.code}]`, `Est. ${range(it.min, it.max)}`);
      if (canRef(it) || i.refs.length) {
        L.push(i.refs.length ? `Reference photos: ${i.refs.map(refText).join(', ')}` : 'Reference photos: none');
      }
      if (i.note) L.push(`Note: ${i.note}`);
    });
    const t = totals(o);
    L.push('', `*Estimate total:* ${range(t.min, t.max)} (to be confirmed)`);
    if (o.notes) L.push('', `*Notes:* ${o.notes}`);
    L.push('', 'Booking link (all details and photos):', linkOf(o));
    return L.join('\n');
  };

  /* ---------- state ---------- */
  const clean = (o) => ({ ...fromPayload([1, o.id, o.name, o.phone, o.date, o.time, o.area, o.notes, (o.items || []).map((i) => [i.code, (i.refs || []).join('.'), i.note || ''])]) });
  const loadDraft = () => {
    const d = read(DRAFT, null);
    let s = d ? clean(d) : { id: '', name: '', phone: '', date: '', time: '', area: '', notes: '', items: [] };
    s.phone = ''; s.area = ''; // in-studio only; WhatsApp provides customer phone
    if (!d) { // carry over the homepage "My List" when no draft exists yet
      s.items = read(BAG, []).map((id) => ITEMS.find((i) => i.id === id)).filter(Boolean).map((i) => ({ code: i.code, refs: [], note: '' }));
    }
    return s;
  };
  let st = loadDraft();
  const UI = 'noor_order_ui_v1';
  let saving = false;
  const save = () => {
    write(DRAFT, st);
    write(BAG, st.items.map((i) => byCode[i.code].id));
    if (!st.items.length) try { localStorage.removeItem(UI); } catch {}
    saving = true;
    try { dispatchEvent(new Event('noor:order-change')); } finally { saving = false; }
  };
  const saved = () => validRefs(read(SAVED, []));
  const pushSaved = (id) => { if (galleryPhoto(id)) write(SAVED, [id, ...saved().filter((x) => x !== id)].slice(0, 24)); };
  const item = (code) => st.items.find((i) => i.code === code);

  /* ---------- steps ---------- */
  const form = $('#order');
  let step = 1;
  const syncStepper = () => {
    const seq = activeSteps(), pos = Math.max(0, seq.indexOf(step)), bar = $('.o-bar'), bars = $$('.o-bar i');
    bar.style.gridTemplateColumns = `repeat(${seq.length}, 1fr)`;
    bars.forEach((b, i) => { b.hidden = i >= seq.length; b.classList.toggle('on', i <= pos); });
    $('.o-stepn').textContent = `Step ${pos + 1} of ${seq.length}`;
  };
  const goto = (n, quiet, nopush) => {
    n = Math.max(1, Math.min(STEPS, n));
    if (n >= 3 && !st.items.length) n = catSel.size ? 2 : 1; // edge: arrived without services
    if (n >= 2 && !catSel.size) n = 1;
    if (n === 3 && !hasVisual()) n = 4; // skip photo references cleanly when no chosen service uses visual refs
    if (!nopush && n !== step) history.pushState({ s: n }, '');
    step = n; write(UI, { s: n, c: [...catSel] });
    $$('.o-step').forEach((s) => { s.hidden = +s.dataset.step !== n; });
    syncStepper();
    $('[data-prev]').disabled = n === 1;
    $('[data-next]').hidden = n === STEPS;
    $('.o-err').hidden = true;
    if (n === 2) renderList();
    if (n === 3) renderRefs();
    if (n === 5) renderReview();
    totalBar();
    if (quiet) return;
    $(`.o-step[data-step="${n}"] h2`).focus({ preventScroll: true });
    scrollTo({ top: Math.max(0, form.getBoundingClientRect().top + scrollY - 90), behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  };
  const fail = (msg) => { const e = $('.o-err'); e.textContent = msg; e.hidden = false; };
  const side = h('aside', 'o-side'); side.setAttribute('aria-label', 'Your booking so far'); document.body.append(side);
  const renderSide = () => { // wide screens only (CSS): running summary next to the form
    side.textContent = '';
    if (!st.items.length) { side.hidden = true; return; }
    side.hidden = false; const t = totals(st);
    const ul = h('ul');
    st.items.forEach((i) => {
      const it = byCode[i.code], li = h('li');
      const sub = canRef(it)
        ? (i.refs.length ? `${i.refs.length} photo${i.refs.length > 1 ? 's' : ''}` : 'no photos')
        : (i.note ? 'Note added' : range(it.min, it.max));
      li.append(h('span', '', it.name), h('small', '', sub));
      ul.append(li);
    });
    side.append(h('h3', '', 'Your booking'), ul, h('p', 'o-side-total', `Est. ${range(t.min, t.max)}`), h('small', '', 'Final price confirmed on WhatsApp'));
  };
  const totalBar = () => {
    renderSide();
    const t = totals(st);
    $('#o-total').textContent = step === 1 && catSel.size && !st.items.length ? `${catSel.size} categor${catSel.size > 1 ? 'ies' : 'y'} selected` : st.items.length ? `${st.items.length} selected · Est. ${range(t.min, t.max)}` : 'Nothing selected yet';
  };
  $('[data-prev]').onclick = () => {
    const seq = activeSteps(), prevStep = seq[Math.max(0, seq.indexOf(step) - 1)];
    if (history.state && history.state.s === step && step > 1) history.back();
    else goto(prevStep);
  };
  addEventListener('popstate', (e) => goto((e.state && e.state.s) || 1, true, true));
  $('[data-next]').onclick = () => {
    if (step === 1 && !catSel.size) return fail('Pick at least one category to continue.');
    if (step === 2 && !st.items.length) return fail('Pick at least one service to continue.');
    if (step === 4) {
      if (!st.name.trim()) { $('[name=name]').focus(); return fail('Please add your name so we know who to reply to.'); }
      if (st.date && st.date < $('[name=date]').min) { $('[name=date]').focus(); return fail('That date is in the past. Pick today or later.'); }
    }
    const seq = activeSteps(), nextStep = seq[Math.min(seq.length - 1, seq.indexOf(step) + 1)];
    goto(nextStep);
  };
  form.addEventListener('submit', (e) => e.preventDefault());

  /* step 1: pick high-level categories first, then services inside them */
  const catList = [...CATEGORIES.filter((c) => c.id !== 'all').map((c) => [c.id, c.label]), ['packages', 'Bridal Packages']].map(([id, l]) => [id, l, CATEGORY_IMAGES[id] || 'assets/images/card-bridal-glam.webp']);
  const catSel = new Set(st.items.map((i) => byCode[i.code].cat));
  const syncCats = () => { catSel.clear(); st.items.forEach((i) => catSel.add(byCode[i.code].cat)); };
  const inCat = (id) => ITEMS.filter((i) => i.cat === id);
  const picked = (id) => inCat(id).filter((i) => item(i.code)).length;
  const nudge = (el, list) => { // scroll just enough to reveal the end of the list; never past it, never hide the tapped item
    const bar = $('.o-bottom').offsetHeight + 24, head = 84;
    const need = list.getBoundingClientRect().bottom - (innerHeight - bar), room = el.getBoundingClientRect().top - head;
    const dy = Math.min(need, room);
    if (dy > 8) scrollBy({ top: dy, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  };
  const renderCats = () => {
    const box = $('#o-cats'); box.textContent = '';
    catList.forEach(([id, label, img]) => {
      const on = catSel.has(id), b = h('button', 'o-tile' + (on ? ' on' : '')); b.type = 'button'; b.dataset.cat = id; b.setAttribute('aria-pressed', on);
      const im = h('img'); im.src = '/' + img; im.alt = ''; im.loading = 'lazy';
      const n = picked(id), badge = h('span', 'o-badge', n ? String(n) : '✓'); badge.hidden = !on && !n;
      b.append(im, h('span', 'o-tile-name', label), badge); box.append(b);
    });
  };
  $('#o-cats').addEventListener('click', (e) => {
    const b = e.target.closest('.o-tile'); if (!b) return;
    const id = b.dataset.cat;
    if (catSel.has(id)) { if (picked(id)) return toast('Unselect its services first, or keep this category.'); catSel.delete(id); } else catSel.add(id);
    renderCats(); $(`.o-tile[data-cat="${id}"]`).focus(); $('.o-err').hidden = true; write(UI, { s: 1, c: [...catSel] }); totalBar();
    if (catSel.has(id)) nudge($(`.o-tile[data-cat="${id}"]`), $('#o-cats'));
  });
  const makeOverlapBox = () => {
    const ovs = window.NoorOrder?.findOverlaps ? window.NoorOrder.findOverlaps(st.items) : [];
    if (!ovs.length) return null;
    const dupMin = ovs.reduce((s, o) => s + o.min, 0);
    const dupMax = ovs.reduce((s, o) => s + o.max, 0);
    const box = h('div', 'o-overlap-box');
    const txt = h('div', 'overlap-warn-text');
    const summary = ovs.map((o) => `<strong>${o.code}</strong> is already in <strong>${o.byCode}</strong>`).join(' · ');
    txt.append(h('b', '', 'Overlapping services detected'));
    const sp = h('span');
    sp.innerHTML = `${summary}. Removing ${ovs.length === 1 ? 'it' : 'them'} lowers your estimate by ${range(dupMin, dupMax)}.`;
    txt.append(sp);
    const btn = h('button', 'overlap-fix-btn', `Remove duplicate${ovs.length === 1 ? '' : 's'}`);
    btn.type = 'button';
    btn.onclick = () => window.NoorOrder?.removeOverlaps?.();
    box.append(txt, btn);
    return box;
  };

  const renderList = () => {
    const ul = $('#o-list'); ul.textContent = '';
    const ovBox = makeOverlapBox();
    if (ovBox) { const wrap = h('li', 'o-group'); wrap.append(ovBox); ul.append(wrap); }

    catList.filter(([id]) => catSel.has(id)).forEach(([id, label]) => {
      const g = h('li', 'o-group'), hd = h('h3', '', label), sub = h('small', '', `${picked(id)} of ${inCat(id).length} selected`); sub.dataset.for = id; hd.append(sub);
      const inner = h('ul', 'o-rows'); g.append(hd, inner);
      inCat(id).forEach((i) => {
        const on = !!item(i.code), li = h('li'), b = h('button', 'o-row' + (on ? ' on' : '')); b.type = 'button'; b.dataset.code = i.code; b.setAttribute('role', 'checkbox'); b.setAttribute('aria-checked', on);
        const tick = h('span', 'o-tick'); tick.setAttribute('aria-hidden', 'true'); tick.innerHTML = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="m5 12 5 5L20 7"/></svg>';
        const body = h('span', 'o-row-body'); body.append(h('b', '', i.name), h('small', '', i.desc || i.catLabel));
        const th = h('img', 'o-thumb-img'); th.src = '/' + i.img; th.alt = ''; th.loading = 'lazy';
        b.append(th, tick, body, h('span', 'o-est', range(i.min, i.max)), h('span', 'o-code', i.code));
        li.append(b); inner.append(li);
      });
      ul.append(g);
    });
  };
  $('#o-list').addEventListener('click', (e) => {
    const b = e.target.closest('.o-row'); if (!b) return;
    const code = b.dataset.code, ix = st.items.findIndex((i) => i.code === code), c = byCode[code].cat;
    if (ix < 0 && st.items.length >= MAX_ITEMS) return toast(`Up to ${MAX_ITEMS} services per booking. Send this one, then start another.`);
    if (ix >= 0) st.items.splice(ix, 1); else st.items.push({ code, refs: [], note: '' });
    const on = ix < 0; b.classList.toggle('on', on); b.setAttribute('aria-checked', on); // update in place: keeps focus
    const sm = $(`small[data-for="${c}"]`); if (sm) sm.textContent = `${picked(c)} of ${inCat(c).length} selected`;
    const t = $(`.o-tile[data-cat="${c}"] .o-badge`); if (t) { t.textContent = picked(c) || '✓'; t.hidden = false; }
    save(); renderList(); syncStepper(); totalBar(); $('.o-err').hidden = true;
    if (on) {
      const ovs = window.NoorOrder?.findOverlaps ? window.NoorOrder.findOverlaps(st.items) : [];
      const hit = ovs.find((o) => o.code === code || o.byCode === code);
      if (hit) toast(`${hit.code} is already included in ${hit.byCode}`);
      const btnNow = $(`#o-list .o-row[data-code="${code}"]`);
      if (btnNow) { btnNow.focus(); nudge(btnNow, $('#o-list')); }
    }
  });

  /* step 3: reference photos per item (visual services only; non-visual items get note input only) */
  const renderRefs = () => {
    const box = $('#o-refs'); box.textContent = '';
    st.items.forEach((i) => {
      const it = byCode[i.code], card = h('article', 'o-ref'), visual = canRef(it);
      const top = h('header', 'o-ref-top'); top.append(h('b', '', it.name), h('span', 'o-code', it.code));
      card.append(top);
      if (visual) {
        const thumbs = h('div', 'o-thumbs');
        i.refs.forEach((r) => {
          const p = galleryPhoto(r), t = h('figure', 'o-thumb'), im = h('img'); im.src = p.src; im.alt = p.label; im.loading = 'lazy';
          const x = h('button', '', '×'); x.type = 'button'; x.setAttribute('aria-label', `Remove ${p.label}`); x.onclick = () => { i.refs = i.refs.filter((v) => v !== r); save(); renderRefs(); renderSide(); $(`[data-add="${i.code}"]`)?.focus(); };
          t.append(im, h('figcaption', '', p.badge || p.display), x); thumbs.append(t);
        });
        const isBrow = it.refs.length === 1 && it.refs[0] === 'b';
        const btnLabel = isBrow
          ? (i.refs.length ? `Change brow shape (${i.refs.length}/${MAX_REFS})` : 'Choose brow shape (optional)')
          : (i.refs.length ? `Add or change photos (${i.refs.length}/${MAX_REFS})` : 'Add photos from gallery');
        const add = h('button', 'btn-outline-gold o-add', btnLabel); add.type = 'button'; add.dataset.add = i.code; add.onclick = () => openPicker(i.code);
        card.append(thumbs, add);
      } else {
        card.append(h('span', 'o-nophoto', 'No photos needed'));
      }
      const note = h('label', 'o-field'); note.append(h('span', '', 'Note for this service (optional)'));
      const inp = h('input'); inp.maxLength = 200; inp.value = i.note || ''; inp.placeholder = it.noteHint || 'Optional note for our artist'; inp.oninput = () => { i.note = inp.value; save(); renderSide(); }; note.append(inp);
      card.append(note); box.append(card);
    });
  };

  /* photo picker */
  const dlg = $('#o-picker');
  let pk = { code: '', tab: 'k', cat: 0 };
  const openPicker = (code) => {
    const it = byCode[code];
    if (!canRef(it)) return;
    pk = { code, tab: it.refs[0], cat: it.refCat || 0 };
    $('#pp-title').textContent = it.name; renderPicker(); dlg.showModal(); document.body.style.overflow = 'hidden';
  };
  const renderPicker = () => {
    const tabs = $('#pp-tabs'), cats = $('#pp-cats'), grid = $('#pp-grid'), cur = item(pk.code), it = byCode[pk.code];
    tabs.textContent = ''; cats.textContent = ''; grid.textContent = '';
    const allowed = it.refs || [];
    const sv = saved().filter((id) => allowed.includes(id[0]));
    const allowedGroups = GALLERY.filter((g) => allowed.includes(g.g));
    const tabDefs = [...allowedGroups.map((g) => [g.g, g.label]), ...(sv.length ? [['saved', `Saved (${sv.length})`]] : [])];
    tabs.hidden = tabDefs.length <= 1;
    tabDefs.forEach(([k, l]) => { const b = h('button', 'o-chip' + (pk.tab === k ? ' on' : ''), l); b.type = 'button'; b.setAttribute('role', 'tab'); b.setAttribute('aria-selected', pk.tab === k); b.onclick = () => { pk.tab = k; pk.cat = 0; renderPicker(); }; tabs.append(b); });
    let ids = [];
    if (pk.tab === 'saved') {
      cats.hidden = true;
      ids = sv;
    } else {
      const g = GALLERY.find((x) => x.g === pk.tab) || allowedGroups[0];
      pk.tab = g.g;
      cats.hidden = g.cats.length <= 1;
      const catIdx = Math.min(pk.cat, g.cats.length - 1);
      pk.cat = catIdx;
      g.cats.forEach((c, ci) => { const b = h('button', 'o-chip' + (catIdx === ci ? ' on' : ''), c[2]); b.type = 'button'; b.onclick = () => { pk.cat = ci; renderPicker(); }; cats.append(b); });
      const c = g.cats[catIdx]; ids = Array.from({ length: c[3] }, (_, n) => `${g.g}${c[0]}${n + 1}`);
    }
    ids.forEach((id) => {
      const p = galleryPhoto(id), on = cur.refs.includes(id), b = h('button', 'pp' + (on ? ' on' : '')); b.type = 'button'; b.dataset.id = id; b.setAttribute('aria-pressed', on); b.setAttribute('aria-label', p.label);
      const im = h('img'); im.src = p.src; im.alt = ''; im.loading = 'lazy'; b.append(im, h('span', 'pp-id', p.group.g === 'b' ? p.label : p.display)); grid.append(b);
    });
    $('#pp-count').textContent = `${cur.refs.length} of ${MAX_REFS} selected`;
  };
  $('#pp-grid').addEventListener('click', (e) => {
    const b = e.target.closest('.pp'); if (!b) return;
    const cur = item(pk.code), id = b.dataset.id, ix = cur.refs.indexOf(id);
    if (ix >= 0) cur.refs.splice(ix, 1);
    else if (cur.refs.length >= MAX_REFS) return toast(`Up to ${MAX_REFS} photos per service.`);
    else cur.refs.push(id);
    const on = ix < 0; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); $('#pp-count').textContent = `${cur.refs.length} of ${MAX_REFS} selected`; save();
  });
  const closePicker = () => dlg.close();
  $('#pp-done').onclick = closePicker; $('#pp-ok').onclick = closePicker;
  dlg.addEventListener('close', () => { document.body.style.overflow = ''; renderRefs(); renderSide(); $(`[data-add="${pk.code}"]`)?.focus(); });
  dlg.addEventListener('click', (e) => { if (e.target === dlg) closePicker(); });

  /* step 4: details */
  const sel = $('[name=time]');
  sel.append(new Option('Any time', ''));
  for (let H = 8; H <= 21; H++) sel.append(new Option(timeLabel(`${String(H).padStart(2, '0')}:00`), `${String(H).padStart(2, '0')}:00`));
  const dt = $('[name=date]'); const now = new Date(); dt.min = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
  ['date', 'time', 'name', 'notes'].forEach((k) => { const el = $(`[name=${k}]`); el.value = st[k] || ''; el.addEventListener('input', () => { st[k] = el.value; save(); }); });

  /* step 5: review */
  const thumbRow = (refs, linked) => { const row = h('div', 'o-thumbs sm'); refs.forEach((r) => { const p = galleryPhoto(r), f = h('figure', 'o-thumb'), im = h('img'); im.src = p.src; im.alt = p.label; im.loading = 'lazy'; f.append(im, h('figcaption', '', p.badge || p.display)); if (linked) { const a = h('a'); a.href = p.url; a.title = p.label; a.append(f); row.append(a); } else row.append(f); }); return row; };
  const renderReview = () => {
    if (!st.id) st.id = newId(); save();
    const box = $('#o-review'); box.textContent = '';
    const ovBox = makeOverlapBox();
    if (ovBox) box.append(ovBox);
    const meta = h('div', 'o-card');
    [['Booking', st.id], ['Name', st.name], ['When', [dateLabel(st.date), timeLabel(st.time)].filter(Boolean).join(' · ')], ['Notes', st.notes]].filter((r) => r[1]).forEach(([k, v]) => { const r = h('div', 'o-kv'); r.append(h('span', '', k), h('b', '', v)); meta.append(r); });
    box.append(meta);
    st.items.forEach((i, n) => { const it = byCode[i.code], c = h('div', 'o-card'); const top = h('div', 'o-kv'); top.append(h('b', '', `${n + 1}. ${it.name}`), h('span', 'o-code', it.code)); c.append(top, h('p', 'o-est', `Est. ${range(it.min, it.max)}`)); if (i.refs.length) c.append(thumbRow(i.refs)); if (i.note) c.append(h('p', 'o-note', `Note: ${i.note}`)); box.append(c); });
    const msg = message(st);
    $('#o-msg').textContent = msg;
    $('#o-wa').href = `https://wa.me/${SALON_CONFIG.whatsappNumber}?text=${encodeURIComponent(msg)}`;
  };
  const copy = async (text, ok) => { try { await navigator.clipboard.writeText(text); toast(ok); } catch { toast('Could not copy. Long-press the text to copy.'); } };
  $('#o-copy-link').onclick = () => { record(st); copy(linkOf(st), 'Booking link copied'); };
  $('#o-wa').addEventListener('click', () => { record(st); toast('Saved to your previous bookings.'); });
  $('#o-copy-msg').onclick = () => copy(message(st), 'Message copied');


  /* ---------- previous orders (this device only) ---------- */
  const orders = () => read(HIST, []).filter((e) => e && e.id && e.o && fromPayload(dec(e.o)));
  const record = (o) => {
    const photos = o.items.reduce((n, i) => n + i.refs.length, 0);
    write(HIST, [{ id: o.id, ts: Date.now(), o: enc(toPayload(o)), n: o.items.length, photos, names: o.items.map((i) => byCode[i.code].name) }, ...orders().filter((e) => e.id !== o.id)].slice(0, 20));
    renderHistory();
  };
  const renderHistory = () => {
    const box = $('#o-history'), list = orders();
    box.hidden = !list.length; if (!list.length) return;
    $(".o-count").textContent = list.length;
    const ul = $('#o-history ul'); ul.textContent = '';
    list.forEach((e) => {
      const li = h('li', 'o-h'), top = h('div', 'o-kv'), when = new Date(e.ts).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
      top.append(h('b', '', e.id), h('span', '', when));
      const names = e.names.slice(0, 2).join(', ') + (e.names.length > 2 ? ` +${e.names.length - 2} more` : '');
      const acts = h('div', 'o-h-acts');
      const open = h('a', 'btn-outline-gold', 'Open'); open.href = `/order?o=${e.o}`;
      const again = h('button', 'btn-outline-gold', 'Book again'); again.type = 'button';
      again.onclick = () => { st = { ...fromPayload(dec(e.o)), id: '', phone: '', area: '' }; save(); syncCats(); renderCats(); renderList(); totalBar(); $('#o-history').open = false; goto(1); toast('Loaded. Change anything, then send.'); };
      const del = h('button', 'o-h-del', 'Remove'); del.type = 'button'; del.onclick = () => { write(HIST, orders().filter((x) => x.id !== e.id)); renderHistory(); };
      acts.append(open, again, del);
      li.append(top, h('p', 'o-note', `${names} · ${e.photos} photo${e.photos === 1 ? '' : 's'}`), acts); ul.append(li);
    });
  };
  $('#o-hist-clear').onclick = () => { if (confirm('Remove all previous bookings from this device?')) { write(HIST, []); renderHistory(); } };
  $('#o-new').onclick = () => { st = { id: '', name: st.name, phone: '', date: '', time: '', area: '', notes: '', items: [] }; save(); ['date', 'time', 'notes'].forEach((k) => { $(`[name=${k}]`).value = ''; }); syncCats(); renderCats(); renderList(); totalBar(); goto(1); toast('Started a new booking.'); };

  /* ---------- order-link viewer (what we open from WhatsApp) ---------- */
  const view = $('#order-view');
  const renderView = (o) => {
    document.body.classList.add('order-view-mode');
    side.hidden = true;
    document.title = `Booking ${o.id} | Noor Beauty Salon`;
    view.textContent = '';
    const head = h('header', 'order-head'); head.append(h('p', 'eyebrow', `Booking ${o.id}`), h('h1', '', o.name || 'Booking summary'));
    const when = [dateLabel(o.date), timeLabel(o.time)].filter(Boolean).join(' · ');
    head.append(h('p', 'section-lead', when || 'No date chosen yet'));
    const meta = h('div', 'o-card');
    [['Phone', o.phone], ['Where', o.area], ['Notes', o.notes]].filter((r) => r[1]).forEach(([k, v]) => { const r = h('div', 'o-kv'); r.append(h('span', '', k), h('b', '', v)); meta.append(r); });
    view.append(head);
    if (meta.children.length) view.append(meta);
    o.items.forEach((i, n) => {
      const it = byCode[i.code], c = h('div', 'o-card'), top = h('div', 'o-kv');
      top.append(h('b', '', `${n + 1}. ${it.name}`), h('span', 'o-code', it.code));
      c.append(top, h('p', 'o-est', `Est. ${range(it.min, it.max)}`));
      if (i.refs.length) c.append(thumbRow(i.refs, true));
      else if (canRef(it)) c.append(h('p', 'o-note', 'No reference photos'));
      if (i.note) c.append(h('p', 'o-note', `Note: ${i.note}`));
      view.append(c);
    });
    const t = totals(o), tot = h('div', 'o-card o-sum'); tot.append(h('span', '', 'Estimate total (to be confirmed)'), h('b', '', range(t.min, t.max))); view.append(tot);
    view.append(h('p', 'o-fine', 'Read-only booking summary. Final quote and slot are confirmed on WhatsApp.'));
    const act = h('div', 'o-actions');
    if (o.phone) {
      const wa = h('a', 'btn-primary', `Reply to ${o.name || 'customer'} on WhatsApp`); wa.target = '_blank'; wa.rel = 'noopener noreferrer';
      wa.href = `https://wa.me/${waNumber(o.phone)}?text=${encodeURIComponent(`Assalam o Alaikum ${o.name}, this is Noor Beauty Salon. Thank you for your order ${o.id}. `)}`; act.append(wa);
    }
    const fresh = h('a', o.phone ? 'btn-outline-gold' : 'btn-primary', 'Start a new booking'); fresh.href = '/order'; fresh.onclick = () => { try { localStorage.removeItem(DRAFT); localStorage.removeItem(UI); localStorage.removeItem(BAG); } catch {} };
    act.append(fresh); view.append(act);
    $('#order-form-view').hidden = true; view.hidden = false;
  };

  /* ---------- boot ---------- */
  const q = new URLSearchParams(location.search);
  const incoming = q.get('o') ? fromPayload(dec(q.get('o'))) : null;
  if (q.get('ref')) { pushSaved(q.get('ref')); toast('Look saved. Add it to a service in step 3.'); }
  if (q.has('ref') || (q.has('o') && !incoming)) history.replaceState(null, '', '/order');
  if (q.has('o') && !incoming) toast('That booking link could not be read.');
  if (incoming) renderView(incoming);
  else {
    const syncWizard = () => {
      st = loadDraft();
      ['date', 'time', 'name', 'notes'].forEach((k) => { const el = $(`[name=${k}]`); if (el && document.activeElement !== el) el.value = st[k] || ''; });
      syncCats();
      renderCats();
      renderList();
      renderHistory();
      if (step === 3) renderRefs();
      if (step === 5) renderReview();
      syncStepper();
      totalBar();
      if (!st.items.length && step > 1) goto(1, true, true);
    };
    renderCats(); renderList(); renderHistory(); history.replaceState({ s: 1 }, '');
    const ui = read(UI, null); // resume where she left off
    if (ui && st.items.length) { (ui.c || []).forEach((c) => catList.some((x) => x[0] === c) && catSel.add(c)); renderCats(); renderList(); }
    goto(ui && st.items.length ? Math.min(ui.s || 1, 4) : 1, true, true);
    if (q.get('ref') && st.items.length && hasVisual()) goto(3);
    addEventListener('noor:order-change', () => { if (!saving) syncWizard(); });
    addEventListener('pageshow', (e) => { if (e.persisted) syncWizard(); });
    addEventListener('storage', syncWizard);
  }
})();
