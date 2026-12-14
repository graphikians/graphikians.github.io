'use strict';
/* ================= TAP TRAP — POLISH =================
   Quiet re-renders (no flash, scroll kept) · hearts under the board with a real break animation */

/* 1. re-rendering the same screen keeps its scroll and skips the entrance animation */
function quietWrap(fn) {
  return function () {
    const scr = document.querySelector('.scr.on'), sc = scr && scr.querySelector('.scroll'), tb = scr && scr.querySelector('.tabs');
    const top = sc ? sc.scrollTop : 0, left = tb ? tb.scrollLeft : 0, id = scr && scr.id;
    window._quiet = true;
    try { return fn.apply(this, arguments); } finally {
      const s2 = document.querySelector('.scr.on');
      if (s2 && s2.id === id) { const a = s2.querySelector('.scroll'), b = s2.querySelector('.tabs'); if (a) a.scrollTop = top; if (b) b.scrollLeft = left; }
      setTimeout(() => { window._quiet = false; }, 0);
    }
  };
}
['renderShop', 'renderHome', 'renderModes', 'renderEvents', 'renderEventScreen', 'renderChal', 'renderMap'].forEach(n => { if (typeof window[n] === 'function') window[n] = quietWrap(window[n]); });
renderShop = window.renderShop; renderHome = window.renderHome; renderModes = window.renderModes; renderEvents = window.renderEvents; renderEventScreen = window.renderEventScreen; renderChal = window.renderChal; renderMap = window.renderMap;
Object.keys(RENDER).forEach(k => { const f = RENDER[k]; RENDER[k] = function () { return (CUR === k ? quietWrap(f) : f).apply(this, arguments); }; });
/* a tab change is a fresh list: let it animate */
['shoptab', 'modetab', 'chaltab'].forEach(a => { const f = ACT[a]; if (!f) return; ACT[a] = function () { window._quiet = false; const scr = document.querySelector('.scr.on'); const r = f.apply(this, arguments); const sc = scr && scr.querySelector('.scroll'); if (sc) sc.scrollTop = 0; return r; }; });

/* 2. hearts: big, centred under the board, they crack and shatter when lost */
const HSVG = on => `<svg viewBox="0 0 100 100"><path d="${HEART_P}" fill="${on ? '#ff3b5c' : 'rgba(255,255,255,.18)'}" stroke="${on ? '#fff' : 'rgba(255,255,255,.25)'}" stroke-width="5"/>${on ? '<ellipse cx="34" cy="34" rx="10" ry="6" fill="#fff" opacity=".5" transform="rotate(-30 34 34)"/>' : ''}</svg>`;
const CRACK = '<svg class="crack" viewBox="0 0 100 100"><path d="M50 22L42 40L56 50L44 64L52 82" stroke="#fff" stroke-width="5" fill="none" stroke-linejoin="round"/></svg>';
{ const _rh = renderHud; renderHud = function () {
    _rh(); if (!S) return; const el = $('hearts'); if (!el) return;
    if (el._run !== S) { el._run = S; el._prev = S.hearts; el._key = ''; }
    const key = `${S.hearts}/${S.maxHearts}/${S.shield ? 1 : 0}`; if (key === el._key) return;
    const prev = el._prev; el._key = key; el._prev = S.hearts; let h = '';
    for (let k = 0; k < S.maxHearts; k++) {
      const on = k < S.hearts, brk = !on && k < prev, gain = on && k >= prev;
      h += brk ? `<i class="hrt brk"><span class="hl">${HSVG(true)}</span><span class="hr">${HSVG(true)}</span>${CRACK}<b class="sh s1"></b><b class="sh s2"></b><b class="sh s3"></b><b class="sh s4"></b></i>` : `<i class="hrt ${on ? 'on' : ''} ${gain ? 'gain' : ''}">${HSVG(on)}</i>`;
    }
    if (S.shield) h += `<i class="hrt shield">${boostIcon('shield')}</i>`;
    el.innerHTML = h;
    if (prev > S.hearts) setTimeout(() => { if (!S || el._key !== key) return; el.querySelectorAll('.hrt.brk').forEach(b => { b.className = 'hrt'; b.innerHTML = HSVG(false); }); }, 950);
  }; }

/* 3. the board always stays square and takes exactly the space that's left */
let _fitKey = '';
function fitStage() {
  const sw = $('stagewrap'), st = $('stage'); if (!sw || !st || !document.body.classList.contains('playing')) return;
  const gap = parseFloat(getComputedStyle(sw).rowGap) || 0, word = $('word').offsetHeight, hr = $('hearts').offsetHeight, bb = $('boostbar').offsetHeight, fv = document.querySelector('.fevwrap').offsetHeight;
  const key = [sw.clientHeight, sw.clientWidth, word, hr, bb, fv, gap].join('/'); if (key === _fitKey) return; _fitKey = key;
  const pf = bb + fv + (bb ? 12 : 4), avail = sw.clientHeight - word - hr - pf - gap * 3;
  st.style.width = Math.round(Math.max(150, Math.min(sw.clientWidth, 460, avail))) + 'px';
}
{ const _rh2 = renderHud; renderHud = function () { _rh2(); fitStage(); }; }
addEventListener('resize', () => { _fitKey = ''; fitStage(); });
setInterval(fitStage, 500);
