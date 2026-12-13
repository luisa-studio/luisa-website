// Luisa Balcazar · interactions and scroll animations.
// Everything is visible without JavaScript; animations only add motion on top.
(() => {
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const hasGsap = typeof window.gsap !== 'undefined' && typeof window.ScrollTrigger !== 'undefined';
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const isPhone = () => window.matchMedia('(max-width:760px)').matches;

  // ---------- smooth scroll ----------
  let lenis = null;
  if (!reduce && hasGsap && typeof window.Lenis !== 'undefined') {
    try {
      lenis = new Lenis({ duration: 1.15, smoothWheel: true });
      lenis.on('scroll', ScrollTrigger.update);
      gsap.ticker.add(t => lenis.raf(t * 1000));
      gsap.ticker.lagSmoothing(0);
    } catch (e) { lenis = null; }
  }
  const goTo = (target) => {
    const el = typeof target === 'string' ? $(target) : target;
    if (!el) return;
    if (lenis) lenis.scrollTo(el, { offset: -10 });
    else el.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' });
  };

  // ---------- nav, menu, progress ----------
  const nav = $('#nav'), menuBtn = $('.menu-btn'), menu = $('#mobile-menu'), bar = $('.progress span');
  const onScroll = () => {
    const y = window.scrollY;
    nav.classList.toggle('scrolled', y > 40);
    const max = document.documentElement.scrollHeight - innerHeight;
    if (bar) bar.style.transform = `scaleX(${max > 0 ? Math.min(1, y / max) : 0})`;
  };
  addEventListener('scroll', onScroll, { passive: true });
  onScroll();
  const setMenu = (open) => {
    menu.hidden = !open;
    menuBtn.setAttribute('aria-expanded', String(open));
    nav.classList.toggle('menu-open', open);
    document.body.style.overflow = open ? 'hidden' : '';
    if (lenis) open ? lenis.stop() : lenis.start();
  };
  menuBtn.addEventListener('click', () => setMenu(menu.hidden));
  $$('a[href^="#"]').forEach(a => a.addEventListener('click', e => {
    const id = a.getAttribute('href');
    if (id.length < 2 || !$(id)) return;
    e.preventDefault();
    if (!menu.hidden) setMenu(false);
    goTo(id);
  }));

  // ---------- videos: play muted while on screen, open with sound on tap ----------
  const phones = $$('.phone[data-video]');
  const io = 'IntersectionObserver' in window ? new IntersectionObserver(entries => {
    entries.forEach(({ target, isIntersecting }) => {
      let v = target.querySelector('video');
      if (isIntersecting) {
        if (!v) {
          v = document.createElement('video');
          Object.assign(v, { muted: true, loop: true, playsInline: true, preload: 'metadata' });
          v.setAttribute('muted', ''); v.setAttribute('playsinline', '');
          v.src = `media/${target.dataset.video}.mp4`;
          v.addEventListener('playing', () => v.classList.add('on'), { once: true });
          target.querySelector('.screen').appendChild(v);
        }
        if (!reduce) v.play().catch(() => {});
      } else if (v) v.pause();
    });
  }, { threshold: 0.6 }) : null;
  if (io) phones.forEach(p => io.observe(p));

  const player = $('#player'), pv = player.querySelector('video'), pcap = $('.player-cap');
  const closePlayer = () => { pv.pause(); pv.removeAttribute('src'); pv.load(); player.close(); if (lenis) lenis.start(); };
  phones.forEach(p => p.addEventListener('click', () => {
    pv.src = `media/${p.dataset.video}.mp4`;
    pv.muted = false;
    pcap.textContent = p.querySelector('.cap').textContent.replace(/\s+/g, ' ').trim();
    if (typeof player.showModal === 'function') player.showModal(); else player.setAttribute('open', '');
    if (lenis) lenis.stop();
    pv.play().catch(() => {});
  }));
  $('.close', player).addEventListener('click', closePlayer);
  player.addEventListener('click', e => { if (e.target === player) closePlayer(); });
  player.addEventListener('cancel', e => { e.preventDefault(); closePlayer(); });

  // ---------- contact form: opens an email to Luisa with the details filled in ----------
  const form = $('#contact-form');
  form.addEventListener('submit', e => {
    e.preventDefault();
    const d = Object.fromEntries(new FormData(form));
    const subject = `Colaboración: ${d.brand} · ${d.type}`;
    const body = `Hola Luisa,\n\n${d.msg || ''}\n\nNombre: ${d.name}\nMarca: ${d.brand}\nEmail: ${d.email}\nTipo: ${d.type}`;
    location.href = `mailto:hola@luisabalcazar.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    $('.form-note', form).textContent = 'Tu email se abrirá con el mensaje listo. Si no se abre, escríbeme a hola@luisabalcazar.com';
  });

  if (reduce || !hasGsap) return;

  // ---------- scroll animations ----------
  gsap.registerPlugin(ScrollTrigger);
  const ease = 'power3.out';

  // Hero intro: photo settles, name rises, surname "writes" itself left to right
  const hero = gsap.timeline({ defaults: { ease } });
  hero.from('.hero-media img', { scale: 1.18, duration: 2.6, ease: 'power2.out' }, 0)
      .from('.hero-media', { clipPath: 'inset(100% 0 0 0)', duration: 1.4, ease: 'power4.inOut' }, 0)
      .from('.hero-kicker', { y: 16, opacity: 0, duration: .8 }, .5)
      .from('.hero-first', { yPercent: 110, duration: 1.2, ease: 'power4.out' }, .6)
      .fromTo('.hero-last', { clipPath: 'inset(0 100% 0 0)' }, { clipPath: 'inset(0 0% 0 0)', duration: 1.8, ease: 'power2.inOut' }, 1.1)
      .from(['.hero-tag', '.hero-cta', '.hero-socials'], { y: 20, opacity: 0, duration: .9, stagger: .12 }, 1.8);

  // Hero photo drifts slower than the page (desktop only)
  const mm = gsap.matchMedia();
  mm.add('(min-width:761px)', () => {
    gsap.to('.hero-media img', { yPercent: 8, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });
    // Collage centre photos float a little against the side ones
    $$('.collage').forEach(c => {
      gsap.fromTo(c.querySelector('.mid'), { y: 50 }, { y: -50, ease: 'none', scrollTrigger: { trigger: c, start: 'top bottom', end: 'bottom top', scrub: true } });
    });
    gsap.fromTo('.why-photos .ph-round', { y: 60 }, { y: -40, ease: 'none', scrollTrigger: { trigger: '.why', start: 'top bottom', end: 'bottom top', scrub: true } });
    gsap.fromTo('.about-photos .ph-b', { y: 70 }, { y: -30, ease: 'none', scrollTrigger: { trigger: '.about', start: 'top bottom', end: 'bottom top', scrub: true } });
  });

  // Section titles: serif word rises out of a mask, script accent writes on
  $$('.title').forEach(t => {
    const tl = gsap.timeline({ scrollTrigger: { trigger: t, start: 'top 85%', once: true } });
    tl.from(t.querySelectorAll('.mask>span'), { yPercent: 110, duration: 1.1, ease: 'power4.out' })
      .fromTo(t.querySelector('.accent'), { clipPath: 'inset(0 100% 0 0)' }, { clipPath: 'inset(0 0% 0 0)', duration: 1.4, ease: 'power2.inOut' }, '-=.55');
  });

  // Text and cards fade up as they arrive
  gsap.set('.fade', { y: 28, opacity: 0 });
  ScrollTrigger.batch('.fade', {
    start: 'top 90%', once: true,
    onEnter: els => gsap.to(els, { y: 0, opacity: 1, duration: .9, ease, stagger: .09, overwrite: true })
  });

  // Photos: curtain reveal from the bottom with a soft zoom-out
  $$('.reveal-img').forEach(el => {
    const img = el.querySelector('img');
    const tl = gsap.timeline({ scrollTrigger: { trigger: el, start: 'top 88%', once: true } });
    tl.fromTo(el, { clipPath: 'inset(100% 0% 0% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.3, ease: 'power4.inOut' })
      .from(img, { scale: 1.25, duration: 1.8, ease: 'power3.out' }, 0);
  });
  $$('.collage .pill').forEach(p => gsap.from(p, { y: 20, opacity: 0, duration: .8, ease, scrollTrigger: { trigger: p, start: 'top 92%', once: true } }));

  // Phones rise one after another
  $$('.phone-row').forEach(row => {
    gsap.from(row.querySelectorAll('.phone'), {
      y: 90, opacity: 0, duration: 1.1, ease, stagger: .1,
      scrollTrigger: { trigger: row, start: 'top 85%', once: true }
    });
  });

  // Numbers count up
  $$('[data-count]').forEach(el => {
    const end = parseFloat(el.dataset.count), dec = +(el.dataset.decimals || 0), suf = el.dataset.suffix || '';
    const fmt = v => v.toFixed(dec).replace('.', ',') + suf;
    const o = { v: 0 };
    el.textContent = fmt(0);
    gsap.to(o, { v: end, duration: 2, ease: 'power2.out', onUpdate: () => (el.textContent = fmt(o.v)),
      scrollTrigger: { trigger: el, start: 'top 88%', once: true } });
  });

  // Recalculate once images/fonts are in
  addEventListener('load', () => ScrollTrigger.refresh());
})();
