'use strict';
/* ================= TAP TRAP — GAME FEEL FX (ambient particles, screen entrances, tap juice, count-ups) ================= */
(() => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- ambient particles: sparkles by default, festival themes on top ---------- */
  const cv = document.createElement('canvas'); cv.id = 'fx'; document.body.insertBefore(cv, document.getElementById('app'));
  const g = cv.getContext('2d'); let W = 0, H = 0, dpr = 1, parts = [], booms = [], theme = null, tacc = '#9a6df5', tacc2 = '#c3abff', nextBoom = 1;
  const LITE = /Android|iPhone|iPad/i.test(navigator.userAgent); const resize = () => { dpr = LITE ? 1 : Math.min(2, devicePixelRatio || 1); W = innerWidth; H = innerHeight; cv.width = W * dpr; cv.height = H * dpr; g.setTransform(dpr, 0, 0, dpr, 0, 0); };
  const R = Math.random, pick = a => a[Math.floor(R() * a.length)];
  const hex2 = (h, a) => { const n = parseInt(h.slice(1), 16); return `rgba(${n >> 16 & 255},${n >> 8 & 255},${n & 255},${a})`; };
  const POW = ['#ff3b8a', '#3ee6ff', '#2fcf6c', '#9a6df5', '#ff6b3d'];
  // per theme: how a particle is born (y = start position or undefined for anywhere) and drawn
  const KIND = {
    spark: { n: 46, born: y => ({ x: R() * W, y: y ?? R() * H, r: .6 + R() * 2.2, vy: -(6 + R() * 18), vx: 0, a: .25 + R() * .6, c: R() < .7 ? '#c4abff' : '#ffffff' }) },
    snow: { n: 70, born: y => ({ x: R() * W, y: y ?? R() * H, r: 1 + R() * 3.2, vy: 14 + R() * 30, vx: 0, a: .5 + R() * .5, c: '#ffffff', fall: 1 }) },
    hearts: { n: 22, born: y => ({ x: R() * W, y: y ?? R() * H, r: 5 + R() * 9, vy: -(12 + R() * 22), vx: 0, a: .35 + R() * .5, c: pick(['#ff3b8a', '#ff8ab8', '#c3abff']), shape: 'heart' }) },
    lanterns: { n: 16, born: y => ({ x: R() * W, y: y ?? R() * H, r: 7 + R() * 9, vy: -(8 + R() * 12), vx: 0, a: .55 + R() * .4, c: pick(['#e0243f', '#ff5a5a', '#ff7a6b']), shape: 'lantern' }) },
    moon: { n: 50, born: y => ({ x: R() * W, y: y ?? R() * H, r: .6 + R() * 1.8, vy: -(2 + R() * 4), vx: 0, a: .3 + R() * .6, c: R() < .5 ? '#e9e1ff' : '#ffffff' }), extra: 'moon' },
    powder: { n: 26, born: y => ({ x: R() * W, y: y ?? R() * H, r: 12 + R() * 26, vy: -(4 + R() * 8), vx: (R() - .5) * 8, a: .10 + R() * .14, c: pick(POW), shape: 'puff' }) },
    diyas: { n: 44, born: y => ({ x: R() * W, y: y ?? R() * H, r: .8 + R() * 2.4, vy: -(14 + R() * 26), vx: 0, a: .4 + R() * .55, c: pick(['#ff8a3d', '#ff6b3d', '#ffb08a', '#ff3b8a']) }), booms: [2.2, 4] },
    fireworks: { n: 30, born: y => ({ x: R() * W, y: y ?? R() * H, r: .6 + R() * 1.6, vy: -(4 + R() * 8), vx: 0, a: .3 + R() * .5, c: '#ffffff' }), booms: [.9, 2] },
    bats: { n: 9, born: y => ({ x: -40, y: R() * H * .7, r: 8 + R() * 10, vy: (R() - .5) * 10, vx: 40 + R() * 50, a: .55 + R() * .3, c: '#1a0640', shape: 'bat', side: 1 }), fog: 1 },
    leaves: { n: 24, born: y => ({ x: R() * W, y: y ?? R() * H, r: 6 + R() * 8, vy: 18 + R() * 24, vx: 0, a: .55 + R() * .4, c: pick(['#2fcf6c', '#1c9e86', '#5ff0c0']), shape: 'leaf', fall: 1, rot: R() * 6 }) },
    notes: { n: 20, born: y => ({ x: R() * W, y: y ?? R() * H, r: 10 + R() * 10, vy: -(14 + R() * 20), vx: 0, a: .35 + R() * .45, c: pick(['#c3abff', '#ff3b8a', '#ffffff', '#3ee6ff']), shape: 'note', ch: pick(['♪', '♫', '♩', '♬']) }) },
    stars: { n: 44, born: y => ({ x: R() * W, y: y ?? R() * H, r: .6 + R() * 2.2, vy: -(4 + R() * 10), vx: 0, a: .3 + R() * .6, c: R() < .5 ? '#6cc4ff' : '#ffffff' }) }
  };
  const fill = () => { const k = KIND[theme] || KIND.spark; parts = []; const n = LITE ? Math.ceil(k.n * .5) : k.n; for (let i = 0; i < n; i++) parts.push(Object.assign(k.born(), { ph: R() * 6.28 })); };
  resize(); addEventListener('resize', resize); fill();
  const drawShape = p => {
    const s = p.r;
    if (p.shape === 'heart') { g.beginPath(); g.moveTo(p.x, p.y + s * .9); g.bezierCurveTo(p.x - s * 1.6, p.y - s * .2, p.x - s * .6, p.y - s * 1.3, p.x, p.y - s * .4); g.bezierCurveTo(p.x + s * .6, p.y - s * 1.3, p.x + s * 1.6, p.y - s * .2, p.x, p.y + s * .9); g.fill(); }
    else if (p.shape === 'lantern') { if (!LITE) { g.shadowColor = p.c; g.shadowBlur = 18; } g.beginPath(); g.ellipse(p.x, p.y, s * .8, s, 0, 0, 6.283); g.fill(); g.shadowBlur = 0; g.fillStyle = 'rgba(255,255,255,.35)'; g.fillRect(p.x - s * .4, p.y - s * 1.1, s * .8, s * .2); g.fillRect(p.x - s * .4, p.y + s * .9, s * .8, s * .2); }
    else if (p.shape === 'puff') { const gr = g.createRadialGradient(p.x, p.y, 0, p.x, p.y, s); gr.addColorStop(0, hex2(p.c, p.a * 2.2)); gr.addColorStop(1, hex2(p.c, 0)); g.fillStyle = gr; g.beginPath(); g.arc(p.x, p.y, s, 0, 6.283); g.fill(); }
    else if (p.shape === 'bat') { const f = Math.sin(p.ph * 6) * s * .6; g.beginPath(); g.moveTo(p.x, p.y); g.quadraticCurveTo(p.x - s * .8, p.y - s * .6 - f, p.x - s * 1.8, p.y - f * .4); g.quadraticCurveTo(p.x - s, p.y + s * .1, p.x, p.y + s * .4); g.quadraticCurveTo(p.x + s, p.y + s * .1, p.x + s * 1.8, p.y - f * .4); g.quadraticCurveTo(p.x + s * .8, p.y - s * .6 - f, p.x, p.y); g.fill(); }
    else if (p.shape === 'leaf') { g.save(); g.translate(p.x, p.y); g.rotate(p.rot + p.ph); g.beginPath(); g.moveTo(0, -s); g.quadraticCurveTo(s * .8, 0, 0, s); g.quadraticCurveTo(-s * .8, 0, 0, -s); g.fill(); g.restore(); }
    else if (p.shape === 'note') { g.font = `${s * 2}px sans-serif`; g.fillText(p.ch, p.x, p.y); }
    else { g.beginPath(); g.arc(p.x, p.y, s, 0, 6.283); g.fill(); if (s > 2 && !LITE) { g.globalAlpha *= .14; g.beginPath(); g.arc(p.x, p.y, s * 4, 0, 6.283); g.fill(); } }
  };
  const boom = () => {
    const x = W * (.15 + R() * .7), y = H * (.12 + R() * .35), cols = [tacc, tacc2, '#ffffff'], n = 46;
    for (let i = 0; i < n; i++) { const a = i / n * 6.283, sp = 70 + R() * 90; booms.push({ x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, life: 1, c: pick(cols) }); }
  };
  let last = performance.now();
  let wasPlaying = false;
  const frame = now => {
    requestAnimationFrame(frame);
    if (now - last < 32) return;                 // ~30 fps is plenty for ambience
    const dt = Math.max(0, Math.min(.07, (now - last) / 1000)); last = now;
    const playingNow = document.body.classList.contains('playing');
    if (playingNow) { if (!wasPlaying) { g.clearRect(0, 0, W, H); booms = []; } wasPlaying = true; return; }   // gameplay gets the whole phone
    wasPlaying = false;
    if (!document.hidden) {
      g.clearRect(0, 0, W, H);
      const k = KIND[theme] || KIND.spark, playing = document.body.classList.contains('playing'), dim = playing ? .55 : 1;
      if (k.extra === 'moon') { const mx = W * .8, my = H * .14, mr = Math.min(W, H) * .09; g.fillStyle = 'rgba(233,225,255,.12)'; g.beginPath(); g.arc(mx, my, mr * 2.2, 0, 6.283); g.fill(); g.fillStyle = 'rgba(244,239,255,.95)'; g.beginPath(); g.arc(mx, my, mr, 0, 6.283); g.fill(); g.globalCompositeOperation = 'destination-out'; g.beginPath(); g.arc(mx + mr * .45, my - mr * .2, mr * .9, 0, 6.283); g.fill(); g.globalCompositeOperation = 'source-over'; }
      if (k.fog) { const gr = g.createLinearGradient(0, H * .6, 0, H); gr.addColorStop(0, 'rgba(154,109,245,0)'); gr.addColorStop(1, 'rgba(154,109,245,.22)'); g.fillStyle = gr; g.fillRect(0, H * .6, W, H * .4); }
      for (const p of parts) {
        p.y += p.vy * dt * (playing ? .6 : 1); p.x += p.vx * dt + Math.sin(p.ph) * (p.fall ? .5 : .15); p.ph += dt * 2;
        if (p.y < -30 || p.y > H + 30 || p.x > W + 60 || p.x < -60) Object.assign(p, k.born(p.fall ? -20 : p.side ? undefined : H + 20), { ph: R() * 6.28 });
        const tw = .6 + Math.sin(p.ph * 1.7) * .4; g.globalAlpha = Math.max(0, p.a * tw * dim); g.fillStyle = p.c; drawShape(p); g.globalAlpha = 1;
      }
      if (k.booms && !reduce) { nextBoom -= dt; if (nextBoom <= 0) { boom(); nextBoom = k.booms[0] + R() * (k.booms[1] - k.booms[0]); } }
      booms = booms.filter(b => { b.life -= dt * .8; b.vy += 60 * dt; b.vx *= .985; b.x += b.vx * dt; b.y += b.vy * dt; if (b.life <= 0) return false; g.globalAlpha = b.life * dim; g.fillStyle = b.c; g.beginPath(); g.arc(b.x, b.y, 1.8 + b.life, 0, 6.283); g.fill(); g.globalAlpha = 1; return true; });
    }
  };
  if (!reduce) requestAnimationFrame(frame);
  window.FX = { theme(name, f) { theme = name && KIND[name] ? name : null; if (f) { tacc = f.acc; tacc2 = f.acc2 || f.acc; } booms = []; nextBoom = .6; fill(); } };

  /* ---------- staggered entrance whenever a screen opens ---------- */
  const enter = scr => {
    if (!scr || reduce || window._quiet) return;
    const items = [...scr.querySelectorAll('.top, .shead, .tabs, .homeb > *, .hero > *, .scroll > *, .modes > *, .blist > *, .grid > *, .trials > *, .path .nrow')].filter(el => !el.classList.contains('eplay')).slice(0, 40);
    items.forEach((el, i) => { el.style.setProperty('--i', Math.min(i, 14)); el.classList.remove('fxin'); void el.offsetWidth; el.classList.add('fxin'); });
  };
  if (typeof go === 'function') {
    const _go = go;
    window.go = go = function (name, ...a) { const r = _go.call(this, name, ...a); document.body.classList.toggle('playing', name === 'play'); try { if (name !== 'play') { MUSIC.pause(false); MUSIC.set('menu'); } } catch (e) { } try { applyFestival(); } catch (e) { } if (name !== 'play') requestAnimationFrame(() => enter(document.getElementById('s-' + name))); return r; };
  }
  // tab switches inside a screen re-render its list: animate the new rows too
  const mo = new MutationObserver(ms => {
    if (document.body.classList.contains('playing') && !document.querySelector('.ov .bigscore:not([data-fx])')) return;
    for (const m of ms) for (const n of m.addedNodes) {
      if (n.nodeType !== 1) continue;
      if (n.classList.contains('scroll') || n.classList.contains('blist') || n.classList.contains('grid')) enter(n.closest('.scr'));
      // results: count the score up
      const bs = n.matches('.bigscore') ? n : n.querySelector && n.querySelector('.bigscore');
      if (bs && !bs.dataset.fx) countUp(bs);
    }
  });
  mo.observe(document.getElementById('app'), { childList: true, subtree: true });

  function countUp(el) {
    el.dataset.fx = 1; const target = parseInt(el.textContent.replace(/[^\d]/g, ''), 10); if (!target || reduce) return;
    const t0 = performance.now(), dur = Math.min(1200, 400 + target / 12);
    const step = now => { const k = Math.min(1, (now - t0) / dur), e = 1 - Math.pow(1 - k, 3); el.textContent = Math.round(target * e).toLocaleString('en-US'); if (k < 1) requestAnimationFrame(step); else { el.textContent = target.toLocaleString('en-US'); el.classList.add('fxpop'); } };
    el.textContent = '0'; requestAnimationFrame(step);
  }

  /* ---------- tap juice: ripple + tiny haptic on every UI button ---------- */
  document.addEventListener('pointerdown', e => {
    const b = e.target.closest('button, .btn'); if (!b || b.closest('.stage') || b.disabled) return;
    try { vib(6); } catch (_) { }
    if (reduce) return;
    const r = b.getBoundingClientRect(), s = Math.max(r.width, r.height) * 1.2, rp = document.createElement('x-rip');
    rp.className = 'rip'; rp.style.cssText = `width:${s}px;height:${s}px;left:${e.clientX - r.left - s / 2}px;top:${e.clientY - r.top - s / 2}px`;
    if (getComputedStyle(b).position === 'static') b.style.position = 'relative';
    b.classList.add('riphost'); b.appendChild(rp); setTimeout(() => rp.remove(), 520);
  }, { passive: true });

  // first screen
  addEventListener('load', () => setTimeout(() => enter(document.querySelector('.scr.on')), 60));
})();
