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


  /* ================= PLAN ================= */
  const LENGTHS = { short: 15, standard: 25, long: 40 };
  let OCTX = null; const octx = () => OCTX || (OCTX = new OfflineAudioContext(1, 1, 44100));
  async function resolveMusic(o, st) {
    let v = o.music || 'auto'; if (v === 'auto') v = st.music;
    if (v === 'none') return { type: 'none', bpm: 120, name: 'No music' };
    if (v === 'upload' && o.song) return { type: 'song', song: o.song, bpm: o.song.bpm, name: o.song.name };
    if (MUSIC.GAME[v]) { const s = await MUSIC.gameSong(v, octx()); return { type: 'song', song: s, bpm: s.bpm, name: MUSIC.GAME[v].name }; }
    const tr = MUSIC.byId(v) || MUSIC.byId(st.music); return { type: 'builtin', id: tr.id, bpm: tr.bpm, name: tr.name };
  }
  function planFor(o) {
    const st = CAT.S[o.style], R = mulberry(o.seed), pick = a => a[Math.floor(R() * a.length)];
    const len = LENGTHS[o.length] || 25, outroL = o.outro === false ? 0 : 3.4;
    let L = o.level || (st.L ? Math.round(st.L[0] + R() * (st.L[1] - st.L[0])) : st.mode === 'boss' ? (2 + Math.floor(R() * 40)) * 10 : 1);
    if (st.mode === 'boss') L = Math.max(10, Math.ceil(L / 10) * 10);
    else if (st.mode === 'level' && !o.level && L % 10 === 0) L += 3;
    const p = { style: o.style, st, seed: o.seed, L, target: len, outro: outroL, contentEnd: len - outroL, speed: st.speed || 1, react: st.react || [.4, .7],
      mvol: (o.mvol == null ? .6 : o.mvol) * (st.mvol || 1), punches: o.punches !== false && st.punch !== 'chill', trig: new Set(o.triggers || []), part: +o.part || 0, sync: o.sync !== false };
    if (st.quiz) { p.quiz = st.quiz; p.quizN = st.quizN || clamp(Math.round((p.contentEnd - 1.5) / (st.quiz + 2.3)), 2, 7); }
    p.hook = ((o.hook && o.hook.trim()) || pick(st.hooks)).replace('{L}', L).replace('{Q}', p.quizN || 4);
    p.cta = pick(st.cta); p.pov = st.povs ? p.hook : null; p.label = st.label || '';
    if (st.twists) {
      const tw = st.twists.slice().sort(() => R() - .5); p.twists = tw.slice(0, 2);
      const TH = { flip: 'UPSIDE DOWN CHALLENGE 🙃', mirror: 'THE SCREEN IS MIRRORED 😵', lights: 'LIGHTS OFF MODE 🔦', shrink: 'THE SCREEN KEEPS SHRINKING 😵', searchlight: 'PLAYING IN THE DARK 🔦' };
      if (!(o.hook && o.hook.trim())) p.hook = TH[p.twists[0]] || p.hook;
    }
    if (st.fail === 'end' || st.fail === 'gotcha') p.failTime = Math.max(3.4, p.contentEnd - (st.mode === 'ho' ? 4.2 : 3.3));
    if (st.segs) p.segT = p.contentEnd * .45;
    return p;
  }
  /* game config, always built with the real game's own config builders */
  function poolFor(name, allowHO, think) {
    const ok = E.solvable.filter(x => allowHO || x !== 'handsoff'), act = new Set(g('[...ACTION]'));
    let ids;
    if (!name) ids = ok;
    else if (name === 'THINK') ids = ok.filter(x => !act.has(x));
    else if (name === 'ACTION') ids = ok.filter(x => act.has(x));
    else if (name === 'HARD') ids = ok.filter(x => [...CAT.POOLS.LOGIC, ...CAT.POOLS.EYE, 'fractions', 'percent', 'estimate', 'mathsigns', 'magicsq', 'sudoku', 'roman', 'clockmath', 'math'].includes(x));
    else ids = ok.filter(x => (CAT.POOLS[name] || []).includes(x));
    if (think) { const th = ids.filter(x => !act.has(x)); if (th.length >= 3) ids = th; }
    if (ids.length < 3) ids = Array.from(new Set(ids.concat(ok.filter(x => !act.has(x)))));
    return ids;
  }
  function cfgFor(p, seg, si) {
    const st = p.st, mode = seg ? 'level' : st.mode, L = seg ? seg.L : p.L;
    let c;
    if (mode === 'ho') c = g(`modeCfg('endless', { pool: ['handsoff'], first: 'handsoff', hearts: 3, dOff: 3, trapP: .3, title: 'HANDS OFF', bombs: 0, noBombs: true })`);
    else if (mode === 'imp') c = { mode: 'impossible', title: 'IMPOSSIBLE 100', hearts: 1, goal: { type: 'clear', value: 100 }, pool: poolFor(null), mechs: ['impossible'], bossEvery: 10, speed: 1.05, ramp: .03, revive: false, noRevive: true, dOff: 1, scene: 'w3', feverEvery: 10, target: 100, conts: 0, noHeartBoost: true };
    else if (mode === 'endless') c = g('(o => modeCfg("endless", o))')({ pool: poolFor(st.pool, false, !!st.quiz), hearts: 3, dOff: st.dOff || 2, trapP: .35, bombs: 0, noBombs: !!st.quiz });
    else {
      c = g(`levelCfg(${L})`);
      const pool = c.pool.filter(x => poolFor(null).includes(x));
      c.pool = pool.length >= 3 ? pool : poolFor(null).slice(0, 24);
      if (!c.pool.includes(c.first)) c.first = c.pool[0];
      if (c.featured && !c.pool.includes(c.featured)) c.featured = null;
      c.hearts = 3; c.mech = null; c.mechs = p.twists ? p.twists.slice() : [];
      if (st.bombs) c.bombs = st.bombs;
    }
    c.seed = (p.seed + (si || 0) * 7919) >>> 0;
    return c;
  }

  /* ================= THE RUN (director + player + beat sync + picture + compositor) ================= */
  async function run(p, o) {
    const W = E.W, ST = W.STU, st = p.st, R = mulberry(p.seed * 7 + 3), pick = a => a[Math.floor(R() * a.length)];
    const B = 60 / p.bpm, BAR = B * 4;
    const snap = (t, div = 1) => { const s = B / div; return Math.ceil((t - .004) / s) * s; };
    const snapBar = t => snap(t, .25);
    const S_ = () => { try { return g('S'); } catch (e) { return null; } };
    const startSeg = si => {
      g(`(() => { try { SHEETS.slice().forEach(s => s.close()); } catch (e) { } try { if (S) S.ended = true; } catch (e) { } go('home'); })()`);
      for (let i = 0; i < 12; i++) ST.step(1 / 30);
      const cfg = cfgFor(p, p.st.segs ? p.st.segs[si] : null, si);
      W.__STU_END = null;
      g('(cfg => startRun(cfg, r => { window.__STU_END = r; try { onRunEnd(r); } catch (e) { } }))')(cfg);
      for (let k = 0; k < 120; k++) { const S0 = S_(); if (S0 && (S0.phase === 'intro' || S0.phase === 'play')) break; ST.step(1 / 30); }
    };
    ST.seed(p.seed); ST.sounds.length = 0;
    startSeg(0);
    const out = o.canvas, x = out.getContext('2d');
    let N = Math.round(p.target * FPS);
    const D = { t: 0, frozenUntil: 0, frame: null, last: null, cur: null, taps: [], finger: { x: OW / 2, y: OH * .62, vis: 0, tx: 0, ty: 0, t0: 0, from: null, press: -9 }, caps: [],
      endT: -1, outroT: p.contentEnd, cam: { z: 1.22, cx: OW / 2, cy: OH * .5 }, shake: 0, flash: 0, wflash: 0, quiz: null, qn: 0, soundsV: [], soundIdx: ST.sounds.length,
      fails: [], cuts: [], pops: [], drop: null, si: 0, won: 0, hearts: null, lastPunch: -9, roundStart: 0, react: [], runT: 0, failPlanned: 0, segFails: 0, lastFailRound: -9, hold: null };
    const S0 = S_(); D.hearts = S0 ? S0.hearts : 3; D.won = S0 ? S0.won : 0;
    const cap = c => { D.caps.push(c); if (c.kind !== 'hook' && c.kind !== 'versus') D.pops.push(c.t0); };
    cap({ t0: 0, t1: 2.6, text: p.hook, kind: 'hook' });
    const dropPlan = snapBar(p.contentEnd * .55), teaseT = snapBar(p.contentEnd * .3), segT = p.segT ? snapBar(p.segT) : 0;
    if (p.trig.has('tease') && st.label !== 'WAIT FOR IT… 👀') cap({ t0: teaseT, t1: teaseT + 1.9, text: 'WATCH TILL THE END 👀', kind: 'sticker' });
    let roundsSeen = 0;
    for (let i = 0; i < N; i++) {
      if (o.abort && o.abort()) throw new Error('Stopped');
      const t = i / FPS; D.t = t;
      if (p.outro && D.endT < 0 && D.failPlanned && !D.fails.length && !D.ext && t >= D.outroT - .05) { D.ext = 1; D.outroT = Math.min(D.failPlanned + 1.6, p.contentEnd + 2.2); N = Math.round((D.outroT + p.outro) * FPS); }
      const inOutro = p.outro && t >= D.outroT;
      const frozen = t < D.frozenUntil || inOutro;
      const sg = st.segs ? st.segs[D.si] : null, speed = (sg && sg.speed) || p.speed, react = (sg && sg.react) || p.react, failMode = sg ? sg.fail : st.fail;
      if (!frozen) {
        ST.step(speed / FPS); D.runT += speed / FPS;
        while (D.soundIdx < ST.sounds.length) { const e = ST.sounds[D.soundIdx++]; D.soundsV.push({ t: t + Math.max(0, (e.t - ST.GT / 1000)) / speed, n: e.n, v: e.v, r: e.r }); }
      }
      const S = S_();
      /* ---- events read from the real game: wins, lost hearts, run end ---- */
      if (S && !inOutro) {
        if (S.won > D.won) {
          D.won = S.won; D.react.push(Math.max(.12, (D.firstTap != null ? D.firstTap : t) - D.roundStart));
          if (p.punches && !p.quiz && t - D.lastPunch > 2.6 && t > 3 && R() < .7 && !(D.failPlanned && D.failPlanned > t)) { const t0 = p.sync ? snap(t + .05, 2) : t + .1; cap({ t0, t1: t0 + 1.15, text: st.punch === 'win' ? pick(CAT.P.win) : st.punch === 'rage' ? pick(CAT.P.win) : pick(CAT.P.win), kind: 'punch' }); D.lastPunch = t0; }
          if (st.dock === 'streak' && S.streak && S.streak % 5 === 0 && S.streak !== D.lastStreakCap) { D.lastStreakCap = S.streak; cap({ t0: t + .1, t1: t + 1.4, text: `x${S.streak} STREAK 🔥`, kind: 'punch' }); D.lastPunch = t; }
        }
        if (S.hearts < D.hearts) {
          D.fails.push(t); D.segFails++; D.shake = st.calm ? .2 : .5; D.flash = 1;
          cap({ t0: t + .1, t1: t + 1.5, text: st.mode === 'ho' ? 'GOTCHA! 😈' : st.punch === 'rage' || failMode === 'rage' ? pick(CAT.P.rage) : pick(CAT.P.fail), kind: 'stamp' });
          if (D.drop == null) D.drop = t;
          if (failMode === 'end' || failMode === 'gotcha') { if (D.endT < 0) D.endT = t + (st.mode === 'imp' ? 1.4 : 1.3); }
          if (p.outro && D.endT > D.outroT) { D.outroT = Math.min(p.sync ? snap(D.endT) : D.endT, p.contentEnd + 2.4); N = Math.round((D.outroT + p.outro) * FPS); }
        }
        D.hearts = S.hearts;
        if (W.__STU_END && D.endT < 0) D.endT = t + (failMode === 'rage' ? 2.2 : 2.6);
      }
      /* ---- segment switch: Level 1 → Level 999, Noob → Pro ---- */
      if (st.segs && D.si === 0 && t >= segT && !inOutro && !D.taps.some(tp => !tp.done && tp.at < t + .2)) {
        D.si = 1; D.cur = null; D.cuts.push(t); D.wflash = 1; D.frozenUntil = t + 1.35; D.taps = []; D.finger.vis = 0; D.quiz = null;
        if (D.drop == null || D.drop < t) D.drop = t;
        cap({ t0: t, t1: t + 1.35, text: st.segs[1].label, kind: 'versus', sub: st.segs[0].label });
        startSeg(1); const S1 = S_(); D.hearts = S1 ? S1.hearts : 3; D.won = S1 ? S1.won : 0; D.soundIdx = ST.sounds.length; D.segFails = 0;
      }
      /* ---- director: plan the player's move for each new trap ---- */
      if (!inOutro && !frozen && S && !S.ended && S.phase === 'play' && S.ctx && S.ctx !== D.cur) {
        D.cur = S.ctx; roundsSeen++; D.roundStart = t; D.firstTap = null;
        const rec = S.ctx.__rec, lastSeg = !st.segs || D.si === st.segs.length - 1;
        let isFail = false;
        if ((failMode === 'end' && lastSeg) && !D.failPlanned && t >= p.failTime) isFail = true;
        if (failMode === 'gotcha' && !D.failPlanned && t >= p.failTime && S.mg === 'handsoff') isFail = true;
        if (failMode === 'rage' && roundsSeen - D.lastFailRound >= 2 && roundsSeen >= 2 && t < p.contentEnd - 1.6 && (!sg || D.segFails < 2) && S.hearts > 0) isFail = true;
        if (isFail) D.lastFailRound = roundsSeen;
        let sol = null; try { sol = rec ? ST.solve(rec) : null; } catch (e) { sol = null; }
        let at = t + react[0] + R() * (react[1] - react[0]);
        if (st.last) at = t + Math.max(.35, (S.mgDur || 2) * .84 - (S.mgT || 0)) / speed;
        if (p.quiz && !isFail) {
          D.qn++; const q0 = p.sync ? snap(t + .3) : t + .3, q1 = p.sync ? snap(q0 + p.quiz) : q0 + p.quiz;
          D.quiz = { t0: q0, t1: q1, n: D.qn, of: p.quizN }; D.frozenUntil = q1; at = q1 + (p.sync ? B / 2 : .3); D.cuts.push(q1);
          for (let q = 0; q < 3; q++) D.soundsV.push({ t: q0 + q * (q1 - q0) / 3, n: q < 2 ? 'tick' : 'tick2', v: .9, r: 1 });
          D.soundsV.push({ t: q0, n: 'pause_in', v: .7, r: 1 });
          if (p.punches && D.qn > 1) cap({ t0: q1 + 1.0, t1: q1 + 2.1, text: pick(CAT.P.quiz), kind: 'punch' });
          if (p.trig.has('stat') && D.qn === p.quizN) cap({ t0: q0 + .1, t1: q1, text: 'ONLY 3% GET THIS ONE ⚠️', kind: 'warn' });
        } else if (p.sync && !st.last) {
          at = isFail ? (snapBar(at) - at < 1.0 ? snapBar(at) : snap(at)) : snap(at, 2);
        }
        if (isFail) {
          D.failPlanned = at;
          if (st.punch === 'tense' || failMode === 'end') cap({ t0: Math.max(t, at - 1.0), t1: at - .05, text: st.mode === 'ho' ? 'DON’T… 😬' : pick(CAT.P.tense), kind: 'punch' });
          if (p.trig.has('stat') && failMode !== 'rage') cap({ t0: Math.max(t, at - 1.9), t1: Math.max(t + .6, at - 1.05), text: '97% FAIL HERE ⚠️', kind: 'warn' });
          if (st.mode === 'ho') {
            const el = W.document.querySelector('#stage .ho-next, #stage .ho-btn, #stage .ho-gem, #stage .ho-shake, #stage .lure, #stage .ho-fuse');
            D.taps.push({ at, el: el || S.ctx.el });
          } else {
            const bomb = W.document.querySelector('#stage .bombopt, #stage .bomblayer > *');
            if (bomb) D.taps.push({ at, el: bomb });
            else { const fm = rec ? ST.failMove(rec) : null; if (fm) D.taps.push({ at, a: fm }); else D.taps.push({ at, el: S.ctx.el }); }
          }
        } else if (sol && sol.tw) { /* hands off: the right move is no move */ }
        else if (sol && sol.length) { let tt = at; for (const a of sol) { D.taps.push({ at: tt, a }); tt = p.sync ? snap(tt + (a.sw ? .42 : .2), 2) : tt + (a.sw ? .5 : .32 + R() * .12); } }
        else if (rec) D.taps.push({ at, win: true });
      }
      /* ---- the drop, the big beat moment for clean styles ---- */
      if (D.drop == null && !st.segs && failMode !== 'end' && failMode !== 'gotcha' && t >= dropPlan) {
        D.drop = dropPlan; D.wflash = .55; if (p.punches) cap({ t0: t, t1: t + 1.2, text: st.dock === 'streak' ? 'FEVER MODE 🔥' : pick(['UNSTOPPABLE 🔥', 'NEXT LEVEL ⚡', 'ON FIRE 🔥']), kind: 'punch' }); D.lastPunch = t;
        if (p.trig.has('stat') && !p.quiz && failMode !== 'rage') cap({ t0: t - 1.4, t1: t - .1, text: 'ONLY 1% GET THIS FAR ⚠️', kind: 'warn' });
      }
      /* ---- the player's hand ---- */
      for (const tp of D.taps) {
        if (tp.done) continue;
        const lead = Math.min(.3, Math.max(.12, tp.at - t));
        if (t >= tp.at - .3 && !tp.aimed) {
          tp.aimed = 1;
          let el = tp.el, sw = null;
          if (tp.a) { if (tp.a.sw) sw = tp.a.sw; else el = S && S.ctx ? ST.byPath(S.ctx.el, tp.a.p) : null; }
          const sr = (() => { try { const r = W.document.getElementById('stage').getBoundingClientRect(); return { x: (r.left + r.width / 2) * K, y: (r.top + r.height / 2) * K, w: r.width * K, h: r.height * K }; } catch (e) { return { x: OW / 2, y: OH / 2, w: OW, h: OW }; } })();
          D.finger.from = { x: D.finger.x, y: D.finger.y }; D.finger.t0 = t; D.finger.dur = lead; D.finger.vis = 1;
          if (sw) { tp.sw = sw; tp.fx0 = sr.x + (sw === 'left' ? sr.w * .2 : sw === 'right' ? -sr.w * .2 : 0); tp.fy0 = sr.y + (sw === 'up' ? sr.h * .22 : sw === 'down' ? -sr.h * .22 : 0); tp.fx1 = sr.x + (sw === 'left' ? -sr.w * .3 : sw === 'right' ? sr.w * .3 : 0); tp.fy1 = sr.y + (sw === 'up' ? -sr.h * .3 : sw === 'down' ? sr.h * .3 : 0); D.finger.tx = tp.fx0; D.finger.ty = tp.fy0; }
          else if (el && el.getBoundingClientRect) { const r = el.getBoundingClientRect(); tp.el = el; D.finger.tx = (r.left + r.width / 2) * K; D.finger.ty = (r.top + r.height * .55) * K; }
          else { D.finger.tx = sr.x; D.finger.ty = sr.y; }
        }
        if (t >= tp.at && !tp.done) {
          tp.done = 1; D.lastTap = t; if (D.firstTap == null) D.firstTap = t;
          const S2 = S_();
          if (tp.sw) { D.finger.swipe = { t0: t, x0: tp.fx0, y0: tp.fy0, x1: tp.fx1, y1: tp.fy1 }; try { S2 && S2.ctx && S2.ctx.onSwipe && S2.ctx.onSwipe(tp.sw); } catch (e) { } }
          else if (tp.win) { try { S2 && S2.ctx && S2.ctx.win(); } catch (e) { } D.finger.press = t; }
          else if (tp.el) { const r = tp.el.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height / 2; try { tp.el.dispatchEvent(new W.PointerEvent('pointerdown', { bubbles: true, cancelable: true, clientX: cx, clientY: cy, pointerId: 1, pointerType: 'touch', isPrimary: true })); W.document.dispatchEvent(new W.PointerEvent('pointerup', { bubbles: true, clientX: cx, clientY: cy, pointerId: 1, pointerType: 'touch' })); } catch (e) { } D.finger.press = t; }
        }
      }
      D.taps = D.taps.filter(tp => !tp.done || t - tp.at < 2);
      /* ---- ending: outro lands on the beat ---- */
      if (D.endT > 0 && p.outro && t >= D.endT && D.outroT > t) { D.outroT = p.sync ? snap(t) : t; N = Math.min(N, Math.round((D.outroT + p.outro) * FPS)); }
      if (D.endT > 0 && !p.outro && t >= D.endT + .4) N = Math.min(N, i + 1);
      /* ---- picture ---- */
      if (!frozen || !D.frame) { D.frame = await snapshot(); if (!D.last) { D.last = document.createElement('canvas'); D.last.width = OW; D.last.height = OH; } D.last.getContext('2d').drawImage(D.frame, 0, 0); }
      composite(x, D, p, t, N, S);
      if (o.onFrame) { const r = o.onFrame(i, N, t); if (r && r.then) await r; }
    }
    const total = N / FPS;
    if (o.debug) window.__stuDbg = { failPlanned: D.failPlanned, fails: D.fails, outroT: D.outroT, endT: D.endT, ext: D.ext, failTime: p.failTime, contentEnd: p.contentEnd, caps: D.caps.map(c => [c.kind, c.text, +c.t0.toFixed(2)]) };
    return { soundsV: D.soundsV, fails: D.fails.filter(f => f < D.outroT), total, outroT: p.outro ? Math.min(D.outroT, total) : total + 1, drop: D.drop != null ? D.drop : dropPlan, cuts: D.cuts, pops: D.pops.filter(v => v < total) };
  }

  /* ================= COMPOSITOR ================= */
  const ICON = new Image(); ICON.src = 'icon.png';
  const GPLAY = new Image(); GPLAY.src = 'gplay.png';
  function rrect(x, X, Y, w, h, r) { x.beginPath(); x.moveTo(X + r, Y); x.arcTo(X + w, Y, X + w, Y + h, r); x.arcTo(X + w, Y + h, X, Y + h, r); x.arcTo(X, Y + h, X, Y, r); x.arcTo(X, Y, X + w, Y, r); x.closePath(); }
  function fitText(x, s, font, size, maxW) { let z = size; x.font = font.replace('{z}', z); while (x.measureText(s).width > maxW && z > 24) { z -= 4; x.font = font.replace('{z}', z); } return z; }
  function wrap(x, s, maxW) { const w = s.split(' '), L = []; let cur = ''; for (const k of w) { const t = cur ? cur + ' ' + k : k; if (x.measureText(t).width > maxW && cur) { L.push(cur); cur = k; } else cur = t; } if (cur) L.push(cur); return L; }
  function caption(x, c, t, p) {
    const a = clamp((t - c.t0) / .26, 0, 1), b = clamp((c.t1 - t) / .2, 0, 1), k = Math.min(back(a), b); if (k <= 0) return;
    x.save(); x.textAlign = 'center'; x.textBaseline = 'middle';
    if (c.kind === 'hook') {
      x.font = `400 120px ${AN}`; const lines = wrap(x, c.text, 900).slice(0, 3); const z = Math.min(120, ...lines.map(l => fitText(x, l, `400 {z}px ${AN}`, 120, 900)));
      x.font = `400 ${z}px ${AN}`; const lh = z * 1.08, h = lines.length * lh + 70;
      x.translate(OW / 2, 270 + h / 2); x.scale(.6 + .4 * k, .6 + .4 * k); x.rotate(-.025); x.globalAlpha = Math.min(1, k * 1.4);
      const wMax = Math.max(...lines.map(l => x.measureText(l).width)) + 110;
      x.fillStyle = 'rgba(29,10,82,.35)'; rrect(x, -wMax / 2 + 10, -h / 2 + 16, wMax, h, 34); x.fill();
      const gr = x.createLinearGradient(-wMax / 2, -h / 2, wMax / 2, h / 2); gr.addColorStop(0, P1); gr.addColorStop(1, P2); x.fillStyle = gr; rrect(x, -wMax / 2, -h / 2, wMax, h, 34); x.fill();
      x.lineWidth = 8; x.strokeStyle = '#fff'; x.stroke(); x.fillStyle = '#fff';
      lines.forEach((l, i) => { x.shadowColor = 'rgba(29,10,82,.5)'; x.shadowOffsetY = 6; x.fillText(l, 0, -h / 2 + 35 + lh * (i + .5)); });
    } else if (c.kind === 'stamp') {
      x.font = `400 150px ${AN}`; const z = fitText(x, c.text, `400 {z}px ${AN}`, 150, 940);
      x.translate(OW / 2, OH * .43); x.rotate(-.08); x.scale(1.6 - .6 * back(a), 1.6 - .6 * back(a)); x.globalAlpha = b;
      x.lineWidth = 22; x.strokeStyle = '#fff'; x.lineJoin = 'round'; x.strokeText(c.text, 0, 0); x.fillStyle = RED; x.fillText(c.text, 0, 0);
    } else if (c.kind === 'punch' || c.kind === 'sticker') {
      /* punch lines: white sticker, violet text; triggers: violet sticker, white text with a wiggle */
      x.font = `400 76px ${AN}`; const z = fitText(x, c.text, `400 {z}px ${AN}`, 76, 860), w = x.measureText(c.text).width + 76, h = z * 1.35;
      const rot = (c.kind === 'sticker' ? Math.sin(t * 9) * .035 : 0) + (((c.t0 * 7) % 2) > 1 ? -.045 : .045);
      x.translate(OW / 2, 1572); x.rotate(rot); x.scale(k, k);
      x.shadowColor = 'rgba(29,10,82,.4)'; x.shadowBlur = 24; x.shadowOffsetY = 10;
      x.fillStyle = c.kind === 'sticker' ? P1 : '#fff'; rrect(x, -w / 2, -h / 2, w, h, h / 2); x.fill(); x.shadowColor = 'transparent';
      x.lineWidth = 6; x.strokeStyle = c.kind === 'sticker' ? '#fff' : P1; x.stroke();
      x.fillStyle = c.kind === 'sticker' ? '#fff' : P1; x.fillText(c.text, 0, 4);
    } else if (c.kind === 'warn') {
      x.font = `400 66px ${AN}`; const z = fitText(x, c.text, `400 {z}px ${AN}`, 66, 880), h = z * 1.5;
      x.globalAlpha = Math.min(1, k * 1.3); x.translate(0, 1572);
      const blink = .82 + .18 * Math.sin(t * 18);
      x.fillStyle = `rgba(255,59,92,${.94 * blink})`; x.fillRect(0, -h / 2, OW, h);
      x.fillStyle = 'rgba(255,255,255,.18)'; for (let s = -2; s < 22; s++) { x.beginPath(); const sx = s * 60 + (t * 120) % 60; x.moveTo(sx, -h / 2); x.lineTo(sx + 26, -h / 2); x.lineTo(sx - 4, h / 2); x.lineTo(sx - 30, h / 2); x.closePath(); x.fill(); }
      x.fillStyle = '#fff'; x.fillText(c.text, OW / 2, 4);
    } else if (c.kind === 'versus') {
      const kk = back((t - c.t0) / .35), out2 = clamp((c.t1 - t) / .25, 0, 1);
      x.globalAlpha = out2; x.fillStyle = 'rgba(29,10,82,.6)'; x.fillRect(0, 0, OW, OH);
      x.translate(OW / 2, OH * .45); x.scale(kk, kk);
      x.font = `600 44px ${OUT}`; x.fillStyle = '#e4d6ff'; x.fillText(`AFTER ${c.sub}`, 0, -265);
      x.font = `400 64px ${AN}`; x.fillStyle = '#fff'; x.fillText('NOW…', 0, -190);
      x.font = `400 190px ${AN}`; const z = fitText(x, c.text, `400 {z}px ${AN}`, 190, 920), w = x.measureText(c.text).width + 120;
      const gr = x.createLinearGradient(-w / 2, 0, w / 2, 0); gr.addColorStop(0, P1); gr.addColorStop(1, P2); x.fillStyle = gr; rrect(x, -w / 2, -z * .62, w, z * 1.3, 40); x.fill(); x.lineWidth = 10; x.strokeStyle = '#fff'; x.stroke();
      x.fillStyle = '#fff'; x.fillText(c.text, 0, 10);
    }
    x.restore();
  }
  function quizUI(x, D, t) {
    const Q = D.quiz; if (!Q || t < Q.t0 - .1 || t > Q.t1 + .7) return;
    const dur = Q.t1 - Q.t0, k = back((t - Q.t0) / .35), out = clamp((Q.t1 + .7 - t) / .3, 0, 1), left = Math.max(0, Q.t1 - t), n = Math.max(1, Math.ceil(left / (dur / 3))), live = left > 0;
    x.save(); x.globalAlpha = out;
    const y = OH - 330 * Math.min(1, k) + 20;
    const gr = x.createLinearGradient(0, y, 0, OH); gr.addColorStop(0, P1); gr.addColorStop(1, '#4a1bb8'); x.fillStyle = gr;
    rrect(x, 30, y, OW - 60, 330, 46); x.fill(); x.lineWidth = 7; x.strokeStyle = 'rgba(255,255,255,.9)'; x.stroke();
    x.textAlign = 'left'; x.textBaseline = 'middle'; x.fillStyle = '#e4d6ff'; x.font = `800 36px ${OUT}`; x.fillText(`QUESTION ${Q.n} OF ${Q.of}`, 90, y + 78);
    x.fillStyle = '#fff'; x.font = `400 ${live ? 96 : 104}px ${AN}`; x.fillText(live ? 'PAUSE & ANSWER!' : 'ANSWER…', 86, y + 170);
    x.fillStyle = '#d4c2ff'; x.font = `600 34px ${OUT}`; x.fillText(live ? 'Say it before the timer ends' : 'Did you get it right?', 90, y + 250);
    const cx = OW - 175, cy = y + 160, R0 = 108;
    x.fillStyle = '#fff'; x.beginPath(); x.arc(cx, cy, R0, 0, Math.PI * 2); x.fill();
    x.strokeStyle = '#e7defa'; x.lineWidth = 16; x.beginPath(); x.arc(cx, cy, R0 - 20, 0, Math.PI * 2); x.stroke();
    x.strokeStyle = P1; x.lineCap = 'round'; x.beginPath(); x.arc(cx, cy, R0 - 20, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * (left / dur)); x.stroke();
    const ph = (left % (dur / 3)) / (dur / 3), pulse = live ? 1 + .14 * Math.max(0, (ph - .75) * 4) : 1;
    x.save(); x.translate(cx, cy + 6); x.scale(pulse, pulse); x.fillStyle = P1; x.font = `400 112px ${AN}`; x.textAlign = 'center'; x.fillText(live ? String(n) : '✓', 0, 0); x.restore();
    x.restore();
  }
  /* info dock: one clean violet panel over the booster bar, different data per style */
  function dock(x, D, p, t, S, beat) {
    const st = p.st, kind = st.dock; if (!kind || (D.quiz && t > D.quiz.t0 - .1 && t < D.quiz.t1 + .7)) return;
    const a = ease((t - 2.4) / .4); if (a <= 0) return;
    let lab = '', big = '', right = '', rlab = '', hot = false;
    const lv = st.segs ? st.segs[D.si].label : `LEVEL ${p.L}`;
    const hearts = S ? S.hearts : 0, score = S ? S.score : 0;
    if (kind === 'level') { lab = 'NOW PLAYING'; big = lv; right = '❤'.repeat(clamp(hearts, 0, 3)) || '💀'; rlab = 'LIVES'; }
    else if (kind === 'floor') { lab = 'IMPOSSIBLE 100'; big = `FLOOR ${S ? S.won + 1 : 1}`; right = hearts > 0 ? '❤' : '💀'; rlab = '1 LIFE'; }
    else if (kind === 'timer') { const s = D.runT; lab = 'RUN TIME'; big = `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}.${String(Math.floor((s % 1) * 100)).padStart(2, '0')}`; right = `${S ? Math.min(10, S.won) : 0}/10`; rlab = 'ROUNDS'; }
    else if (kind === 'reaction') { const r = D.react.slice(-1)[0]; lab = 'REACTION TIME'; big = r ? `${r.toFixed(2)}s` : '—'; const av = D.react.length ? D.react.reduce((u, v) => u + v, 0) / D.react.length : 0; right = av ? av.toFixed(2) : '—'; rlab = 'AVERAGE'; }
    else if (kind === 'streak') { lab = 'COMBO'; big = `x${S ? S.streak : 0}`; right = String(S ? S.won : 0); rlab = 'CLEARED'; hot = S && S.streak >= 5; }
    else if (kind === 'countdown') { const left = Math.max(0, 10 - (S ? S.won : 0)); lab = 'TRAPS LEFT'; big = left ? String(left) : 'DONE ✓'; right = String(score); rlab = 'SCORE'; }
    else if (kind === 'hearts') { lab = 'LIVES LEFT'; big = hearts > 0 ? '❤ '.repeat(hearts).trim() : 'GAME OVER 💀'; right = lv.replace('LEVEL ', ''); rlab = 'LEVEL'; hot = hearts <= 1; }
    else if (kind === 'left') { const l = S && S.phase === 'play' ? Math.max(0, (S.mgDur || 0) - (S.mgT || 0)) : 0; lab = 'TIME LEFT'; big = `${l.toFixed(1)}s`; hot = l > 0 && l < 1; right = lv.replace('LEVEL ', ''); rlab = 'LEVEL'; }
    else if (kind === 'seg') { lab = D.si ? 'NOW' : 'FIRST'; big = lv; right = String(score); rlab = 'SCORE'; }
    else if (kind === 'pov') { lab = 'POV'; big = p.pov.replace(/^POV:\s*/, ''); right = '❤'.repeat(clamp(hearts, 0, 3)) || '💀'; rlab = 'LIVES'; }
    else { lab = p.st.name.toUpperCase(); big = p.label || lv; right = String(score); rlab = 'SCORE'; }
    x.save(); x.globalAlpha = a;
    const y = 1668 + (1 - a) * 80, h = 212, sc = 1 + beat * .6;
    x.translate(OW / 2, y + h / 2); x.scale(sc, sc); x.translate(-OW / 2, -(y + h / 2));
    x.shadowColor = 'rgba(29,10,82,.45)'; x.shadowBlur = 30; x.shadowOffsetY = 12;
    const gr = x.createLinearGradient(40, y, OW - 40, y + h); gr.addColorStop(0, hot ? '#ff3b5c' : P1); gr.addColorStop(1, hot ? '#c81e45' : '#5525c4'); x.fillStyle = gr; rrect(x, 40, y, OW - 80, h, 46); x.fill(); x.shadowColor = 'transparent';
    x.lineWidth = 6; x.strokeStyle = 'rgba(255,255,255,.9)'; x.stroke();
    if (p.trig.has('part') && p.part) { x.font = `400 40px ${AN}`; const pw = x.measureText(`PART ${p.part}`).width + 44; x.fillStyle = '#fff'; rrect(x, 80, y - 30, pw, 60, 30); x.fill(); x.fillStyle = P1; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(`PART ${p.part}`, 80 + pw / 2, y + 2); }
    x.textAlign = 'left'; x.textBaseline = 'middle';
    x.fillStyle = '#e4d6ff'; x.font = `800 32px ${OUT}`; x.fillText(lab, 96, y + 64);
    x.fillStyle = '#fff'; const maxW = right ? 640 : 860; let z = fitText(x, big, `400 {z}px ${AN}`, kind === 'pov' ? 68 : 96, maxW); x.font = `400 ${z}px ${AN}`; x.fillText(big, 92, y + 140);
    if (right) {
      const cx = OW - 190; x.fillStyle = 'rgba(255,255,255,.16)'; rrect(x, cx - 120, y + 34, 240, h - 68, 30); x.fill();
      x.textAlign = 'center'; x.fillStyle = '#fff'; fitText(x, right, `400 {z}px ${AN}`, 70, 210); x.fillText(right, cx, y + 98);
      x.fillStyle = '#e4d6ff'; x.font = `800 26px ${OUT}`; x.fillText(rlab, cx, y + 152);
    }
    x.restore();
  }
  function rings(x, t) {
    let els = []; try { els = [...E.W.document.querySelectorAll('#stage .bombopt, #stage .bomblayer > *')]; } catch (e) { }
    for (const el of els) {
      const r = el.getBoundingClientRect(); if (!r.width) continue;
      const cx = (r.left + r.width / 2) * K, cy = (r.top + r.height / 2) * K, rad = Math.max(r.width, r.height) * K * .62, pu = (t * 2.2) % 1;
      x.save(); x.strokeStyle = RED; x.lineWidth = 9; x.globalAlpha = .9; x.beginPath(); x.arc(cx, cy, rad, 0, Math.PI * 2); x.stroke();
      x.globalAlpha = 1 - pu; x.lineWidth = 6; x.beginPath(); x.arc(cx, cy, rad * (1 + pu * .45), 0, Math.PI * 2); x.stroke();
      x.globalAlpha = 1; x.font = `400 34px ${AN}`; x.textAlign = 'center'; x.fillStyle = '#fff'; x.strokeStyle = RED; x.lineWidth = 8; x.lineJoin = 'round'; x.strokeText('NO!', cx, cy - rad - 22); x.fillStyle = RED; x.fillText('NO!', cx, cy - rad - 22);
      x.restore();
    }
  }
  function outro(x, D, p, t) {
    const T = t - D.outroT, k = ease(T / .5);
    x.save(); x.filter = 'blur(26px) saturate(1.2)'; x.drawImage(D.last, -40, -40, OW + 80, OH + 80); x.restore();
    const gr = x.createLinearGradient(0, 0, 0, OH); gr.addColorStop(0, 'rgba(116,58,232,.84)'); gr.addColorStop(1, 'rgba(29,10,82,.95)'); x.globalAlpha = k; x.fillStyle = gr; x.fillRect(0, 0, OW, OH); x.globalAlpha = 1;
    x.save(); x.translate(OW / 2, 640); x.rotate(T * .25); x.globalAlpha = .12 * k; x.fillStyle = '#fff'; for (let i = 0; i < 14; i++) { x.rotate(Math.PI * 2 / 14); x.beginPath(); x.moveTo(0, 0); x.lineTo(-70, -1500); x.lineTo(70, -1500); x.closePath(); x.fill(); } x.restore();
    const ik = back((T - .1) / .55), sz = 360 * ik;
    if (ICON.complete && sz > 0) { x.save(); x.shadowColor = 'rgba(0,0,0,.4)'; x.shadowBlur = 50; x.shadowOffsetY = 20; rrect(x, OW / 2 - sz / 2, 640 - sz / 2, sz, sz, sz * .22); x.clip(); x.drawImage(ICON, OW / 2 - sz / 2, 640 - sz / 2, sz, sz); x.restore(); }
    const tk = ease((T - .35) / .4);
    x.save(); x.globalAlpha = tk; x.translate(0, (1 - tk) * 40); x.textAlign = 'center'; x.textBaseline = 'middle';
    x.font = `400 170px ${AN}`; x.fillStyle = '#fff'; x.shadowColor = 'rgba(0,0,0,.35)'; x.shadowOffsetY = 10; x.fillText('TAP TRAP', OW / 2, 940);
    x.shadowOffsetY = 0; x.font = `600 46px ${OUT}`; x.fillStyle = '#e8dcff'; x.fillText('Tap the gems. Dodge the bombs.', OW / 2, 1040);
    fitText(x, p.cta, `400 {z}px ${AN}`, 80, 960); x.fillStyle = '#fff'; x.fillText(p.cta, OW / 2, 1165);
    x.restore();
    /* official Google Play badge */
    const bk = back((T - .7) / .5), pulse = 1 + Math.sin(T * 6) * .025;
    if (bk > 0 && GPLAY.complete) { const bw = 760, bh = bw * GPLAY.height / GPLAY.width; x.save(); x.translate(OW / 2, 1400); x.scale(bk * pulse, bk * pulse); x.shadowColor = 'rgba(0,0,0,.45)'; x.shadowBlur = 40; x.shadowOffsetY = 18; x.drawImage(GPLAY, -bw / 2, -bh / 2, bw, bh); x.restore(); }
    const sk = ease((T - 1.1) / .4); x.save(); x.globalAlpha = sk; x.textAlign = 'center'; x.textBaseline = 'middle';
    let yy = 1620;
    if (p.trig.has('bait')) { x.font = `400 58px ${AN}`; const s = '💬 COMMENT YOUR SCORE 👇', w = x.measureText(s).width + 70; x.fillStyle = '#fff'; rrect(x, OW / 2 - w / 2, yy - 46, w, 92, 46); x.fill(); x.fillStyle = P1; x.fillText(s, OW / 2, yy + 4); yy += 110; }
    if (p.trig.has('part') && p.part) { x.font = `400 52px ${AN}`; x.fillStyle = '#fff'; x.fillText(`FOLLOW FOR PART ${p.part + 1} ➜`, OW / 2, yy); yy += 80; }
    x.font = `600 36px ${OUT}`; x.fillStyle = '#d9c8ff'; x.fillText('Search “Tap Trap” on Google Play', OW / 2, Math.max(yy, 1640) + 10);
    x.restore();
  }
  function composite(x, D, p, t, N, S) {
    x.setTransform(1, 0, 0, 1, 0, 0); x.fillStyle = INK; x.fillRect(0, 0, OW, OH);
    if (p.outro && t >= D.outroT) { outro(x, D, p, t); if (p.trig.has('bar')) progress(x, t, N); return; }
    const B = 60 / p.bpm, ph = (t % B) / B, barLine = Math.round(t / B) % 4 === 0;
    const beat = p.sync && p.musicOn && !p.st.calm ? Math.exp(-ph * 7) * (barLine && ph < .5 ? 1 : .45) * .02 : 0;
    const st = (() => { try { const r = E.W.document.getElementById('stage').getBoundingClientRect(); return { x: (r.left + r.width / 2) * K, y: (r.top + r.height / 2) * K }; } catch (e) { return { x: OW / 2, y: OH / 2 }; } })();
    const intro = clamp(1 - t / 1.4, 0, 1), qz = D.quiz && t > D.quiz.t0 && t < D.quiz.t1 + .3 ? 1 : 0;
    const calmZ = p.st.calm ? .03 * Math.sin(t * .4) : 0;
    const zt = 1 + .2 * easeIO(intro) + .05 * qz + calmZ; D.cam.z += (zt - D.cam.z) * .25;
    const fx = OW / 2 + (st.x - OW / 2) * clamp((D.cam.z - 1) / .2, 0, 1), fy = OH / 2 + (st.y - OH / 2) * clamp((D.cam.z - 1) / .2, 0, 1);
    D.cam.cx += (fx - D.cam.cx) * .25; D.cam.cy += (fy - D.cam.cy) * .25;
    let sx = 0, sy = 0; if (D.shake > 0) { sx = (Math.random() - .5) * 46 * D.shake; sy = (Math.random() - .5) * 46 * D.shake; D.shake = Math.max(0, D.shake - 1 / FPS / .5); }
    const z = D.cam.z * (1 + beat);
    x.save(); x.translate(OW / 2 + sx, OH / 2 + sy); x.scale(z, z); x.translate(-D.cam.cx, -D.cam.cy);
    x.drawImage(D.frame, 0, 0, OW, OH); x.restore();
    if (D.flash > 0) { x.fillStyle = `rgba(255,59,92,${D.flash * .35})`; x.fillRect(0, 0, OW, OH); D.flash = Math.max(0, D.flash - 1 / FPS / .35); }
    if (D.wflash > 0) { x.fillStyle = `rgba(255,255,255,${D.wflash * .8})`; x.fillRect(0, 0, OW, OH); D.wflash = Math.max(0, D.wflash - 1 / FPS / .3); }
    if (beat > .012) { x.save(); x.strokeStyle = `rgba(154,109,245,${beat * 22})`; x.lineWidth = 22; x.strokeRect(11, 11, OW - 22, OH - 22); x.restore(); }
    if (p.st.rings && !D.fails.length && t > 1) rings(x, t);
    dock(x, D, p, t, S, beat);
    quizUI(x, D, t);
    finger(x, D, t);
    for (const c of D.caps) if (t >= c.t0 - .05 && t <= c.t1 + .05) caption(x, c, t, p);
    if (p.trig.has('bar')) progress(x, t, N);
  }
  function progress(x, t, N) {
    const k = clamp(t / (N / FPS), 0, 1);
    x.save(); x.fillStyle = 'rgba(255,255,255,.28)'; x.fillRect(0, 0, OW, 16);
    const gr = x.createLinearGradient(0, 0, OW, 0); gr.addColorStop(0, P2); gr.addColorStop(1, '#fff'); x.fillStyle = gr; x.fillRect(0, 0, OW * k, 16);
    x.fillStyle = '#fff'; x.beginPath(); x.arc(OW * k, 8, 14, 0, Math.PI * 2); x.fill(); x.restore();
  }

  /* ================= SOUND: beat-synced music + game sounds + studio hits ================= */
  const BUF = {};
  async function loadBuf(ac, n) { if (BUF[n] !== undefined) return BUF[n]; try { const a = await (await fetch('game/audio/' + n + '.ogg')).arrayBuffer(); BUF[n] = await ac.decodeAudioData(a); } catch (e) { BUF[n] = null; } return BUF[n]; }
  async function mixAudio(p, res, mus) {
    const SR = 48000, total = res.total, ac = new OfflineAudioContext(2, Math.ceil(SR * total), SR);
    const comp = ac.createDynamicsCompressor(); comp.threshold.value = -12; comp.ratio.value = 4; comp.attack.value = .004; comp.release.value = .2;
    const master = ac.createGain(); master.gain.value = .92; comp.connect(master).connect(ac.destination);
    const sfx = ac.createGain(); sfx.gain.value = .95; sfx.connect(comp);
    const play = (b, t, v = 1, r = 1, bus = sfx) => { if (!b || t >= total) return; const s = ac.createBufferSource(); s.buffer = b; s.playbackRate.value = r; const gn = ac.createGain(); gn.gain.value = v; s.connect(gn).connect(bus); s.start(Math.max(0, t)); };
    for (const n of new Set(res.soundsV.map(e => e.n).concat(['go']))) await loadBuf(ac, n);
    if (mus.type !== 'none' && p.mvol > 0) {
      const bar = 240 / mus.bpm, MT = { total, bpm: mus.bpm, drop: res.drop, fails: res.fails, outro: Math.min(res.outroT, total), introEnd: Math.min(Math.max(bar, res.drop - bar * 2), bar * 2) };
      const mb = mus.type === 'builtin' ? await MUSIC.renderTrack(mus.id, MT) : await MUSIC.renderSong(mus.song, MT);
      const m = ac.createGain(); m.gain.value = p.mvol; m.connect(comp); play(mb, 0, 1, 1, m);
    }
    const fx = await MUSIC.renderSfx({ total, cuts: res.cuts, logo: null, pops: res.pops, stamps: res.fails, ding: p.outro && res.outroT < total ? res.outroT + .6 : null });
    play(fx, 0, .75);
    for (const e of res.soundsV) play(BUF[e.n], e.t, e.v * .95, e.r);
    play(BUF.go, .05, .7);
    return await ac.startRendering();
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
    const p = planFor(opts);
    o.onProgress && o.onProgress(.01, 'Tuning the music');
    const mus = await resolveMusic(opts, p.st); p.bpm = mus.bpm; p.musicOn = mus.type !== 'none' && p.mvol > 0; p.musicName = mus.name;
    const cv = document.createElement('canvas'); cv.width = OW; cv.height = OH;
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
    o.onProgress && o.onProgress(.84, 'Cutting the music to the beat');
    const ab = await mixAudio(p, res, mus), wv = new Uint8Array(await wav(ab).arrayBuffer());
    o.onProgress && o.onProgress(.92, 'Joining HD video + sound');
    const n = chunks.reduce((a, b) => a + b.length, 0), h264 = new Uint8Array(n); let q = 0; for (const c of chunks) { h264.set(c, q); q += c.length; }
    const ff = await ffmpeg();
    await ff.writeFile('v.h264', h264); await ff.writeFile('a.wav', wv);
    await ff.exec(['-r', String(FPS), '-i', 'v.h264', '-i', 'a.wav', '-map', '0:v', '-map', '1:a', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '192k', '-shortest', '-movflags', '+faststart', 'out.mp4']);
    const data = await ff.readFile('out.mp4'); for (const f of ['v.h264', 'a.wav', 'out.mp4']) { try { await ff.deleteFile(f); } catch (e) { } }
    o.onProgress && o.onProgress(1, 'Done');
    p.total = res.total;
    return { blob: new Blob([data.buffer], { type: 'video/mp4' }), thumb: thumbnail(p, thumb), plan: p, captions: captionsFor(p) };
  }
  function thumbnail(p, frame) {
    const c = document.createElement('canvas'); c.width = OW; c.height = OH; const x = c.getContext('2d');
    if (frame) x.drawImage(frame, 0, 0); else { x.fillStyle = P1; x.fillRect(0, 0, OW, OH); }
    const gr = x.createLinearGradient(0, 0, 0, OH); gr.addColorStop(0, 'rgba(29,10,82,.1)'); gr.addColorStop(1, 'rgba(29,10,82,.78)'); x.fillStyle = gr; x.fillRect(0, 0, OW, OH);
    if (GPLAY.complete) { const bw = 640, bh = bw * GPLAY.height / GPLAY.width; x.drawImage(GPLAY, OW / 2 - bw / 2, 1680, bw, bh); }
    return c;
  }
  function captionsFor(p) {
    const tags = { fail: '#hardgame #fail #rage', brain: '#iqtest #braintest #puzzle', reflex: '#reflex #speedrun #challenge', story: '#relatable #funny #gamer', chill: '#satisfying #asmr #oddlysatisfying' }[p.st.g];
    const plain = p.hook.replace(/[^\x20-\x7E]/g, '').trim();
    return `TITLE\n${plain}${p.part ? ` (Part ${p.part})` : ''} #shorts\n\nDESCRIPTION\n${p.hook}\n${p.cta}\n\nTap Trap: tap the gems, dodge the bombs, survive 120 tricky traps, weekly events and IMPOSSIBLE 100.\nFree on Google Play: ${PLAY_URL}\n\nHASHTAGS\n#TapTrap #shorts #mobilegame #brain ${tags} #games #gaming\n`;
  }

  return { boot, render, planFor, LENGTHS, canHD, E, FPS };
})();
