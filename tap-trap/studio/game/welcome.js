'use strict';
/* ================= TAP TRAP — WELCOME SCREEN ================= */
(function () {
  const W = document.getElementById('welcome'); if (!W) return;
  if (navigator.webdriver && !/welcome/.test(location.search)) { W.remove(); return; } /* automated test browsers skip it */
  try { W.querySelector('.wl-fuse').innerHTML = fuseSVG('grin'); } catch (e) { }
  const bar = W.querySelector('.wl-load i'), btn = W.querySelector('.wl-start'); let ready = false, gone = false;
  const t0 = performance.now(), MIN = 1700;
  const fonts = document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve();
  let p = 0; const tick = () => { if (ready) return; p = Math.min(.96, p + (1 - p) * .045); bar.style.width = (p * 100).toFixed(1) + '%'; requestAnimationFrame(tick); }; requestAnimationFrame(tick);
  Promise.all([fonts, new Promise(r => setTimeout(r, MIN))]).then(() => { ready = true; bar.style.width = '100%'; setTimeout(() => W.classList.add('ready'), 250); });
  const start = () => {
    if (!ready || gone) return; gone = true;
    try { audio(); SFX.go && SFX.go(); MUSIC.set('menu'); } catch (e) { }
    try { if (navigator.vibrate && SAVE.set.vib) navigator.vibrate(20); } catch (e) { }
    W.classList.add('out'); setTimeout(() => { W.remove(); try { window.TT_AFTER_WELCOME && window.TT_AFTER_WELCOME(); } catch (e) { } try { if (CUR && RENDER[CUR]) RENDER[CUR](); } catch (e) { } }, 650);
  };
  W.addEventListener('pointerup', start); btn.addEventListener('click', start);
  document.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') start(); });
})();
