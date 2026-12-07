/* J&H – Interaktion und Animation
   GSAP + ScrollTrigger + Lenis, alles lokal eingebunden (keine fremden Server). */
(() => {
  const root = document.documentElement;
  // Sprache der Seite (de oder en) und Pfad zur Website-Wurzel (für Bilder aus dem Skript)
  const LANG = (root.lang || 'de').toLowerCase().indexOf('en') === 0 ? 'en' : 'de';
  const SCRIPT_SRC = document.currentScript && document.currentScript.src;
  const BASE = SCRIPT_SRC ? new URL('../../', SCRIPT_SRC).href : '';
  const T = {
    de: {
      menuOpen: 'Menü öffnen',
      menuClose: 'Menü schließen',
      errName: 'Bitte geben Sie Ihren Namen ein.',
      errMailMissing: 'Bitte geben Sie Ihre E-Mail-Adresse ein.',
      errMailInvalid: 'Diese E-Mail-Adresse ist unvollständig. Beispiel: name@firma.de',
      errMsg: 'Bitte schreiben Sie kurz, worum es geht.',
      errPrivacy: 'Bitte bestätigen Sie, dass Sie die Datenschutzerklärung gelesen haben.',
      demo: 'Hinweis: Das Formular ist noch nicht angebunden. Ihre Anfrage wurde nicht gesendet.',
      sending: 'Wird gesendet …',
      sent: 'Danke! Ihre Anfrage ist bei uns angekommen. Wir melden uns persönlich bei Ihnen.',
      failed: 'Das Senden hat leider nicht geklappt. Bitte versuchen Sie es noch einmal oder rufen Sie uns an: +49 176 83512977.',
    },
    en: {
      menuOpen: 'Open menu',
      menuClose: 'Close menu',
      errName: 'Please enter your name.',
      errMailMissing: 'Please enter your email address.',
      errMailInvalid: 'This email address is incomplete. Example: name@company.com',
      errMsg: 'Please tell us briefly what it is about.',
      errPrivacy: 'Please confirm that you have read the privacy policy.',
      demo: 'Note: The form is not connected yet. Your request was not sent.',
      sending: 'Sending …',
      sent: 'Thank you! Your request has reached us. We will get back to you personally.',
      failed: 'Sending failed. Please try again or give us a call: +49 176 83512977.',
    },
  }[LANG];
  const reduceMQ = window.matchMedia('(prefers-reduced-motion: reduce)');
  const hasGsap = !!(window.gsap && window.ScrollTrigger);
  const header = document.querySelector('[data-header]');
  const hero = document.querySelector('[data-hero]');

  if (hasGsap) gsap.registerPlugin(ScrollTrigger);

  /* ---------- Smooth Scroll (Lenis) ---------- */
  let lenis = null;
  if (!reduceMQ.matches && window.Lenis) {
    lenis = new Lenis({ lerp: 0.1 });
    if (hasGsap) {
      lenis.on('scroll', ScrollTrigger.update);
      gsap.ticker.add((t) => lenis.raf(t * 1000));
      gsap.ticker.lagSmoothing(0);
    } else {
      const raf = (t) => { lenis.raf(t); requestAnimationFrame(raf); };
      requestAnimationFrame(raf);
    }
  }

  /* ---------- Mobiles Menü ---------- */
  const menuToggle = document.querySelector('[data-menu-toggle]');
  const menu = document.querySelector('[data-mobile-menu]');
  let menuOpen = false;
  let menuTimer;

  function openMenu() {
    clearTimeout(menuTimer);
    menuOpen = true;
    menu.hidden = false;
    requestAnimationFrame(() => menu.classList.add('is-open'));
    menuToggle.setAttribute('aria-expanded', 'true');
    menuToggle.setAttribute('aria-label', T.menuClose);
    header.classList.add('menu-open');
    header.classList.remove('is-hidden');
    lenis && lenis.stop();
    document.body.style.overflow = 'hidden';
  }
  function closeMenu(returnFocus) {
    if (!menuOpen) return;
    menuOpen = false;
    menu.classList.remove('is-open');
    menuToggle.setAttribute('aria-expanded', 'false');
    menuToggle.setAttribute('aria-label', T.menuOpen);
    header.classList.remove('menu-open');
    document.body.style.overflow = '';
    lenis && lenis.start();
    menuTimer = setTimeout(() => { if (!menuOpen) menu.hidden = true; }, 500);
    if (returnFocus) menuToggle.focus();
  }
  menuToggle && menuToggle.addEventListener('click', () => (menuOpen ? closeMenu() : openMenu()));
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeMenu(true); });
  window.matchMedia('(min-width: 881px)').addEventListener('change', (e) => { if (e.matches) closeMenu(); });

  /* ---------- Schnellkontakt: WhatsApp und Anrufen ---------- */
  const quick = document.querySelector('[data-quick]');
  const quickToggle = document.querySelector('[data-quick-toggle]');
  let quickOpen = false;
  function setQuick(open) {
    if (!quick) return;
    quickOpen = open;
    quick.classList.toggle('is-open', open);
    quickToggle.setAttribute('aria-expanded', String(open));
  }
  if (quick && quickToggle) {
    let pastHero = false, inContact = false;
    const updateQuick = () => {
      const show = pastHero && !inContact && !menuOpen;
      quick.classList.toggle('is-visible', show);
      if (!show) setQuick(false);
    };
    quickToggle.addEventListener('click', () => setQuick(!quickOpen));
    document.addEventListener('click', (e) => { if (quickOpen && !quick.contains(e.target)) setQuick(false); });
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && quickOpen) { setQuick(false); quickToggle.focus(); } });
    quick.querySelectorAll('a').forEach((a) => a.addEventListener('click', () => setQuick(false)));
    const contact = document.querySelector('.contact');
    if ('IntersectionObserver' in window) {
      // erst NACH dem Hero zeigen (nicht schon auf der Willkommens-Szene davor)
      if (hero) new IntersectionObserver(([e]) => { pastHero = (!e.isIntersecting || e.intersectionRatio < 0.4) && e.boundingClientRect.top < 0; updateQuick(); }, { threshold: [0, 0.4] }).observe(hero);
      if (contact) new IntersectionObserver(([e]) => { inContact = e.isIntersecting; updateQuick(); }, { threshold: 0.15 }).observe(contact);
    } else {
      pastHero = true; updateQuick();
    }
    if (menuToggle) menuToggle.addEventListener('click', () => setTimeout(updateQuick, 0));
  }

  /* ---------- Über uns: klappt erst beim Klick auf ---------- */
  const about = document.querySelector('[data-about]');
  const aboutToggle = document.querySelector('[data-about-toggle]');
  let aboutTimer;
  function setAbout(open) {
    if (!about || !aboutToggle) return;
    aboutToggle.setAttribute('aria-expanded', String(open));
    about.classList.toggle('is-open', open);
    if (hasGsap) {
      clearTimeout(aboutTimer);
      aboutTimer = setTimeout(() => ScrollTrigger.refresh(), 600);
    }
  }
  if (aboutToggle) {
    aboutToggle.addEventListener('click', () => setAbout(aboutToggle.getAttribute('aria-expanded') !== 'true'));
    if (location.hash === '#' + about.id) setAbout(true);
  }

  /* ---------- Anker-Links ---------- */
  document.addEventListener('click', (e) => {
    const link = e.target.closest('a[href^="#"]');
    if (!link) return;
    const hash = link.getAttribute('href');
    if (hash === '#') { e.preventDefault(); return; } // Platzhalter-Links der Projekte
    const target = document.querySelector(hash);
    if (!target) return;
    e.preventDefault();
    closeMenu();
    const isAbout = target.hasAttribute('data-about');
    if (isAbout) {
      // sofort ganz aufklappen, damit das Scrollziel schon stimmt
      about.classList.add('is-instant');
      setAbout(true);
      void about.offsetHeight;
      if (lenis) lenis.resize();
      setTimeout(() => about.classList.remove('is-instant'), 50);
    }
    const focusTarget = () => {
      if (isAbout && aboutToggle) { aboutToggle.focus({ preventScroll: true }); return; }
      if (!target.hasAttribute('tabindex')) target.setAttribute('tabindex', '-1');
      target.focus({ preventScroll: true });
    };
    if (lenis) {
      lenis.scrollTo(target, { offset: 0, duration: 1.3, onComplete: focusTarget });
    } else {
      target.scrollIntoView({ behavior: reduceMQ.matches ? 'auto' : 'smooth' });
      focusTarget();
    }
  });

  /* ---------- Header: dunkel hinterlegt nach dem Hero, beim Runterscrollen ausblenden ---------- */
  let lastY = window.scrollY;
  function onScroll(y) {
    header.classList.toggle('is-solid', y > 40);
    if (!menuOpen) {
      if (y > lastY + 2 && y > 240) header.classList.add('is-hidden');
      else if (y < lastY - 2 || y < 240) header.classList.remove('is-hidden');
    }
    lastY = y;
  }
  if (lenis) lenis.on('scroll', ({ scroll }) => onScroll(scroll));
  else window.addEventListener('scroll', () => onScroll(window.scrollY), { passive: true });
  header.addEventListener('focusin', () => header.classList.remove('is-hidden'));
  onScroll(window.scrollY);

  /* ---------- Kontaktformular ---------- */
  const form = document.querySelector('[data-form]');
  if (form) {
    const status = form.querySelector('[data-form-status]');
    const messages = {
      'f-name': () => T.errName,
      'f-mail': (el) => el.validity.valueMissing
        ? T.errMailMissing
        : T.errMailInvalid,
      'f-msg': () => T.errMsg,
      'f-privacy': () => T.errPrivacy,
    };
    const fields = Object.keys(messages).map((id) => document.getElementById(id));
    const check = (el) => {
      if (el.type !== 'checkbox' && el.value.trim() === '' && el.value !== '') el.value = '';
      const valid = el.checkValidity();
      el.setAttribute('aria-invalid', String(!valid));
      form.querySelector(`[data-error-for="${el.id}"]`).textContent = valid ? '' : messages[el.id](el);
      return valid;
    };
    fields.forEach((el) => {
      el.addEventListener('blur', () => { if (el.dataset.touched) check(el); });
      el.addEventListener('input', () => {
        el.dataset.touched = '1';
        if (el.getAttribute('aria-invalid') === 'true') check(el);
      });
      el.addEventListener('change', () => { el.dataset.touched = '1'; if (el.type === 'checkbox') check(el); });
    });
    const submitBtn = form.querySelector('[type="submit"]');
    const submitLabel = submitBtn.textContent;
    const setStatus = (text, kind) => {
      status.textContent = text;
      status.classList.toggle('is-success', kind === 'success');
      status.classList.toggle('is-error', kind === 'error');
    };

    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      setStatus('');
      const results = fields.map(check);
      const firstInvalid = fields[results.indexOf(false)];
      if (firstInvalid) { firstInvalid.focus(); return; }

      // Noch keine Formspree-ID eingetragen: nichts senden, ehrlich Bescheid geben
      const endpoint = form.getAttribute('action') || '';
      if (!/^https:\/\/formspree\.io\/f\/[A-Za-z0-9]+$/.test(endpoint) || endpoint.includes('DEINE-FORM-ID')) {
        setStatus(T.demo, 'error');
        return;
      }

      submitBtn.disabled = true;
      submitBtn.textContent = T.sending;
      try {
        const res = await fetch(endpoint, { method: 'POST', body: new FormData(form), headers: { Accept: 'application/json' } });
        if (res.ok) {
          form.reset();
          fields.forEach((el) => { el.removeAttribute('aria-invalid'); delete el.dataset.touched; });
          setStatus(T.sent, 'success');
        } else {
          const data = await res.json().catch(() => ({}));
          const detail = Array.isArray(data.errors) ? data.errors.map((x) => x.message).filter(Boolean).join(' ') : '';
          setStatus(detail ? `${T.failed} (${detail})` : T.failed, 'error');
        }
      } catch (err) {
        setStatus(T.failed, 'error');
      } finally {
        submitBtn.disabled = false;
        submitBtn.textContent = submitLabel;
      }
    });
  }

  /* ---------- Hero: Code wird Website ---------- */
  const SCENES_DE = [
    {
      key: 'cafe',
      domain: 'ihr-cafe.de',
      theme: { bg: '#FBF7F2', ink: '#2A1C12', accent: '#A8703F' },
      logo: 'Ihr Café', nav: ['Karte', 'Über uns', 'Kontakt'], navCta: 'Reservieren',
      title: 'Frisch geröstet.', text: 'Jeden Morgen für Sie da.', btn: 'Tisch reservieren',
      img: 'assets/img/hero/cafe.jpg', pos: '50% 55%',
      features: ['Frühstück', 'Hausgemachter Kuchen', 'Kaffee to go'],
    },
    {
      key: 'praxis',
      domain: 'ihre-praxis.de',
      theme: { bg: '#FFFFFF', ink: '#0F2E2B', accent: '#2C8C80' },
      logo: 'Ihre Praxis', nav: ['Leistungen', 'Team', 'Kontakt'], navCta: 'Termin',
      title: 'Termine einfach online.', text: 'Freie Termine sofort sehen.', btn: 'Termin buchen',
      img: 'assets/img/hero/praxis.jpg', pos: '60% 40%',
      features: ['Allgemeinmedizin', 'Vorsorge', 'Online-Termine'],
    },
    {
      key: 'handwerk',
      domain: 'ihr-handwerk.de',
      theme: { bg: '#FAF8F4', ink: '#1E2A1E', accent: '#5B7A45' },
      logo: 'Ihr Handwerk', nav: ['Leistungen', 'Projekte', 'Kontakt'], navCta: 'Anfrage',
      title: 'Gebaut, um zu bleiben.', text: 'Aus der Region, für Ihr Zuhause.', btn: 'Angebot anfragen',
      img: 'assets/img/hero/handwerk.jpg', pos: '50% 35%',
      features: ['Möbel nach Maß', 'Innenausbau', 'Reparaturen'],
    },
  ];
  const SCENES_EN = [
    {
      key: 'cafe',
      domain: 'your-cafe.com',
      theme: { bg: '#FBF7F2', ink: '#2A1C12', accent: '#A8703F' },
      logo: 'Your Café', nav: ['Menu', 'About', 'Contact'], navCta: 'Reserve',
      title: 'Freshly roasted.', text: 'Here for you every morning.', btn: 'Book a table',
      img: 'assets/img/hero/cafe.jpg', pos: '50% 55%',
      features: ['Breakfast', 'Homemade cakes', 'Coffee to go'],
    },
    {
      key: 'praxis',
      domain: 'your-practice.com',
      theme: { bg: '#FFFFFF', ink: '#0F2E2B', accent: '#2C8C80' },
      logo: 'Your Practice', nav: ['Services', 'Team', 'Contact'], navCta: 'Book',
      title: 'Appointments made easy.', text: 'See free slots instantly.', btn: 'Book appointment',
      img: 'assets/img/hero/praxis.jpg', pos: '60% 40%',
      features: ['General practice', 'Check-ups', 'Online booking'],
    },
    {
      key: 'handwerk',
      domain: 'your-workshop.com',
      theme: { bg: '#FAF8F4', ink: '#1E2A1E', accent: '#5B7A45' },
      logo: 'Your Workshop', nav: ['Services', 'Projects', 'Contact'], navCta: 'Enquire',
      title: 'Built to last.', text: 'Made locally, for your home.', btn: 'Request a quote',
      img: 'assets/img/hero/handwerk.jpg', pos: '50% 35%',
      features: ['Custom furniture', 'Interior fit-out', 'Repairs'],
    },
  ];
  const SCENES = (LANG === 'en' ? SCENES_EN : SCENES_DE).map((sc) => ({ ...sc, img: BASE + sc.img }));

  // Fotos vorladen, damit sie beim Umbau sofort da sind
  SCENES.forEach((sc) => { const im = new Image(); im.src = sc.img; });

  // Erster Durchlauf: nur 4 Zeilen, damit die Website schnell erscheint
  const shortCodeFor = (s) => [
    '<section class="hero">',
    `  <h1>${s.title}</h1>`,
    `  <a class="btn">${s.btn}</a>`,
    '</section>',
  ];
  const codeFor = (s) => [
    '<header>',
    `  <a class="logo">${s.logo}</a>`,
    '</header>',
    '<section class="hero">',
    `  <h1>${s.title}</h1>`,
    `  <p>${s.text}</p>`,
    `  <a class="btn">${s.btn}</a>`,
    '</section>',
  ];

  // Einfache Syntaxfarben für unser kleines HTML
  function tokenize(line) {
    const out = [];
    let i = 0;
    while (i < line.length) {
      const rest = line.slice(i);
      if (rest[0] === '<') {
        const tag = rest.match(/^<\/?[a-z0-9]+/i)[0];
        out.push(['tag', tag]);
        i += tag.length;
        while (i < line.length && line[i] !== '>') {
          const r = line.slice(i);
          let m;
          if ((m = r.match(/^\s+/))) out.push(['text', m[0]]);
          else if ((m = r.match(/^[a-z-]+(?==)/i))) out.push(['attr', m[0]]);
          else if ((m = r.match(/^=/))) out.push(['punct', m[0]]);
          else if ((m = r.match(/^"[^"]*"/))) out.push(['str', m[0]]);
          else { m = [r[0]]; out.push(['text', r[0]]); }
          i += m[0].length;
        }
        if (line[i] === '>') { out.push(['tag', '>']); i += 1; }
      } else {
        const txt = rest.match(/^[^<]+/)[0];
        out.push(['text', txt]);
        i += txt.length;
      }
    }
    return out;
  }

  function createCodeSite(root, hooks = {}) {
    const label = root.querySelector('[data-device-label]');
    const codeEl = root.querySelector('[data-code]');
    const site = root.querySelector('[data-site]');
    const scan = root.querySelector('[data-scan]');
    const caret = document.createElement('span');
    caret.className = 'caret';
    const timers = new Set();
    let running = false, visible = true, idx = 0, gen = 0, currentTl = null;

    const alive = (g) => running && g === gen;
    const wait = (ms) => new Promise((res) => {
      const t = setTimeout(() => { timers.delete(t); res(); }, ms);
      timers.add(t);
    });
    // wartet, solange der Hero nicht sichtbar oder der Tab im Hintergrund ist
    async function gate(g) { while (alive(g) && (!visible || document.hidden)) await wait(200); }
    async function hold(ms, g) {
      let left = ms;
      while (alive(g) && left > 0) { await gate(g); await wait(100); left -= 100; }
    }
    const play = (tl) => new Promise((res) => {
      currentTl = tl;
      tl.eventCallback('onComplete', res).eventCallback('onInterrupt', res);
    });

    if ('IntersectionObserver' in window) {
      new IntersectionObserver(([e]) => { visible = e.isIntersecting; }).observe(root);
    }

    function renderSite(s) {
      site.style.setProperty('--s-bg', s.theme.bg);
      site.style.setProperty('--s-ink', s.theme.ink);
      site.style.setProperty('--s-accent', s.theme.accent);
      site.innerHTML =
        `<div class="site__nav"><span class="site__logo">${s.logo}</span>${s.nav.map((n) => `<span class="site__link">${n}</span>`).join('')}<span class="site__navbtn">${s.navCta}</span></div>` +
        `<div class="site__hero"><img class="site__photo" src="${s.img}" alt="" style="object-position:${s.pos}">` +
        `<div class="site__copy"><p class="site__h">${s.title}</p><p class="site__p">${s.text}</p><span class="site__btn">${s.btn}</span></div></div>` +
        `<div class="site__features">${s.features.map((f) => `<span>${f}</span>`).join('')}</div>`;
    }

    async function typeCode(s, g, quick) {
      codeEl.textContent = '';
      if (hooks.onCode) hooks.onCode(s);
      for (const line of (quick ? shortCodeFor(s) : codeFor(s))) {
        const lineEl = document.createElement('span');
        lineEl.className = 'code__line';
        codeEl.appendChild(lineEl);
        lineEl.appendChild(caret);
        for (const [cls, txt] of tokenize(line)) {
          const span = document.createElement('span');
          span.className = 'tok-' + cls;
          lineEl.insertBefore(span, caret);
          // erster Durchlauf: zwei Zeichen pro Schritt, danach Zeichen für Zeichen
          const step = quick ? 2 : 1;
          for (let k = 0; k < txt.length; k += step) {
            await gate(g);
            if (!alive(g)) return;
            const chunk = txt.slice(k, k + step);
            span.textContent += chunk;
            await wait(chunk.trim() === '' ? (quick ? 8 : 14) : (quick ? 16 + Math.random() * 14 : 24 + Math.random() * 40));
          }
        }
        await wait(quick ? 50 : 140);
      }
    }

    function build(s) {
      renderSite(s);
      const parts = site.querySelectorAll('.site__nav, .site__h, .site__p, .site__btn, .site__features span');
      const photo = site.querySelector('.site__photo');
      // langsamer Zoom auf das Foto, während die Seite steht
      gsap.fromTo(photo, { scale: 1.18 }, { scale: 1, duration: 5.5, ease: 'power2.out', delay: 0.55 });
      return play(gsap.timeline()
        .set(scan, { opacity: 1, yPercent: -100 }, 0)
        .to(scan, { yPercent: 300, duration: 0.9, ease: 'power2.inOut' }, 0)
        .to(scan, { opacity: 0, duration: 0.25 }, 0.7)
        .to(codeEl, { opacity: 0, filter: 'blur(6px)', duration: 0.45, ease: 'power2.in' }, 0.3)
        .to(label, { opacity: 0, duration: 0.2 }, 0.3)
        .add(() => { label.textContent = s.domain; caret.remove(); if (hooks.onSite) hooks.onSite(s); }, 0.5)
        .to(label, { opacity: 1, duration: 0.3 }, 0.5)
        .set(site, { autoAlpha: 1, y: 0 }, 0.55)
        .fromTo(site, { clipPath: 'inset(0% 0% 100% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 0.75, ease: 'power3.inOut' }, 0.55)
        .from(parts, { y: 16, opacity: 0, duration: 0.6, stagger: 0.06, ease: 'power3.out' }, 0.85));
    }

    function teardown() {
      return play(gsap.timeline()
        .to(site, { autoAlpha: 0, y: -14, duration: 0.5, ease: 'power2.in' }, 0)
        .to(label, { opacity: 0, duration: 0.2 }, 0)
        .add(() => {
          label.textContent = 'index.html';
          codeEl.textContent = '';
          gsap.set(codeEl, { opacity: 1, filter: 'none' });
        }, 0.5)
        .to(label, { opacity: 1, duration: 0.3 }, 0.5));
    }

    async function run(g, delay) {
      await wait(delay);
      let first = true;
      while (alive(g)) {
        const s = SCENES[idx];
        await typeCode(s, g, first); if (!alive(g)) return;
        await hold(first ? 300 : 700, g); if (!alive(g)) return;
        first = false;
        await build(s); if (!alive(g)) return;
        await hold(3800, g); if (!alive(g)) return;
        await teardown(); if (!alive(g)) return;
        await hold(400, g);
        idx = (idx + 1) % SCENES.length;
      }
    }

    function stop() {
      running = false;
      gen += 1;
      timers.forEach(clearTimeout);
      timers.clear();
      if (currentTl) currentTl.kill();
      caret.remove();
    }

    function start(delay = 0) {
      stop();
      running = true;
      const g = gen;
      idx = 0;
      site.classList.remove('is-static');
      codeEl.textContent = '';
      label.textContent = 'index.html';
      gsap.set(codeEl, { opacity: 1, filter: 'none' });
      gsap.set(site, { autoAlpha: 0, y: 0, clipPath: 'none' });
      run(g, delay);
    }

    // Ruhige Fassung: fertige Website ohne Animation
    function showStatic(i = 0) {
      stop();
      const s = SCENES[i];
      if (window.gsap) gsap.set([site, codeEl, label], { clearProps: 'all' });
      codeEl.textContent = '';
      label.textContent = s.domain;
      renderSite(s);
      site.classList.add('is-static');
    }

    return { start, stop, showStatic };
  }

  /* ---------- Hero: Hintergrund-Clips ---------- */
  function createHeroMedia(root) {
    const vids = {};
    root.querySelectorAll('[data-clip]').forEach((v) => { vids[v.dataset.clip] = v; });
    const saveData = !!(navigator.connection && navigator.connection.saveData);
    let current = null, inView = true, enabled = false;

    const playV = (v) => {
      if (!v || !enabled || !inView || document.hidden) return;
      const p = v.play();
      if (p && p.catch) p.catch(() => {});
    };
    function prepare(key) {
      const v = vids[key];
      if (v && enabled && v.preload !== 'auto') { v.preload = 'auto'; v.load(); }
    }
    function show(key) {
      const v = vids[key];
      if (!v || v === current) return;
      // play() lädt selbst nach, ein zusätzliches load() würde den Abruf nur abbrechen
      if (v.preload !== 'auto') v.preload = 'auto';
      try { if (v.currentTime > 0) v.currentTime = 0; } catch (e) { /* noch nicht geladen */ }
      v.classList.add('is-active');
      playV(v);
      const old = current;
      current = v;
      if (old) {
        old.classList.remove('is-active');
        setTimeout(() => { if (old !== current) old.pause(); }, 1500);
      }
    }
    // Ruhige Fassung: nur Standbild
    function showStill(key) {
      Object.values(vids).forEach((v) => { v.pause(); v.classList.toggle('is-active', v === vids[key]); });
      current = vids[key];
    }
    function enable(on) {
      enabled = on && !saveData;
      if (!enabled) Object.values(vids).forEach((v) => v.pause());
    }

    if ('IntersectionObserver' in window) {
      new IntersectionObserver(([e]) => {
        inView = e.isIntersecting;
        if (!current) return;
        if (inView) playV(current); else current.pause();
      }).observe(root);
    }
    document.addEventListener('visibilitychange', () => {
      if (!current) return;
      if (document.hidden) current.pause(); else playV(current);
    });
    return { show, prepare, showStill, enable };
  }

  const mediaEl = document.querySelector('[data-hero-media]');
  const heroMedia = mediaEl ? createHeroMedia(mediaEl) : null;

  /* ---- Willkommen: Nebel-Video (läuft nur sichtbar und ohne „Bewegung reduzieren“) ---- */
  const welcome = document.querySelector('[data-welcome]');
  const welcomeVideo = welcome && welcome.querySelector('[data-welcome-video]');
  if (welcomeVideo) {
    let welcomeVisible = true;
    const syncWelcome = () => {
      if (reduceMQ.matches || !welcomeVisible || document.hidden) { welcomeVideo.pause(); return; }
      if (welcomeVideo.preload !== 'auto') { welcomeVideo.preload = 'auto'; welcomeVideo.load(); }
      const p = welcomeVideo.play();
      if (p) p.catch(() => {});
    };
    welcomeVideo.addEventListener('playing', () => welcome.classList.add('is-playing'), { once: true });
    new IntersectionObserver(([e]) => { welcomeVisible = e.isIntersecting; syncWelcome(); }).observe(welcome);
    document.addEventListener('visibilitychange', syncWelcome);
    reduceMQ.addEventListener('change', syncWelcome);
    createFogTitle(welcome, welcomeVideo);
  }

  /* Schriftzug im Nebel: die echte Schrift bleibt stehen (scharf wie normaler Text). Darüber liegt eine
     kleine Leinwand, die genau den Videoausschnitt hinter der Schrift malt, deckend nur dort, wo das Video
     hell ist (= dichter Nebel). So zieht der Nebel über die Schrift.
     Bewusst keine CSS-Maske mit wechselndem Bild: Safari lädt jedes neue Maskenbild verzögert,
     dazwischen verschwindet die Schrift kurz (Blinken am iPhone). Die Leinwand wird direkt bemalt. */
  function createFogTitle(scene, video) {
    const title = scene.querySelector('[data-welcome-title]');
    if (!title) return;
    // Helligkeit des Videos (0..1): ab FOG_LO beginnt der Nebel die Schrift zu verdecken, ab FOG_HI voll.
    // Werte gibt tools/willkommen-video.py aus (NEBEL_JS).
    const FOG_LO = 0.075, FOG_HI = 0.123, FOG_MAX = 0.85;
    const CELL = 3;        // 1 Leinwand-Pixel = 3 CSS-Pixel; Nebel ist weich, der Browser skaliert glatt hoch
    const EDGE = 3;        // weicher Rand (in Leinwand-Pixeln), damit kein Rechteck zu sehen ist
    const RAMP = 1200;     // Nebel kommt weich, nicht schlagartig, wenn das Video startet
    const fog = document.createElement('canvas');
    const ctx = fog.getContext && fog.getContext('2d', { willReadFrequently: true });
    if (!ctx) return;
    fog.className = 'welcome__fog';
    fog.setAttribute('aria-hidden', 'true');
    title.after(fog);
    let geo = null;
    let alpha = null;
    let edge = null;
    let running = false;
    let ramp0 = 0;

    const smooth = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

    // Welcher Ausschnitt des Videos liegt hinter der Schrift? (object-fit: cover, mittig)
    const measure = () => {
      if (!video.videoWidth) return;
      const host = title.parentElement.getBoundingClientRect();
      const r = title.getBoundingClientRect();
      if (!r.width || !host.width) return;
      const x = r.left - host.left, y = r.top - host.top;
      const vw = video.videoWidth, vh = video.videoHeight;
      const s = Math.max(host.width / vw, host.height / vh);
      const ox = (host.width - vw * s) / 2, oy = (host.height - vh * s) / 2;
      const pw = Math.max(8, Math.round(r.width / CELL)), ph = Math.max(8, Math.round(r.height / CELL));
      fog.width = pw; fog.height = ph;
      Object.assign(fog.style, { left: `${x}px`, top: `${y}px`, width: `${r.width}px`, height: `${r.height}px` });
      geo = { sx: (x - ox) / s, sy: (y - oy) / s, sw: r.width / s, sh: r.height / s };
      alpha = null;
      edge = new Float32Array(pw * ph);
      for (let j = 0; j < ph; j++) {
        for (let i = 0; i < pw; i++) {
          edge[j * pw + i] = smooth(0, EDGE, Math.min(i, pw - 1 - i)) * smooth(0, EDGE, Math.min(j, ph - 1 - j));
        }
      }
    };

    // Videoausschnitt malen, dann jeden Pixel so deckend machen, wie dort Nebel ist
    const draw = () => {
      if (!geo || video.readyState < 2) return;
      const pw = fog.width, ph = fog.height;
      ctx.clearRect(0, 0, pw, ph);
      ctx.drawImage(video, geo.sx, geo.sy, geo.sw, geo.sh, 0, 0, pw, ph);
      const img = ctx.getImageData(0, 0, pw, ph);
      const d = img.data;
      const first = !alpha;
      if (first) alpha = new Float32Array(pw * ph);
      const k = smooth(0, RAMP, performance.now() - ramp0);
      for (let i = 0; i < pw * ph; i++) {
        const l = (d[i * 4] * 0.2126 + d[i * 4 + 1] * 0.7152 + d[i * 4 + 2] * 0.0722) / 255;
        const a = FOG_MAX * smooth(FOG_LO, FOG_HI, l);
        alpha[i] = first ? a : alpha[i] * 0.6 + a * 0.4;   // ruhiger, kein Flackern
        d[i * 4 + 3] = alpha[i] * k * edge[i] * 255;
      }
      ctx.putImageData(img, 0, 0);
    };

    const loop = () => {
      if (!running) return;
      draw();
      if (video.requestVideoFrameCallback) video.requestVideoFrameCallback(loop);
      else requestAnimationFrame(loop);
    };
    const start = () => {
      if (running) return;
      if (!geo) measure();
      if (!geo) return;
      running = true;
      if (!ramp0) ramp0 = performance.now();
      loop();
    };
    video.addEventListener('playing', start);
    video.addEventListener('pause', () => { running = false; });
    let resizeTimer;
    new ResizeObserver(() => {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(() => { measure(); draw(); }, 120);
    }).observe(scene);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { if (geo) { measure(); draw(); } });
  }

  const deviceEl = document.querySelector('[data-device]');
  const codeSite = deviceEl ? createCodeSite(deviceEl, {
    // Während getippt wird: Laptop-Clip, nächster Clip lädt schon vor
    onCode: (s) => { if (heroMedia) { heroMedia.show('code'); heroMedia.prepare(s.key); } },
    // Sobald die Website steht: passender Clip
    onSite: (s) => { if (heroMedia) heroMedia.show(s.key); },
  }) : null;

  /* =========================================================
     Animationen (nur wenn GSAP da ist und Bewegung erlaubt)
     ========================================================= */
  if (!hasGsap) {
    root.classList.remove('intro');
    codeSite && codeSite.showStatic(0);
    heroMedia && heroMedia.showStill('cafe');
    document.querySelectorAll('.card').forEach((c) => c.classList.add('is-in'));
    return;
  }

  const mm = gsap.matchMedia();

  mm.add('(prefers-reduced-motion: reduce)', () => {
    document.querySelectorAll('.card').forEach((c) => c.classList.add('is-in'));
    codeSite && codeSite.showStatic(0);
    heroMedia && heroMedia.showStill('cafe');
  });

  mm.add('(prefers-reduced-motion: no-preference)', () => {
    const cleanups = [];

    /* ---- Hero: Eröffnung ---- */
    const lines = hero.querySelectorAll('.line__inner');
    const actions = hero.querySelector('[data-hero-actions]');
    const visual = hero.querySelector('[data-hero-visual]');
    const glow = hero.querySelector('.hero__glow');
    const content = hero.querySelector('.hero__content');
    const kicker = hero.querySelector('.hero__kicker');

    // Mit Willkommens-Szene davor startet der Hero erst, wenn man zu ihm scrollt
    const heroIntro = gsap.timeline({ paused: !!welcome, defaults: { ease: 'expo.out' } })
      .set([lines, actions.children, deviceEl, kicker].filter(Boolean), { visibility: 'visible' }, 0)
      .from(glow, { opacity: 0, scale: 0.75, duration: 2.6, ease: 'power2.out' }, 0)
      .from(kicker, { y: 14, autoAlpha: 0, duration: 1.2 }, 0.05)
      .from(lines, { yPercent: 115, duration: 1.4, stagger: 0.1 }, 0.15)
      .from(deviceEl, { y: 60, autoAlpha: 0, scale: 0.94, duration: 1.6 }, 0.35)
      .from(actions.children, { y: 24, autoAlpha: 0, duration: 1, stagger: 0.1 }, 0.8);
    cleanups.push(() => heroIntro.progress(1).kill());
    let heroStarted = false;
    const startHero = () => {
      if (heroStarted) return;
      heroStarted = true;
      heroIntro.play();
      if (heroMedia) gsap.from(mediaEl, { opacity: 0, duration: 2, ease: 'power2.out' });
      if (codeSite) codeSite.start(450);
    };

    /* ---- Willkommen: Nebel-Video, beim Scrollen steigen dunkle Wolken auf ---- */
    if (welcome) {
      const wBg = welcome.querySelector('[data-welcome-bg]');
      const wShade = welcome.querySelector('[data-welcome-shade]');
      const wClouds = welcome.querySelectorAll('[data-welcome-cloud]');

      // Eröffnung (aus dem Schwarz einblenden) läuft per CSS, damit sie nicht auf das Skript warten muss

      // Video bleibt zurück und wird dunkel, die Wolken ziehen schneller nach oben als die Seite
      const welcomeOut = gsap.timeline({
        scrollTrigger: { trigger: welcome, start: 'top top', end: 'bottom top', scrub: true, invalidateOnRefresh: true },
      })
        .to(wBg, { yPercent: 30, ease: 'none' }, 0)
        .fromTo(wShade, { opacity: 0 }, { opacity: 0.6, ease: 'power1.in', immediateRender: false }, 0);
      wClouds.forEach((c) => {
        welcomeOut.to(c, { y: () => -window.innerHeight * parseFloat(c.dataset.welcomeCloud), ease: 'none' }, 0);
      });

      // Hero-Bild wächst von oben aus dem Schwarz heraus, solange er hereinscrollt
      const heroFade = mediaEl && gsap.fromTo(mediaEl, { '--hero-fade': '55%' }, {
        '--hero-fade': '8%', ease: 'none',
        scrollTrigger: { trigger: hero, start: 'top bottom', end: 'top top', scrub: true },
      });

      ScrollTrigger.create({ trigger: hero, start: 'top 70%', once: true, onEnter: () => startHero() });
      cleanups.push(() => {
        welcomeOut.scrollTrigger && welcomeOut.scrollTrigger.kill();
        welcomeOut.kill();
        if (heroFade) { heroFade.scrollTrigger && heroFade.scrollTrigger.kill(); heroFade.kill(); mediaEl.style.removeProperty('--hero-fade'); }
        gsap.set([wBg, wShade, ...wClouds], { clearProps: 'all' });
      });
    }
    /* ---- Logo: J und H prallen zusammen, das & springt heraus ---- */
    const logo = document.querySelector('[data-logo]');
    if (logo) {
      const lj = logo.querySelector('.logo__j');
      const lh = logo.querySelector('.logo__h');
      const la = logo.querySelector('.logo__amp');
      const spark = logo.querySelector('.logo__spark');
      const half = () => la.offsetWidth / 2 + 1;
      const colors = ['#4F4FFF', '#8F7CFF', '#E9B8FF', '#ffffff'];
      const burst = () => {
        for (let k = 0; k < 9; k++) {
          const dot = document.createElement('i');
          dot.className = 'logo__dot';
          dot.style.background = colors[k % colors.length];
          logo.appendChild(dot);
          const ang = (Math.PI * 2 * k) / 9 + Math.random() * 0.5;
          const dist = 16 + Math.random() * 16;
          gsap.fromTo(dot, { x: 0, y: 0, scale: 1, opacity: 1 }, {
            x: Math.cos(ang) * dist, y: Math.sin(ang) * dist, scale: 0.2, opacity: 0,
            duration: 0.6 + Math.random() * 0.3, ease: 'power2.out', onComplete: () => dot.remove(),
          });
        }
      };

      gsap.set(la, { scale: 0, rotate: -140, autoAlpha: 0 });
      gsap.set(spark, { opacity: 0 });
      const logoTl = gsap.timeline({ delay: 0.25 })
        .fromTo(lj, { x: -70, autoAlpha: 0 }, { x: half, autoAlpha: 1, duration: 0.5, ease: 'power3.in' }, 0)
        .fromTo(lh, { x: 70, autoAlpha: 0 }, { x: () => -half(), autoAlpha: 1, duration: 0.5, ease: 'power3.in' }, 0)
        .addLabel('hit', 0.5)
        .fromTo(spark, { scale: 0.2, opacity: 1 }, { scale: 1.9, opacity: 0, duration: 0.55, ease: 'power2.out', immediateRender: false }, 'hit')
        .add(burst, 'hit')
        .to([lj, lh], { x: 0, duration: 0.8, ease: 'back.out(3)' }, 'hit')
        .to(la, { scale: 1, rotate: 0, autoAlpha: 1, duration: 0.9, ease: 'back.out(2.2)' }, 'hit');

      // kurze Wiederholung beim Überfahren mit der Maus
      let hoverTl = null;
      const replay = () => {
        if (logoTl.isActive() || (hoverTl && hoverTl.isActive())) return;
        const w = half() * 0.7;
        hoverTl = gsap.timeline()
          .to(lj, { x: w, duration: 0.16, ease: 'power2.in' }, 0)
          .to(lh, { x: -w, duration: 0.16, ease: 'power2.in' }, 0)
          .to(la, { scale: 0.3, rotate: -90, duration: 0.16, ease: 'power2.in' }, 0)
          .fromTo(spark, { scale: 0.2, opacity: 0.9 }, { scale: 1.5, opacity: 0, duration: 0.45, ease: 'power2.out' }, 0.16)
          .add(burst, 0.16)
          .to([lj, lh], { x: 0, duration: 0.6, ease: 'back.out(3)' }, 0.16)
          .to(la, { scale: 1, rotate: 0, duration: 0.7, ease: 'back.out(2.2)' }, 0.16);
      };
      const canHover = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
      if (canHover) logo.addEventListener('pointerenter', replay);
      cleanups.push(() => {
        logoTl.kill();
        if (hoverTl) hoverTl.kill();
        logo.removeEventListener('pointerenter', replay);
        gsap.set([lj, lh, la, spark], { clearProps: 'all' });
      });
    }

    root.classList.remove('intro');

    if (heroMedia) {
      heroMedia.enable(true);
      cleanups.push(() => { heroMedia.enable(false); heroMedia.showStill('cafe'); });
    }
    if (codeSite) cleanups.push(() => codeSite.showStatic(0));
    if (!welcome) startHero();

    // beim Rausscrollen
    gsap.timeline({ scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom top', scrub: true } })
      .to(visual, { yPercent: 14, scale: 0.94, opacity: 0.4, ease: 'none' }, 0)
      .to(mediaEl, { yPercent: 12, ease: 'none' }, 0)
      .to(content, { y: -70, opacity: 0.15, ease: 'none' }, 0);

    // heller Teil danach: kommt als etwas schmaleres Blatt und wächst auf volle Breite (nur transform, flüssig am Handy)
    const sheet = document.querySelector('.hero + .section--light');
    if (sheet) {
      gsap.fromTo(sheet, { scale: () => (window.innerWidth < 700 ? 0.93 : 0.9) }, {
        scale: 1, ease: 'none',
        scrollTrigger: { trigger: sheet, start: 'top bottom', end: 'top 15%', scrub: true, invalidateOnRefresh: true },
      });
    }

    /* ---- Hero: wechselndes Wort ---- */
    const rotator = hero.querySelector('[data-rotator]');
    if (rotator) {
      const words = [...rotator.querySelectorAll('.rotator__word')];
      gsap.set(words.slice(1), { yPercent: 105, autoAlpha: 0 });
      let i = 0;
      const next = () => {
        if (document.hidden) return;
        const cur = words[i];
        i = (i + 1) % words.length;
        const nxt = words[i];
        gsap.to(cur, { yPercent: -105, autoAlpha: 0, duration: 0.65, ease: 'power3.in' });
        gsap.fromTo(nxt, { yPercent: 105, autoAlpha: 0 }, { yPercent: 0, autoAlpha: 1, duration: 0.85, ease: 'power3.out', delay: 0.4 });
      };
      let timer;
      const start = setTimeout(() => { timer = setInterval(next, 2600); }, 1800);
      cleanups.push(() => {
        clearTimeout(start); clearInterval(timer);
        gsap.set(words, { clearProps: 'all' });
      });
    }

    /* ---- Arbeitsweise: Karten ---- */
    gsap.utils.toArray('.card').forEach((card) => {
      ScrollTrigger.create({ trigger: card, start: 'top 82%', once: true, onEnter: () => card.classList.add('is-in') });
    });

    /* ---- Verbindung: die "&"-Szene ---- */
    const stage = document.querySelector('[data-bridge-stage]');
    const list = document.querySelector('[data-bridge-pairs]');
    if (stage && list) {
      const pairs = [...list.children].map((li) => {
        const s = li.querySelectorAll('span');
        return [s[0].textContent, s[2].textContent];
      });
      const n = pairs.length;
      const slot = document.createElement('div');
      slot.className = 'slot';
      slot.setAttribute('aria-hidden', 'true');
      const leftItems = pairs.map((p) => `<span class="slot__item">${p[0]}</span>`).join('');
      const rightItems = pairs.slice().reverse().map((p) => `<span class="slot__item">${p[1]}</span>`).join('');
      slot.innerHTML =
        `<div class="slot__col slot__col--left"><div class="slot__track">${leftItems}</div></div>` +
        `<img class="slot__amp" src="${BASE}assets/img/amp-grad.svg" alt="">` +
        `<div class="slot__col slot__col--right"><div class="slot__track">${rightItems}</div></div>`;
      list.classList.add('sr-only');
      list.after(slot);
      stage.classList.add('bridge__stage--live');

      const [leftTrack, rightTrack] = slot.querySelectorAll('.slot__track');
      const amp = slot.querySelector('.slot__amp');
      const step = 100 / n;
      const steps = n - 1;
      const base = () => parseFloat(getComputedStyle(slot).getPropertyValue('--slot-base')) || 0;

      const tl = gsap.timeline({
        defaults: { ease: 'none' },
        scrollTrigger: {
          trigger: stage,
          start: 'top top',
          end: () => '+=' + Math.round(steps * window.innerHeight * 0.55),
          pin: true,
          scrub: 0.7,
          snap: { snapTo: 1 / steps, duration: { min: 0.25, max: 0.7 }, delay: 0.05, ease: 'power2.inOut' },
          invalidateOnRefresh: true,
        },
      });
      tl.fromTo(leftTrack, { yPercent: () => base() * step }, { yPercent: () => base() * step - steps * step, duration: steps }, 0)
        .fromTo(rightTrack, { yPercent: () => base() * step - steps * step }, { yPercent: () => base() * step, duration: steps }, 0);
      for (let k = 0; k < steps; k++) {
        tl.to(amp, { rotate: -16, scale: 0.8, duration: 0.5, ease: 'power1.in' }, k)
          .to(amp, { rotate: 0, scale: 1, duration: 0.5, ease: 'power1.out' }, k + 0.5);
      }
      cleanups.push(() => {
        slot.remove();
        list.classList.remove('sr-only');
        stage.classList.remove('bridge__stage--live');
      });
    }

    /* ---- Arbeiten: Bilder zoomen beim Reinscrollen heraus ---- */
    document.querySelectorAll('[data-parallax-media]').forEach((media) => {
      const inner = media.firstElementChild;
      gsap.fromTo(inner, { scale: 1.18 }, {
        scale: 1, ease: 'none',
        scrollTrigger: { trigger: media, start: 'top bottom', end: 'top 25%', scrub: true },
      });
    });

    return () => cleanups.forEach((fn) => fn());
  });

  /* Mittlere Kartenspalte gleitet leicht gegenläufig (nur breite Bildschirme) */
  mm.add('(min-width: 961px) and (prefers-reduced-motion: no-preference)', () => {
    const mid = gsap.utils.toArray('.card:nth-child(3n + 2)');
    gsap.fromTo(mid, { y: 70 }, {
      y: -70, ease: 'none',
      scrollTrigger: { trigger: '.cards', start: 'top bottom', end: 'bottom top', scrub: true },
    });
  });

  /* Editor-Fenster kippt leicht mit der Maus */
  mm.add('(min-width: 961px) and (hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)', () => {
    const tilt = hero.querySelector('[data-device-tilt]');
    if (!tilt) return;
    gsap.set(tilt, { rotationY: -13, rotationX: 5 });
    const ry = gsap.quickTo(tilt, 'rotationY', { duration: 0.9, ease: 'power3.out' });
    const rx = gsap.quickTo(tilt, 'rotationX', { duration: 0.9, ease: 'power3.out' });
    const move = (e) => {
      const r = hero.getBoundingClientRect();
      ry(-13 + ((e.clientX - r.left) / r.width - 0.5) * 12);
      rx(5 - ((e.clientY - r.top) / r.height - 0.5) * 9);
    };
    const reset = () => { ry(-13); rx(5); };
    hero.addEventListener('pointermove', move);
    hero.addEventListener('pointerleave', reset);
    return () => {
      hero.removeEventListener('pointermove', move);
      hero.removeEventListener('pointerleave', reset);
      gsap.set(tilt, { clearProps: 'transform' });
    };
  });

  /* Magnetische Buttons (nur mit Maus) */
  mm.add('(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)', () => {
    const offs = [];
    document.querySelectorAll('[data-magnetic]').forEach((btn) => {
      const xTo = gsap.quickTo(btn, 'x', { duration: 0.45, ease: 'power3.out' });
      const yTo = gsap.quickTo(btn, 'y', { duration: 0.45, ease: 'power3.out' });
      const move = (e) => {
        const r = btn.getBoundingClientRect();
        xTo((e.clientX - (r.left + r.width / 2)) * 0.22);
        yTo((e.clientY - (r.top + r.height / 2)) * 0.32);
      };
      const reset = () => gsap.to(btn, { x: 0, y: 0, duration: 0.8, ease: 'elastic.out(1, 0.45)' });
      btn.addEventListener('pointermove', move);
      btn.addEventListener('pointerleave', reset);
      offs.push(() => {
        btn.removeEventListener('pointermove', move);
        btn.removeEventListener('pointerleave', reset);
        gsap.set(btn, { x: 0, y: 0 });
      });
    });
    return () => offs.forEach((off) => off());
  });

  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(() => ScrollTrigger.refresh());
  }
})();
