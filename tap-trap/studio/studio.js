/* ================= TAP TRAP STUDIO · ENGINE, PLAYER, COMPOSITOR, RENDER =================
   The REAL game runs in a hidden frame (414×736, a 9:16 phone). For every video frame the Studio:
     1. moves game time forward by exactly 1/30 s (the prelude owns the clock, timers and CSS animations)
     2. lets its player act: it solves the current challenge in a sandbox copy (same random numbers),
        then glides a finger to the right answer and presses it for real (or misses on purpose)
     3. takes a pixel-perfect picture of the live game screen (DOM → SVG → canvas, scaled to 1080×1920)
     4. builds the final frame on top: camera moves, hook text, captions, finger, quiz timer, outro card
   Sound: the game's own sound events are recorded with their exact times and re-played from the game's
   own audio files over the game's own music, then joined with the picture into an H.264 + AAC MP4.
   Nothing leaves the device.
========================================================================================== */
const STUDIO = (() => {
  const FPS = 30, OW = 1080, OH = 1920, GW = 414, GH = 736, K = OW / GW;
  const P1 = '#743ae8', P2 = '#9a6df5', INK = '#1d0a52', RED = '#ff3b5c';
  const AN = 'Anton, Impact, sans-serif', OUT = 'Outfit, system-ui, sans-serif';
  const PLAY_URL = 'https://play.google.com/store/apps/details?id=com.sanxgraphikians.taptrap';
  const E = { W: null, css: '', ready: false, solvable: [] };
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const ease = t => 1 - Math.pow(1 - clamp(t, 0, 1), 3);
  const easeIO = t => { t = clamp(t, 0, 1); return t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; };
  const back = t => { t = clamp(t, 0, 1); const c1 = 1.9, c3 = c1 + 1; return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2); };
  const sleep = ms => new Promise(r => setTimeout(r, ms));
  const mulberry = a => () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };

  /* ================= ENGINE ================= */
  const g = code => E.W.eval(code);
  async function boot(frame, onStep) {
    if (E.ready) return;
    onStep && onStep('Starting the real game');
    await new Promise((res, rej) => {
      const to = setTimeout(() => rej(new Error('The game did not load')), 40000);
      const chk = () => { const w = frame.contentWindow; try { if (w && w.STU && w.document.readyState === 'complete' && w.eval('typeof startRun') === 'function' && w.eval('typeof MG') === 'object') { clearTimeout(to); res(); return; } } catch (e) { } setTimeout(chk, 120); };
      chk();
    });
    E.W = frame.contentWindow;
    for (let i = 0; i < 90; i++) E.W.STU.step(1 / 30);   /* let the boot timers finish */
    g(`(() => {
      try { SHEETS.slice().forEach(s => s.close()); } catch (e) { }
      SAVE.tut = 1; SAVE.notifAsked = 1; SAVE.avPick = 1; SAVE.bombTip = 1; SAVE.maxLv = Math.max(SAVE.maxLv || 1, 260);
      SAVE.set.music = false; SAVE.set.sound = true; SAVE.set.vib = false;
      try { SAVE.daily.last = today(); } catch (e) { }
      try { audio(); if (AU.master) AU.master.gain.value = 0; } catch (e) { }
      /* sound events: recorded, never played here */
      sample = function (name, o = {}) {
        if (STU.sandbox) return true;
        let dt = 0; try { if (o.t != null && AU.ac) dt = Math.max(0, o.t - AU.ac.currentTime); } catch (e) { }
        STU.sounds.push({ t: STU.GT / 1000 + dt, n: name, v: o.vol == null ? 1 : o.vol, r: o.rate || 1 });
        return true;
      };
      /* remember the random numbers each challenge used, so the player can replay it in a sandbox */
      for (const id of Object.keys(MG)) {
        const M = MG[id], o = M.setup;
        M.setup = function (c) {
          if (c.__sbx) return o.call(this, c);
          const rec = [], mrec = [], r0 = c.rng; c.rng = () => { const v = r0(); rec.push(v); return v; };
          const mr = Math.random; Math.random = () => { const v = mr(); mrec.push(v); return v; };
          let info; try { info = o.call(this, c); } finally { Math.random = mr; c.__rec = { id, rec, mrec, d: c.d, trapP: c.trapP }; }
          return info;
        };
      }
      try { save(); } catch (e) { }
    })()`);
    installSolver();
    onStep && onStep('Learning every trap');
    E.solvable = scanSolvable();
    onStep && onStep('Preparing HD pictures');
    await buildCSS();
    await warmFonts();
    E.ready = true;
  }

  /* ---------- the player's brain: solve a challenge in a sandbox copy ---------- */
  function installSolver() {
    g(`(() => {
      const isBomb = x => x.classList && (x.classList.contains('bombopt') || x.classList.contains('bomblayer') || x.classList.contains('bomb'));
      STU.pathOf = (el, root) => { const p = []; let e = el; while (e && e !== root) { const par = e.parentElement; if (!par) return null; p.unshift([...par.children].filter(x => !isBomb(x)).indexOf(e)); e = par; } return e === root ? p.join('.') : null; };
      STU.byPath = (root, path) => { let e = root; if (path === '') return root; for (const i of path.split('.').map(Number)) { const sib = [...e.children].filter(x => !isBomb(x)); e = sib[i]; if (!e) return null; } return e; };
      const cands = (c, root) => { const L = []; if (STU.taps.has(root)) L.push({ p: '' }); for (const el of STU.tappables(root)) { if (isBomb(el) || el.closest('.bomblayer')) continue; const p = STU.pathOf(el, root); if (p != null) L.push({ p }); } if (c.onSwipe) for (const sw of ['up', 'down', 'left', 'right']) L.push({ sw }); return L; };
      const act = (c, root, a) => {
        if (a.sw) { try { c.onSwipe && c.onSwipe(a.sw); } catch (e) { } return; }
        const el = STU.byPath(root, a.p); if (!el) return;
        const r = el.getBoundingClientRect(), ev = { preventDefault() { }, stopPropagation() { }, target: el, currentTarget: el, clientX: r.left + r.width / 2, clientY: r.top + r.height / 2, pointerId: 1, button: 0 };
        let e = el; while (e) { const fns = STU.taps.get(e); if (fns) for (const f of fns) { try { f.call(e, ev); } catch (x) { } } if (e === root) break; e = e.parentElement; }
      };
      let host = null;
      const run = (R, acts, extra) => {
        if (!host) { host = document.createElement('div'); host.id = 'stu-sbx'; document.body.appendChild(host); }
        const st = document.getElementById('stage'), sr = st ? st.getBoundingClientRect() : { width: 360, height: 360 };
        host.className = 'stage'; host.style.cssText = 'position:fixed;left:-5000px;top:0;width:' + (sr.width || 360) + 'px;height:' + (sr.height || 360) + 'px;visibility:hidden';
        host.innerHTML = '<div class="mgroot"></div>'; const root = host.firstChild;
        let res = null, k = 0, m = 0;
        const c = { __sbx: 1, el: root, rng: () => k < R.rec.length ? R.rec[k++] : .37, d: R.d, trapP: R.trapP, win: () => { if (!res) res = 'win'; }, fail: () => { if (!res) res = 'fail'; }, onSwipe: null, onTick: null, hold: false, timeoutWin: false, dur: 0, setDur() { } };
        const mr = Math.random; STU.sandbox = true; Math.random = () => m < R.mrec.length ? R.mrec[m++] : .41;
        try {
          MG[R.id].setup(c);
          for (const a of acts) { if (res) break; act(c, root, a); }
          if (extra) { if (res) return { res }; const before = root.innerHTML; act(c, root, extra); return { res, changed: before !== root.innerHTML }; }
          return { res, list: cands(c, root), tw: c.timeoutWin };
        } catch (e) { return { res: 'err' }; }
        finally { Math.random = mr; STU.sandbox = false; host.innerHTML = ''; }
      };
      STU.solve = (R, budget = 700) => {
        let runs = 0;
        const dfs = (path, depth) => {
          if (depth > 26 || runs > budget) return null;
          const base = run(R, path); runs++;
          if (base.res === 'win') return path;
          if (base.res) return null;
          if (base.tw && !path.length) return { tw: true };
          const prog = [];
          for (const a of base.list) { const r = run(R, path, a); runs++; if (r.res === 'win') return path.concat([a]); if (!r.res && r.changed) prog.push(a); if (runs > budget) break; }
          for (const a of prog) { const s = dfs(path.concat([a]), depth + 1); if (s) return s; if (runs > budget) break; }
          return null;
        };
        return dfs([], 0);
      };
      STU.failMove = R => { const base = run(R, []); if (!base.list) return null; for (const a of base.list) { const r = run(R, [], a); if (r.res === 'fail') return a; } return null; };
      STU.fakeRec = (id, seed, d, trapP) => { let a = seed | 0; const rnd = () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; return { id, rec: Array.from({ length: 900 }, rnd), mrec: Array.from({ length: 300 }, rnd), d, trapP }; };
    })()`);
  }
  /* which challenges the player can show well on video (static logic, a clear right answer) */
  function scanSolvable() {
    const ids = g('MG_ALL'), ok = [];
    for (const id of ids) {
      let good = 0;
      for (const s of [11, 29, 47]) { try { const r = E.W.STU.solve(E.W.STU.fakeRec(id, s, 3, .35), 260); if (r && !r.tw) good++; else if (r && r.tw) good += 1; } catch (e) { } }
      if (good >= 2) ok.push(id);
    }
    return ok;
  }

  /* ---------- picture of the live game screen ---------- */
  async function toDataURL(url) {
    const b = await (await fetch(url)).blob();
    return await new Promise(r => { const fr = new FileReader(); fr.onload = () => r(fr.result); fr.readAsDataURL(b); });
  }
  async function buildCSS() {
    const D = E.W.document; let css = '';
    for (const sh of [...D.styleSheets]) {
      let txt = ''; try { txt = [...sh.cssRules].map(r => r.cssText).join('\n'); } catch (e) { continue; }
      const base = sh.href || D.baseURI, urls = [...new Set([...txt.matchAll(/url\(["']?([^"')]+)["']?\)/g)].map(m => m[1]).filter(u => !u.startsWith('data:') && !u.startsWith('#')))];
      for (const u of urls) { try { const abs = new URL(u, base).href; txt = txt.split(u).join(await toDataURL(abs)); } catch (e) { } }
      css += txt + '\n';
    }
    /* the picture is drawn inside a div, so rules written for html/body must point at the stand-ins */
    css = css.replace(/(^|[\s,>+~(}])html(?=[\s.:,>[{#]|$)/gm, '$1.stuhtml').replace(/(^|[\s,>+~(}])body(?=[\s.:,>[{#]|$)/gm, '$1.stubody');
    css += '\n.stubody{margin:0;width:' + GW + 'px;height:' + GH + 'px;overflow:hidden;position:relative}#stu-sbx{display:none}';
    E.css = css.replace(/&/g, '&amp;').replace(/</g, '&lt;');
  }
  function svgFor(inner, cls, style) {
    return `<svg xmlns="http://www.w3.org/2000/svg" width="${GW}" height="${GH}"><foreignObject x="0" y="0" width="${GW}" height="${GH}"><div xmlns="http://www.w3.org/1999/xhtml" class="stuhtml ${cls}" style="width:${GW}px;height:${GH}px;overflow:hidden;position:relative;${style}"><style>${E.css}</style>${inner}</div></foreignObject></svg>`;
  }
  async function warmFonts() {
    const t = `<div style="font-family:Anton;font-size:30px">WARM 123</div><div style="font-family:Outfit;font-weight:400">warm</div><div style="font-family:Outfit;font-weight:600">warm</div><div style="font-family:Outfit;font-weight:800">warm</div>`;
    for (let i = 0; i < 3; i++) { const im = new Image(); im.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svgFor(t, '', '')); try { await im.decode(); } catch (e) { } await sleep(150); }
  }
  const SNAP = document.createElement('canvas'); SNAP.width = OW; SNAP.height = OH;
  async function snapshot() {
    const W = E.W, D = W.document, body = D.body;
    W.STU.settle();
    const all = [...body.querySelectorAll('*')], idx = new Map(all.map((e, i) => [e, i]));
    const clone = body.cloneNode(true), call = [...clone.querySelectorAll('*')];
    /* animated elements: freeze their current look into the copy */
    let anims = []; try { anims = D.getAnimations(); } catch (e) { }
    const done = new Set();
    for (const a of anims) {
      const ef = a.effect; if (!ef || ef.pseudoElement) continue; const el = ef.target; if (!el || done.has(el) || !idx.has(el)) continue; done.add(el);
      const props = new Set(['transform', 'opacity']);
      try { for (const kf of ef.getKeyframes()) for (const k of Object.keys(kf)) if (!['offset', 'easing', 'composite', 'computedOffset'].includes(k)) props.add(k.replace(/[A-Z]/g, m => '-' + m.toLowerCase())); } catch (e) { }
      const cs = W.getComputedStyle(el), ce = call[idx.get(el)]; if (!ce) continue;
      let st = (ce.getAttribute('style') || '') + ';animation:none!important;transition:none!important;';
      for (const p of props) { const v = cs.getPropertyValue(p); if (v) st += `${p}:${v}!important;`; }
      ce.setAttribute('style', st);
    }
    /* canvases (background scene, particles) become pictures */
    const cvs = all.filter(e => e.tagName === 'CANVAS');
    for (const cv of cvs) { const ce = call[idx.get(cv)]; if (!ce || !cv.width) continue; const im = D.createElement('img'); let u = ''; try { u = cv.toDataURL('image/webp', .82); } catch (e) { } im.setAttribute('src', u); im.setAttribute('style', (cv.getAttribute('style') || '') + ';' + `position:${W.getComputedStyle(cv).position};left:${cv.offsetLeft}px;top:${cv.offsetTop}px;width:${cv.clientWidth}px;height:${cv.clientHeight}px;z-index:${W.getComputedStyle(cv).zIndex}`); im.className = cv.className; if (cv.id) im.id = cv.id; ce.replaceWith(im); }
    clone.querySelectorAll('script,#stu-sbx,iframe').forEach(e => e.remove());
    let html = new XMLSerializer().serializeToString(clone);
    html = html.replace(/^<body([^>]*)>/, (m, a) => `<div${a.replace(/class="([^"]*)"/, 'class="stubody $1"')}${/class="/.test(a) ? '' : ' class="stubody"'}>`).replace(/<\/body>$/, '</div>');
    const root = D.documentElement, svg = svgFor(html, root.className || '', (root.getAttribute('style') || '').replace(/"/g, "'"));
    const img = new Image(); img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
    await img.decode();
    const x = SNAP.getContext('2d'); x.clearRect(0, 0, OW, OH); x.drawImage(img, 0, 0, OW, OH);
    return SNAP;
  }

  /* ================= VIDEO STYLES (all real game content) ================= */
  const STYLES = {
    fail99: {
      name: '99% Fail', icon: '😱', desc: 'Wins a few traps, then fails the last one on a bomb. Cliffhanger ending.',
      hooks: ['99% FAIL THIS LEVEL 😱', 'ONLY 1% PASS LEVEL {L}', 'THIS LEVEL BROKE ME 💀', 'I WAS SO CLOSE… 😭', 'LEVEL {L} IS EVIL 😈'],
      cta: ['Would YOU pass?', 'Can you do better?', 'Your turn. 👇'], music: 'mus_play1'
    },
    quiz: {
      name: 'IQ Trap Test', icon: '🧠', desc: 'Pauses on each trap with a 3-2-1 timer so viewers answer, then reveals it.',
      hooks: ['IQ TRAP TEST 🧠', 'PAUSE & ANSWER ⏸️', 'ONLY GENIUSES GET ALL 4', 'BRAIN TEST: 3 SECONDS EACH ⏱️'],
      cta: ['How many did you get? 👇', 'Comment your score!', 'Tag a smart friend 🧠'], music: 'mus_play2'
    },
    handsoff: {
      name: 'Hands Off', icon: '✋', desc: 'The board begs you to tap. Viewers dare themselves not to. One GOTCHA at the end.',
      hooks: ["DON'T TOUCH YOUR SCREEN ✋", 'IMPOSSIBLE NOT TO TAP 😈', 'CAN YOU RESIST? 👀', 'DO NOT TAP. SERIOUSLY.'],
      cta: ['Did you tap? Be honest 👀', 'Comment if you resisted ✋'], music: 'mus_boss'
    },
    impossible: {
      name: 'Impossible 100', icon: '🔥', desc: 'One heart, rising floors, nonstop traps. Ends on the floor that breaks the run.',
      hooks: ['IMPOSSIBLE 100 🔥', 'NOBODY REACHES FLOOR 100', '100 TRAPS. 1 HEART. 💀', 'HOW FAR CAN YOU GO?'],
      cta: ['Can YOU reach 100?', 'Beat floor {F}! 👇'], music: 'mus_boss'
    },
    speedrun: {
      name: 'Speedrun', icon: '⚡', desc: 'A clean, fast, satisfying level clear with the real 3-star result screen.',
      hooks: ['SATISFYING SPEEDRUN ⚡', 'LEVEL {L} · NO MISTAKES', 'PERFECT RUN 🔥', 'ODDLY SATISFYING TAPS'],
      cta: ['Beat my run! ⏱️', 'Can you go faster?'], music: 'mus_play1'
    }
  };
  const LENGTHS = { short: 15, standard: 25, long: 40 };

  function planFor(o) {
    const R = mulberry(o.seed), pick = a => a[Math.floor(R() * a.length)], st = STYLES[o.style];
    const L = o.level || (o.style === 'speedrun' ? 6 + Math.floor(R() * 60) : 20 + Math.floor(R() * 160));
    const len = LENGTHS[o.length] || 25;
    const p = { style: o.style, seed: o.seed, L, target: len, outro: o.outro === false ? 0 : 3.4, music: st.music, mvol: o.mvol == null ? .5 : o.mvol };
    p.hook = (o.hook && o.hook.trim()) || pick(st.hooks).replace('{L}', L);
    p.cta = pick(st.cta);
    const rounds = Math.max(3, Math.round((len - p.outro - 2) / (o.style === 'quiz' ? 5.4 : o.style === 'speedrun' ? 1.6 : 2.4)));
    if (o.style === 'fail99') { p.failAt = Math.max(2, Math.min(rounds - 1, 3 + Math.floor(R() * 3))); p.react = [.55, 1.0]; p.speed = 1; }
    if (o.style === 'quiz') { p.quiz = true; p.quizN = Math.max(2, Math.min(6, Math.round((len - p.outro - 2) / 5.4))); p.react = [.35, .6]; p.speed = 1; }
    if (o.style === 'handsoff') { p.rounds = Math.max(3, Math.min(6, Math.round((len - p.outro - 2) / 3.6))); p.failAt = p.rounds - 1; p.react = [1.2, 1.6]; p.speed = 1; }
    if (o.style === 'impossible') { p.failAt = Math.max(3, Math.min(rounds, rounds - 1)); p.react = [.4, .7]; p.speed = 1.12; p.floor0 = 1 + Math.floor(R() * 20); }
    if (o.style === 'speedrun') { p.react = [.26, .4]; p.speed = 1.35; }
    p.rounds = p.rounds || (o.style === 'quiz' ? p.quizN : rounds);
    /* the fail lands near the end, whatever the pace of the rounds */
    if (p.failAt) p.failTime = Math.max(3.2, len - p.outro - (o.style === 'handsoff' ? 3.4 : 2.3));
    return p;
  }
  /* game config for the plan, always from the real game's own config builders */
  function cfgFor(p) {
    const SOL = JSON.stringify(E.solvable);
    if (p.style === 'speedrun') return g(`(() => { const c = levelCfg(${p.L}); const ok = ${SOL}; const pool = c.pool.filter(x => ok.includes(x) && x !== 'handsoff'); c.pool = pool.length >= 3 ? pool : ok.slice(0, 20); if (!c.pool.includes(c.first)) c.first = c.pool[0]; if (c.featured && !c.pool.includes(c.featured)) c.featured = null; c.hearts = 3; c.mechs = []; c.mech = null; return c; })()`);
    if (p.style === 'handsoff') return g(`modeCfg('endless', { pool: ['handsoff'], first: 'handsoff', hearts: 3, dOff: 3, trapP: .3, title: 'HANDS OFF', bombs: 0, noBombs: true })`);
    if (p.style === 'impossible') return g(`(() => { const ok = ${SOL}; return { mode: 'impossible', title: 'IMPOSSIBLE 100', hearts: 1, goal: { type: 'clear', value: 100 }, pool: ok, mechs: ['impossible'], bossEvery: 10, speed: 1.05, ramp: .03, revive: false, noRevive: true, dOff: 1, scene: 'w3', feverEvery: 10, target: 100, conts: 0, noHeartBoost: true }; })()`);
    if (p.style === 'quiz') return g(`(() => { const ok = ${SOL}; const think = ok.filter(x => !ACTION.has(x) && x !== 'handsoff'); return modeCfg('endless', { pool: think.length > 8 ? think : ok, hearts: 9, dOff: 2, trapP: .35, bombs: 0, noBombs: true }); })()`);
    return g(`(() => { const c = levelCfg(${p.L}); const ok = ${SOL}; const pool = c.pool.filter(x => ok.includes(x) && x !== 'handsoff'); c.pool = pool.length >= 3 ? pool : ok.slice(0, 20); if (!c.pool.includes(c.first)) c.first = c.pool[0]; if (c.featured && !c.pool.includes(c.featured)) c.featured = null; c.hearts = 3; c.mechs = []; c.mech = null; return c; })()`);
  }

  /* ================= THE RUN (director + player + picture + compositor) ================= */
  async function run(p, o) {
    const W = E.W, ST = W.STU, R = mulberry(p.seed * 7 + 3);
    ST.seed(p.seed); ST.sounds.length = 0;
    g(`(() => { try { SHEETS.slice().forEach(s => s.close()); } catch (e) { } try { if (S) { S.ended = true; } } catch (e) { } go('home'); })()`);
    for (let i = 0; i < 20; i++) ST.step(1 / 30);
    const cfg = cfgFor(p); cfg.seed = p.seed;
    if (p.style === 'impossible') { cfg.title = 'IMPOSSIBLE 100'; }
    W.__STU_END = null;
    g('(cfg => startRun(cfg, r => { window.__STU_END = r; try { onRunEnd(r); } catch (e) { } }))')(cfg);
    /* pre-roll: skip the "Get ready" wait so the video opens on real action */
    for (let k = 0; k < 120; k++) { const S0 = g('S'); if (S0 && (S0.phase === 'intro' || S0.phase === 'play')) break; ST.step(1 / 30); }
    ST.sounds.length = 0;
    const out = o.canvas, x = out.getContext('2d');
    const total = p.target; let N = Math.round(total * FPS);
    const D = { t: 0, frozenUntil: 0, frame: null, last: null, cur: null, taps: [], finger: { x: OW / 2, y: OH * .62, vis: 0, tx: 0, ty: 0, t0: 0, from: null, press: 0 }, caps: [], failT: -1, endT: -1, outroT: total - p.outro, cam: { z: 1.22, cx: OW / 2, cy: OH * .5 }, shake: 0, flash: 0, quiz: null, qn: 0, gotchaT: -1, events: { fails: [] }, soundsV: [], soundIdx: 0, gtEnd: 0 };
    const stageRect = () => { try { const r = W.document.getElementById('stage').getBoundingClientRect(); return { x: (r.left + r.width / 2) * K, y: (r.top + r.height / 2) * K, w: r.width * K, h: r.height * K }; } catch (e) { return { x: OW / 2, y: OH / 2, w: OW, h: OW }; } };
    const S_ = () => { try { return g('S'); } catch (e) { return null; } };
    let roundsSeen = 0, ended = false;
    D.caps.push({ t0: 0, t1: 2.6, text: p.hook, kind: 'hook' });
    for (let i = 0; i < N; i++) {
      if (o.abort && o.abort()) throw new Error('Stopped');
      const t = i / FPS; D.t = t;
      const inOutro = p.outro && t >= D.outroT;
      const frozen = t < D.frozenUntil || inOutro;
      if (!frozen) {
        ST.step(p.speed / FPS);
        /* sound events → video time */
        while (D.soundIdx < ST.sounds.length) { const e = ST.sounds[D.soundIdx++]; D.soundsV.push({ t: t + Math.max(0, (e.t - ST.GT / 1000)) / p.speed, n: e.n, v: e.v, r: e.r }); }
      }
      /* ---- director ---- */
      const S = S_();
      if (!inOutro && S && !S.ended && S.phase === 'play' && S.ctx && S.ctx !== D.cur) {
        D.cur = S.ctx; roundsSeen++;
        const rec = S.ctx.__rec, isFail = p.failAt && !D.failPlanned && t >= p.failTime && (p.style !== 'handsoff' || S.mg === 'handsoff');
        if (isFail) D.failPlanned = 1;
        const ch = { start: t, rec, n: roundsSeen };
        let sol = null; try { sol = rec ? ST.solve(rec) : null; } catch (e) { sol = null; }
        const react = p.react[0] + R() * (p.react[1] - p.react[0]);
        let at = t + react;
        if (p.quiz) { D.qn++; D.quiz = { t0: t + .35, t1: t + .35 + 3.2, n: D.qn, of: p.quizN }; D.frozenUntil = D.quiz.t1; at = D.quiz.t1 + .35; for (let q = 0; q < 3; q++) D.soundsV.push({ t: D.quiz.t0 + q * 3.2 / 3, n: q < 2 ? 'tick' : 'tick2', v: .9, r: 1 }); D.soundsV.push({ t: D.quiz.t0, n: 'pause_in', v: .7, r: 1 }); }
        if (p.style === 'impossible') D.caps.push({ t0: t, t1: t + 1.4, text: `FLOOR ${p.floor0 + roundsSeen - 1}`, kind: 'floor' });
        if (isFail) {
          if (p.style === 'handsoff') {
            const el = W.document.querySelector('#stage .ho-next, #stage .ho-btn, #stage .ho-gem, #stage .ho-shake, #stage .lure, #stage .ho-fuse');
            D.taps.push({ at: t + 1.0 + R() * .4, el: el || S.ctx.el, gotcha: true });
          } else {
            const bomb = W.document.querySelector('#stage .bombopt, #stage .bomblayer > *');
            if (bomb) D.taps.push({ at, el: bomb, fail: true });
            else { const fm = rec ? ST.failMove(rec) : null; if (fm) D.taps.push({ at, a: fm, fail: true }); }
          }
        } else if (sol && sol.tw) { /* hands off: keep hands away */ }
        else if (sol && sol.length) { let tt = at; for (const a of sol) { D.taps.push({ at: tt, a }); tt += a.sw ? .5 : .32 + R() * .12; } }
        else if (rec && !(sol && sol.tw)) { D.taps.push({ at, win: true }); }
        if (p.style === 'fail99' && isFail) D.caps.push({ t0: at - .9, t1: at + .1, text: 'LAST ONE…', kind: 'tag' });
      }
      /* ---- the player's hand ---- */
      for (const tp of D.taps) {
        if (tp.done) continue;
        const lead = .3;
        if (t >= tp.at - lead && !tp.aimed) {
          tp.aimed = 1;
          let el = tp.el, sw = null;
          if (tp.a) { if (tp.a.sw) sw = tp.a.sw; else el = S && S.ctx ? ST.byPath(S.ctx.el, tp.a.p) : null; }
          if (sw) { const s = stageRect(); tp.sw = sw; tp.fx0 = s.x; tp.fy0 = s.y + (sw === 'up' ? s.h * .22 : sw === 'down' ? -s.h * .22 : 0); tp.fx1 = s.x + (sw === 'left' ? -s.w * .35 : sw === 'right' ? s.w * .35 : 0); tp.fy1 = s.y + (sw === 'up' ? -s.h * .3 : sw === 'down' ? s.h * .3 : 0); if (sw === 'left' || sw === 'right') tp.fx0 = s.x - (tp.fx1 - s.x) * .5; D.finger.from = { x: D.finger.x, y: D.finger.y }; D.finger.tx = tp.fx0; D.finger.ty = tp.fy0; }
          else if (el) { const r = el.getBoundingClientRect(); tp.el = el; D.finger.from = { x: D.finger.x, y: D.finger.y }; D.finger.tx = (r.left + r.width / 2) * K; D.finger.ty = (r.top + r.height * .55) * K; }
          else { const s = stageRect(); D.finger.from = { x: D.finger.x, y: D.finger.y }; D.finger.tx = s.x; D.finger.ty = s.y; }
          D.finger.t0 = t; D.finger.dur = lead; D.finger.vis = 1;
        }
        if (t >= tp.at && !tp.done) {
          tp.done = 1;
          const S2 = S_();
          if (tp.sw) { D.finger.swipe = { t0: t, x0: tp.fx0, y0: tp.fy0, x1: tp.fx1, y1: tp.fy1 }; try { S2 && S2.ctx && S2.ctx.onSwipe && S2.ctx.onSwipe(tp.sw); } catch (e) { } }
          else if (tp.win) { try { S2 && S2.ctx && S2.ctx.win(); } catch (e) { } D.finger.press = t; }
          else if (tp.el) { const r = tp.el.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height / 2; try { tp.el.dispatchEvent(new W.PointerEvent('pointerdown', { bubbles: true, cancelable: true, clientX: cx, clientY: cy, pointerId: 1, pointerType: 'touch', isPrimary: true })); W.document.dispatchEvent(new W.PointerEvent('pointerup', { bubbles: true, clientX: cx, clientY: cy, pointerId: 1, pointerType: 'touch' })); } catch (e) { } D.finger.press = t; }
          if (tp.fail || tp.gotcha) { D.failT = t; D.events.fails.push(t); D.shake = .45; D.flash = 1; D.caps.push({ t0: t + .15, t1: t + 1.6, text: tp.gotcha ? 'GOTCHA! 😈' : pick2(R, ['NOOO! 💥', 'BOOM 💀', 'SO CLOSE 😭']), kind: 'stamp' }); }
        }
      }
      D.taps = D.taps.filter(tp => !tp.done || t - tp.at < 2);
      if (D.failT > 0 && D.endT < 0) D.endT = D.failT + (p.style === 'impossible' ? 1.3 : 1.2);
      if (p.style === 'speedrun' && D.endT < 0 && W.__STU_END) D.endT = t + 2.6;
      if (D.endT > 0 && p.outro && t >= D.endT && D.outroT > t) { D.outroT = t; N = Math.min(N, Math.round((t + p.outro) * FPS)); }
      if (D.endT > 0 && !p.outro && t >= D.endT + .6) N = Math.min(N, i + 1);
      if (!p.outro && D.endT > 0 && t >= D.endT) { /* no outro: hold */ }
      if (p.outro && D.outroT <= t && !D.outroCut) { D.outroCut = t; D.caps.push({ t0: t - 1.5, t1: t, text: p.cta, kind: 'cta' }); }

      /* ---- picture ---- */
      if (!frozen || !D.frame) { D.frame = await snapshot(); if (!D.last) D.last = document.createElement('canvas'), D.last.width = OW, D.last.height = OH; D.last.getContext('2d').drawImage(D.frame, 0, 0); }
      composite(x, D, p, t);
      if (o.onFrame) { const r = o.onFrame(i, N, t); if (r && r.then) await r; }
    }
    return { soundsV: D.soundsV, fails: D.events.fails, total: N / FPS, outroT: D.outroT };
  }
  const pick2 = (R, a) => a[Math.floor(R() * a.length)];

  /* ================= COMPOSITOR ================= */
  const ICON = new Image(); ICON.src = 'icon.png';
  function rrect(x, X, Y, w, h, r) { x.beginPath(); x.moveTo(X + r, Y); x.arcTo(X + w, Y, X + w, Y + h, r); x.arcTo(X + w, Y + h, X, Y + h, r); x.arcTo(X, Y + h, X, Y, r); x.arcTo(X, Y, X + w, Y, r); x.closePath(); }
  function fitText(x, s, font, size, maxW) { let z = size; x.font = font.replace('{z}', z); while (x.measureText(s).width > maxW && z > 24) { z -= 4; x.font = font.replace('{z}', z); } return z; }
  function wrap(x, s, maxW) { const w = s.split(' '), L = []; let cur = ''; for (const k of w) { const t = cur ? cur + ' ' + k : k; if (x.measureText(t).width > maxW && cur) { L.push(cur); cur = k; } else cur = t; } if (cur) L.push(cur); return L; }
  function caption(x, c, t) {
    const a = clamp((t - c.t0) / .28, 0, 1), b = clamp((c.t1 - t) / .22, 0, 1), k = Math.min(back(a), b); if (k <= 0) return;
    x.save();
    if (c.kind === 'hook' || c.kind === 'cta') {
      x.font = `400 120px ${AN}`; const lines = wrap(x, c.text, 900).slice(0, 3); const z = Math.min(120, ...lines.map(l => fitText(x, l, `400 {z}px ${AN}`, 120, 900)));
      x.font = `400 ${z}px ${AN}`; const lh = z * 1.08, h = lines.length * lh + 70, y0 = c.kind === 'hook' ? 270 : 300;
      x.translate(OW / 2, y0 + h / 2); x.scale(.6 + .4 * k, .6 + .4 * k); x.rotate(-.025); x.globalAlpha = Math.min(1, k * 1.4);
      const wMax = Math.max(...lines.map(l => x.measureText(l).width)) + 110;
      x.fillStyle = 'rgba(29,10,82,.35)'; rrect(x, -wMax / 2 + 10, -h / 2 + 16, wMax, h, 34); x.fill();
      const gr = x.createLinearGradient(-wMax / 2, -h / 2, wMax / 2, h / 2); gr.addColorStop(0, P1); gr.addColorStop(1, P2); x.fillStyle = gr; rrect(x, -wMax / 2, -h / 2, wMax, h, 34); x.fill();
      x.lineWidth = 8; x.strokeStyle = '#fff'; x.stroke();
      x.fillStyle = '#fff'; x.textAlign = 'center'; x.textBaseline = 'middle';
      lines.forEach((l, i) => { x.shadowColor = 'rgba(29,10,82,.5)'; x.shadowOffsetY = 6; x.fillText(l, 0, -h / 2 + 35 + lh * (i + .5)); });
    } else if (c.kind === 'stamp') {
      x.font = `400 150px ${AN}`; const z = fitText(x, c.text, `400 {z}px ${AN}`, 150, 920);
      x.translate(OW / 2, OH * .43); x.rotate(-.08); x.scale(1.6 - .6 * back(a), 1.6 - .6 * back(a)); x.globalAlpha = b;
      x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineWidth = 22; x.strokeStyle = '#fff'; x.lineJoin = 'round'; x.strokeText(c.text, 0, 0); x.fillStyle = RED; x.fillText(c.text, 0, 0);
    } else if (c.kind === 'tag' || c.kind === 'floor') {
      x.font = `400 62px ${AN}`; const w = x.measureText(c.text).width + 80, y = c.kind === 'floor' ? 210 : 1650;
      x.translate(OW / 2, y); x.scale(k, k);
      x.fillStyle = c.kind === 'floor' ? RED : '#fff'; rrect(x, -w / 2, -48, w, 96, 48); x.fill();
      x.fillStyle = c.kind === 'floor' ? '#fff' : P1; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(c.text, 0, 4);
    }
    x.restore();
  }
  function finger(x, D, t) {
    const F = D.finger; if (!F.vis) return;
    let fx = F.tx, fy = F.ty;
    if (F.from && t < F.t0 + F.dur) { const k = easeIO((t - F.t0) / F.dur); fx = F.from.x + (F.tx - F.from.x) * k; fy = F.from.y + (F.ty - F.from.y) * k; }
    if (F.swipe && t - F.swipe.t0 < .35) { const k = easeIO((t - F.swipe.t0) / .35); fx = F.swipe.x0 + (F.swipe.x1 - F.swipe.x0) * k; fy = F.swipe.y0 + (F.swipe.y1 - F.swipe.y0) * k; x.save(); x.strokeStyle = 'rgba(255,255,255,.55)'; x.lineWidth = 26; x.lineCap = 'round'; x.beginPath(); x.moveTo(F.swipe.x0, F.swipe.y0); x.lineTo(fx, fy); x.stroke(); x.restore(); }
    F.x = fx; F.y = fy;
    const pt = t - F.press, pressed = pt >= 0 && pt < .18;
    if (pt >= 0 && pt < .45) { const k = pt / .45; x.save(); x.globalAlpha = 1 - k; x.strokeStyle = '#fff'; x.lineWidth = 10 * (1 - k) + 2; x.beginPath(); x.arc(fx, fy, 40 + 90 * ease(k), 0, Math.PI * 2); x.stroke(); x.restore(); }
    x.save(); x.translate(fx + 10, fy + 18); x.scale(pressed ? .88 : 1, pressed ? .88 : 1);
    x.font = '150px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif'; x.textAlign = 'center'; x.textBaseline = 'top'; x.shadowColor = 'rgba(0,0,0,.45)'; x.shadowBlur = 20; x.shadowOffsetY = 10; x.fillText('👆', 0, -18); x.restore();
  }
  function quizUI(x, D, t) {
    const Q = D.quiz; if (!Q || t < Q.t0 - .1 || t > Q.t1 + .6) return;
    const k = back((t - Q.t0) / .35), out = clamp((Q.t1 + .6 - t) / .3, 0, 1), left = Math.max(0, Q.t1 - t), n = Math.max(1, Math.ceil(left / (3.2 / 3))), live = left > 0;
    x.save(); x.globalAlpha = out;
    /* bottom panel over the booster bar: question number, prompt, countdown ring */
    const y = OH - 330 * Math.min(1, k) + 20;
    const gr = x.createLinearGradient(0, y, 0, OH); gr.addColorStop(0, P1); gr.addColorStop(1, '#4a1bb8'); x.fillStyle = gr;
    rrect(x, 30, y, OW - 60, 330, 46); x.fill(); x.lineWidth = 7; x.strokeStyle = 'rgba(255,255,255,.9)'; x.stroke();
    x.textAlign = 'left'; x.textBaseline = 'middle'; x.fillStyle = '#e4d6ff'; x.font = `800 36px ${OUT}`; x.fillText(`QUESTION ${Q.n} OF ${Q.of}`, 90, y + 78);
    x.fillStyle = '#fff'; x.font = `400 ${live ? 96 : 104}px ${AN}`; x.fillText(live ? 'PAUSE & ANSWER!' : 'ANSWER…', 86, y + 170);
    x.fillStyle = '#d4c2ff'; x.font = `600 34px ${OUT}`; x.fillText(live ? 'Say it before the timer ends' : 'Did you get it right?', 90, y + 250);
    const cx = OW - 175, cy = y + 160, R0 = 108;
    x.fillStyle = '#fff'; x.beginPath(); x.arc(cx, cy, R0, 0, Math.PI * 2); x.fill();
    x.strokeStyle = '#e7defa'; x.lineWidth = 16; x.beginPath(); x.arc(cx, cy, R0 - 20, 0, Math.PI * 2); x.stroke();
    x.strokeStyle = P1; x.lineCap = 'round'; x.beginPath(); x.arc(cx, cy, R0 - 20, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * (left / 3.2)); x.stroke();
    const pulse = live ? 1 + .12 * Math.max(0, 1 - ((left % (3.2 / 3)) / (3.2 / 3)) * 4) : 1;
    x.save(); x.translate(cx, cy + 6); x.scale(pulse, pulse); x.fillStyle = P1; x.font = `400 112px ${AN}`; x.textAlign = 'center'; x.fillText(live ? String(n) : '✓', 0, 0); x.restore();
    x.restore();
  }
  function outro(x, D, p, t) {
    const T = t - D.outroT, k = ease(T / .5);
    x.save(); x.filter = 'blur(26px) saturate(1.2)'; x.drawImage(D.last, -40, -40, OW + 80, OH + 80); x.restore();
    const gr = x.createLinearGradient(0, 0, 0, OH); gr.addColorStop(0, 'rgba(116,58,232,.82)'); gr.addColorStop(1, 'rgba(29,10,82,.94)'); x.globalAlpha = k; x.fillStyle = gr; x.fillRect(0, 0, OW, OH); x.globalAlpha = 1;
    /* light rays */
    x.save(); x.translate(OW / 2, 700); x.rotate(T * .25); x.globalAlpha = .12 * k; x.fillStyle = '#fff'; for (let i = 0; i < 14; i++) { x.rotate(Math.PI * 2 / 14); x.beginPath(); x.moveTo(0, 0); x.lineTo(-70, -1500); x.lineTo(70, -1500); x.closePath(); x.fill(); } x.restore();
    const ik = back((T - .1) / .55), sz = 380 * ik;
    if (ICON.complete && sz > 0) { x.save(); x.shadowColor = 'rgba(0,0,0,.4)'; x.shadowBlur = 50; x.shadowOffsetY = 20; rrect(x, OW / 2 - sz / 2, 700 - sz / 2, sz, sz, sz * .22); x.clip(); x.drawImage(ICON, OW / 2 - sz / 2, 700 - sz / 2, sz, sz); x.restore(); }
    const tk = ease((T - .35) / .4);
    x.save(); x.globalAlpha = tk; x.translate(0, (1 - tk) * 40); x.textAlign = 'center'; x.textBaseline = 'middle';
    x.font = `400 170px ${AN}`; x.fillStyle = '#fff'; x.shadowColor = 'rgba(0,0,0,.35)'; x.shadowOffsetY = 10; x.fillText('TAP TRAP', OW / 2, 1010);
    x.shadowOffsetY = 0; x.font = `600 46px ${OUT}`; x.fillStyle = '#e8dcff'; x.fillText('Tap the gems. Dodge the bombs.', OW / 2, 1110);
    x.font = `400 76px ${AN}`; fitText(x, p.cta, `400 {z}px ${AN}`, 76, 960); x.fillStyle = '#fff'; x.fillText(p.cta.replace('{F}', ''), OW / 2, 1240);
    x.restore();
    const bk = back((T - .7) / .5), pulse = 1 + Math.sin(T * 7) * .03;
    if (bk > 0) {
      x.save(); x.translate(OW / 2, 1470); x.scale(bk * pulse, bk * pulse);
      const w = 820, h = 190; x.shadowColor = 'rgba(0,0,0,.35)'; x.shadowBlur = 40; x.shadowOffsetY = 18; x.fillStyle = '#fff'; rrect(x, -w / 2, -h / 2, w, h, 95); x.fill(); x.shadowColor = 'transparent';
      x.fillStyle = P1; x.beginPath(); x.moveTo(-w / 2 + 95, -42); x.lineTo(-w / 2 + 95, 42); x.lineTo(-w / 2 + 165, 0); x.closePath(); x.fill();
      x.textAlign = 'left'; x.textBaseline = 'middle'; x.fillStyle = INK; x.font = `600 40px ${OUT}`; x.fillText('FREE ON', -w / 2 + 205, -36); x.font = `400 82px ${AN}`; x.fillStyle = P1; x.fillText('GOOGLE PLAY', -w / 2 + 200, 30);
      x.restore();
    }
    const sk = ease((T - 1.1) / .4); x.globalAlpha = sk; x.textAlign = 'center'; x.font = `600 38px ${OUT}`; x.fillStyle = '#d9c8ff'; x.fillText('Search “Tap Trap” on Google Play', OW / 2, 1660); x.globalAlpha = 1;
  }
  function composite(x, D, p, t) {
    x.setTransform(1, 0, 0, 1, 0, 0); x.fillStyle = INK; x.fillRect(0, 0, OW, OH);
    if (p.outro && t >= D.outroT) { outro(x, D, p, t); return; }
    /* camera: opens tight on the board, settles to the full phone; small shake on a fail */
    const st = (() => { try { const r = E.W.document.getElementById('stage').getBoundingClientRect(); return { x: (r.left + r.width / 2) * K, y: (r.top + r.height / 2) * K }; } catch (e) { return { x: OW / 2, y: OH / 2 }; } })();
    const intro = clamp(1 - t / 1.4, 0, 1), qz = D.quiz && t > D.quiz.t0 && t < D.quiz.t1 + .3 ? 1 : 0;
    const zt = 1 + .2 * easeIO(intro) + .05 * qz; D.cam.z += (zt - D.cam.z) * .25;
    const fx = OW / 2 + (st.x - OW / 2) * (D.cam.z - 1) / .2, fy = OH / 2 + (st.y - OH / 2) * (D.cam.z - 1) / .2;
    D.cam.cx += (fx - D.cam.cx) * .25; D.cam.cy += (fy - D.cam.cy) * .25;
    let sx = 0, sy = 0; if (D.shake > 0) { sx = (Math.random() - .5) * 46 * D.shake; sy = (Math.random() - .5) * 46 * D.shake; D.shake = Math.max(0, D.shake - 1 / FPS / .5); }
    const z = D.cam.z;
    x.save(); x.translate(OW / 2 + sx, OH / 2 + sy); x.scale(z, z); x.translate(-D.cam.cx, -D.cam.cy);
    x.drawImage(D.frame, 0, 0, OW, OH); x.restore();
    if (D.flash > 0) { x.fillStyle = `rgba(255,59,92,${D.flash * .35})`; x.fillRect(0, 0, OW, OH); D.flash = Math.max(0, D.flash - 1 / FPS / .35); }
    quizUI(x, D, t);
    finger(x, D, t);
    for (const c of D.caps) if (t >= c.t0 - .05 && t <= c.t1 + .05) caption(x, c, t);
  }

  /* ================= SOUND ================= */
  const BUF = {};
  async function loadBuf(ac, n) { if (BUF[n]) return BUF[n]; try { const a = await (await fetch('game/audio/' + n + '.ogg')).arrayBuffer(); BUF[n] = await ac.decodeAudioData(a); } catch (e) { BUF[n] = null; } return BUF[n]; }
  async function mixAudio(p, res) {
    const SR = 48000, total = res.total, ac = new OfflineAudioContext(2, Math.ceil(SR * total), SR);
    const comp = ac.createDynamicsCompressor(); comp.threshold.value = -14; comp.ratio.value = 4; comp.attack.value = .004; comp.release.value = .2;
    const master = ac.createGain(); master.gain.value = .95; comp.connect(master).connect(ac.destination);
    const sfx = ac.createGain(); sfx.gain.value = .95; sfx.connect(comp);
    const play = (b, t, v = 1, r = 1, bus = sfx) => { if (!b || t >= total) return; const s = ac.createBufferSource(); s.buffer = b; s.playbackRate.value = r; const gn = ac.createGain(); gn.gain.value = v; s.connect(gn).connect(bus); s.start(Math.max(0, t)); };
    const names = new Set(res.soundsV.map(e => e.n).concat([p.music, 'mus_result', 'go', 'fanfare', 'coins', 'ui_move', 'boom', 'tick', 'tick2', 'pause_in']));
    for (const n of names) await loadBuf(ac, n);
    /* the game's own music, softly under everything, handing over to the result theme at the outro */
    if (p.mvol > 0) {
      const m = ac.createGain(), end = p.outro ? res.outroT : total; m.gain.setValueAtTime(0, 0); m.gain.linearRampToValueAtTime(p.mvol, .5); m.gain.setValueAtTime(p.mvol, Math.max(.6, end - .3)); m.gain.linearRampToValueAtTime(0, end + .2); m.connect(comp);
      const mb = BUF[p.music]; if (mb) { const s = ac.createBufferSource(); s.buffer = mb; s.loop = true; s.connect(m); s.start(0, (p.seed % 7) * 3.3 % Math.max(1, mb.duration - 1)); }
      if (p.outro && BUF.mus_result) { const m2 = ac.createGain(); m2.gain.setValueAtTime(0, 0); m2.gain.setValueAtTime(0, res.outroT); m2.gain.linearRampToValueAtTime(p.mvol * 1.1, res.outroT + .4); m2.connect(comp); const s = ac.createBufferSource(); s.buffer = BUF.mus_result; s.connect(m2); s.start(res.outroT); }
    }
    for (const e of res.soundsV) play(BUF[e.n], e.t, e.v * .95, e.r);
    play(BUF.go, .05, .7);
    if (p.outro) { play(BUF.fanfare, res.outroT + .15, .8); play(BUF.coins, res.outroT + .75, .6); }
    return await ac.startRendering();
  }
  function wav(buf) {
    const N = buf.length, L = buf.getChannelData(0), R = buf.numberOfChannels > 1 ? buf.getChannelData(1) : L, pcm = new Int16Array(N * 2);
    for (let i = 0; i < N; i++) { pcm[i * 2] = clamp(L[i], -1, 1) * 32767; pcm[i * 2 + 1] = clamp(R[i], -1, 1) * 32767; }
    const hd = new DataView(new ArrayBuffer(44)), ws = (p, s) => [...s].forEach((c, k) => hd.setUint8(p + k, c.charCodeAt(0)));
    ws(0, 'RIFF'); hd.setUint32(4, 36 + pcm.byteLength, true); ws(8, 'WAVE'); ws(12, 'fmt '); hd.setUint32(16, 16, true); hd.setUint16(20, 1, true); hd.setUint16(22, 2, true); hd.setUint32(24, buf.sampleRate, true); hd.setUint32(28, buf.sampleRate * 4, true); hd.setUint16(32, 4, true); hd.setUint16(34, 16, true); ws(36, 'data'); hd.setUint32(40, pcm.byteLength, true);
    return new Blob([hd.buffer, pcm.buffer], { type: 'audio/wav' });
  }

  /* ================= MP4 ================= */
  let FF = null;
  async function ffmpeg() {
    if (FF) return FF;
    if (!window.FFmpegWASM) await new Promise((res, rej) => { const s = document.createElement('script'); s.src = '/beat-sanx/play/ffmpeg/ffmpeg.js'; s.onload = res; s.onerror = () => rej(new Error('Could not load the video joiner')); document.head.appendChild(s); });
    FF = new FFmpegWASM.FFmpeg();
    await FF.load({ coreURL: new URL('/beat-sanx/play/ffmpeg/ffmpeg-core.js', location.href).href, wasmURL: new URL('/beat-sanx/play/ffmpeg/ffmpeg-core.wasm', location.href).href });
    return FF;
  }
  const canHD = () => !!(window.VideoEncoder && window.VideoFrame);
  async function render(opts, o = {}) {
    if (!canHD()) throw new Error('This browser cannot make HD video. Please use Chrome or Edge on a laptop.');
    const p = planFor(opts), cv = document.createElement('canvas'); cv.width = OW; cv.height = OH;
    const chunks = []; let err = null;
    const enc = new VideoEncoder({ output: c => { const b = new Uint8Array(c.byteLength); c.copyTo(b); chunks.push(b); }, error: e => { err = e; } });
    let cfg = null;
    for (const codec of ['avc1.640028', 'avc1.4d0028', 'avc1.42e028']) { const c2 = { codec, width: OW, height: OH, bitrate: 12e6, framerate: FPS, latencyMode: 'quality', avc: { format: 'annexb' } }; try { if ((await VideoEncoder.isConfigSupported(c2)).supported) { cfg = c2; break; } } catch (e) { } }
    if (!cfg) throw new Error('HD encoder not available in this browser');
    enc.configure(cfg);
    const pv = o.preview ? o.preview.getContext('2d') : null; let thumb = null, res;
    const t0 = performance.now();
    try {
      res = await run(p, {
        canvas: cv, abort: o.abort,
        onFrame: async (i, N, t) => {
          if (err) throw err;
          const vf = new VideoFrame(cv, { timestamp: Math.round(i * 1e6 / FPS), duration: Math.round(1e6 / FPS) });
          enc.encode(vf, { keyFrame: i % (FPS * 2) === 0 }); vf.close();
          if (!thumb && t >= 1.6) { thumb = document.createElement('canvas'); thumb.width = OW; thumb.height = OH; thumb.getContext('2d').drawImage(cv, 0, 0); }
          while (enc.encodeQueueSize > 4) await sleep(2);
          if (pv && i % 2 === 0) pv.drawImage(cv, 0, 0, o.preview.width, o.preview.height);
          if (o.onProgress && i % 3 === 0) { const el = (performance.now() - t0) / 1000, eta = i > 10 ? el / i * (N - i) : 0; o.onProgress(.02 + .8 * i / N, 'Filming the real game', eta); }
        }
      });
      await enc.flush();
    } finally { try { enc.close(); } catch (e) { } }
    if (err) throw err;
    o.onProgress && o.onProgress(.84, 'Mixing the game sounds');
    const ab = await mixAudio(p, res), wv = new Uint8Array(await wav(ab).arrayBuffer());
    o.onProgress && o.onProgress(.9, 'Joining HD video + sound');
    const n = chunks.reduce((a, b) => a + b.length, 0), h264 = new Uint8Array(n); let q = 0; for (const c of chunks) { h264.set(c, q); q += c.length; }
    const ff = await ffmpeg();
    await ff.writeFile('v.h264', h264); await ff.writeFile('a.wav', wv);
    await ff.exec(['-r', String(FPS), '-i', 'v.h264', '-i', 'a.wav', '-map', '0:v', '-map', '1:a', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '192k', '-shortest', '-movflags', '+faststart', 'out.mp4']);
    const data = await ff.readFile('out.mp4'); for (const f of ['v.h264', 'a.wav', 'out.mp4']) { try { await ff.deleteFile(f); } catch (e) { } }
    o.onProgress && o.onProgress(1, 'Done');
    return { blob: new Blob([data.buffer], { type: 'video/mp4' }), thumb: thumbnail(p, thumb), plan: p, captions: captionsFor(p) };
  }
  function thumbnail(p, frame) {
    const c = document.createElement('canvas'); c.width = OW; c.height = OH; const x = c.getContext('2d');
    if (frame) x.drawImage(frame, 0, 0); else { x.fillStyle = P1; x.fillRect(0, 0, OW, OH); }
    const gr = x.createLinearGradient(0, 0, 0, OH); gr.addColorStop(0, 'rgba(29,10,82,.15)'); gr.addColorStop(1, 'rgba(29,10,82,.75)'); x.fillStyle = gr; x.fillRect(0, 0, OW, OH);
    if (ICON.complete) { x.save(); rrect(x, OW / 2 - 130, 1560, 260, 260, 58); x.clip(); x.drawImage(ICON, OW / 2 - 130, 1560, 260, 260); x.restore(); }
    return c;
  }
  function captionsFor(p) {
    const tags = { fail99: '#hardgame #rage #fail', quiz: '#iqtest #braintest #puzzle', handsoff: '#challenge #dontlaugh #trytonot', impossible: '#impossible #hardestgame #challenge', speedrun: '#satisfying #speedrun #oddlysatisfying' }[p.style];
    const plain = p.hook.replace(/[^\x20-\x7E]/g, '').trim();
    return `TITLE\n${plain} #shorts\n\nDESCRIPTION\n${p.hook}\n${p.cta}\n\nTap Trap: tap the gems, dodge the bombs, survive 120 tricky traps, weekly events and IMPOSSIBLE 100.\nFree on Google Play: ${PLAY_URL}\n\nHASHTAGS\n#TapTrap #shorts #mobilegame #reflex #brain ${tags} #games #gaming\n`;
  }

  return { boot, render, planFor, STYLES, LENGTHS, canHD, E, FPS };
})();
