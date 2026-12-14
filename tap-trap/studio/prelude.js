/* ================= TAP TRAP STUDIO · ENGINE PRELUDE =================
   Loaded first inside the Studio's hidden game frame. It hands control of the REAL game to the Studio:
     · time (performance.now, timers, requestAnimationFrame, CSS animations) moves only when the Studio steps it
     · Math.random is seeded: same seed = same video
     · storage lives in memory (never touches anybody's real save)
     · every tap target is registered, so the Studio's player can find and press the right answer
     · the game's sounds are recorded as events (name, time, volume, pitch) for a frame-exact mix
====================================================================== */
(function () {
  const NAT = { perf: performance.now.bind(performance) };
  const STU = window.STU = { GT: 0, sandbox: false, sounds: [], NAT };

  /* ---------- time ---------- */
  performance.now = () => STU.GT;
  let rafQ = [], timers = [], tid = 1;
  window.requestAnimationFrame = cb => { if (STU.sandbox) return 0; rafQ.push(cb); return rafQ.length; };
  window.cancelAnimationFrame = () => { };
  window.setTimeout = (fn, ms, ...a) => { const id = tid++; if (!STU.sandbox) timers.push({ id, at: STU.GT + Math.max(0, +ms || 0), fn, a }); return id; };
  window.setInterval = (fn, ms, ...a) => { const id = tid++, ev = Math.max(16, +ms || 16); if (!STU.sandbox) timers.push({ id, at: STU.GT + ev, fn, a, ev }); return id; };
  window.clearTimeout = window.clearInterval = id => { timers = timers.filter(t => t.id !== id); };
  function runTimers() {
    for (let g = 0; g < 500; g++) {
      let due = null, di = -1;
      for (let i = 0; i < timers.length; i++) if (timers[i].at <= STU.GT && (!due || timers[i].at < due.at)) { due = timers[i]; di = i; }
      if (!due) break;
      if (due.ev) { due.at += due.ev; if (due.at <= STU.GT) due.at = STU.GT + due.ev; } else timers.splice(di, 1);
      try { if (typeof due.fn === 'function') due.fn(...due.a); } catch (e) { console.warn('[stu timer]', e); }
    }
  }
  /* CSS animations and transitions follow game time too */
  function stepAnims(ms) {
    let list = []; try { list = document.getAnimations(); } catch (e) { }
    for (const a of list) {
      try {
        if (!a.__stu) { a.__stu = 1; a.pause(); continue; }
        a.currentTime = (a.currentTime || 0) + ms;
      } catch (e) { }
    }
  }
  STU.step = function (sec) {
    const ms = sec * 1000;
    STU.GT += ms;
    runTimers();
    const q = rafQ; rafQ = [];
    for (const cb of q) { try { cb(STU.GT); } catch (e) { console.warn('[stu raf]', e); } }
    stepAnims(ms);
  };
  STU.settle = function () { stepAnims(0); };

  /* ---------- seeded randomness ---------- */
  let sd = 1;
  Math.random = function () { sd = (sd + 0x6D2B79F5) | 0; let t = Math.imul(sd ^ (sd >>> 15), 1 | sd); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  STU.seed = s => { sd = (s >>> 0) || 1; };

  /* ---------- a quiet, automated device ---------- */
  try { Object.defineProperty(navigator, 'webdriver', { get: () => true, configurable: true }); } catch (e) { }
  try { navigator.vibrate = () => false; } catch (e) { }
  const mem = new Map();
  const store = { getItem: k => mem.has(k) ? mem.get(k) : null, setItem: (k, v) => mem.set(k, String(v)), removeItem: k => mem.delete(k), clear: () => mem.clear(), key: i => [...mem.keys()][i] || null, get length() { return mem.size; } };
  try { Object.defineProperty(window, 'localStorage', { value: store, configurable: true }); } catch (e) { }

  /* ---------- every pointerdown handler is known, so the player can press the right thing ---------- */
  const ael = EventTarget.prototype.addEventListener;
  STU.taps = new WeakMap();
  EventTarget.prototype.addEventListener = function (type, fn, opt) {
    if (type === 'pointerdown' && this instanceof Element) { const l = STU.taps.get(this) || []; l.push(fn); STU.taps.set(this, l); }
    return ael.call(this, type, fn, opt);
  };
  STU.tappables = root => [...root.querySelectorAll('*')].filter(e => STU.taps.has(e));
})();
