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
      compare: '% Kundenwunsch',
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
      compare: '% customer request',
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

  /* ---------- Arbeitsweise: Kundenwunsch und fertige Website vergleichen ---------- */
  const compare = createCompare(document.querySelector('[data-ba]'));
  if (compare) fitBubbles(compare.el.querySelector('[data-chat]'));

  function createCompare(el) {
    if (!el) return null;
    const range = el.querySelector('[data-ba-range]');
    let p = parseFloat(getComputedStyle(el).getPropertyValue('--p')) || 56;   // Startwert steht in style.css (PC / Handy)
    let drag = null;

    function set(v) {
      p = Math.min(100, Math.max(0, v));
      el.style.setProperty('--p', p.toFixed(2));
      range.value = Math.round(p);
      range.setAttribute('aria-valuetext', T.compare.replace('%', Math.round(p) + ' %'));
    }
    const at = (x) => { const r = el.getBoundingClientRect(); return ((x - r.left) / r.width) * 100; };

    range.addEventListener('input', () => set(+range.value));
    el.addEventListener('pointerdown', (e) => {
      if (e.button !== 0) return;
      // Maus: Regler springt zum Zeiger. Finger: Regler folgt nur der Bewegung, damit er beim Scrollen nicht springt.
      const mouse = e.pointerType === 'mouse';
      if (mouse) set(at(e.clientX));
      drag = { id: e.pointerId, x: e.clientX, p, moved: mouse };
      el.setPointerCapture(e.pointerId);
    });
    el.addEventListener('pointermove', (e) => {
      if (!drag || e.pointerId !== drag.id) return;
      const dx = e.clientX - drag.x;
      if (!drag.moved) {
        if (Math.abs(dx) < 4) return;
        drag.moved = true;
        drag.p = p;
      }
      set(drag.p + (dx / el.clientWidth) * 100);
    });
    el.addEventListener('pointerup', (e) => {
      if (drag && !drag.moved) set(at(e.clientX));   // kurzes Antippen
      drag = null;
    });
    el.addEventListener('pointercancel', () => { drag = null; });
    set(p);
    return { el };
  }

  /* Sprechblasen genau so breit wie ihre längste Zeile, sonst bleibt bei zwei Zeilen rechts eine Lücke */
  function fitBubbles(chat) {
    const items = [...chat.querySelectorAll('li')];
    const fit = () => {
      items.forEach((li) => { li.style.width = ''; });
      const widths = items.map((li) => {
        const range = document.createRange();
        range.selectNodeContents(li.firstChild);
        const lines = [...range.getClientRects()];
        const scale = li.getBoundingClientRect().width / li.offsetWidth || 1;   // beim Tippen sind sie leicht verkleinert
        const css = getComputedStyle(li);
        const text = Math.max(...lines.map((r) => r.right)) - Math.min(...lines.map((r) => r.left));
        return Math.ceil(text / scale + parseFloat(css.paddingLeft) + parseFloat(css.paddingRight)) + 1;
      });
      items.forEach((li, i) => { li.style.width = widths[i] + 'px'; });
    };
    new ResizeObserver(fit).observe(chat);
    document.fonts.ready.then(fit);
  }

  /* Chat im Regler: die ersten Nachrichten stehen schon da, die letzte wird getippt und abgeschickt (rund 3 Sekunden) */
  function createTyping(chat) {
    const field = chat.querySelector('[data-chat-text]');
    const items = [...chat.querySelectorAll('li:not(.chat__in)')];
    const last = items.pop();
    const reply = chat.querySelector('.chat__in');
    const dots = document.createElement('span');
    dots.className = 'chat__dots';
    dots.innerHTML = '<i></i><i></i><i></i>';
    let timer = 0;

    const write = (text) => { field.textContent = text; chat.classList.toggle('has-text', !!text); };
    const finish = () => {
      clearTimeout(timer);
      queue.length = 0;
      write('');
      dots.remove();
      chat.classList.remove('is-typing', 'is-sending');
    };
    const text = last.textContent;
    const queue = [...text].map((ch, i) => [/[.,]/.test(text[i - 1]) ? 110 : 12 + Math.random() * 20, () => write(text.slice(0, i + 1))]);
    queue.push(
      [160, () => chat.classList.add('is-sending')],
      [110, () => { chat.classList.remove('is-sending'); write(''); last.classList.add('is-sent'); }],
      [220, () => { reply.append(dots); reply.classList.add('is-sent'); }],   // kurze Antwort von uns: erst drei Punkte, dann der Satz
      [600, finish],
    );
    items.forEach((li) => li.classList.add('is-sent'));
    chat.classList.add('is-typing');

    const play = () => {
      const next = queue.shift();
      if (next) timer = setTimeout(() => { next[1](); play(); }, next[0]);
    };
    return { play, finish };
  }

  /* ---------- Logo: das H rennt auf den Betrachter zu, das & holt es mit einem Seil zurück ----------
     Das H ist ein weicher 3D-Körper wie aus Gummi: zwei biegsame Röhren (oben Arme, unten Beine) und der Querbalken.
     Jede Röhre ist eine dicke runde SVG-Linie, mehrfach übereinander von grau nach weiß, das ergibt die Rundung. In Ruhe steht immer das normale H aus dem HTML da. */
  function createLogoScene(logo) {
    const [lj, la, lh] = ['j', 'amp', 'h'].map((n) => logo.querySelector('.logo__' + n));
    const NS = 'http://www.w3.org/2000/svg';
    const RAD = Math.PI / 180;
    const mix = (a, b, t) => a + (b - a) * t;
    // Maße des H aus DM Sans Bold, in em, Nullpunkt = Mitte des Buchstabens
    const H = { mx: 0.3572, my: 0.35, out: 0.2881, inn: 0.1531, top: -0.35, barTop: -0.0621, barBot: 0.0473, foot: 0.35 };
    const LAYERS = 11;
    const TAIL = [0.872, 0.432];   // Ende des &, in em ab linker Kante / Grundlinie
    const soft = (v) => { const t = Math.min(1, Math.max(0, v)); return t * t * (3 - 2 * t); };
    let tl = null;
    let clear = null;

    function play() {
      if (tl) return;
      const fs = parseFloat(getComputedStyle(logo).fontSize);
      // auf Bruchteile genau messen, sonst springt das H beim Wechsel; die Grundlinie zeigt ein leeres Element an
      const probe = lh.appendChild(document.createElement('i'));
      probe.style.display = 'inline-block';
      const [box0, boxA, boxH, boxP] = [logo, la, lh, probe].map((el) => el.getBoundingClientRect());
      probe.remove();
      const base = boxP.bottom - box0.top;
      const home = { x: boxH.left - box0.left + H.mx * fs, y: base - H.my * fs };
      const amp = { x: boxA.left - box0.left, ox: boxA.left - box0.left + boxA.width * 0.4, oy: boxA.top - box0.top + boxA.height * 0.8 };
      // Seite schon gescrollt: Kopfzeile ist schmal und darunter kann es weiß sein, also im Balken bleiben
      const small = header.classList.contains('is-solid');
      const far = small ? { x: 5.2, y: 0.1, s: 2.1 } : { x: 7, y: 3.5, s: 5.2 };

      const svg = document.createElementNS(NS, 'svg');
      svg.setAttribute('class', 'logo__stage');
      svg.setAttribute('aria-hidden', 'true');
      svg.style.width = Math.min(15 * fs, window.innerWidth - box0.left) + 'px';
      svg.style.height = 9 * fs + 'px';
      svg.innerHTML = '<defs><linearGradient id="seil" gradientUnits="userSpaceOnUse"><stop stop-color="#E9B8FF"/><stop offset=".55" stop-color="#8F7CFF"/></linearGradient></defs>' +
        '<g><path class="logo__rope"/><path class="logo__twist"/><path class="logo__loop"/></g><g></g><path class="logo__loop"/>';
      const [ropeG, bodyG] = svg.querySelectorAll('g');
      const grad = svg.querySelector('linearGradient');
      const [ropeEl, twistEl, backEl] = ropeG.children;
      const frontEl = svg.lastElementChild;
      const dir = [0.57, -0.82];   // Licht von rechts oben
      const layers = Array.from({ length: LAYERS }, (_, i) => {
        const t = i / (LAYERS - 1), g = Math.round(mix(138, 255, Math.pow(t, 0.75)));
        const size = mix(1, 0.24, t), shift = (1 - size) * 0.3;
        return { size, shift, els: [0, 1].map(() => {
          const e = bodyG.appendChild(document.createElementNS(NS, 'path'));
          e.setAttribute('stroke', `rgb(${g},${g},${Math.min(255, g + 9)})`);
          return e;
        }) };
      });
      const flatEl = bodyG.appendChild(document.createElementNS(NS, 'path'));   // das kantige H aus der Schrift, zum Überblenden
      flatEl.setAttribute('class', 'logo__flat');
      logo.appendChild(svg);

      const st = {
        x: 0, y: 0, s: 1, yaw: 0, tilt: 0, pitch: 0, roll: 0, soft: 0,      // Lage des H, soft: 0 = Schrift, 1 = weicher Körper
        run: 0, phase: 0, kick: 0, bow: 0, str: 1,                          // Laufen, Glieder wehen nach vorn, Querbalken biegt sich, Strecken
        fly: 0, drop: 0, tight: 0, rope: 0, sag: 0, wave: 0, wp: 0,         // Seil
        lean: 0, ampX: 0, jX: 0,                                            // & und J
      };

      function draw() {
        const yaw = (st.yaw + st.run * 7 * Math.sin(st.phase)) * RAD, roll = (st.roll + st.run * 4 * Math.cos(st.phase)) * RAD;
        const cy = Math.cos(yaw), sy = Math.sin(yaw);
        const ct = Math.cos(st.tilt * RAD), si = Math.sin(st.tilt * RAD);
        const cr = Math.cos(roll), sr = Math.sin(roll);
        const cp = Math.cos(st.pitch * RAD), sp = Math.sin(st.pitch * RAD);
        const cx = home.x + st.x * fs;
        const bob = st.run * Math.abs(Math.cos(st.phase)) * 0.09 * st.s;
        const yy = home.y + (st.y - bob) * fs;
        const world = ([x, y, z]) => {
          const dy = y - H.foot;   // vor- und zurücklehnen um die Füße
          const yb = H.foot + dy * cp - z * sp, zb = dy * sp + z * cp;
          const x1 = x * cy + zb * sy, z1 = -x * sy + zb * cy;
          const y2 = yb * ct + z1 * si, z2 = -yb * si + z1 * ct;
          return [x1 * cr - y2 * sr, x1 * sr + y2 * cr, z2];
        };
        // Strecken und Stauchen in Laufrichtung
        const ml = Math.hypot(far.x, far.y), mx = far.x / ml, my = far.y / ml, thin = 1 / Math.sqrt(st.str);
        const screen = ([x, y, z]) => {
          const f = (3.4 / (3.4 - z)) * st.s * fs;
          const along = (x * mx + y * my) * (st.str - thin);
          return [cx + (x * thin + along * mx) * f, yy + (y * thin + along * my) * f];
        };

        // glatte Kurve durch die Mitten der Punkte, damit auch große Bögen keine Ecken haben
        const r1 = (v) => Math.round(v * 10) / 10;
        const str = (pts) => {
          const e = pts.length - 1;
          let out = `M${r1(pts[0][0])} ${r1(pts[0][1])}`;
          for (let i = 1; i < e; i++) {
            const a = pts[i], b = i === e - 1 ? pts[e] : [(a[0] + pts[i + 1][0]) / 2, (a[1] + pts[i + 1][1]) / 2];
            out += `Q${r1(a[0])} ${r1(a[1])} ${r1(b[0])} ${r1(b[1])}`;
          }
          return out;
        };
        const mid = (H.barTop + H.barBot) / 2, thick = H.out - H.inn, r = thick / 2;
        // Winkel steigen entlang der Röhre weich an, dadurch biegt sie sich im Bogen statt zu knicken
        const limb = (x, len, dir, ang) => {
          const n = 14, l = (len - r) / n, out = [];
          for (let i = 0, y = mid, z = 0; i <= n; i++) {
            out.push(screen(world([x, y, z])));
            const a = ang((i + 0.5) / n);
            y += dir * Math.cos(a) * l;
            z += Math.sin(a) * l;
          }
          return out;
        };
        const stems = [-1, 1].map((side) => {
          const x = side * (H.out + H.inn) / 2;
          const ph = st.phase + (side < 0 ? 0 : Math.PI);
          const swing = Math.sin(ph), lift = Math.pow(0.5 + 0.5 * Math.cos(ph), 1.3);
          const flap = st.kick * Math.sin(st.phase * 1.3 + side) * 13;
          const hip = st.run * (50 * swing + 6) + st.kick * 58 + flap;
          const knee = st.run * (62 * lift + 6) - st.kick * 24;
          const arm = st.run * (-14 - 12 * swing) + st.kick * 60 - flap;
          const up = limb(x, mid - H.top, -1, (t) => arm * soft((t - 0.05) / 0.95) * RAD);
          const down = limb(x, H.foot - mid, 1, (t) => (hip * soft((t - 0.02) / 0.5) - knee * soft((t - 0.34) / 0.5)) * RAD);
          return str(up.reverse().concat(down.slice(1)));
        }).join('');
        const bar = str([-1, -0.7, -0.4, -0.13, 0.13, 0.4, 0.7, 1].map((k) => {
          const b = soft(1 - Math.abs(k));
          return screen(world([k * (H.out + H.inn) / 2, mid + st.bow * 0.3 * b, -st.bow * b]));
        }));
        const w = st.s * fs * thin;
        layers.forEach(({ size, shift, els }) => {
          const move = `translate(${(dir[0] * shift * thick * w).toFixed(2)} ${(dir[1] * shift * thick * w).toFixed(2)})`;
          [[stems, thick], [bar, H.barBot - H.barTop]].forEach(([path, wide], k) => {
            els[k].setAttribute('d', path);
            els[k].setAttribute('stroke-width', (wide * w * size).toFixed(2));
            els[k].setAttribute('transform', move);
          });
        });
        flatEl.style.display = st.soft < 1 ? '' : 'none';
        if (st.soft < 1) {
          const o = H.out, i = H.inn;
          flatEl.setAttribute('d', 'M' + [[-o, H.top], [-i, H.top], [-i, H.barTop], [i, H.barTop], [i, H.top], [o, H.top], [o, H.foot], [i, H.foot], [i, H.barBot], [-i, H.barBot], [-i, H.foot], [-o, H.foot]]
            .map(([x, y]) => screen(world([x, y, 0])).map((q) => q.toFixed(2)).join(' ')).join('L') + 'Z');
          flatEl.style.opacity = 1 - st.soft;
        }

        // & lehnt sich, sein Ende wandert mit
        la.style.transform = `translateX(${st.ampX * fs}px) rotate(${st.lean}deg)`;
        lj.style.transform = `translateX(${st.jX * fs}px)`;
        ropeG.style.display = frontEl.style.display = st.rope > 0.01 ? '' : 'none';
        if (st.rope <= 0.01) return;
        const tx = amp.x + TAIL[0] * fs - amp.ox, ty = base - TAIL[1] * fs - amp.oy;
        const cl = Math.cos(st.lean * RAD), sl = Math.sin(st.lean * RAD);
        const A = [amp.ox + st.ampX * fs + tx * cl - ty * sl, amp.oy + tx * sl + ty * cl];

        // Schlinge: fliegt über das H, fällt herunter und zieht sich um den Querbalken zu
        const ly = mix(-0.62, -0.005, st.drop);
        const rx = mix(0.43, H.out + 0.025, st.tight), rz = mix(0.36, r + 0.03, st.tight), ex = mix(1, 0.35, st.tight);
        const pow = (v) => Math.sign(v) * Math.pow(Math.abs(v), ex);
        const slant = mix(0.75, 0.3, st.tight);   // hinten hochgezogen, dadurch sieht man die Schlinge als Ring
        const hub = world([0, ly, 0]);
        const arc = Math.sin(Math.PI * st.fly) * 0.5 * fs;
        const grow = mix(0.12, 1, st.fly);
        const c0 = screen(hub);
        const lc = [mix(A[0], c0[0], st.fly), mix(A[1], c0[1], st.fly) - arc];
        const ring = Array.from({ length: 45 }, (_, i) => {
          const a = (i / 44) * Math.PI * 2;
          const z = rz * pow(Math.sin(a));
          const q = screen(world([rx * pow(Math.cos(a)), ly + z * slant, z]));
          // vorn ist, was nach außen zum Betrachter zeigt
          const out = (v) => Math.sign(v) * Math.pow(Math.abs(v), 2 - ex);
          return { p: [lc[0] + (q[0] - c0[0]) * grow, lc[1] + (q[1] - c0[1]) * grow], front: out(Math.sin(a)) / rz * cy - out(Math.cos(a)) / rx * sy >= 0 };
        });
        const arcs = (front) => ring.slice(1).map((r, i) => ((r.front && ring[i].front) === front ? `M${ring[i].p[0].toFixed(1)} ${ring[i].p[1].toFixed(1)}L${r.p[0].toFixed(1)} ${r.p[1].toFixed(1)}` : '')).join('');
        const lw = fs * 0.05 * mix(1, st.s, st.fly) * st.rope;
        backEl.setAttribute('d', arcs(false));
        frontEl.setAttribute('d', arcs(true));
        backEl.setAttribute('stroke-width', lw);
        frontEl.setAttribute('stroke-width', lw);
        const B = ring.reduce((m, r) => (r.p[0] < m[0] ? r.p : m), ring[0].p);

        // Seil: vorn dicker als hinten, mit Schwung und Wellen
        const dx = B[0] - A[0], dy = B[1] - A[1], len = Math.hypot(dx, dy) || 1;
        const nx = -dy / len, ny = dx / len;
        const N = 28;
        const line = Array.from({ length: N + 1 }, (_, i) => {
          const t = i / N;
          const off = -4 * t * (1 - t) * st.sag * len + Math.sin(t * 9 - st.wp) * Math.sin(Math.PI * t) * st.wave * fs;
          return [A[0] + dx * t + nx * off, A[1] + dy * t + ny * off, mix(fs * 0.062, lw * 1.05, t) * 0.5 * st.rope];
        });
        const left = [], right = [];
        let twist = '', run = 0;
        line.forEach((p, i) => {
          const a = line[Math.max(0, i - 1)], b = line[Math.min(N, i + 1)];
          const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, ux = (b[0] - a[0]) / l, uy = (b[1] - a[1]) / l;
          left.push(`${(p[0] - uy * p[2]).toFixed(2)} ${(p[1] + ux * p[2]).toFixed(2)}`);
          right.unshift(`${(p[0] + uy * p[2]).toFixed(2)} ${(p[1] - ux * p[2]).toFixed(2)}`);
          if (!i) return;
          const q = line[i - 1], seg = Math.hypot(p[0] - q[0], p[1] - q[1]);
          for (let at = p[2] * 3.4 - run; at < seg; at += p[2] * 3.4) {   // Drehung des Seils als schräge Striche
            const k = at / seg, mx = mix(q[0], p[0], k), my = mix(q[1], p[1], k), h = p[2] * 0.95;
            twist += `M${(mx - uy * h - ux * h).toFixed(1)} ${(my + ux * h - uy * h).toFixed(1)}L${(mx + uy * h + ux * h).toFixed(1)} ${(my - ux * h + uy * h).toFixed(1)}`;
            run = at - seg;
          }
          run = run < 0 ? -run : run + seg;
        });
        ropeEl.setAttribute('d', 'M' + left.join('L') + 'L' + right.join('L') + 'Z');
        twistEl.setAttribute('d', twist);
        [['x1', A[0]], ['y1', A[1]], ['x2', B[0]], ['y2', B[1]]].forEach(([k, v]) => grad.setAttribute(k, v));
      }

      clear = () => {
        if (tl) tl.kill();
        tl = clear = null;
        svg.remove();
        lh.style.opacity = la.style.transform = la.style.transformOrigin = lj.style.transform = '';
      };
      la.style.transformOrigin = '40% 80%';
      draw();
      lh.style.opacity = 0;

      tl = gsap.timeline({ id: 'logo', defaults: { ease: 'none' }, onUpdate: draw, onComplete: () => clear() })
        // 1. Ausholen: das H duckt sich
        .to(st, { soft: 1, tilt: 13, yaw: -16, pitch: -9, x: -0.05, duration: 0.26, ease: 'power2.out' }, 0)
        // 2. Losrennen, auf den Betrachter zu
        .to(st, { yaw: 42, pitch: 7, duration: 0.3, ease: 'power2.inOut' }, 0.24)
        .to(st, { run: 1, duration: 0.14 }, 0.26)
        .to(st, { phase: Math.PI * 9.5, duration: 1.62 }, 0.26)
        .to(st, { phase: '+=5', duration: 0.6 }, 1.88)
        .to(st, { x: far.x, duration: 1.05, ease: 'power1.inOut' }, 0.28)
        .to(st, { y: far.y, s: far.s, duration: 1.05, ease: 'power2.in' }, 0.28)
        // 3. Das & holt aus und wirft
        .to(st, { lean: -20, duration: 0.3, ease: 'power2.out' }, 0.5)
        .to(st, { lean: 13, duration: 0.2, ease: 'power3.out' }, 0.82)
        .set(st, { rope: 1, sag: 0.12, wave: 0.26 }, 0.86)
        .to(st, { fly: 1, duration: 0.42, ease: 'power1.out' }, 0.86)
        .to(st, { wp: 14, duration: 1.1 }, 0.86)
        .to(st, { drop: 1, duration: 0.16, ease: 'power1.in' }, 1.28)
        .to(st, { tight: 1, duration: 0.12, ease: 'power2.out' }, 1.42)
        // 4. Seil spannt sich, das H strampelt auf der Stelle
        .to(st, { sag: 0, wave: 0.05, duration: 0.12, ease: 'power2.out' }, 1.42)
        .to(st, { lean: 5, ampX: 0.07, duration: 0.12, ease: 'power2.out' }, 1.44)
        .to(st, { x: '+=0.35', pitch: 15, bow: 0.07, duration: 0.2, ease: 'power2.out' }, 1.44)
        // 5. Ruck: zurück an seinen Platz
        .to(st, { lean: -24, ampX: -0.03, duration: 0.5, ease: 'power2.inOut' }, 1.82)
        .to(st, { run: 0, kick: 1, pitch: -14, bow: 0.12, duration: 0.2, ease: 'power2.out' }, 1.86)
        .to(st, { str: 1.28, duration: 0.3, ease: 'power2.in' }, 1.9)
        .to(st, { x: 0, y: 0, s: 1, duration: 0.52, ease: 'power2.in' }, 1.88)
        .to(st, { yaw: 0, tilt: 0, duration: 0.3, ease: 'power1.in' }, 2.1)
        // 6. Ankommen: Stoß, das H wird gestaucht, Arme und Beine schwingen durch, alles federt aus
        .to(st, { rope: 0, duration: 0.12 }, 2.4)
        .to(st, { x: -0.1, ampX: -0.07, jX: -0.06, lean: -7, str: 0.8, pitch: 0, bow: 0, duration: 0.08, ease: 'power2.out' }, 2.4)
        .to(st, { kick: -0.45, duration: 0.14, ease: 'power2.out' }, 2.38)
        .to(st, { kick: 0, duration: 0.55, ease: 'elastic.out(1, 0.5)' }, 2.52)
        .to(st, { x: 0, ampX: 0, jX: 0, lean: 0, str: 1, duration: 0.65, ease: 'elastic.out(1, 0.45)' }, 2.48)
        .to(st, { soft: 0, duration: 0.24, ease: 'power1.inOut' }, 2.84);
    }

    return { play, clear: () => clear && clear() };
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
    return;
  }

  const mm = gsap.matchMedia();

  mm.add('(prefers-reduced-motion: reduce)', () => {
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
    /* ---- Logo: einmal beim Laden, danach beim Überfahren (Handy: beim Antippen) ---- */
    const logo = document.querySelector('[data-logo]');
    if (logo) {
      const scene = createLogoScene(logo);
      const again = window.matchMedia('(hover: hover) and (pointer: fine)').matches ? 'pointerenter' : 'click';
      let alive = true;
      const first = gsap.delayedCall(0.7, () => document.fonts.ready.then(() => { if (alive) scene.play(); }));
      logo.addEventListener(again, scene.play);
      cleanups.push(() => {
        alive = false;
        first.kill();
        logo.removeEventListener(again, scene.play);
        scene.clear();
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

    /* ---- Arbeitsweise: der Kunde tippt seine letzte Nachricht, sobald das Textfeld zu sehen ist ---- */
    if (compare) {
      const chat = compare.el.querySelector('[data-chat]');
      const typing = createTyping(chat);
      ScrollTrigger.create({ trigger: chat.querySelector('.chat__field'), start: 'bottom 94%', once: true, onEnter: typing.play });
      cleanups.push(typing.finish);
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
