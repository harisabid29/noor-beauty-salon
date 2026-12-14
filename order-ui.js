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
  const formatRange = (a, b) => (a === b ? formatPKR(a) : `${formatPKR(a)} – ${formatPKR(b)}`);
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

  const INCLUDES = typeof SERVICE_INCLUDES !== 'undefined' ? SERVICE_INCLUDES : {};

  const findOverlaps = (items) => {
    const list = items || readDraft().items;
    const codes = new Set(list.map((i) => i.code));
    const indexOf = {};
    list.forEach((i, idx) => { indexOf[i.code] = idx; });
    const coveredBy = {};
    list.forEach((i) => {
      const inc = INCLUDES[i.code];
      if (!inc) return;
      inc.forEach((child) => {
        if (!codes.has(child) || child === i.code) return;
        const mutual = Array.isArray(INCLUDES[child]) && INCLUDES[child].includes(i.code);
        if (mutual && indexOf[child] < indexOf[i.code]) return;
        if (!coveredBy[child]) coveredBy[child] = i.code;
      });
    });
    return Object.keys(coveredBy).map((code) => ({
      code,
      name: byCode[code]?.name || code,
      byCode: coveredBy[code],
      byName: byCode[coveredBy[code]]?.name || coveredBy[code],
      min: byCode[code]?.min || 0,
      max: byCode[code]?.max || 0,
    }));
  };

  const removeOverlaps = () => {
    const draft = readDraft();
    const dupCodes = new Set(findOverlaps(draft.items).map((o) => o.code));
    if (!dupCodes.size) return 0;
    draft.items = draft.items.filter((i) => !dupCodes.has(i.code));
    writeDraft(draft);
    toast(`Removed ${dupCodes.size} overlapping service${dupCodes.size === 1 ? '' : 's'}`);
    return dupCodes.size;
  };

  const toggleById = (id) => {
    const item = byId[id];
    if (!item) return false;
    const draft = readDraft();
    const idx = draft.items.findIndex((i) => i.code === item.code);
    if (idx >= 0) {
      draft.items.splice(idx, 1);
    } else {
      if (draft.items.length >= MAX_ITEMS) {
        toast(`Up to ${MAX_ITEMS} services can be queued in one booking.`);
        return false;
      }
      draft.items.push({ code: item.code, refs: [], note: '' });
    }
    writeDraft(draft);
    if (idx < 0) {
      const ovs = findOverlaps(draft.items);
      const hit = ovs.find((o) => o.code === item.code || o.byCode === item.code);
      if (hit) toast(`${hit.code} is already included in ${hit.byCode} — check My Booking to remove duplicate`);
    }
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
    toast('Booking list cleared');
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
            <p class="eyebrow">Your Booking</p>
            <h2 id="drawer-title">My Booking</h2>
          </div>
          <button type="button" class="drawer-close" id="close-drawer-btn" aria-label="Close booking modal">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>
          </button>
        </div>

        <div class="drawer-body">
          <div class="drawer-selected-list" id="drawer-selected-list"></div>
          <a href="/#services" class="drawer-add-more" id="drawer-add-more">
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" aria-hidden="true"><path d="M12 5v14"/><path d="M5 12h14"/></svg>
            <span id="drawer-add-more-txt">Add more services</span>
          </a>

          <div class="drawer-overlap-box" id="drawer-overlap-box" hidden></div>

          <div class="drawer-estimate-box" id="drawer-estimate-box">
            <div class="estimate-row">
              <span>Combined Estimated Range</span>
              <strong id="drawer-total-range">Est. PKR 0</strong>
            </div>
            <p class="estimate-disclaimer">
              Add reference photos, pick your date &amp; send on WhatsApp in the next step.
            </p>
          </div>
        </div>

        <div class="drawer-footer">
          <div class="drawer-footer-actions">
            <button type="button" class="btn-clear-all" id="clear-all-btn">Clear</button>
            <a href="/order" class="btn-primary drawer-checkout-btn" id="drawer-order-link">
              <span id="drawer-order-link-txt">Continue to Booking →</span>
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
        <button type="button" class="order-dock-btn" id="order-dock-btn">My Booking →</button>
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

  drawerOrderLink?.addEventListener('click', (e) => {
    if (IS_ORDER_PAGE && !IS_ORDER_VIEW) {
      e.preventDefault();
      closeModal();
    }
  });

  const drawerOverlapBox = document.getElementById('drawer-overlap-box');
  drawerOverlapBox?.addEventListener('click', (e) => {
    if (e.target.closest('[data-remove-overlaps]')) removeOverlaps();
  });

  function sync() {
    const draft = readDraft();
    const items = draft.items;
    const count = items.length;
    const photos = items.reduce((n, i) => n + i.refs.length, 0);
    const totalMin = items.reduce((s, i) => s + byCode[i.code].min, 0);
    const totalMax = items.reduce((s, i) => s + byCode[i.code].max, 0);
    const overlaps = findOverlaps(items);
    const overlapByCode = {};
    overlaps.forEach((o) => { overlapByCode[o.code] = o; });

    // 1. Unified dynamic Header CTA
    if (headerOrderBtn) {
      headerOrderBtn.classList.toggle('has-items', count > 0);
      if (headerCountEl) {
        headerCountEl.hidden = !count;
        headerCountEl.textContent = String(count);
      }
      if (headerShortEl) headerShortEl.textContent = 'Book';
      if (headerFullEl) headerFullEl.textContent = count > 0 ? 'My Booking' : 'Book now';
      headerOrderBtn.setAttribute('aria-label', count > 0 ? `My Booking (${count} selected)` : 'Book online');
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

    // 3. Modal list, overlap alert & estimates
    if (clearAllBtn) clearAllBtn.hidden = count === 0;
    if (drawerAddMoreTxt) drawerAddMoreTxt.textContent = count === 0 ? 'Browse services' : 'Add more services';
    if (count === 0) {
      drawerList.innerHTML = '<div class="drawer-empty">You haven\'t selected any services yet. Tap any service on Home or browse look ideas to build your booking.</div>';
      drawerEstBox.hidden = true;
    } else {
      drawerEstBox.hidden = false;
      drawerTotalRange.textContent = `Est. ${formatRange(totalMin, totalMax)}`;
      drawerList.innerHTML = items
        .map((i) => {
          const it = byCode[i.code];
          const ov = overlapByCode[i.code];
          const thumbs = i.refs.length && HAS_GALLERY
            ? `<div class="chip-refs">${i.refs.map((r) => {
                const p = galleryPhoto(r);
                return p ? `<img src="${p.src}" alt="${p.label}" width="32" height="42" loading="lazy">` : '';
              }).join('')}<span>${i.refs.length} ref photo${i.refs.length === 1 ? '' : 's'}</span></div>`
            : '';
          return `
            <div class="selected-chip${ov ? ' is-overlap' : ''}">
              <div class="selected-chip-main">
                <div class="selected-chip-head">
                  <span class="selected-chip-title">${it.name}</span>
                  <span class="chip-code">${it.code}</span>
                  ${ov ? `<span class="chip-overlap-badge">Included in ${ov.byCode}</span>` : ''}
                </div>
                <div class="selected-chip-range">Est. ${formatRange(it.min, it.max)}</div>
                ${thumbs}
              </div>
              <button type="button" class="chip-remove-btn" data-remove-code="${it.code}" aria-label="Remove ${it.name}">&times;</button>
            </div>`;
        })
        .join('');
    }

    if (drawerOverlapBox) {
      drawerOverlapBox.hidden = !overlaps.length;
      if (overlaps.length) {
        const dupMin = overlaps.reduce((s, o) => s + o.min, 0);
        const dupMax = overlaps.reduce((s, o) => s + o.max, 0);
        const summary = overlaps.map((o) => `<strong>${o.code}</strong> is already in <strong>${o.byCode}</strong>`).join(' · ');
        drawerOverlapBox.innerHTML = `
          <div class="overlap-warn-text">
            <b>Overlapping services detected</b>
            <span>${summary}. Removing ${overlaps.length === 1 ? 'it' : 'them'} lowers your estimate by ${formatRange(dupMin, dupMax)}.</span>
          </div>
          <button type="button" class="overlap-fix-btn" data-remove-overlaps>Remove duplicate${overlaps.length === 1 ? '' : 's'}</button>`;
      } else {
        drawerOverlapBox.innerHTML = '';
      }
    }

    // 4. Checkout CTA (/order)
    if (drawerOrderLinkTxt) {
      drawerOrderLinkTxt.textContent = count > 0 ? 'Continue to Booking →' : 'Open Booking Page →';
    }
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
    findOverlaps,
    removeOverlaps,
    openModal,
    closeModal,
    toast,
    sync,
    formatPKR,
    formatRange,
  };

  sync();
})();
