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

  function playWithVita() {
    const card = document.querySelector('.rhythm');
    const tap = card.querySelector('.tap');
    const label = tap.querySelector('span');
    const sound = card.querySelector('.sound');
    const cue = card.querySelector('.cue');
    const response = card.querySelector('.response');
    const hearts = [...card.querySelectorAll('.pip')];
    const AudioEngine = window.AudioContext || window.webkitAudioContext;
    const period = 900;
    const tolerance = 218;
    let start = 0;
    let timer = 0;
    let previous = -1;
    let count = 0;
    let audio;
    let inView = false;
    let audible = false;

    card.hidden = false;
    sound.hidden = !AudioEngine;

    function chime() {
      if (!audible || !audio) return;
      const now = audio.currentTime;
      const note = audio.createOscillator();
      const gain = audio.createGain();
      note.frequency.value = 523.25;
      gain.gain.setValueAtTime(0, now);
      gain.gain.linearRampToValueAtTime(.08, now + .012);
      gain.gain.exponentialRampToValueAtTime(.0001, now + .18);
      note.connect(gain).connect(audio.destination);
      note.start(now);
      note.stop(now + .2);
    }

    function pulse() {
      chime();
      const next = Math.floor((performance.now() - start) / period + .5) + 1;
      timer = setTimeout(pulse, start + next * period - performance.now());
    }

    // Rebase visible cues, sound and scoring together. Do not tick in a hidden tab.
    function sync() {
      clearTimeout(timer);
      card.classList.remove('playing');
      const finished = count === hearts.length;
      const active = inView && !document.hidden && !finished;
      cue.textContent = finished ? 'Vita’s cheering for you!' : audible ? 'Tap along with the chime.'
        : motion.matches ? 'Tap when the heart grows.' : 'Tap at your own pace.';
      if (active) {
        // On a sound switch restart the CSS beat at the new audio origin.
        if (motion.matches) void card.offsetWidth;
        start = performance.now() + 360;
        previous = -1;
        if (motion.matches) card.classList.add('playing');
        if (audible) timer = setTimeout(pulse, 360);
      }
    }

    function setSound(enabled) {
      if (count < hearts.length) response.textContent = '';
      audible = enabled;
      sound.setAttribute('aria-pressed', String(enabled));
      sync();
    }
    sound.addEventListener('click', async () => {
      if (audible) return setSound(false);
      try {
        audio ||= new AudioEngine();
        await audio.resume();
        setSound(true);
      } catch {
        sound.hidden = true;
        setSound(false);
        response.textContent = 'Sound is unavailable.';
      }
    });

    function strike(event) {
      if (count === hearts.length) {
        hearts.forEach(h => h.classList.remove('lit'));
        count = 0;
        card.classList.remove('won');
        label.textContent = 'Tap along';
        response.textContent = 'Here we go!';
        sync();
        return;
      }
      const now = performance.now();
      const when = event.timeStamp > 0 && Math.abs(event.timeStamp - now) < 1000 ? event.timeStamp : now;
      const elapsed = when - start;
      const beat = Math.round(elapsed / period);
      if (motion.matches || audible) {
        if (!inView || beat < 0 || Math.abs(elapsed - beat * period) > tolerance) {
          response.textContent = 'Catch the next beat.';
          return;
        }
        if (beat === previous) return;
        previous = beat;
      }
      hearts[count++].classList.add('lit');
      if (count === hearts.length) {
        card.classList.add('won');
        label.textContent = 'Play again';
        response.textContent = 'You got it!';
        sync();
      } else {
        response.textContent = ['Nice!', 'Right with you!', 'Keep it up!', 'Almost there!'][count - 1];
      }
    }

    // Use the native button click for touch, mouse, Enter, Space and assistive tech.
    tap.addEventListener('keydown', e => {
      if (e.repeat && (e.key === 'Enter' || e.key === ' ')) e.preventDefault();
    });
    tap.addEventListener('click', strike);
    motion.addEventListener('change', () => {
      if (count < hearts.length) response.textContent = '';
      sync();
    });
    document.addEventListener('visibilitychange', sync);
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(([entry]) => {
        const show = entry.isIntersecting && entry.intersectionRatio >= .5;
        if (show === inView) return;
        inView = show;
        sync();
      }, {threshold: [0, .5]}).observe(tap);
    } else {
      inView = true;
    }
    sync();
  }
  playWithVita();

  // The line follows the real headings, including after a font load or an FAQ opens.
  const main = document.querySelector('main');
  const thread = main.querySelector('.thread');
  const line = thread.querySelector('path');
  const endHeart = thread.querySelector('use');
  const destination = main.querySelector('.final .store-badge');
  const headings = [...main.querySelectorAll('h1, h2')];
  let turnY = 0;
  let upright = 0;
  let total = 0;

  function fitThread() {
    const rect = main.getBoundingClientRect();
    const width = rect.width;
    const start = Math.round(width < 960 ? 11 : Math.max(16, (width - 1300) / 2));
    const size = width < 960 ? 15 : 21;
    const swing = Math.min(21, start - 4);
    const target = destination.getBoundingClientRect();
    const yEnd = Math.round(target.top + target.height / 2 - rect.top);
    const xEnd = Math.round(target.left - size / 2 - (width < 390 ? 7 : 14));
    const beats = headings.map(h => {
      const r = h.getBoundingClientRect();
      return Math.round(r.top + r.height / 2 - rect.top);
    });
    let y = 0;
    let d = 'M' + start + ' 0';

    // Small waves join the more pronounced beats at the headings.
    function travel(to) {
      const dist = to - y;
      const count = Math.max(1, Math.round(dist / 225));
      const unit = dist / count;
      const a = Math.min(swing * .4, 6);
      for (let n = 0; n < count; n++) {
        const point = (x, t) => Math.round(start + x) + ' ' + Math.round(y + unit * (n + t));
        if (unit < 70) {
          d += ' q' + (-a * .55) + ' ' + unit / 2 + ' 0 ' + unit;
          continue;
        }
        const wave = (x, offset) => point(x, .54 + offset / unit);
        d += ' Q' + point(-a * .65, .15) + ' ' + wave(0, -27)
          + ' Q' + wave(-a, -21) + ' ' + wave(0, -16)
          + ' L' + wave(0, -7) + ' ' + wave(-a * .55, -4) + ' ' + wave(a, 0)
          + ' ' + wave(-a * .8, 4) + ' ' + wave(0, 8) + ' ' + wave(0, 15)
          + ' Q' + wave(a, 21) + ' ' + wave(0, 29) + ' Q' + point(a * .6, .84) + ' ' + point(0, 1);
      }
      y = to;
    }

    for (const mid of beats) {
      travel(mid - 38);
      const at = (x, offset) => Math.round(start + swing * x) + ' ' + (mid + offset);
      d += ' Q' + at(.58, -31) + ' ' + at(0, -24)
        + ' L' + at(0, -12) + ' ' + at(-.42, -8) + ' ' + at(1, 0)
        + ' ' + at(-.75, 7) + ' ' + at(0, 12) + ' ' + at(0, 20)
        + ' Q' + at(.8, 29) + ' ' + at(0, 38);
      y = mid + 38;
    }
    const bend = Math.max(4, Math.min(28, (xEnd - start) / 2, yEnd - y - 3));
    travel(yEnd - bend);
    d += ' Q' + start + ' ' + yEnd + ' ' + (start + bend) + ' ' + yEnd;
    line.setAttribute('d', d);
    upright = line.getTotalLength();
    const room = xEnd - start - bend;
    // Round the corner and carry the same rhythm over to the badge.
    const turns = Math.max(1, Math.round(room / 180));
    const step = room / turns;
    for (let i = 0; i < turns; i++) {
      const point = (fraction, offset) => Math.round(xEnd - room + (i + fraction) * step) + ' ' + (yEnd + offset);
      const height = step < 75 ? 5 : 12;
      d += ' Q' + point(.19, -4) + ' ' + point(.28, 0)
        + ' L' + point(.39, 0) + ' ' + point(.43, 3) + ' ' + point(.49, -height)
        + ' ' + point(.54, Math.round(height * .75)) + ' ' + point(.6, 0)
        + ' Q' + point(.8, -4) + ' ' + point(1, 0);
    }
    line.setAttribute('d', d);
    endHeart.setAttribute('width', size);
    endHeart.setAttribute('height', size);
    endHeart.setAttribute('x', xEnd - size / 2);
    endHeart.setAttribute('y', yEnd - size / 2);
    turnY = yEnd;
    total = line.getTotalLength();
    line.style.strokeDasharray = String(total);
    thread.style.width = (xEnd + size) + 'px';
    thread.style.height = (yEnd + size) + 'px';
    revealThread();
  }

  function revealThread() {
    const visible = window.innerHeight * .87 - main.getBoundingClientRect().top;
    if (!total) return;
    const along = Math.min(1, Math.max(0, visible / turnY));
    const across = Math.min(1, Math.max(0, (visible - turnY) / 155));
    const shown = motion.matches ? along * upright + across * (total - upright) : total;
    line.style.strokeDashoffset = String(total - shown);
    endHeart.style.visibility = !motion.matches || across >= .98 ? 'visible' : 'hidden';
  }

  if ('ResizeObserver' in window) {
    const measure = new ResizeObserver(fitThread);
    measure.observe(main);
    headings.forEach(h => measure.observe(h));
  }
  window.addEventListener('resize', fitThread);
  document.fonts?.ready.then(fitThread);
  document.addEventListener('toggle', fitThread, true);
  motion.addEventListener('change', revealThread);
  fitThread();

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
    revealThread();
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
