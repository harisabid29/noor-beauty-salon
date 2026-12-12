/* Shared Order UI across all pages:
   - Synchronized draft/selection storage (noor_order_draft_v1 + noor_salon_selected_ids_v1)
   - Dynamic header CTA (#header-order-btn: "Order now" -> "My Order [N]")
   - Unified Order Modal (#booking-drawer) with reference photo thumbnails + sticky Customize/Photos bar
   - Unified floating bottom Order Dock (.order-dock) on public pages */
(() => {
  const DRAFT_KEY = 'noor_order_draft_v1';
  const BAG_KEY = 'noor_salon_selected_ids_v1';
  const UI_KEY = 'noor_order_ui_v1';
  const MAX_ITEMS = 12;
  const MAX_REFS = 4;

  const PATH = location.pathname.replace(/\.html$/, '').replace(/\/$/, '') || '/';
  const IS_ORDER_PAGE = PATH === '/order';
  const IS_ORDER_VIEW = IS_ORDER_PAGE && new URLSearchParams(location.search).has('o');
  const HAS_GALLERY = typeof galleryPhoto === 'function';

  const ITEMS = [
    ...(typeof SERVICES !== 'undefined' ? SERVICES : []).map((s) => ({
      id: s.id,
      code: s.code,
      name: s.name,
      category: s.category,
      categoryLabel: s.categoryLabel,
      min: s.min,
      max: s.max,
      refs: s.refs || null,
    })),
    ...(typeof PACKAGES !== 'undefined' ? PACKAGES : []).map((p) => ({
      id: p.id,
      code: p.code,
      name: p.name,
      category: 'bridal',
      categoryLabel: p.tag,
      min: p.min,
      max: p.max,
      refs: p.refs || null,
    })),
  ];

  const byId = Object.fromEntries(ITEMS.map((i) => [i.id, i]));
  const byCode = Object.fromEntries(ITEMS.map((i) => [i.code, i]));

  const readJSON = (k, fallback) => {
    try {
      const raw = localStorage.getItem(k);
      return raw === null ? fallback : JSON.parse(raw);
    } catch {
      return fallback;
    }
  };
  const writeJSON = (k, val) => {
    try { localStorage.setItem(k, JSON.stringify(val)); } catch {}
  };

  const pkr = (n) => Number(n).toLocaleString('en-PK');
  const formatPKR = (n) => 'PKR ' + pkr(n);
  const formatRange = (a, b) => `${formatPKR(a)} – ${formatPKR(b)}`;
  const validRefs = (arr) => {
    const uniq = [...new Set(Array.isArray(arr) ? arr : [])];
    const filtered = HAS_GALLERY ? uniq.filter((r) => galleryPhoto(r)) : uniq.filter(Boolean);
    return filtered.slice(0, MAX_REFS);
  };
  const normalizeDraft = (raw) => {
    const o = raw && typeof raw === 'object' ? raw : {};
    const str = (v, max) => (typeof v === 'string' ? v.slice(0, max) : '');
    const seen = new Set();
    const items = [];
    for (const entry of Array.isArray(o.items) ? o.items : []) {
      if (!entry || !byCode[entry.code] || seen.has(entry.code)) continue;
      seen.add(entry.code);
      items.push({
        code: entry.code,
        refs: validRefs(entry.refs),
        note: str(entry.note, 200),
      });
      if (items.length >= MAX_ITEMS) break;
    }
    return {
      id: str(o.id, 12),
      name: str(o.name, 60),
      phone: '',
      date: /^\d{4}-\d{2}-\d{2}$/.test(o.date || '') ? o.date : '',
      time: /^\d{2}:\d{2}$/.test(o.time || '') ? o.time : '',
      area: '',
      notes: str(o.notes, 600),
      items,
    };
  };

  const readDraft = () => {
    let raw = null;
    try { raw = localStorage.getItem(DRAFT_KEY); } catch {}
    if (raw !== null) {
      try {
        return normalizeDraft(JSON.parse(raw));
      } catch {
        return normalizeDraft(null);
      }
    }
    const bag = readJSON(BAG_KEY, []);
    const items = Array.isArray(bag)
      ? bag.map((id) => byId[id]).filter(Boolean).map((it) => ({ code: it.code, refs: [], note: '' }))
      : [];
    return normalizeDraft({ items });
  };

  let writing = false;
  const writeDraft = (draft, { notify = true } = {}) => {
    const clean = normalizeDraft(draft);
    writeJSON(DRAFT_KEY, clean);
    writeJSON(BAG_KEY, clean.items.map((i) => byCode[i.code].id));
    if (!clean.items.length) {
      try { localStorage.removeItem(UI_KEY); } catch {}
    }
    if (notify) {
      writing = true;
      try { window.dispatchEvent(new Event('noor:order-change')); } finally { writing = false; }
    }
    sync();
    return clean;
  };

  const getSelectedIds = () => readDraft().items.map((i) => byCode[i.code]?.id).filter(Boolean);

  const toggleById = (id) => {
    const item = byId[id];
    if (!item) return false;
    const draft = readDraft();
    const idx = draft.items.findIndex((i) => i.code === item.code);
    if (idx >= 0) {
      draft.items.splice(idx, 1);
    } else {
      if (draft.items.length >= MAX_ITEMS) {
        toast(`Up to ${MAX_ITEMS} services can be queued in one order.`);
        return false;
      }
      draft.items.push({ code: item.code, refs: [], note: '' });
    }
    writeDraft(draft);
    return idx < 0;
  };

  const removeByCode = (code) => {
    const draft = readDraft();
    const next = draft.items.filter((i) => i.code !== code);
    if (next.length === draft.items.length) return;
    draft.items = next;
    writeDraft(draft);
  };

  const clearAll = () => {
    const draft = readDraft();
    draft.id = '';
    draft.items = [];
    writeDraft(draft);
    toast('Order list cleared');
  };

  /* ---------- link & WhatsApp formatting (compatible with order.js) ---------- */
  const newOrderId = () =>
    'NR-' + Array.from({ length: 4 }, () => 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'[Math.floor(Math.random() * 32)]).join('');

  const encPayload = (o) =>
    btoa(String.fromCharCode(...new TextEncoder().encode(JSON.stringify([
      1,
      o.id,
      o.name,
      '',
      o.date,
      o.time,
      '',
      o.notes,
      o.items.map((i) => [i.code, i.refs.join('.'), i.note || '']),
    ]))))
      .replace(/\+/g, '-')
      .replace(/\//g, '_')
      .replace(/=+$/, '');

  const dateLabel = (d) =>
    /^\d{4}-\d{2}-\d{2}$/.test(d || '')
      ? new Date(d + 'T00:00').toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' })
      : '';

  const timeLabel = (t) => {
    if (!/^\d{2}:\d{2}$/.test(t || '')) return '';
    const [H, M] = t.split(':').map(Number);
    return `${H % 12 || 12}:${String(M).padStart(2, '0')} ${H < 12 ? 'AM' : 'PM'}`;
  };

  const refText = (r) => {
    if (!HAS_GALLERY) return r.toUpperCase();
    const p = galleryPhoto(r);
    if (!p) return r.toUpperCase();
    return p.group.g === 'b' ? `${p.label} [${p.display}]` : p.display;
  };

  const buildWhatsAppMessage = (draft, ensureIdForPhotos = false) => {
    const items = draft.items;
    const totalMin = items.reduce((sum, i) => sum + byCode[i.code].min, 0);
    const totalMax = items.reduce((sum, i) => sum + byCode[i.code].max, 0);
    const photos = items.reduce((sum, i) => sum + i.refs.length, 0);
    const name = draft.name.trim();
    const when = [dateLabel(draft.date), timeLabel(draft.time)].filter(Boolean).join(' · ');
    const notes = draft.notes.trim();

    if (!items.length) {
      const lines = [
        `Assalam o Alaikum ${SALON_CONFIG.name} ✨`,
        '',
        'I would like to inquire & book an appointment with the following details:',
        '',
        '*Inquiry:* General Appointment / Consultation',
      ];
      if (name || when || notes) {
        lines.push('', '*Booking Details:*');
        if (name) lines.push(`• Name: ${name}`);
        if (when) lines.push(`• Preferred Time: ${when}`);
        if (notes) lines.push(`• Notes: ${notes}`);
      }
      lines.push('', 'Please share your exact quote and available slot. Thank you!');
      return lines.join('\n');
    }

    if (photos > 0 && ensureIdForPhotos && !draft.id) {
      draft.id = newOrderId();
      writeDraft(draft, { notify: false });
    }

    const lines = [
      draft.id ? `*New order ${draft.id}*` : `Assalam o Alaikum ${SALON_CONFIG.name} ✨`,
      draft.id ? 'Noor Beauty Salon · booking inquiry' : 'I would like to book the following services:',
    ];
    if (name) lines.push('', `*Customer:* ${name}`);
    if (when) lines.push(`*When:* ${when}`);

    items.forEach((i, idx) => {
      const it = byCode[i.code];
      lines.push('', `*${idx + 1}. ${it.name}* [${it.code}]`, `Est. ${formatRange(it.min, it.max)}`);
      if (i.refs.length) lines.push(`Reference photos: ${i.refs.map(refText).join(', ')}`);
      if (i.note) lines.push(`Note: ${i.note}`);
    });

    lines.push('', `*Estimated Range:* ${formatRange(totalMin, totalMax)} (to be confirmed on WhatsApp)`);
    if (notes) lines.push('', `*Notes:* ${notes}`);

    if (photos > 0) {
      const linkObj = draft.id ? draft : { ...draft, id: newOrderId() };
      lines.push('', 'Order link (with selected reference photos):', `${location.origin}/order?o=${encPayload(linkObj)}`);
    } else {
      lines.push('', 'Please share your final quote and available slot. Thank you!');
    }
    return lines.join('\n');
  };

  /* ---------- inject shared Modal & Toast ---------- */
  const el = (tag, cls, html) => {
    const node = document.createElement(tag);
    if (cls) node.className = cls;
    if (html != null) node.innerHTML = html;
    return node;
  };

  let bookingDrawer = document.getElementById('booking-drawer');
  if (!bookingDrawer) {
    bookingDrawer = document.createElement('div');
    bookingDrawer.className = 'drawer-backdrop';
    bookingDrawer.id = 'booking-drawer';
    bookingDrawer.setAttribute('role', 'dialog');
    bookingDrawer.setAttribute('aria-modal', 'true');
    bookingDrawer.setAttribute('aria-labelledby', 'drawer-title');
    bookingDrawer.hidden = true;
    bookingDrawer.innerHTML = `
      <div class="drawer-sheet">
        <div class="drawer-header">
          <div>
            <p class="eyebrow">Your Order</p>
            <h2 id="drawer-title">My Order</h2>
          </div>
          <button type="button" class="drawer-close" id="close-drawer-btn" aria-label="Close order modal">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>
          </button>
        </div>

        <div class="drawer-body">
          <div class="drawer-selected-list" id="drawer-selected-list"></div>
          <a href="/#services" class="drawer-add-more" id="drawer-add-more">
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" aria-hidden="true"><path d="M12 5v14"/><path d="M5 12h14"/></svg>
            <span id="drawer-add-more-txt">Add more services</span>
          </a>

          <div class="drawer-estimate-box" id="drawer-estimate-box">
            <div class="estimate-row">
              <span>Combined Estimated Range</span>
              <strong id="drawer-total-range">Est. PKR 0</strong>
            </div>
            <p class="estimate-disclaimer">
              Final quote &amp; slot will be confirmed by Noor Beauty Salon on WhatsApp.
            </p>
          </div>

          <form class="drawer-form" id="booking-form" novalidate data-clarity-mask="true">
            <div class="form-row">
              <label for="client-name">Your Name</label>
              <input type="text" id="client-name" placeholder="e.g. Ayesha Khan" autocomplete="name" />
            </div>

            <div class="form-two-col">
              <div class="form-row">
                <label for="client-date">Preferred Date <span>(Optional)</span></label>
                <input type="date" id="client-date" />
              </div>
              <div class="form-row">
                <label for="client-time">Preferred Time <span>(Optional)</span></label>
                <select id="client-time"></select>
              </div>
            </div>

            <div class="form-row">
              <label for="client-notes">Occasion / Notes <span>(Optional)</span></label>
              <textarea id="client-notes" rows="2" placeholder="e.g. Barat bride, outfit colour, sensitive skin..."></textarea>
            </div>
          </form>

          <details class="wa-preview-details">
            <summary>Preview WhatsApp Message</summary>
            <pre class="wa-preview-text" id="wa-preview-text" data-clarity-mask="true"></pre>
          </details>
        </div>

        <div class="drawer-footer">
          <a href="/order" class="drawer-photos-cta" id="drawer-order-link">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="4" width="18" height="16" rx="3"/><circle cx="9" cy="10" r="1.6"/><path d="m21 16-5-5-8 9"/></svg>
            <span id="drawer-order-link-txt">Add reference photos &amp; customize →</span>
          </a>
          <div class="drawer-footer-actions">
            <button type="button" class="btn-clear-all" id="clear-all-btn">Clear</button>
            <button type="button" class="btn-copy-summary" id="copy-summary-btn"><span class="copy-short">Copy</span><span class="copy-full">Copy Text</span></button>
            <a href="#" target="_blank" rel="noopener noreferrer" class="btn-whatsapp-send" id="send-whatsapp-btn">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M20.52 3.48A11.82 11.82 0 0 0 12.06 0C5.48 0 .14 5.34.14 11.92c0 2.1.55 4.15 1.6 5.95L0 24l6.3-1.65a11.88 11.88 0 0 0 5.76 1.47h.01c6.58 0 11.93-5.35 11.93-11.93 0-3.19-1.24-6.18-3.48-8.41ZM12.07 21.8h-.01a9.86 9.86 0 0 1-5.03-1.38l-.36-.21-3.74.98 1-3.65-.24-.37a9.84 9.84 0 0 1-1.52-5.25c0-5.45 4.44-9.89 9.9-9.89 2.64 0 5.13 1.03 7 2.9a9.83 9.83 0 0 1 2.9 7c0 5.45-4.44 9.87-9.9 9.87Zm5.42-7.41c-.3-.15-1.76-.87-2.03-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.94 1.17-.17.2-.35.22-.64.07-.3-.15-1.26-.46-2.4-1.48-.89-.79-1.48-1.76-1.66-2.06-.17-.3-.02-.46.13-.61.13-.13.3-.35.45-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.02-.52-.08-.15-.67-1.62-.92-2.22-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.08-.8.37-.27.3-1.04 1.02-1.04 2.48 0 1.46 1.07 2.88 1.22 3.08.15.2 2.1 3.21 5.09 4.5.71.31 1.27.49 1.7.63.71.23 1.36.2 1.87.12.57-.09 1.76-.72 2.01-1.41.25-.7.25-1.3.17-1.42-.07-.12-.27-.2-.57-.35Z"/></svg>
              <span>Send on WhatsApp</span>
            </a>
          </div>
        </div>
      </div>`;
    document.body.appendChild(bookingDrawer);
  }

  let toastEl = document.getElementById('toast');
  if (!toastEl) {
    toastEl = el('div', 'toast');
    toastEl.id = 'toast';
    toastEl.setAttribute('role', 'status');
    toastEl.setAttribute('aria-live', 'polite');
    toastEl.hidden = true;
    document.body.appendChild(toastEl);
  }

  let toastTimer = null;
  function toast(message) {
    toastEl.textContent = message;
    toastEl.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { toastEl.hidden = true; }, 2200);
  }

  /* ---------- inject unified bottom dock on public pages ---------- */
  let orderDock = null, dockTitleEl = null, dockRangeEl = null, dockBtn = null;
  if (!IS_ORDER_PAGE) {
    orderDock = document.createElement('div');
    orderDock.className = 'order-dock';
    orderDock.id = 'order-dock';
    orderDock.setAttribute('aria-live', 'polite');
    orderDock.hidden = true;
    orderDock.innerHTML = `
      <div class="order-dock-inner">
        <div class="order-dock-info">
          <span class="order-dock-title" id="order-dock-title"></span>
          <span class="order-dock-range" id="order-dock-range"></span>
        </div>
        <button type="button" class="order-dock-btn" id="order-dock-btn">My Order →</button>
      </div>`;
    document.body.appendChild(orderDock);
    dockTitleEl = document.getElementById('order-dock-title');
    dockRangeEl = document.getElementById('order-dock-range');
    dockBtn = document.getElementById('order-dock-btn');
    dockBtn.addEventListener('click', openModal);
  }

  /* ---------- DOM bindings inside Modal & Header ---------- */
  const headerOrderBtn = document.getElementById('header-order-btn');
  const headerShortEl = headerOrderBtn?.querySelector('.ho-short');
  const headerFullEl = headerOrderBtn?.querySelector('.ho-full');
  const headerCountEl = document.getElementById('header-order-count');

  const closeDrawerBtn = document.getElementById('close-drawer-btn');
  const drawerList = document.getElementById('drawer-selected-list');
  const drawerEstBox = document.getElementById('drawer-estimate-box');
  const drawerTotalRange = document.getElementById('drawer-total-range');
  const drawerOrderLink = document.getElementById('drawer-order-link');
  const drawerOrderLinkTxt = document.getElementById('drawer-order-link-txt');
  const clearAllBtn = document.getElementById('clear-all-btn');
  const copySummaryBtn = document.getElementById('copy-summary-btn');
  const sendWhatsappBtn = document.getElementById('send-whatsapp-btn');

  const nameInput = document.getElementById('client-name');
  const dateInput = document.getElementById('client-date');
  const timeSelect = document.getElementById('client-time');
  const notesInput = document.getElementById('client-notes');
  const waPreviewText = document.getElementById('wa-preview-text');

  // Populate hours 8 AM - 9 PM + Any time (matching order.js exact values)
  if (timeSelect && !timeSelect.options.length) {
    timeSelect.append(new Option('Any time', ''));
    for (let H = 8; H <= 21; H++) {
      const val = `${String(H).padStart(2, '0')}:00`;
      timeSelect.append(new Option(timeLabel(val), val));
    }
  }
  if (dateInput) {
    const now = new Date();
    dateInput.min = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
  }

  const updateWhatsAppPreview = (draft) => {
    const msg = buildWhatsAppMessage(draft, false);
    waPreviewText.textContent = msg;
    sendWhatsappBtn.href = `https://wa.me/${SALON_CONFIG.whatsappNumber}?text=${encodeURIComponent(msg)}`;
  };

  function openModal() {
    sync();
    bookingDrawer.hidden = false;
    document.body.style.overflow = 'hidden';
    document.body.classList.add('drawer-open');
    closeDrawerBtn?.focus({ preventScroll: true });
  }

  function closeModal() {
    if (bookingDrawer.hidden) return;
    bookingDrawer.hidden = true;
    document.body.style.overflow = '';
    document.body.classList.remove('drawer-open');
  }

  // Header dynamic button click
  headerOrderBtn?.addEventListener('click', (e) => {
    const count = readDraft().items.length;
    if (count > 0) {
      e.preventDefault();
      openModal();
      return;
    }
    if (IS_ORDER_PAGE && !IS_ORDER_VIEW) {
      e.preventDefault();
      document.getElementById('order')?.scrollIntoView({ behavior: 'smooth' });
    }
  });

  closeDrawerBtn?.addEventListener('click', closeModal);
  bookingDrawer.addEventListener('click', (e) => {
    if (e.target === bookingDrawer) closeModal();
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !bookingDrawer.hidden) closeModal();
  });

  const drawerAddMore = document.getElementById('drawer-add-more');
  const drawerAddMoreTxt = document.getElementById('drawer-add-more-txt');

  drawerAddMore?.addEventListener('click', (e) => {
    const servicesSec = document.getElementById('services');
    if (servicesSec) {
      e.preventDefault();
      closeModal();
      servicesSec.scrollIntoView({ behavior: 'smooth' });
    }
  });

  drawerList.addEventListener('click', (e) => {
    const btn = e.target.closest('.chip-remove-btn');
    if (!btn) return;
    removeByCode(btn.dataset.removeCode);
  });

  clearAllBtn?.addEventListener('click', clearAll);

  copySummaryBtn?.addEventListener('click', async () => {
    const text = buildWhatsAppMessage(readDraft(), true);
    try {
      await navigator.clipboard.writeText(text);
      toast('Order summary copied!');
    } catch {
      toast('Could not copy — tap Send on WhatsApp');
    }
  });

  sendWhatsappBtn?.addEventListener('click', () => {
    const draft = readDraft();
    const msg = buildWhatsAppMessage(draft, true);
    sendWhatsappBtn.href = `https://wa.me/${SALON_CONFIG.whatsappNumber}?text=${encodeURIComponent(msg)}`;
  });

  // Two-way form bindings without disturbing active focus/cursor
  const bindField = (node, key) => {
    if (!node) return;
    const onChange = () => {
      const draft = readDraft();
      draft[key] = node.value;
      writeJSON(DRAFT_KEY, normalizeDraft(draft));
      writing = true;
      try { window.dispatchEvent(new Event('noor:order-change')); } finally { writing = false; }
      updateWhatsAppPreview(readDraft());
    };
    node.addEventListener('input', onChange);
    node.addEventListener('change', onChange);
  };
  bindField(nameInput, 'name');
  bindField(dateInput, 'date');
  bindField(timeSelect, 'time');
  bindField(notesInput, 'notes');

  function sync() {
    const draft = readDraft();
    const items = draft.items;
    const count = items.length;
    const photos = items.reduce((n, i) => n + i.refs.length, 0);
    const totalMin = items.reduce((s, i) => s + byCode[i.code].min, 0);
    const totalMax = items.reduce((s, i) => s + byCode[i.code].max, 0);
    const hasVisual = items.some((i) => Array.isArray(byCode[i.code]?.refs) && byCode[i.code].refs.length > 0);

    // 1. Unified dynamic Header CTA
    if (headerOrderBtn) {
      headerOrderBtn.classList.toggle('has-items', count > 0);
      if (headerCountEl) {
        headerCountEl.hidden = !count;
        headerCountEl.textContent = String(count);
      }
      if (headerShortEl) headerShortEl.textContent = 'Order';
      if (headerFullEl) headerFullEl.textContent = count > 0 ? 'My Order' : 'Order now';
      headerOrderBtn.setAttribute('aria-label', count > 0 ? `My Order (${count} selected)` : 'Order online');
    }

    // 2. Unified floating dock
    document.body.classList.toggle('has-order-dock', count > 0 && !IS_ORDER_PAGE);
    if (orderDock) {
      orderDock.hidden = count === 0;
      if (count > 0) {
        dockTitleEl.textContent = `${count} ${count === 1 ? 'service' : 'services'}${photos ? ` · ${photos} photo${photos === 1 ? '' : 's'}` : ''}`;
        dockRangeEl.textContent = `Est. ${formatRange(totalMin, totalMax)}`;
      }
    }

    // 3. Form values (skip active field so typing stays smooth)
    if (nameInput && document.activeElement !== nameInput) nameInput.value = draft.name;
    if (dateInput && document.activeElement !== dateInput) dateInput.value = draft.date;
    if (timeSelect && document.activeElement !== timeSelect) timeSelect.value = draft.time;
    if (notesInput && document.activeElement !== notesInput) notesInput.value = draft.notes;

    // 4. Modal list & estimates
    if (clearAllBtn) clearAllBtn.hidden = count === 0;
    if (drawerAddMoreTxt) drawerAddMoreTxt.textContent = count === 0 ? 'Browse services' : 'Add more services';
    if (count === 0) {
      drawerList.innerHTML = '<div class="drawer-empty">You haven\'t selected any services yet. Tap any service on Home, browse look ideas, or send a general WhatsApp inquiry below.</div>';
      drawerEstBox.hidden = true;
    } else {
      drawerEstBox.hidden = false;
      drawerTotalRange.textContent = `Est. ${formatRange(totalMin, totalMax)}`;
      drawerList.innerHTML = items
        .map((i) => {
          const it = byCode[i.code];
          const thumbs = i.refs.length && HAS_GALLERY
            ? `<div class="chip-refs">${i.refs.map((r) => {
                const p = galleryPhoto(r);
                return p ? `<img src="${p.src}" alt="${p.label}" width="32" height="42" loading="lazy">` : '';
              }).join('')}<span>${i.refs.length} ref photo${i.refs.length === 1 ? '' : 's'}</span></div>`
            : '';
          return `
            <div class="selected-chip">
              <div class="selected-chip-main">
                <div class="selected-chip-head">
                  <span class="selected-chip-title">${it.name}</span>
                  <span class="chip-code">${it.code}</span>
                </div>
                <div class="selected-chip-range">Est. ${formatRange(it.min, it.max)}</div>
                ${thumbs}
              </div>
              <button type="button" class="chip-remove-btn" data-remove-code="${it.code}" aria-label="Remove ${it.name}">&times;</button>
            </div>`;
        })
        .join('');
    }

    // 5. Sticky modal reference photos / customize CTA
    if (drawerOrderLink) {
      drawerOrderLink.hidden = IS_ORDER_PAGE && !IS_ORDER_VIEW;
      if (drawerOrderLinkTxt) {
        if (photos > 0) drawerOrderLinkTxt.textContent = `Edit reference photos (${photos}) & order →`;
        else if (hasVisual) drawerOrderLinkTxt.textContent = 'Add reference photos & customize →';
        else drawerOrderLinkTxt.textContent = 'Open full order form →';
      }
    }

    updateWhatsAppPreview(draft);
  }

  window.addEventListener('noor:order-change', () => {
    if (!writing) sync();
  });
  window.addEventListener('storage', sync);
  window.addEventListener('pageshow', sync);

  window.NoorOrder = {
    readDraft,
    writeDraft,
    getSelectedIds,
    toggleById,
    removeByCode,
    clearAll,
    openModal,
    closeModal,
    toast,
    sync,
    formatPKR,
    formatRange,
  };

  sync();
})();
