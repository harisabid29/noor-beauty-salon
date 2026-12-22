// Footer developer credit: swaps the portfolio link for a button opening a contact card (native popover).
(function () {
  var a = document.querySelector('.dev-credit');
  if (!a || !HTMLElement.prototype.showPopover) return;
  var ic = function (d) { return '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + d + '</svg>'; };
  var ext = ic('<path d="M7 17 17 7M8 7h9v9"/>').replace(/ width="20" height="20"/, ' class="dev-act" width="16" height="16"');
  var cp = ic('<rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15V6a2 2 0 0 1 2-2h8"/>').replace(/ width="20" height="20"/, ' class="dev-act" width="16" height="16"');
  var btn = document.createElement('button');
  btn.className = 'dev-btn'; btn.type = 'button'; btn.setAttribute('popovertarget', 'dev-card');
  btn.textContent = 'Muhammad Ismail';
  a.replaceWith(btn);
  var card = document.createElement('div');
  card.id = 'dev-card'; card.className = 'dev-card'; card.popover = ''; card.setAttribute('role', 'dialog'); card.setAttribute('aria-labelledby', 'dev-title');
  card.innerHTML =
    '<h2 id="dev-title"><span data-type>Hi, I\'m Muhammad Ismail</span><span class="dev-ic">' + ic('<path d="m16 18 6-6-6-6M8 6l-6 6 6 6"/>') + '</span></h2>' +
    '<p data-type>I build fast, modern websites for businesses around the world. I can add smart AI tools to your site, and I handle everything from design to launch.</p>' +
    '<ul class="dev-links">' +
    '<li><a href="https://wa.me/923056752929" target="_blank" rel="noopener"><span class="dev-ic">' + ic('<path d="M21 12a9 9 0 0 1-13.4 7.8L3 21l1.3-4.4A9 9 0 1 1 21 12z"/>') + '</span>WhatsApp +92 305 675 2929' + ext + '</a></li>' +
    '<li><a href="mailto:ismi29ch@gmail.com" data-copy="ismi29ch@gmail.com"><span class="dev-ic">' + ic('<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/>') + '</span>ismi29ch@gmail.com<span class="dev-copied" role="status"></span>' + cp + '</a></li>' +
    '<li><a href="https://ismi29ch.github.io/" target="_blank" rel="noopener"><span class="dev-ic">' + ic('<circle cx="12" cy="12" r="8.5"/><path d="M3.5 12h17M12 3.5c2.5 2.5 3.5 5.5 3.5 8.5s-1 6-3.5 8.5c-2.5-2.5-3.5-5.5-3.5-8.5s1-6 3.5-8.5Z"/>') + '</span>See my portfolio' + ext + '</a></li>' +
    '</ul>';
  document.body.appendChild(card);

  // Typing greeting on each open. Full text stays in DOM; untyped part is transparent.
  var els = [].slice.call(card.querySelectorAll('[data-type]'));
  var texts = els.map(function (e) { return e.textContent.replace(/\s+/g, ' ').trim(); });
  var total = texts.join('').length, run = 0;
  var caret = document.createElement('span'); caret.className = 'caret'; caret.setAttribute('aria-hidden', 'true');
  card.addEventListener('beforetoggle', function (e) {
    var id = ++run;
    if (e.newState !== 'open' || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    var parts = els.map(function (el, i) {
      var typed = document.createElement('span'), rest = document.createElement('span');
      rest.className = 'rest'; rest.textContent = texts[i];
      el.replaceChildren(typed, rest);
      return { typed: typed, rest: rest, text: texts[i] };
    });
    card.classList.add('typing');
    var start = performance.now() + 150;
    (function tick(now) {
      if (id !== run) return;
      var n = Math.max(0, Math.floor((now - start) / 3000 * total));
      parts.forEach(function (p) {
        var k = Math.min(n, p.text.length); n -= k;
        p.typed.textContent = p.text.slice(0, k); p.rest.textContent = p.text.slice(k);
      });
      (parts.filter(function (p) { return p.rest.textContent; })[0] || parts[parts.length - 1]).typed.after(caret);
      if (parts[parts.length - 1].rest.textContent) requestAnimationFrame(tick);
      else card.classList.remove('typing');
    })(performance.now());
  });

  // Email copies to clipboard; no clipboard = normal mailto.
  var mail = card.querySelector('[data-copy]'), t;
  mail.addEventListener('click', function (e) {
    if (!navigator.clipboard) return;
    e.preventDefault();
    navigator.clipboard.writeText(mail.dataset.copy).then(function () {
      mail.querySelector('.dev-copied').textContent = 'Copied!';
      mail.classList.add('copied');
      clearTimeout(t); t = setTimeout(function () { mail.classList.remove('copied'); }, 1800);
    }, function () { location.href = mail.href; });
  });
})();
