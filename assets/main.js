/* ==========================================================
   PORTFOLIO — shared behaviour
   ★ Edit your details in PROFILE. They are filled in on every page.
   ========================================================== */
const PROFILE = {
  name: 'Amierul Irfan',
  short: 'Amierul Irfan',
  first: 'Amierul Irfan',
  cardName: 'AZFAR',                 // the name printed on the 3D student card
  school: 'UiTM Samarahan Campus 1',
  email: 'hello@example.com',       // ← put your real email here
  timezone: 'Asia/Kuala_Lumpur',    // shown in the clock strip at the top of every page. '' = use each visitor's own timezone
  author: 'Azfar Nabil Bin Shahfian', // shown in the copyright line at the bottom of every page
  course: 'IMD318',
  github: 'https://github.com/',
  linkedin: 'https://www.linkedin.com/',
  instagram: 'https://www.instagram.com/',
  // Where anonymous thoughts are stored so a phone and the website share them.
  // An HTML-only site cannot save them itself: paste a Firebase Realtime Database URL to switch them on,
  // e.g. 'https://your-project-default-rtdb.firebaseio.com'
  thoughtsDb: ''
};

const PAGES = [
  { file: 'index.html',    key: 'home',     label: 'Home' },
  { file: 'about.html',    key: 'about',    label: 'About' },
  { file: 'projects.html', key: 'projects', label: 'Achievements' },
  { file: 'gallery.html',   key: 'gallery',  label: 'Gallery' },
  { file: 'hobby.html',    key: 'hobby',    label: 'Hobby' },
  { file: 'thoughts.html', key: 'thoughts', label: 'Thoughts' },
  { file: 'contact.html',   key: 'contact',  label: 'Contact' }
];

(() => {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const root = document.documentElement;
  const fine = matchMedia('(pointer: fine)').matches;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const page = document.body.dataset.page;

  const store = {
    get(k, d) { try { const v = localStorage.getItem('pf_' + k); return v === null ? d : JSON.parse(v); } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem('pf_' + k, JSON.stringify(v)); return true; } catch (e) { return false; } },
    del(k) { try { localStorage.removeItem('pf_' + k); } catch (e) {} }
  };

  function toast(msg) {
    $$('.toast').forEach(t => t.remove());
    const t = document.createElement('div'); t.className = 'toast'; t.textContent = msg; document.body.append(t);
    setTimeout(() => { t.classList.add('out'); setTimeout(() => t.remove(), 260); }, 2000);
  }
  const isDark = () => root.dataset.theme === 'dark';
  function applyTheme(t) {
    root.dataset.theme = t; store.set('theme', t);
    const b = $('#btnTheme'); if (b) b.textContent = t === 'dark' ? 'Light' : 'Dark';
    document.dispatchEvent(new Event('pf:theme'));
  }

  /* ---------- cursor ---------- */
  let cursorEl = null;
  function setCursor(label) {
    if (!cursorEl) return;
    cursorEl.classList.toggle('big', !!label);
    cursorEl.classList.toggle('label-on', !!label);
    cursorEl.firstChild.textContent = label || '';
  }
  function cursor() {
    if (!fine) return;
    const c = document.createElement('div'); c.className = 'cursor'; c.innerHTML = '<span></span>'; document.body.append(c); cursorEl = c;
    let x = -100, y = -100, tx = x, ty = y;
    addEventListener('pointermove', e => { tx = e.clientX; ty = e.clientY; c.style.opacity = 1; }, { passive: true });
    document.addEventListener('mouseleave', () => c.style.opacity = 0);
    document.addEventListener('pointerover', e => {
      const t = e.target.closest?.('a,button,[data-cursor],input,textarea');
      if (!t) { setCursor(''); c.classList.remove('hide'); return; }
      c.classList.toggle('hide', t.matches('input,textarea'));
      if (t.matches('input,textarea')) return;
      setCursor(t.dataset.cursor || (t.matches('a,button') ? ' ' : ''));
      if (!t.dataset.cursor) c.classList.remove('label-on');
    });
    (function loop() { x += (tx - x) * .2; y += (ty - y) * .2; c.style.transform = `translate(${x}px,${y}px)`; requestAnimationFrame(loop); })();
  }

  /* ---------- topographic contour-line background ---------- */
  function topo() {
    const NS = 'http://www.w3.org/2000/svg', W = 1600, H = 1000;
    const svg = document.createElementNS(NS, 'svg');
    svg.setAttribute('class', 'topo'); svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
    svg.setAttribute('preserveAspectRatio', 'xMidYMid slice'); svg.setAttribute('aria-hidden', 'true');
    let seed = 7; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647;
    [[1180, 300, 11], [240, 720, 9], [820, 900, 8], [1500, 880, 6], [90, 120, 5]].forEach(([cx, cy, n]) => {
      const ph = [rnd() * 6.28, rnd() * 6.28, rnd() * 6.28];
      for (let k = 1; k <= n; k++) {
        const r = k * 34 + 10; let d = '';
        for (let i = 0; i <= 96; i++) {
          const a = i / 96 * Math.PI * 2;
          const w = 1 + .18 * Math.sin(2 * a + ph[0] + k * .12) + .1 * Math.sin(3 * a + ph[1] - k * .1) + .06 * Math.sin(5 * a + ph[2]);
          d += (i ? 'L' : 'M') + (cx + Math.cos(a) * r * w * 1.35).toFixed(1) + ' ' + (cy + Math.sin(a) * r * w * .9).toFixed(1);
        }
        const p = document.createElementNS(NS, 'path'); p.setAttribute('d', d + 'Z'); svg.append(p);
      }
    });
    document.body.prepend(svg);
    if (fine && !reduce) addEventListener('pointermove', e => {
      svg.style.transform = `translate(${(e.clientX / innerWidth - .5) * -26}px,${(e.clientY / innerHeight - .5) * -18}px)`;
    }, { passive: true });
  }

  /* ---------- chrome: nav, footer, curtain ---------- */
  function chrome() {
    const nav = document.createElement('header'); nav.className = 'nav';
    nav.innerHTML = `<a class="nav-brand" href="index.html">${PROFILE.short}</a>
      <nav class="nav-links" aria-label="Main">${PAGES.map((p, i) => `<a href="${p.file}" class="${p.key === page ? 'active' : ''}"><i>0${i + 1}</i>${p.label}</a>`).join('')}<button id="btnTheme" aria-label="Toggle light / dark"></button></nav>`;
    document.body.prepend(nav);
    $('#btnTheme').onclick = () => applyTheme(isDark() ? 'light' : 'dark');
    $('#btnTheme').textContent = isDark() ? 'Light' : 'Dark';

    /* clock strip at the very top: place, timezone, date and live time */
    let zone = PROFILE.timezone || '';
    try { new Intl.DateTimeFormat('en-GB', { timeZone: zone || undefined }); } catch (e) { zone = ''; }   // bad name -> fall back to the visitor's own zone
    if (!zone) zone = Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC';
    const fTime = new Intl.DateTimeFormat('en-GB', { timeZone: zone, hour: '2-digit', minute: '2-digit', second: '2-digit', hourCycle: 'h23' });
    const fDate = new Intl.DateTimeFormat('en-GB', { timeZone: zone, weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' });
    const fShort = new Intl.DateTimeFormat('en-US', { timeZone: zone, timeZoneName: 'short' });   // e.g. GMT+8
    const fLong = new Intl.DateTimeFormat('en-US', { timeZone: zone, timeZoneName: 'long' });     // e.g. Malaysia Time
    const zoneName = (f, d) => (f.formatToParts(d).find(p => p.type === 'timeZoneName') || {}).value || '';
    const tz = document.createElement('div'); tz.className = 'tzbar mono'; tz.setAttribute('role', 'timer'); tz.setAttribute('aria-label', 'Current date and time');
    tz.innerHTML = `<span class="tz-place"><i class="tz-dot" aria-hidden="true"></i><b>${zone.split('/').pop().replace(/_/g, ' ')}</b><span class="tz-zname"></span><span class="tz-abbr"></span></span>
      <span class="tz-now"><span class="tz-date"></span><b class="tz-time">--:--:--</b></span>`;
    document.body.prepend(tz);
    const tzTick = () => {
      const d = new Date();
      $('.tz-time', tz).textContent = fTime.format(d); $('.tz-date', tz).textContent = fDate.format(d);
      $('.tz-zname', tz).textContent = zoneName(fLong, d); $('.tz-abbr', tz).textContent = zoneName(fShort, d);
    };
    tzTick(); setInterval(tzTick, 1000);

    const f = document.createElement('footer'); f.className = 'footer mono';
    f.innerHTML = `<div class="foot-row"><span>Keys: 1–${PAGES.length} pages · T theme</span><a href="#top" id="toTop">Back to top ↑</a></div>
      <p class="foot-copy"><span>Copyright © ${new Date().getFullYear()} · Made by <b>${PROFILE.author}</b></span><span>Developed to fulfill the requirement of <b>${PROFILE.course}</b></span></p>`;
    document.body.append(f);
    $('#toTop').onclick = e => { e.preventDefault(); scrollTo({ top: 0, behavior: 'smooth' }); };

    const cur = document.createElement('div'); cur.className = 'curtain'; document.body.append(cur);
  }

  function go(file) {
    const cur = location.pathname.split('/').pop() || 'index.html';
    if (file === cur) return scrollTo({ top: 0, behavior: 'smooth' });
    document.body.classList.add('leaving'); setTimeout(() => { location.href = file; }, 520);
  }

  /* ---------- small helpers ---------- */
  function fill() {
    $$('[data-p]').forEach(el => { const v = PROFILE[el.dataset.p]; if (v != null) el.textContent = v; });
    $$('[data-href]').forEach(el => { const k = el.dataset.href; el.href = k === 'email' ? 'mailto:' + PROFILE.email : PROFILE[k]; if (k !== 'email') { el.target = '_blank'; el.rel = 'noopener'; } });
  }
  function splitLetters() {
    $$('.split').forEach(el => {
      const nodes = [...el.childNodes]; el.textContent = '';
      nodes.forEach(n => {
        if (n.nodeType === 3) [...n.textContent].forEach(ch => { const s = document.createElement('span'); s.textContent = ch === ' ' ? ' ' : ch; el.append(s); });
        else el.append(n);
      });
    });
  }
  function cycles() {
    $$('.cycle').forEach(b => {
      const words = b.dataset.words.split(',').map(s => s.trim()); let i = 0;
      b.onclick = () => { i = (i + 1) % words.length; b.style.opacity = 0; setTimeout(() => { b.textContent = words[i]; b.style.opacity = 1; }, 120); };
      b.style.transition += ',opacity .12s';
    });
  }
  let revealIO = null;
  function reveal() {
    revealIO = revealIO || new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); revealIO.unobserve(e.target); } }), { threshold: .12 });
    $$('.reveal:not(.in)').forEach((el, i) => { if (!el.style.getPropertyValue('--d')) el.style.setProperty('--d', (i % 5) * .06 + 's'); revealIO.observe(el); });
  }
  function keys() {
    addEventListener('keydown', e => {
      if (e.target.matches?.('input,textarea,select,video,[contenteditable]') || e.ctrlKey || e.metaKey || e.altKey) return;
      if (e.key >= '1' && e.key <= String(PAGES.length)) go(PAGES[+e.key - 1].file);
      else if (e.key.toLowerCase() === 't') applyTheme(isDark() ? 'light' : 'dark');
    });
    document.addEventListener('click', e => {
      const a = e.target.closest('a[href]'); if (!a) return;
      const h = a.getAttribute('href');
      if (!h || h.startsWith('#') || /^(mailto:|https?:|tel:)/.test(h) || a.target === '_blank' || e.metaKey || e.ctrlKey || e.shiftKey || a.hasAttribute('download')) return;
      e.preventDefault(); go(h);
    });
    addEventListener('pageshow', () => document.body.classList.remove('leaving'));
  }

  /* ---------- spider-web corners ---------- */
  function webs() {
    const NS = 'http://www.w3.org/2000/svg', N = 7, A = i => i / (N - 1) * Math.PI / 2;
    let d = '';
    for (let i = 0; i < N; i++) d += `M0 0L${(Math.cos(A(i)) * 280).toFixed(1)} ${(Math.sin(A(i)) * 280).toFixed(1)}`;
    for (let k = 1; k <= 6; k++) {
      const r = k * 32;
      for (let i = 0; i < N - 1; i++) {
        const m = (A(i) + A(i + 1)) / 2, p = (a, q) => `${(Math.cos(a) * q).toFixed(1)} ${(Math.sin(a) * q).toFixed(1)}`;
        d += `M${p(A(i), r)}Q${p(m, r * .8)} ${p(A(i + 1), r)}`;
      }
    }
    ['l', 'r'].forEach(side => {
      const s = document.createElementNS(NS, 'svg');
      s.setAttribute('class', 'web-corner ' + side); s.setAttribute('viewBox', '0 0 200 200'); s.setAttribute('aria-hidden', 'true');
      const p = document.createElementNS(NS, 'path'); p.setAttribute('d', d); s.append(p);
      document.body.prepend(s);
    });
  }

  /* ---------- colour options ---------- */
  // Each theme's real colours live in style.css ([data-skin="id"]). `pv` is just the
  // two-tone preview dot, `mode` is the light/dark look it switches to when picked.
  const SKINS = [
    { id: 'spidey', name: 'Red & white',   mode: 'light', pv: ['#ffffff', '#e11d2a'] },
    { id: 'mono',   name: 'Black & white', mode: 'light', pv: ['#ffffff', '#0a0a0a'] },
    { id: 'noir',   name: 'Black & red',   mode: 'dark',  pv: ['#030303', '#e11d2a'] },
    { id: 'blue',   name: 'Blue & white',  mode: 'light', pv: ['#ffffff', '#1f4fd8'] },
    { id: 'gold',   name: 'Black & gold',  mode: 'dark',  pv: ['#0a0803', '#f2b705'] },
    { id: 'violet', name: 'Violet',        mode: 'dark',  pv: ['#0b0716', '#6d3bd6'] },
    { id: 'pink',   name: 'Pink',          mode: 'light', pv: ['#fffafd', '#e0368f'] },
    { id: 'green',  name: 'Green',         mode: 'light', pv: ['#fbfffc', '#168a47'] },
    { id: 'orange', name: 'Orange',        mode: 'light', pv: ['#fffbf7', '#d9480f'] },
    { id: 'teal',   name: 'Teal',          mode: 'light', pv: ['#fafffe', '#0b8f8c'] },
    { id: 'cream',  name: 'Cream paper',   mode: 'light', pv: ['#f6efe2', '#b4532a'] },
    { id: 'neon',   name: 'Neon cyber',    mode: 'dark',  pv: ['#070714', '#00e5ff'] }
  ];
  // black or white text, whichever has the higher WCAG contrast on this colour
  const readable = hex => {
    const n = parseInt(hex.slice(1), 16), lin = v => { v /= 255; return v <= .03928 ? v / 12.92 : Math.pow((v + .055) / 1.055, 2.4); };
    const L = .2126 * lin(n >> 16) + .7152 * lin(n >> 8 & 255) + .0722 * lin(n & 255);
    return (L + .05) / .05 > 1.05 / (L + .05) ? '#111111' : '#ffffff';
  };
  function markSkin() {
    const cur = root.dataset.skin || 'spidey';
    $$('.skin[data-skin]').forEach(b => { b.classList.toggle('on', b.dataset.skin === cur); b.setAttribute('aria-pressed', b.dataset.skin === cur); });
    const cu = $('.skin.custom'); if (cu) cu.classList.toggle('on', cur === 'custom');
    const c = $('#palCustom'); if (c && cur === 'custom') c.value = store.get('accent', '#e11d2a');
  }
  function applySkin(id, { save = true, mode = true } = {}) {
    const k = SKINS.find(s => s.id === id) || SKINS[0];
    root.dataset.skin = k.id; root.style.removeProperty('--accent'); root.style.removeProperty('--on-accent');
    if (save) store.set('skin', k.id);
    if (mode) applyTheme(k.mode); else document.dispatchEvent(new Event('pf:theme'));   // pf:theme redraws the 3D lanyard strap
    markSkin();
  }
  function applyCustom(hex, save = true) {
    root.dataset.skin = 'custom';
    root.style.setProperty('--accent', hex); root.style.setProperty('--on-accent', readable(hex));
    if (save) { store.set('skin', 'custom'); store.set('accent', hex); store.set('on', readable(hex)); }
    document.dispatchEvent(new Event('pf:theme'));
    markSkin();
  }

  /* ---------- dock: background music (start / pause / stop) + colours ---------- */
  function dock() {
    const SRC = 'assets/and-i-miss-you.mp3', TITLE = 'And I Miss You';
    const ic = {
      play: '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3 1.8v12.4L14 8z"/></svg>',
      pause: '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3 2h3.6v12H3zM9.4 2H13v12H9.4z"/></svg>',
      stop: '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3 3h10v10H3z"/></svg>'
    };
    const el = document.createElement('div'); el.className = 'dock';
    el.innerHTML = `
      <div class="pal" id="pal" hidden>
        <span class="label">Colour theme</span>
        ${SKINS.map(k => `<button class="skin" data-skin="${k.id}" style="--c1:${k.pv[0]};--c2:${k.pv[1]}" aria-label="${k.name}"><i></i><span>${k.name}</span></button>`).join('')}
        <label class="skin custom" title="Pick any colour"><input type="color" id="palCustom" aria-label="Pick any colour"><i></i><span>Custom colour</span></label>
      </div>
      <div class="player" role="group" aria-label="Background music">
        <span class="track"><span class="eq" aria-hidden="true"><i></i><i></i><i></i></span><span>${TITLE}<small>Background music</small></span></span>
        <button class="p-play" id="pPlay" aria-label="Start music">${ic.play}<span>Start</span></button>
        <button id="pPause" aria-label="Pause music">${ic.pause}<span>Pause</span></button>
        <button id="pStop" aria-label="Stop music">${ic.stop}<span>Stop</span></button>
        <input class="vol" id="pVol" type="range" min="0" max="1" step=".05" aria-label="Volume">
        <span class="sep"></span>
        <button class="p-colors" id="pColors" aria-label="Choose colour theme" aria-expanded="false" aria-controls="pal"><i class="dot"></i><span>Colours</span></button>
      </div>`;
    document.body.append(el);

    /* colours */
    const pal = $('#pal', el), pc = $('#pColors', el);
    $$('.skin[data-skin]', el).forEach(b => b.onclick = () => applySkin(b.dataset.skin));
    $('#palCustom', el).addEventListener('input', e => applyCustom(e.target.value));
    const togglePal = open => { pal.hidden = !open; pc.setAttribute('aria-expanded', open); };
    pc.onclick = () => togglePal(pal.hidden);
    document.addEventListener('pointerdown', e => { if (!pal.hidden && !el.contains(e.target)) togglePal(false); });
    addEventListener('keydown', e => { if (e.key === 'Escape') togglePal(false); });

    /* music */
    const audio = new Audio(SRC); audio.loop = true; audio.preload = 'metadata';
    const saved = store.get('music', { playing: false, t: 0, vol: .6 });
    audio.volume = typeof saved.vol === 'number' ? saved.vol : .6;
    const vol = $('#pVol', el); vol.value = audio.volume;
    const bPlay = $('#pPlay', el), bPause = $('#pPause', el), bStop = $('#pStop', el);
    let leaving = false, want = !!saved.playing, lastSave = 0;

    const save = () => { if (!leaving) store.set('music', { playing: !audio.paused, t: audio.currentTime || 0, vol: audio.volume }); };
    function sync() {
      const playing = !audio.paused;
      el.classList.toggle('playing', playing);
      bPlay.disabled = playing; bPause.disabled = !playing;
      bStop.disabled = !playing && (audio.currentTime || 0) < .05;
    }
    function start() { want = false; return audio.play().catch(() => { sync(); toast('Your browser blocked sound. Press Start again'); }); }

    bPlay.onclick = start;
    bPause.onclick = () => { want = false; audio.pause(); };
    bStop.onclick = () => { want = false; audio.pause(); audio.currentTime = 0; store.set('music', { playing: false, t: 0, vol: audio.volume }); sync(); };
    vol.oninput = () => { audio.volume = +vol.value; save(); };
    ['play', 'pause', 'ended', 'emptied'].forEach(ev => audio.addEventListener(ev, () => { sync(); save(); }));
    audio.addEventListener('timeupdate', () => { if (Date.now() - lastSave > 1000) { lastSave = Date.now(); save(); } });
    audio.addEventListener('error', () => { [bPlay, bPause, bStop].forEach(b => b.disabled = true); toast('Music file not found in /assets'); });
    addEventListener('pagehide', () => { save(); leaving = true; });
    addEventListener('beforeunload', () => { save(); leaving = true; });

    /* keep the song going when moving between pages */
    audio.addEventListener('loadedmetadata', () => { if (saved.t > 0) { try { audio.currentTime = saved.t; } catch (e) {} } sync(); }, { once: true });
    if (want) {
      audio.play().then(() => { want = false; }).catch(() => {
        // browser needs a click first: resume on the very next interaction instead
        const kick = e => {
          if (!want) { removeEventListener('pointerdown', kick, true); removeEventListener('keydown', kick, true); return; }
          if (e.target.closest && e.target.closest('.dock')) return;
          want = false; audio.play().catch(() => {});
          removeEventListener('pointerdown', kick, true); removeEventListener('keydown', kick, true);
        };
        addEventListener('pointerdown', kick, true); addEventListener('keydown', kick, true);
      });
    }
    sync();
  }

  window.PF = {
    PROFILE, store, toast, isDark, setCursor, reduce, reveal,
    // a photo uploaded in this browser wins; otherwise the default picture shipped with the site
    getPhoto: () => store.get('photo', null) || 'assets/card-photo.png'
  };

  topo(); webs(); chrome(); fill(); splitLetters(); cycles(); reveal(); keys(); cursor(); dock();
  { const k = store.get('skin', 'spidey');   // saved theme (data-skin is already set by each page's <head> script)
    if (k === 'custom') applyCustom(store.get('accent', '#e11d2a'), false); else applySkin(k, { save: false, mode: false }); }
})();
