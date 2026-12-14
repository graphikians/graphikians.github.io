'use strict';
/* ================= TAP TRAP — JUICE (the feel of every tap) =================
   Particle bursts, shockwaves, screen shake, flashes, combo pops, score fly-ups,
   low-timer pulse with heartbeat, fever flames. Pure canvas + CSS, no libraries. */
const JUICE = (() => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const cv = document.createElement('canvas'); cv.id = 'juice'; document.body.appendChild(cv);
  const g = cv.getContext('2d'); let W = 0, H = 0, P = [], R = [], last = performance.now(), tapX = innerWidth / 2, tapY = innerHeight / 2, lastMult = 1, beatT = 0;
  const LITE = /Android|iPhone|iPad/i.test(navigator.userAgent); const fit = () => { const d = LITE ? 1 : Math.min(2, devicePixelRatio || 1); W = innerWidth; H = innerHeight; cv.width = W * d; cv.height = H * d; g.setTransform(d, 0, 0, d, 0, 0); };
  fit(); addEventListener('resize', fit);
  // remember where the finger hit the stage, so bursts come from there
  document.addEventListener('pointerdown', e => { window.TT_LAST_TAP = performance.now(); if (e.target.closest && e.target.closest('#stagewrap')) { tapX = e.clientX; tapY = e.clientY; } }, { capture: true, passive: true });

  function spark(x, y, n, cols, sp = 260, size = 3.2, grav = 420) {
    if (reduce) return;
    n = LITE ? Math.ceil(n * .6) : n; kick(); for (let i = 0; i < n; i++) { const a = Math.random() * 6.283, v = sp * (.35 + Math.random() * .75); P.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - sp * .25, life: 1, d: .6 + Math.random() * .5, s: size * (.6 + Math.random() * .8), c: cols[i % cols.length], g: grav, sq: Math.random() < .4 }); }
  }
  function ring(x, y, col, max = 120, w = 6) { if (!reduce) { R.push({ x, y, r: 8, max, life: 1, col, w }); kick(); } }
  let running = false, dirty = false;
  const kick = () => { if (!running) { running = true; last = performance.now(); requestAnimationFrame(frame); } };
  const frame = now => {
    const dt = Math.max(0, Math.min(.05, (now - last) / 1000)); last = now;
    if (!P.length && !R.length) { if (dirty) { g.clearRect(0, 0, W, H); dirty = false; } running = false; return; }   // idle: no work at all
    g.clearRect(0, 0, W, H); dirty = true;
    R = R.filter(r => { r.life -= dt * 2.6; r.r += (r.max - r.r) * dt * 9; if (r.life <= 0) return false; g.globalAlpha = r.life; g.strokeStyle = r.col; g.lineWidth = r.w * r.life; g.beginPath(); g.arc(r.x, r.y, r.r, 0, 6.283); g.stroke(); return true; });
    P = P.filter(p => { p.life -= dt / p.d; if (p.life <= 0) return false; p.vy += p.g * dt; p.vx *= .985; p.x += p.vx * dt; p.y += p.vy * dt; g.globalAlpha = Math.min(1, p.life * 1.5); g.fillStyle = p.c;
      if (p.sq) { g.save(); g.translate(p.x, p.y); g.rotate(p.life * 8); g.fillRect(-p.s, -p.s * .5, p.s * 2, p.s); g.restore(); } else { g.beginPath(); g.arc(p.x, p.y, p.s * p.life + .4, 0, 6.283); g.fill(); } return true; });
    g.globalAlpha = 1;
    requestAnimationFrame(frame);
  };
  let lt = performance.now(); setInterval(() => { const n = performance.now(); lowTimer((n - lt) / 1000); lt = n; }, 50);

  const st = () => document.getElementById('stage');
  const shake = (k = 1) => { if (reduce || (window.SAVE && SAVE.set && SAVE.set.shake === false)) return; k = Math.min(1.2, k * .6); const w = document.getElementById('stage'); if (!w) return; w.style.setProperty('--sk', k); w.classList.remove('shake'); void w.offsetWidth; w.classList.add('shake'); };
  const flash = cls => { const f = document.createElement('div'); f.className = 'jflash ' + cls; document.body.appendChild(f); setTimeout(() => f.remove(), 420); };
  const center = () => { const r = st().getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; };
  function flyScore(pts, x, y) {
    const sc = document.getElementById('score'); if (!sc) return; const t = sc.getBoundingClientRect();
    const e = document.createElement('div'); e.className = 'jfly an'; e.textContent = '+' + pts.toLocaleString('en-US'); e.style.left = x + 'px'; e.style.top = y + 'px'; document.body.appendChild(e);
    requestAnimationFrame(() => { e.style.transform = t.width ? `translate(${t.left + t.width / 2 - x}px,${t.top + t.height / 2 - y}px) scale(.55)` : 'translate(0,-90px) scale(1.15)'; e.style.opacity = t.width ? '.2' : '0'; });
    setTimeout(() => { e.remove(); sc.classList.remove('jpunch'); void sc.offsetWidth; sc.classList.add('jpunch'); }, 520);
  }
  function combo(m) {
    const w = document.getElementById('stagewrap'); if (!w) return; const e = document.createElement('div'); e.className = 'jcombo an m' + m; e.innerHTML = `×${m}<small>COMBO</small>`; w.appendChild(e); setTimeout(() => e.remove(), 1000);
  }
  // last stretch of the timer: stage edge pulses red + a soft heartbeat
  function lowTimer(dt) {
    const s = st(); if (!s) return; const live = typeof S !== 'undefined' && S && S.phase === 'play' && S.mgDur && !(S.ctx && S.ctx.timeoutWin);
    const left = live ? S.mgDur - S.mgT : 99, low = live && left < Math.min(1.6, S.mgDur * .4) && left > 0;
    if (low !== s._low) { s._low = low; s.classList.toggle('jlow', low); }
    if (low) {
      beatT -= dt;
      if (beatT <= 0) {
        const lim = Math.min(1.6, S.mgDur * .4), k = 1 - Math.max(0, Math.min(1, left / lim));   // 0 at start of warning, 1 at the end
        beatT = .78 - k * .42;                                                                  // ~77 bpm speeding up to ~167 bpm
        try { SFX.heartbeat(k); } catch (e) { }
        s.classList.remove('jbeat'); void s.offsetWidth; s.classList.add('jbeat'); vib(k > .6 ? 18 : 10);
      }
    } else beatT = 0;
  }

  return {
    win(pts) {
      /* soft and light: one small ring where the finger landed; the pill (softWin) does the rest */
      const m = typeof streakMult === 'function' ? streakMult() : 1;
      if (!reduce && tapX) { const r = document.createElement('i'); r.className = 'tapok'; r.style.left = tapX + 'px'; r.style.top = tapY + 'px'; document.body.appendChild(r); setTimeout(() => r.remove(), 420); }
      if (m > lastMult) combo(m);
      lastMult = m;
      document.getElementById('app').classList.toggle('jstreak', S && S.streak >= 3);
    },
    fail(why) {
      if (why === 'time') { const [cx, cy] = center(); shake(1.6); flash('timeup'); ring(cx, cy, 'rgba(255,255,255,.85)', 320, 10); setTimeout(() => ring(cx, cy, 'rgba(255,59,92,.7)', 420, 6), 120); const s = st(); s.classList.remove('jtime'); void s.offsetWidth; s.classList.add('jtime'); lastMult = 1; document.getElementById('app').classList.remove('jstreak'); const hs = document.getElementById('hearts'); if (hs) { hs.classList.remove('jhurt'); void hs.offsetWidth; hs.classList.add('jhurt'); } return; }
      const bomb = /BOMB|COAL|falling/i.test(why || ''), [cx, cy] = center();
      shake(bomb ? 2.2 : 1); flash(bomb ? 'boom' : 'bad'); lastMult = 1; document.getElementById('app').classList.remove('jstreak');
      if (bomb) { spark(tapX || cx, tapY || cy, 46, ['#ff3b5c', '#ff8a3d', '#ffffff', '#3a1530'], 520, 4.5, 600); ring(tapX || cx, tapY || cy, 'rgba(255,90,90,.9)', 220, 12); }
      else spark(cx, cy, 10, ['#ff3b5c', '#ff8a9e'], 200, 3);
      const hs = document.getElementById('hearts'); if (hs) { hs.classList.remove('jhurt'); void hs.offsetWidth; hs.classList.add('jhurt'); }
    },
    fever() { const [cx, cy] = center(); flash('fev'); ring(cx, cy, 'rgba(255,138,200,.9)', 340, 14); spark(cx, cy, 60, ['#ffffff', '#ff8ac8', '#c3abff', '#3ee6ff'], 600, 4.5); },
    burst: spark, ring, shake, flash
  };
})();
