/* Mobile bottom tab bar: Home, Looks, Order (centre), WhatsApp, Call. Collapsible to an edge tab; state persists. */
(() => {
  const KEY = 'noor_tabbar_v1', WA = 'https://wa.me/923334009561?text=' + encodeURIComponent('Assalam o Alaikum Noor Beauty Salon, I would like to book an appointment.');
  const p = location.pathname.replace(/\.html$/, '').replace(/\/$/, '') || '/';
  const ic = (d) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
  const brand = (d) => `<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="${d}"/></svg>`;
  const WAP = 'M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z';
  const HOME = '<path d="M15 21v-8a1 1 0 0 0-1-1h-4a1 1 0 0 0-1 1v8"/><path d="M3 10a2 2 0 0 1 .709-1.528l7-5.999a2 2 0 0 1 2.582 0l7 5.999A2 2 0 0 1 21 10v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>';
  const LOOKS = '<path d="M9.937 15.5A2 2 0 0 0 8.5 14.063l-6.135-1.582a.5.5 0 0 1 0-.962L8.5 9.936A2 2 0 0 0 9.937 8.5l1.582-6.135a.5.5 0 0 1 .963 0L14.063 8.5A2 2 0 0 0 15.5 9.937l6.135 1.581a.5.5 0 0 1 0 .964L15.5 14.063a2 2 0 0 0-1.437 1.437l-1.582 6.135a.5.5 0 0 1-.963 0z"/><path d="M20 3v4"/><path d="M22 5h-4"/><path d="M4 17v2"/><path d="M5 18H3"/>';
  const BAG = '<path d="M16 10a4 4 0 0 1-8 0"/><path d="M3.103 6.034h17.794"/><path d="M3.4 5.467a2 2 0 0 0-.4 1.2V20a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6.667a2 2 0 0 0-.4-1.2l-2-2.667A2 2 0 0 0 17 2H7a2 2 0 0 0-1.6.8z"/>';
  const PHONE = '<path d="M13.832 16.568a1 1 0 0 0 1.213-.303l.355-.465A2 2 0 0 1 17 15h3a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2A18 18 0 0 1 2 4a2 2 0 0 1 2-2h3a2 2 0 0 1 2 2v3a2 2 0 0 1-.8 1.6l-.468.351a1 1 0 0 0-.292 1.233 14 14 0 0 0 6.392 6.384"/>';
  const on = (h) => (h === '/' ? p === '/' : p === h) ? ' aria-current="page"' : '';
  const readCount = () => {
    try {
      const d = JSON.parse(localStorage.getItem('noor_order_draft_v1'));
      if (d && Array.isArray(d.items)) return d.items.length;
      const b = JSON.parse(localStorage.getItem('noor_salon_selected_ids_v1'));
      return Array.isArray(b) ? b.length : 0;
    } catch { return 0; }
  };
  let n = readCount();
  const nav = document.createElement('nav');
  nav.className = 'tabbar'; nav.setAttribute('aria-label', 'Quick actions');
  nav.innerHTML = `
    <a href="/"${on('/')}>${ic(HOME)}<span>Home</span></a>
    <a href="/makeup-looks"${on('/makeup-looks') || on('/mehndi-designs') || on('/hair-work') || on('/brow-shapes')}>${ic(LOOKS)}<span>Looks</span></a>
    <a href="/order" class="tb-order"${on('/order')}><i>${ic(BAG)}${n ? `<b>${n}</b>` : ''}</i><span>${n ? 'My Order' : 'Order'}</span></a>
    <a href="${WA}" target="_blank" rel="noopener noreferrer">${brand(WAP)}<span>WhatsApp</span></a>
    <a href="tel:+923334009561">${ic(PHONE)}<span>Call</span></a>`;
  const edge = document.createElement('button');
  edge.type = 'button'; edge.className = 'tb-edge';
  edge.innerHTML = ic('<path d="m6 9 6 6 6-6"/>');
  const set = (open, save) => {
    document.body.classList.toggle('tb-closed', !open);
    edge.setAttribute('aria-expanded', open); edge.setAttribute('aria-label', open ? 'Hide quick actions' : 'Show quick actions');
    nav.inert = !open;
    if (save) try { localStorage.setItem(KEY, open ? 'open' : 'closed'); } catch (e) { /* private mode */ }
  };
  const ordTab = nav.querySelector('.tb-order');
  const ordLabel = ordTab?.querySelector('span');
  ordTab?.addEventListener('click', (e) => {
    if (readCount() > 0 && window.NoorOrder && p !== '/order') {
      e.preventDefault();
      window.NoorOrder.openModal();
    }
  });
  const syncBadge = () => {
    const c = readCount(), slot = nav.querySelector('.tb-order i');
    if (!slot) return;
    let b = slot.querySelector('b');
    if (c > 0) { if (!b) { b = document.createElement('b'); slot.append(b); } b.textContent = String(c); }
    else if (b) b.remove();
    if (ordLabel) ordLabel.textContent = c > 0 ? 'My Booking' : 'Book';
  };
  document.body.classList.add('has-tabbar');
  document.body.append(nav, edge);
  let open = true; try { open = localStorage.getItem(KEY) !== 'closed'; } catch (e) { /* default open */ }
  set(open, false);
  edge.onclick = () => set(document.body.classList.contains('tb-closed'), true);
  addEventListener('noor:order-change', syncBadge);
  addEventListener('storage', syncBadge);
  addEventListener('pageshow', syncBadge);
})();
