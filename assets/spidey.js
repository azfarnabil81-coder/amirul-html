/* ==========================================================
   SPIDER-MAN REVEAL
   Hover (or touch-drag) over the portrait and a soft circle
   follows the pointer, revealing the Spider-Man version.

   ★ To use your own images, either:
     1. drop two files into /assets  →  portrait.png (or .webp)
                                        portrait-spiderman.png (or .webp)
        (transparent cut-outs look best), or
     2. use the upload buttons under the portrait on the page.
   If you only provide a normal photo, it is suited up
   automatically (red + blue colouring with a web overlay).
   ========================================================== */
(() => {
  'use strict';
  const PF = window.PF;
  const stage = document.getElementById('spStage');
  if (!PF || !stage) return;

  const base = stage.querySelector('.sp-base');
  const alt = stage.querySelector('.sp-alt');
  const empty = document.getElementById('spEmpty');
  const reduce = PF.reduce;

  const FILES = {
    base: ['assets/portrait.webp', 'assets/portrait.png'],
    alt: ['assets/portrait-spiderman.webp', 'assets/portrait-spiderman.png']
  };

  /* ---------- placeholder art (shown until you add a photo) ---------- */
  const svgURI = s => 'data:image/svg+xml;utf8,' + encodeURIComponent(s);
  const PH_BASE = svgURI(
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 400">' +
    '<g fill="#8d98b8" fill-opacity=".34"><circle cx="200" cy="138" r="64"/>' +
    '<path d="M36 400C36 300 108 262 200 262s164 38 164 138Z"/></g></svg>');
  const PH_SPIDER = svgURI(
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 400">' +
    '<defs><clipPath id="c"><circle cx="200" cy="138" r="64"/><path d="M36 400C36 300 108 262 200 262s164 38 164 138Z"/></clipPath></defs>' +
    '<g clip-path="url(#c)"><rect width="400" height="400" fill="#d9202b"/>' +
    '<path d="M0 400V300L130 270 150 400Z M400 400V300L270 270 250 400Z" fill="#1c3f9f"/>' +
    '<g stroke="#000" stroke-opacity=".5" stroke-width="1.3" fill="none">' +
    '<path d="M200 60V400M200 138L110 60M200 138L290 60M200 138L130 210M200 138L270 210M200 138L100 140M200 138L300 140"/>' +
    '<path d="M150 80Q200 108 250 80M138 112Q200 142 262 112M140 150Q200 178 260 150M150 190Q200 214 250 190"/></g></g>' +
    '<path d="M148 118Q176 112 192 138Q174 156 150 146Z M252 118Q224 112 208 138Q226 156 250 146Z" fill="#fff" stroke="#000" stroke-width="5" stroke-linejoin="round"/></svg>');

  /* web overlay for the auto "suit" look */
  function webSVG() {
    const cx = 50, cy = 38, N = 14, ring = [], lines = [];
    const pt = (a, r) => [cx + Math.cos(a) * r, cy + Math.sin(a) * r];
    for (let i = 0; i < N; i++) { const [x, y] = pt(i / N * Math.PI * 2, 140); lines.push(`M${cx} ${cy}L${x.toFixed(1)} ${y.toFixed(1)}`); }
    for (let k = 1; k <= 8; k++) {
      const r = k * 11 + 4; let d = '';
      for (let i = 0; i <= N; i++) {
        const a = i / N * Math.PI * 2, [x, y] = pt(a, r);
        if (!i) { d += `M${x.toFixed(1)} ${y.toFixed(1)}`; continue; }
        const [qx, qy] = pt(a - Math.PI / N, r * .9);
        d += `Q${qx.toFixed(1)} ${qy.toFixed(1)} ${x.toFixed(1)} ${y.toFixed(1)}`;
      }
      ring.push(d);
    }
    return '<svg class="sp-web" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><g fill="none" stroke="rgba(0,0,0,.55)" stroke-width=".55">' +
      `<path d="${lines.join('')}"/><path d="${ring.join('')}"/></g></svg>`;
  }
  const WEB = webSVG();

  /* ---------- state ---------- */
  const S = { base: null, alt: null, fileBase: null, fileAlt: null };

  function probe(list) {
    return new Promise(res => {
      let i = 0;
      (function next() {
        if (i >= list.length) return res(null);
        const im = new Image();
        im.onload = () => res(list[i]);
        im.onerror = () => { i++; next(); };
        im.src = list[i];
      })();
    });
  }

  function render() {
    const b = S.base || S.fileBase, a = S.alt || S.fileAlt;
    base.src = b || PH_BASE;
    stage.classList.toggle('is-empty', !b);
    if (empty) empty.hidden = !!b;
    alt.classList.remove('suit');
    if (a) {
      alt.innerHTML = `<img alt="" src="${a}" draggable="false">`;
    } else if (b) {
      alt.classList.add('suit');
      alt.style.setProperty('--ph', `url("${b}")`);
      alt.innerHTML = `<img alt="" src="${b}" draggable="false"><i class="sp-tint"></i>${WEB}`;
    } else {
      alt.innerHTML = `<img alt="" src="${PH_SPIDER}" draggable="false">`;
    }
    const reset = document.getElementById('spReset');
    if (reset) reset.hidden = !(S.base || S.alt);
  }

  /* ---------- pointer-follow reveal ---------- */
  let x = -999, y = -999, tx = -999, ty = -999, rad = 0, on = false, raf = 0, R = 115;

  function setTarget(e) {
    const r = stage.getBoundingClientRect();
    tx = e.clientX - r.left; ty = e.clientY - r.top;
    R = Math.max(90, r.width * .25);
  }
  function loop() {
    const k = reduce ? 1 : .22;
    x += (tx - x) * k; y += (ty - y) * k;
    rad += ((on ? R : 0) - rad) * (reduce ? 1 : .2);
    alt.style.setProperty('--mx', x.toFixed(1) + 'px');
    alt.style.setProperty('--my', y.toFixed(1) + 'px');
    alt.style.setProperty('--r', rad.toFixed(1) + 'px');
    if (on || rad > .5 || Math.abs(tx - x) > .3 || Math.abs(ty - y) > .3) raf = requestAnimationFrame(loop);
    else raf = 0;
  }
  const wake = () => { if (!raf) raf = requestAnimationFrame(loop); };

  function enter(e) {
    cancelHint();
    setTarget(e);
    if (x < -900) { x = tx; y = ty; }
    on = true; wake();
  }
  function leave() { on = false; wake(); }

  stage.addEventListener('pointerenter', enter);
  stage.addEventListener('pointerdown', enter);
  stage.addEventListener('pointermove', e => { if (!on) enter(e); setTarget(e); wake(); });
  stage.addEventListener('pointerleave', leave);
  stage.addEventListener('pointercancel', leave);
  stage.addEventListener('pointerup', e => { if (e.pointerType !== 'mouse') leave(); });

  /* ---------- one-time hint when it scrolls into view ---------- */
  let hinted = false;
  function cancelHint() { alt.classList.remove('hinting'); hinted = true; }
  if (!reduce && 'IntersectionObserver' in window) {
    const io = new IntersectionObserver(es => {
      es.forEach(en => {
        if (!en.isIntersecting || hinted) return;
        hinted = true; io.disconnect();
        alt.classList.add('hinting');
        alt.addEventListener('animationend', () => alt.classList.remove('hinting'), { once: true });
      });
    }, { threshold: .55 });
    io.observe(stage);
  }

  /* ---------- uploads (kept in this browser only) ---------- */
  function fit(file, key, which, label) {
    if (!file || !file.type.startsWith('image/')) { PF.toast('Choose an image file'); return; }
    const fr = new FileReader();
    fr.onload = () => {
      const im = new Image();
      im.onload = () => {
        const m = 900, s = Math.min(1, m / Math.max(im.width, im.height));
        const c = document.createElement('canvas');
        c.width = Math.round(im.width * s); c.height = Math.round(im.height * s);
        c.getContext('2d').drawImage(im, 0, 0, c.width, c.height);
        let url = c.toDataURL('image/webp', .88);
        if (!url.startsWith('data:image/webp')) url = c.toDataURL('image/png');
        const ok = PF.store.set(key, url);
        S[which] = url; render();
        PF.toast(ok ? label + ' added' : label + ' shown, but too large to save');
      };
      im.onerror = () => PF.toast('Could not read that image');
      im.src = fr.result;
    };
    fr.readAsDataURL(file);
  }
  const bind = (btn, input, key, which, label) => {
    if (!btn || !input) return;
    btn.onclick = () => input.click();
    input.onchange = () => { fit(input.files[0], key, which, label); input.value = ''; };
  };
  bind(document.getElementById('spUpBase'), document.getElementById('spFileBase'), 'portrait', 'base', 'Photo');
  bind(document.getElementById('spUpAlt'), document.getElementById('spFileAlt'), 'portrait_spider', 'alt', 'Spider-Man photo');
  const rst = document.getElementById('spReset');
  if (rst) rst.onclick = () => { PF.store.del('portrait'); PF.store.del('portrait_spider'); S.base = S.alt = null; render(); PF.toast('Reset'); };

  /* ---------- boot ---------- */
  S.base = PF.store.get('portrait', null);
  S.alt = PF.store.get('portrait_spider', null);
  render();
  Promise.all([probe(FILES.base), probe(FILES.alt)]).then(([b, a]) => { S.fileBase = b; S.fileAlt = a; render(); });
})();
