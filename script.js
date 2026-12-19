(() => {
  const root = document.documentElement;
  const header = document.querySelector('.site-header');
  const badges = [...document.querySelectorAll('main .store-badge')];
  const availability = document.getElementById('availability');
  const motion = matchMedia('(prefers-reduced-motion: no-preference)');
  const strip = document.querySelector('.strip-list');
  const details = document.querySelector('.lesson-details');
  const desktop = matchMedia('(min-width: 60rem)');
  const sky = document.querySelector('.sky');
  const journey = document.querySelector('.journey');

  // The badge always leads to a real answer, including on a repeat visit.
  function showAvailability() {
    availability.open = true;
    availability.querySelector('summary').focus({preventScroll: true});
  }
  document.querySelectorAll('a[href="#availability"]').forEach(link => {
    link.addEventListener('click', event => {
      if (!event.metaKey && !event.ctrlKey && !event.shiftKey) showAvailability();
    });
  });
  function checkAnchor() {
    if (location.hash === '#availability') showAvailability();
  }
  window.addEventListener('hashchange', checkAnchor);
  availability.open = location.hash === '#availability';
  checkAnchor();

  // Show one availability badge at a time. Keep the nav accessible while focused.
  let pending = false;
  function draw() {
    pending = false;
    const top = header.offsetHeight;
    const visible = badges.some(link => {
      const box = link.getBoundingClientRect();
      return box.bottom > top && box.top < innerHeight;
    });
    const amount = Math.max(0, Math.min(1, 1 - journey.getBoundingClientRect().top / innerHeight));
    header.classList.toggle('is-scrolled', scrollY > 4);
    header.classList.toggle('has-cta', !visible && scrollY > top);
    sky.style.setProperty('--sky', amount.toFixed(3));
  }
  function scheduleDraw() {
    if (!pending) {
      pending = true;
      requestAnimationFrame(draw);
    }
  }
  window.addEventListener('scroll', scheduleDraw, {passive: true});
  window.addEventListener('resize', scheduleDraw);
  window.addEventListener('pageshow', scheduleDraw);
  document.addEventListener('toggle', scheduleDraw, true);
  draw();

  function arrow(direction) {
    const button = document.createElement('button');
    button.type = 'button';
    button.setAttribute('aria-label', direction < 0 ? 'Earlier topics' : 'More topics');
    button.className = 'strip-arrow ' + (direction < 0 ? 'strip-prev' : 'strip-next');
    button.innerHTML = '<svg viewBox="0 0 12 18" aria-hidden="true"><path d="M2.5 2 9 9l-6.5 7" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/></svg>';
    button.addEventListener('click', () => {
      strip.scrollBy({ left: direction * strip.clientWidth * .7, behavior: motion.matches ? 'smooth' : 'instant' });
    });
    strip.parentElement.append(button);
    return button;
  }
  const prev = arrow(-1);
  const next = arrow(1);
  function updateStrip() {
    const focused = document.activeElement;
    prev.hidden = strip.scrollLeft < 2;
    next.hidden = strip.scrollLeft + strip.clientWidth >= strip.scrollWidth - 2;
    if (focused === next && next.hidden && !prev.hidden) prev.focus({preventScroll: true});
    if (focused === prev && prev.hidden && !next.hidden) next.focus({preventScroll: true});
  }
  strip.addEventListener('scroll', updateStrip, {passive: true});
  window.addEventListener('resize', updateStrip);
  document.fonts?.ready.then(() => { updateStrip(); draw(); });
  updateStrip();

  function syncDetails() {
    details.open = desktop.matches;
  }
  desktop.addEventListener('change', syncDetails);
  syncDetails();

  // Without an observer, every illustration stays in its fully visible resting pose.
  if (!('IntersectionObserver' in window)) return;
  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      const stage = entry.target;
      if (entry.intersectionRatio >= .3) stage.classList.add('is-seen');
      stage.classList.toggle('is-away', !entry.isIntersecting);
    }
  }, {threshold: [0, .3]});
  const stages = document.querySelectorAll('.scene, .row-art-phone, .check-col');
  function syncMotion() {
    root.classList.toggle('motion', motion.matches);
    observer.disconnect();
    if (motion.matches) stages.forEach(stage => observer.observe(stage));
  }
  motion.addEventListener('change', syncMotion);
  syncMotion();
})();
