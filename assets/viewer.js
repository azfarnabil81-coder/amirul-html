/* ==========================================================
   PICTURE VIEWER: shows a picture big, click to zoom further.
   Used by the Achievements and Hobby pages. Load AFTER main.js.
   PF.openViewer(pictures, number, thumbnail)
     pictures = [{ src, t: title, y: year }]   (y is optional)
   ========================================================== */
(() => {
  'use strict';
  document.body.insertAdjacentHTML('beforeend', `
    <div class="lb" id="lb" hidden role="dialog" aria-modal="true" aria-label="Picture viewer">
      <button class="lb-x" id="lbX" aria-label="Close">×</button>
      <button class="lb-nav lb-prev" id="lbPrev" aria-label="Previous picture">‹</button>
      <button class="lb-nav lb-next" id="lbNext" aria-label="Next picture">›</button>
      <figure class="lb-fig"><div class="lb-wrap"><img id="lbImg" alt="" draggable="false"></div><figcaption id="lbCap" class="mono"></figcaption></figure>
      <p class="lb-hint mono">Click the picture to zoom · ← → to browse · Esc to close</p>
    </div>`);

  const $ = s => document.querySelector(s), lb = $('#lb'), lbImg = $('#lbImg'), lbCap = $('#lbCap');
  let cur = 0, zoomed = false, viewing = [];       // viewing = the pictures the viewer pages through
  function show(n, from) {
    cur = (n + viewing.length) % viewing.length; const p = viewing[cur];
    zoomed = false; lbImg.classList.remove('z'); lbImg.style.transformOrigin = '';
    lbImg.style.width = p.sample ? Math.round(Math.min(innerWidth * .9, innerHeight * .74 * p.w / p.h, 900)) + 'px' : ''; lbImg.src = p.src; lbImg.alt = p.t || 'Picture';
    lbCap.textContent = (p.t || '') + (p.y ? '  ·  ' + p.y : '') + `   (${cur + 1}/${viewing.length})`;
    const go = () => {
      if (PF.reduce) return;
      let kf = [{ opacity: 0, transform: 'scale(.9)' }, { opacity: 1, transform: 'none' }];
      if (from) { const a = from.getBoundingClientRect(), b = lbImg.getBoundingClientRect(); if (b.width && a.width) kf = [{ opacity: .4, transform: `translate(${a.left + a.width / 2 - (b.left + b.width / 2)}px,${a.top + a.height / 2 - (b.top + b.height / 2)}px) scale(${a.width / b.width},${a.height / b.height})` }, { opacity: 1, transform: 'none' }]; }
      lbImg.animate(kf, { duration: 520, easing: 'cubic-bezier(.2,.8,.2,1)' });
    };
    (lbImg.decode ? lbImg.decode() : Promise.resolve()).then(go, go);
  }
  function openLb(pics, n, from) { viewing = pics; lb.hidden = false; document.body.style.overflow = 'hidden'; requestAnimationFrame(() => lb.classList.add('on')); show(n, from); lb.querySelector('.lb-x').focus({ preventScroll: true }); }
  function closeLb() { lb.classList.remove('on'); document.body.style.overflow = ''; setTimeout(() => { if (!lb.classList.contains('on')) lb.hidden = true; }, 280); }
  $('#lbX').onclick = closeLb;
  $('#lbPrev').onclick = e => { e.stopPropagation(); show(cur - 1); };
  $('#lbNext').onclick = e => { e.stopPropagation(); show(cur + 1); };
  lb.addEventListener('click', e => { if (e.target === lb || e.target.classList.contains('lb-fig')) closeLb(); });
  lbImg.addEventListener('click', e => { zoomed = !zoomed; lbImg.classList.toggle('z', zoomed); if (zoomed) { const r = lbImg.getBoundingClientRect(); lbImg.style.transformOrigin = ((e.clientX - r.left) / r.width * 100) + '% ' + ((e.clientY - r.top) / r.height * 100) + '%'; } });
  lbImg.addEventListener('pointermove', e => { if (!zoomed) return; const r = lbImg.getBoundingClientRect(); lbImg.style.transformOrigin = Math.max(0, Math.min(100, ((e.clientX - r.left) / r.width * 100))) + '% ' + Math.max(0, Math.min(100, ((e.clientY - r.top) / r.height * 100))) + '%'; });
  addEventListener('keydown', e => { if (lb.hidden) return; if (e.key === 'Escape') closeLb(); else if (e.key === 'ArrowLeft') show(cur - 1); else if (e.key === 'ArrowRight') show(cur + 1); e.stopPropagation(); }, true);

  PF.openViewer = openLb;
})();
