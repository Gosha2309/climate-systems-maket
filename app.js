// Loader: progress follows the hero photos and fonts; it never takes less than 1.6 s or blocks for long
const loader = document.getElementById('loader');
if (loader && document.documentElement.classList.contains('js')) {
  loader.style.animation = 'none';
  const pct = document.getElementById('ld-pct');
  const waits = [...document.querySelectorAll('.hero .bg img[data-c="0"]')].map(i => i.complete ? Promise.resolve() : new Promise(r => { i.onload = i.onerror = r; }));
  if (document.fonts) waits.push(document.fonts.ready);
  let done = 0, shown = 0, t0 = performance.now();
  waits.forEach(w => w.then(() => done++));
  let ended = false;
  const end = () => { if (ended) return; ended = true; loader.classList.add('done'); loader.style.animation = ''; dispatchEvent(new Event('cs:ready')); };
  const tick = now => {
    const real = done / waits.length, time = Math.min(1, (now - t0) / 1600), cap = now - t0 > 6000 ? 1 : real;
    shown = Math.min(Math.min(time, cap), shown + Math.max(.012, (Math.min(time, cap) - shown) * .15));
    loader.style.setProperty('--p', shown.toFixed(3)); pct.textContent = Math.round(shown * 100);
    if (shown > .995) { loader.style.setProperty('--p', 1); pct.textContent = 100; setTimeout(end, 250); } else requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
  setTimeout(end, 7000); // a background tab gets few frames; never keep the page covered
}

// Menu, header state, years counter, object filter, the outdoor-temperature switch and scroll motion
const header = document.querySelector('.top');
document.querySelector('.menu')?.addEventListener('click', e => {
  const open = header.classList.toggle('open');
  e.currentTarget.setAttribute('aria-expanded', open);
});

// inner pages keep the header solid; the home page turns it solid past the hero's top
const hero = document.querySelector('.hero, .page-head');
const setTop = () => header.classList.toggle('solid', !hero || scrollY > 80);
setTop();
addEventListener('scroll', setTop, { passive: true });

document.querySelectorAll('[data-since]').forEach(el => {
  el.textContent = el.dataset.count = new Date().getFullYear() - Number(el.dataset.since);
});

// Thin red-to-blue line at the top fills as the page scrolls
const prog = document.createElement('div');
prog.className = 'prog'; prog.setAttribute('aria-hidden', 'true');
document.body.append(prog);
const setProg = () => {
  const max = document.documentElement.scrollHeight - innerHeight;
  prog.style.transform = `scaleX(${max > 0 ? Math.min(1, scrollY / max) : 0})`;
};
setProg();
addEventListener('scroll', setProg, { passive: true });
addEventListener('resize', setProg);

// Buttons lean towards the cursor and spring back
if (matchMedia('(hover: hover) and (pointer: fine)').matches && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
  document.querySelectorAll('.btn, .more, .c-call').forEach(b => {
    b.classList.add('mag');
    b.addEventListener('pointermove', e => {
      const r = b.getBoundingClientRect();
      b.style.setProperty('--mx', ((e.clientX - r.left) / r.width - .5) * 18 + 'px');
      b.style.setProperty('--my', ((e.clientY - r.top) / r.height - .5) * 14 + 'px');
    });
    b.addEventListener('pointerleave', () => { b.style.setProperty('--mx', '0px'); b.style.setProperty('--my', '0px'); });
  });
}

const buttons = document.querySelectorAll('.filter button');
buttons.forEach(b => b.addEventListener('click', () => {
  buttons.forEach(x => x.setAttribute('aria-pressed', x === b));
  document.querySelectorAll('.obj[data-type]').forEach(o => {
    o.hidden = b.dataset.f !== 'all' && o.dataset.type !== b.dataset.f;
  });
}));

// White Lines in section. Outside temperature decides which systems run; the flats stay at +22°.
// Dots travel along the hidden data-flow paths: heat from the heat pump, refrigerant to the cassettes,
// supply air down the shaft and extract air back up through the heat-recovery wheel.
const range = document.getElementById('t');
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const cut = document.getElementById('cut');
if (range && cut) {
  const NS = 'http://www.w3.org/2000/svg';
  const dial = document.getElementById('dial'), stage = document.getElementById('stage');
  const out = document.getElementById('t-out'), say = document.getElementById('say');
  const COL = { heat: '#e9967a', cool: '#9fd3f2', sup: '#e8eaec', ext: '#a89f98', park: '#8f8a85' };
  const SYS = { heat: 'heat', cool: 'cool', sup: 'vent', ext: 'vent', park: 'park' };
  const text = t =>
    t < 5 ? 'Мороз. Тепловий насос у підвалі гріє воду для теплої підлоги, вентиляція подає свіже повітря, а колесо рекуператора віддає йому тепло витяжного. Зволожувач тримає вологість 40–60%.' :
    t < 16 ? 'Прохолодно. Тепла підлога добирає кілька градусів, вентиляція з рекуперацією подає свіже повітря без протягів.' :
    t <= 24 ? 'Комфортно. Працює лише вентиляція — найекономніший режим.' :
    t <= 28 ? 'Тепло. Зовнішні блоки VRF на даху женуть холодоагент до касет у квартирах, касети знімають зайве тепло.' :
    'Спека. Кондиціювання на повну, автоматика осушує повітря, щоб у квартирах не було задушливо.';
  const on = t => ({ heat: t < 16, cool: t > 24, vent: true, micro: t < 5 || t > 28, park: true });

  // every flow path becomes a row of dots
  const flows = [...cut.querySelectorAll('[data-flow]')].map(p => {
    const len = p.getTotalLength(), n = Number(p.dataset.n), kind = p.dataset.flow;
    const g = document.createElementNS(NS, 'g'); p.after(g);
    const dots = Array.from({ length: n }, () => { const c = document.createElementNS(NS, 'circle'); c.setAttribute('r', kind === 'park' ? 3 : 3.4); c.setAttribute('fill', COL[kind]); g.append(c); return c; });
    return { p, len, kind, dots, sys: SYS[kind], speed: kind === 'heat' ? 40 : kind === 'cool' ? 70 : 55, off: Math.random() * len };
  });
  // little emitters: warm air rising off the floors, cold air falling from the cassettes, mist in the humidifier
  const emit = (sel, n, make) => { const g = cut.querySelector(sel); return Array.from({ length: n }, (_, i) => { const c = document.createElementNS(NS, 'circle'); g.append(c); return make(c, i); }); };
  const warm = emit('[data-emit="warm"]', 48, (c, i) => ({ c, x: 300 + (i * 97) % 380, f: i * .13 % 1, row: i % 8 }));
  const cold = emit('[data-emit="cold"]', 64, (c, i) => ({ c, x: [338, 490][i % 2] + (i % 5 - 2) * 5, f: i * .17 % 1, row: Math.floor(i / 8) % 8 }));
  const drops = emit('[data-emit="drops"]', 10, (c, i) => ({ c, f: i / 10 }));
  warm.forEach(w => { w.c.setAttribute('r', 2.4); w.c.setAttribute('fill', '#e9967a'); });
  cold.forEach(w => { w.c.setAttribute('r', 2.4); w.c.setAttribute('fill', '#bfe3f7'); });
  drops.forEach(w => { w.c.setAttribute('r', 2); w.c.setAttribute('fill', '#bfe3f7'); });
  // weather
  const wx = document.getElementById('weather');
  const flakes = Array.from({ length: 70 }, () => { const c = document.createElementNS(NS, 'circle'); c.setAttribute('fill', '#fff'); wx.append(c); return { c, x: Math.random() * 1000, y: Math.random() * 640, s: .5 + Math.random() }; });
  const spin = [...cut.querySelectorAll('.blade, .spoke')];
  const groups = Object.fromEntries([...cut.querySelectorAll('.sys-g')].map(g => [g.dataset.s, g]));
  const marks = Object.fromEntries([...cut.querySelectorAll('.marks [data-m]')].map(g => [g.dataset.m, g]));
  const cards = Object.fromEntries([...dial.querySelectorAll('[data-sys]')].map(b => [b.dataset.sys, b]));

  let T = Number(range.value), shown = T, touched = false, seen = true, running = false, prev = performance.now(), sec = 0, state = {};
  const SKY = { cold: ['#142131', '#22313f'], mild: ['#1a2027', '#2a2f33'], hot: ['#2a1d18', '#3a2a22'] };
  const lerp = (a, b, f) => { const A = a.match(/\w\w/g).map(h => parseInt(h, 16)), B = b.match(/\w\w/g).map(h => parseInt(h, 16)); return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * f).toString(16).padStart(2, '0')).join(''); };

  const apply = t => {
    out.textContent = (t > 0 ? '+' : t < 0 ? '−' : '') + Math.abs(t);
    state = on(t);
    for (const k in state) {
      groups[k]?.classList.toggle('on', state[k]); marks[k]?.classList.toggle('on', state[k]);
      cards[k].classList.toggle('on', state[k]); cards[k].querySelector('em').textContent = state[k] ? 'увімк.' : 'вимк.';
    }
    say.textContent = text(t);
    range.setAttribute('aria-valuetext', `${t}° надворі. ${text(t)}`);
    const f = (t + 20) / 60, a = f < .5 ? SKY.cold : SKY.hot, k = f < .5 ? 1 - f * 2 : (f - .5) * 2;
    stage.style.setProperty('--sky1', lerp(SKY.mild[0], a[0], k)); stage.style.setProperty('--sky2', lerp(SKY.mild[1], a[1], k));
    cut.querySelector('.sun').style.opacity = t > 20 ? Math.min(1, (t - 20) / 12) : 0;
  };

  const frame = now => {
    const dt = Math.min(.05, (now - prev) / 1000); prev = now; sec += dt;
    if (!touched && !calm) { T = 10 - 28 * Math.cos(sec / 20 * Math.PI * 2); range.value = Math.round(T); }
    const before = Math.round(shown);
    shown += (T - shown) * (calm ? 1 : Math.min(1, dt * 5));
    if (Math.round(shown) !== before) apply(Math.round(shown));
    flows.forEach(f => {
      const live = state[f.sys];
      f.off = (f.off + (live ? f.speed * dt : 0)) % f.len;
      f.dots.forEach((d, i) => {
        if (!live) { d.setAttribute('opacity', 0); return; }
        const L = (f.off + i * f.len / f.dots.length) % f.len, pt = f.p.getPointAtLength(L);
        d.setAttribute('cx', pt.x); d.setAttribute('cy', pt.y);
        d.setAttribute('opacity', Math.min(1, L / 30, (f.len - L) / 30) * .95);
      });
    });
    warm.forEach(w => { w.f = (w.f + dt * .35) % 1; const y = 160 + 60 * (w.row + 1) - 10 - w.f * 34; w.c.setAttribute('cx', w.x + Math.sin(w.f * 6 + w.x) * 4); w.c.setAttribute('cy', y); w.c.setAttribute('opacity', state.heat ? Math.sin(w.f * Math.PI) * .7 : 0); });
    cold.forEach(w => { w.f = (w.f + dt * .5) % 1; const y = 160 + 60 * w.row + 18 + w.f * 32; w.c.setAttribute('cx', w.x + (w.x % 3 - 1) * w.f * 14); w.c.setAttribute('cy', y); w.c.setAttribute('opacity', state.cool ? Math.sin(w.f * Math.PI) * .8 : 0); });
    drops.forEach(w => { w.f = (w.f + dt * .6) % 1; w.c.setAttribute('cx', 618 + (w.f * 97 % 1) * 24); w.c.setAttribute('cy', 108 + w.f * 40); w.c.setAttribute('opacity', state.micro ? Math.sin(w.f * Math.PI) : 0); });
    const snow = shown < 3 ? Math.min(1, (3 - shown) / 10 + .3) : 0;
    flakes.forEach((fl, i) => { fl.y = (fl.y + dt * 30 * fl.s) % 640; const x = fl.x + Math.sin(sec + i) * 6, inside = x > 216 && x < 784 && fl.y > 150; fl.c.setAttribute('cx', x); fl.c.setAttribute('cy', fl.y); fl.c.setAttribute('r', 1.6 * fl.s + .6); fl.c.setAttribute('opacity', inside ? 0 : snow * .8); });
    spin.forEach((s, i) => { const live = s.classList.contains('spoke') ? state.vent : state.cool; s.style.transform = `rotate(${(live ? sec * (s.classList.contains('spoke') ? 90 : 360) : 0) % 360}deg)`; });
    if (!calm && seen) requestAnimationFrame(frame); else running = false;
  };
  const go = () => { if (!running) { running = true; prev = performance.now(); requestAnimationFrame(frame); } };

  range.addEventListener('input', () => { touched = true; T = Number(range.value); if (calm) { shown = T; apply(T); requestAnimationFrame(frame); } });
  // a card points at its system on the drawing
  Object.entries(cards).forEach(([k, b]) => {
    const hl = v => { cut.classList.toggle('focus', v); groups[k]?.classList.toggle('hl', v); };
    b.addEventListener('mouseenter', () => hl(true)); b.addEventListener('mouseleave', () => hl(false));
    b.addEventListener('focus', () => hl(true)); b.addEventListener('blur', () => hl(false));
    b.addEventListener('click', () => { touched = true; T = k === 'heat' ? -12 : k === 'cool' ? 32 : k === 'micro' ? -18 : 20; range.value = T; if (calm) { shown = T; apply(T); requestAnimationFrame(frame); } });
  });
  if ('IntersectionObserver' in window) new IntersectionObserver(es => { seen = es[0].isIntersecting; if (seen) go(); }).observe(stage);
  apply(Math.round(shown)); go();
}

// Hero: five clusters. Each shows its own photos one after another (2.8 s each), then the next cluster follows.
// The bar under a cluster fills over the whole time it is shown; the thumbnails show which photo is on.
const slides = [...document.querySelectorAll('.hero .bg img')];
const tabs = [...document.querySelectorAll('.hero-nav button')];
const heroCap = document.getElementById('hero-cap'), thumbs = document.getElementById('thumbs');
if (slides.length && tabs.length && heroCap && thumbs) {
  const PER = 2800;
  let c = 0, k = 0, timer;
  const set = () => slides.filter(s => s.dataset.c == c);
  const paint = () => {
    const s = set();
    slides.forEach(x => x.classList.toggle('on', x === s[k]));
    heroCap.innerHTML = `<b>${tabs[c].querySelector('span').textContent}</b>${s[k].dataset.cap}`;
    thumbs.querySelectorAll('button').forEach((b, i) => b.classList.toggle('on', i === k));
  };
  const wait = () => { clearTimeout(timer); if (!calm) timer = setTimeout(step, PER); };
  const pick = i => {
    tabs[c].classList.remove('on');
    c = i; k = 0;
    const s = set();
    thumbs.innerHTML = s.map(x => `<button type="button" aria-label="${x.dataset.cap}"><img src="${x.getAttribute('src')}" alt=""></button>`).join('');
    thumbs.querySelectorAll('button').forEach((b, n) => b.addEventListener('click', () => { k = n; paint(); wait(); }));
    tabs[c].style.setProperty('--d', s.length * PER / 1000 + 's');
    void tabs[c].offsetWidth; tabs[c].classList.add('on');
    paint(); wait();
  };
  const step = () => { if (++k < set().length) { paint(); wait(); } else pick((c + 1) % tabs.length); };
  tabs.forEach((b, i) => b.addEventListener('click', () => pick(i)));
  pick(0);
}

// "Climate Systems — це …" types one line after another
const typed = document.getElementById('typed');
if (typed && !calm) {
  const words = ['вентиляція', 'кондиціювання', 'теплові насоси', 'мікроклімат', 'сервіс 24/7', 'один підрядник на весь цикл'];
  let w = 0, ch = words[0].length, del = true;
  const tick = () => {
    const word = words[w];
    ch += del ? -1 : 1;
    typed.textContent = word.slice(0, ch);
    let wait = del ? 35 : 70;
    if (!del && ch === word.length) { del = true; wait = 1800; }
    else if (del && ch === 0) { del = false; w = (w + 1) % words.length; wait = 300; }
    setTimeout(tick, wait);
  };
  setTimeout(tick, 2200);
}

// Motion. Without GSAP or with reduced motion the page is already complete.
if (window.gsap && window.ScrollTrigger && document.documentElement.classList.contains('js')) {
  gsap.registerPlugin(ScrollTrigger);
  gsap.ticker.lagSmoothing(0); // a throttled background tab still finishes the intro on time

  if (hero && hero.classList.contains('hero')) {
    const intro = () => gsap.to('.hero [data-rise]', { opacity: 1, y: 0, duration: 1, stagger: .12, ease: 'power3.out', delay: .2 });
    if (loader) addEventListener('cs:ready', intro, { once: true }); else intro();
    gsap.to('.hero .bg', { yPercent: 12, ease: 'none', scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom top', scrub: true } });
  }

  // everything else rises as it enters
  ScrollTrigger.batch('main section:not(.hero) [data-rise]', {
    start: 'top 88%',
    onEnter: els => gsap.to(els, { opacity: 1, y: 0, duration: .9, stagger: .08, ease: 'power3.out' })
  });

  // figures count up from zero every time they come into view
  document.querySelectorAll('[data-count]').forEach(el => {
    const end = Number(el.dataset.count), o = { v: 0 };
    const fmt = v => el.hasAttribute('data-sep') ? Math.round(v).toLocaleString('uk-UA').replace(/\s/g, '\u00a0') : String(Math.round(v));
    el.textContent = fmt(0);
    gsap.to(o, { v: end, duration: end > 1000 ? 2.6 : 1.8, ease: 'power3.out', onUpdate: () => { el.textContent = fmt(o.v); },
      scrollTrigger: { trigger: el, start: 'top 88%', toggleActions: 'restart none none reset' } });
  });

  // running lines speed up and flip with the scroll, then settle back
  const rows = [...document.querySelectorAll('.band .row, .marquee .row')];
  if (rows.length) {
    let boost = 1;
    ScrollTrigger.create({ onUpdate: self => { boost = 1 + Math.min(Math.abs(self.getVelocity()) / 250, 6); } });
    gsap.ticker.add(() => {
      boost += (1 - boost) * .06;
      rows.forEach(r => r.getAnimations().forEach(a => { a.playbackRate = boost; }));
    });
  }

  // "who we are": words light up one by one as the sentence crosses the screen
  const st = document.querySelector('.statement');
  if (st) {
    const wrap = node => [...node.childNodes].forEach(c => {
      if (c.nodeType === 3) {
        const f = document.createDocumentFragment();
        c.textContent.split(/(\s+)/).forEach(t => {
          if (!t) return;
          if (/^\s+$/.test(t)) { f.append(t); return; }
          const s = document.createElement('span'); s.className = 'w'; s.textContent = t; f.append(s);
        });
        c.replaceWith(f);
      } else wrap(c);
    });
    wrap(st);
    const ws = st.querySelectorAll('.w'), sec = st.closest('.say-it');
    const hotAt = [...ws].findIndex(w => w.closest('.hot')), coldAt = [...ws].findIndex(w => w.closest('.cold'));
    const tl = gsap.timeline({
      scrollTrigger: { trigger: sec, start: 'top top', end: '+=160%', pin: true, scrub: .5, refreshPriority: 2 }
    });
    tl.from(ws, { opacity: .08, yPercent: 60, rotate: 4, stagger: 1, duration: 1.4, ease: 'power2.out' }, 0)
      .fromTo(sec, { '--hot': .35, '--cold': .35 }, { '--hot': 1, '--cold': .1, duration: 2 }, hotAt)
      .to(sec, { '--hot': .15, '--cold': 1, duration: 2 }, coldAt)
      .to({}, { duration: 2 }); // a short hold at the end before the page moves on
  }

  // photos drift inside their frames
  document.querySelectorAll('[data-par]').forEach(img => {
    gsap.fromTo(img, { yPercent: -8 }, { yPercent: 0, ease: 'none', scrollTrigger: { trigger: img.parentElement, start: 'top bottom', end: 'bottom top', scrub: true } });
  });

  // objects: on wide screens the row slides sideways while the section is pinned
  gsap.matchMedia().add('(min-width: 901px)', () => {
    const rail = document.querySelector('.rail');
    if (!rail) return;
    const dist = () => rail.scrollWidth - innerWidth;
    gsap.to(rail, {
      x: () => -dist(), ease: 'none',
      scrollTrigger: { trigger: '.objects', start: 'top top', end: () => '+=' + dist(), pin: true, scrub: .6, invalidateOnRefresh: true, refreshPriority: 1 }
    });
  });
} else {
  document.documentElement.classList.remove('js');
}
