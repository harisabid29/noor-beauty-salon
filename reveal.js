/* Scroll-reveal for any page. Elements with [data-reveal], plus homepage sections, fade and rise into view. */
(() => {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window)) return;
  const style = document.createElement('style');
  style.textContent = '.rv{opacity:0;transform:translateY(26px);transition:opacity .8s cubic-bezier(.22,1,.36,1),transform .8s cubic-bezier(.22,1,.36,1);transition-delay:var(--rv-d,0ms)}.rv.rv-in{opacity:1;transform:none}';
  document.head.appendChild(style);
  const auto = '.section-header,.step-item,.service-card,.package-card,.gallery-card,.sanctuary-body,.review-card,.visit-card,.reviews-cta';
  const io = new IntersectionObserver((entries) => entries.forEach((e) => {
    if (e.isIntersecting) { e.target.classList.add('rv-in'); io.unobserve(e.target); }
  }), { rootMargin: '0px 0px -8% 0px', threshold: 0.1 });
  const tag = () => document.querySelectorAll(`[data-reveal],${auto}`).forEach((el) => {
    if (el.classList.contains('rv')) return;
    const sibs = [...el.parentElement.children].filter((c) => c.matches(`[data-reveal],${auto}`));
    el.style.setProperty('--rv-d', `${Math.min(sibs.indexOf(el), 5) * 70}ms`);
    el.classList.add('rv'); io.observe(el);
  });
  tag();
  // Cards on the homepage are re-rendered when filters change.
  document.querySelectorAll('#services-grid,#packages-grid,#reviews-grid').forEach((g) => new MutationObserver(tag).observe(g, { childList: true }));
})();
