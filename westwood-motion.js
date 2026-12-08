(() => {
  if (!document.body.classList.contains('ww-motion-home')) return;
  const header = document.querySelector('.site-header');
  let frame = 0;
  const updateHeader = () => {
    frame = 0;
    if (!header) return;
    const alreadyCompact = header.classList.contains('ww-header-compact');
    header.classList.toggle('ww-header-compact', window.scrollY > (alreadyCompact ? 42 : 85));
  };
  const requestHeader = () => {
    if (!frame) frame = requestAnimationFrame(updateHeader);
  };
  window.addEventListener('scroll', requestHeader, { passive: true });
  window.addEventListener('pageshow', requestHeader);
  updateHeader();

  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  if (reduced.matches || !('IntersectionObserver' in window)) return;
  const cards = 'article, .reveal, .learning-resource-card, figure[class*="-card"], .achievement-card, .map-card, .ww-trust-grid > div';
  const targets = new Set();
  document.querySelectorAll('main section:not(.ww-hero)').forEach(section => {
    // Reveal an entry point rather than animating the entire section over its child cards.
    const entry = section.querySelector('.section-head, .sports-fest-heading, .ww-season-kicker, h2');
    if (entry && !entry.closest(cards)) targets.add(entry);
    else if (!section.querySelector(cards)) targets.add(entry || section.firstElementChild || section);
    section.querySelectorAll(cards).forEach(card => {
      const containingCard = card.parentElement?.closest(cards);
      if (!containingCard || !section.contains(containingCard)) targets.add(card);
    });
  });
  const observer = new IntersectionObserver(entries => {
    let order = 0;
    for (const { isIntersecting, target } of entries) {
      if (!isIntersecting) continue;
      observer.unobserve(target);
      if (reduced.matches || target.contains(document.activeElement)) continue;
      target.style.setProperty('--ww-item-delay', Math.min(order++, 3) * 55 + 'ms');
      target.classList.add('ww-scroll-in');
    }
  }, { rootMargin: '0px 0px -40px 0px', threshold: 0 });
  targets.forEach(target => observer.observe(target));
})();
