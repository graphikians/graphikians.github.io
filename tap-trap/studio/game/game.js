'use strict';
/* ================= TAP TRAP — MICRO-CHALLENGE ENGINE ================= */
let S = null, paused = false, lastF = 0, lastSec = -1;
const app = () => $('app');

/* ---------- run lifecycle ---------- */
function startRun(cfg, onEnd) {
  audio(); checkTrials();
  S = {
    cfg, onEnd, rng: cfg.seed != null ? mulberry(cfg.seed) : Math.random, score: 0, hearts: cfg.hearts, maxHearts: cfg.hearts,
    streak: 0, best: 0, idx: 0, won: 0, phase: 'idle', pt: 0, mg: null, ctx: null, mgT: 0, last: '', fever: 0, fevers: 0,
    bossHp: 0, bossMax: 0, bossWins: 0, bosses: 0, fast: 0, trapWins: 0, solve: [], gt: cfg.time || 0, shield: 0, slowN: 0, freezeT: 0,
    used: {}, revived: false, timeAdded: false, ended: false, running: false, count: 0, mistakes: 0, coinsBonus: 0, isBoss: false
  };
  const bs = cfg.boosts || {}; if (bs.heart) { S.hearts++; S.maxHearts++; } if (bs.shield) S.shield = 1;
  S.active = ['slow', 'xray', 'auto'].filter(k => bs[k]);
  if (cfg.boss) { S.bossMax = S.bossHp = cfg.boss.hp; }
  $('scene').className = 'scene ' + (cfg.scene || 'w1');
  const bgEl = $('bg'); if (cfg.worldHue != null) { const h = cfg.worldHue; bgEl.style.background = `radial-gradient(90% 46% at 50% -6%,hsla(${h},80%,62%,.75) 0%,hsla(${h},70%,45%,.25) 45%,transparent 72%),radial-gradient(70% 40% at 105% 105%,hsla(${h},70%,50%,.28),transparent 70%),linear-gradient(180deg,#2b0f70 0%,#180648 50%,#0c0324 100%)`; } else bgEl.style.background = ''; app().classList.remove('fever', 'paused'); paused = false; lastSec = -1;
  $('stage').innerHTML = ''; $('word').className = 'word';
  app().classList.toggle('nohearts', !!cfg.noHeartLoss);
  go('play'); renderHud(); renderObjective(); renderBoostBar(); $('fevfill').style.width = '0%';
  S.mechs = (cfg.mechs || [cfg.mech]).filter(Boolean).slice(); S.ptsX = 1; S.movers = [];
  const mb = $('mechbar'); if (mb) { mb.innerHTML = ''; mb.classList.toggle('on', S.mechs.length > 0); }
  mech('start'); MUSIC.pause(false); MUSIC.newRun(); MUSIC.set('play'); if (cfg.boss && /WORLD/.test(cfg.title || '')) setTimeout(() => SFX.worldBoss(), 3300);
  if (cfg.onStart) cfg.onStart();
  S.running = true; countdown();
}
function countdown() { S.count = 3; setCount(3); $('countov').classList.add('on'); SFX.count(3); }
function setCount(n) { const e = $('cnum'); e.textContent = n; retrigger(e, 'go'); }
function pauseRun() {
  if (!S || !S.running || S.ended || paused) return; MUSIC.pause(true); paused = true; app().classList.add('paused'); $('countov').classList.remove('on');
  const w = sheet(`<h2 class="an ctr">PAUSED</h2><p class="muted ctr">Take a breath. FUSE will wait.</p>
    <button class="btn pri" data-a="r">RESUME</button><button class="btn alt" data-a="h">HOW TO PLAY</button><div class="row2"><button class="btn alt" data-a="home">HOME</button><button class="btn alt" data-a="q">${S.cfg.mode === 'level' ? 'MAP' : S.cfg.mode === 'event' ? 'EVENTS' : 'QUIT'}</button></div>`, { noClose: true, cls: 'lock' });
  w.querySelector('[data-a=home]').onclick = () => { w.close(); quitRun(); go('home'); };
  w.querySelector('[data-a=r]').onclick = () => { w.close(); resumeRun(); };
  w.querySelector('[data-a=h]').onclick = () => howToPlay();
  w.querySelector('[data-a=q]').onclick = () => { w.close(); quitRun(); };
}
function resumeRun() { if (!paused) return; MUSIC.pause(false); paused = false; app().classList.remove('paused'); if (S.phase === 'play' || S.phase === 'intro') { S.phase = 'idle'; } countdown(); }
function quitRun() { if (!S) return; mech('end'); MUSIC.pause(false); MUSIC.set('menu'); S.ended = true; S.running = false; paused = false; app().classList.remove('paused', 'fever'); const m = S.cfg.mode; S = null; $('stage').innerHTML = ''; go(m === 'level' ? 'map' : m === 'event' ? 'events' : 'home'); }
function reviveRun(kind) {
  if (!S) return; S.ended = false; S.running = true; S.streak = 0;
  if (kind === 'time') { S.gt += 15; S.timeAdded = true; } else { S.revived = true; S.revives = (S.revives || 0) + 1; S.hearts = Math.max(1, Math.min(2, S.maxHearts)); }
  S.phase = 'idle'; $('stage').innerHTML = ''; renderHud(); renderObjective(); go('play'); countdown();
}

function resumeFrom(won) {
  if (!S) return; S.ended = false; S.running = true; S.streak = 0; S.hearts = S.maxHearts; S.won = won; S.idx = Math.max(S.idx, won);
  S.mechs = (S.cfg.mechs || [S.cfg.mech]).filter(Boolean).slice(); $('mechbar').innerHTML = ''; mech('start');
  S.phase = 'idle'; $('stage').innerHTML = ''; renderHud(); renderObjective(); go('play'); MUSIC.set('play'); countdown();
}

/* ---------- challenge flow ---------- */
const streakMult = () => S.streak >= 10 ? 5 : S.streak >= 6 ? 3 : S.streak >= 3 ? 2 : 1;
const ACTION = new Set('swipe oddarrow chain rush not7 count oddshade wait gemgrab handsoff cups flash gravity stacking timing rhythm beatcount reaction aim catch dodge slice tracing bubbles traffic sorting echo double running multiples lightsout'.split(' '));
function pickChallenge() {
  const c = S.cfg, pool = c.pool && c.pool.length ? c.pool : MG_ALL;
  if (S.idx === 0 && c.first) return c.first;
  if (c.repeat && S.idx % 2 === 1 && S.last) return S.last;
  if (c.featured && S.rng() < .25 && c.featured !== S.last) return c.featured;
  // keep the pace physical: after a thinking challenge, lean towards an action one
  const opts = pool.filter(x => x !== S.last), act = opts.filter(x => ACTION.has(x)), lastAct = ACTION.has(S.last);
  if (act.length && S.rng() < (lastAct ? .4 : .65)) return pickR(act, S.rng);
  return pickR(opts.length ? opts : pool, S.rng);
}
function nextChallenge() {
  const c = S.cfg, id = pickChallenge(), M = MG[id]; S.last = id;
  S.isBoss = !!(S.bossMax && (S.idx + 1) % 3 === 0) || !!(c.bossEvery && (S.idx + 1) % c.bossEvery === 0);
  const d = (c.dOff || 0) + Math.floor(S.idx / 4) + (S.isBoss ? 2 : 0);
  const f = Math.min(1.6, (1 + S.idx * (c.ramp == null ? .035 : c.ramp)) * (c.speed || 1));
  const el = $('stage'); el.innerHTML = '<div class="mgroot"></div>'; el.className = 'stage cat-' + M.cat;
  const ctx = S.ctx = {
    el: el.firstChild, rng: S.rng, d, trapP: c.trapP != null ? c.trapP : (S.idx < 2 && c.mode === 'level' && c.level < 4 ? 0 : Math.min(.45, .15 + d * .06)),
    win: () => { if (S && S.ctx === ctx) resolve(true); }, fail: why => { if (S && S.ctx === ctx) resolve(false, why); }, onSwipe: null, onTick: null, hold: false, timeoutWin: false, dur: 0,
    setDur: s => { S.mgT = 0; S.mgDur = s; }
  };
  const info = M.setup(ctx);
  // fair timer: speed shortens only the base time; challenge-set durations (animations, spawns) are a floor; reading time and first-sight bonus added
  const readT = Math.min(2, Math.max(0, (ctx.el.textContent.replace(/\s+/g, '').length - 12) * .03));
  S.seenMG = S.seenMG || {}; const firstSight = !S.seenMG[id]; S.seenMG[id] = 1;
  /* FAIR CLOCK: players should lose to mistakes, never to "I couldn't even read it".
     band  = onboarding curve (new players get far more time; pros feel the real pace later)
     mercy = every time-out in this run adds time to the next rounds until a win
     twist = extra time when a twist makes the challenge harder to read (applied after mech setup) */
  const lvN = c.mode === 'level' ? (c.level || 1) : (SAVE.maxLv || 1);
  const band = lvN <= 10 ? 1.5 : lvN <= 25 ? 1.32 : lvN <= 50 ? 1.18 : lvN <= 100 ? 1.08 : 1;
  const mercy = 1 + .14 * Math.min(3, S.toN || 0), floor = lvN <= 30 ? 3.5 : 3;
  S.mgDur = (Math.max(floor, M.base / f, ctx.dur || 0) + readT + (firstSight ? 1 : 0)) * (S.isBoss ? 1.2 : 1) * (S.slowN > 0 ? 1.5 : 1) * (c.durMul || 1) * band * mercy;
  if (id === 'handsoff') S.mgDur = Math.max(2, ctx.dur / Math.sqrt(f));
  S.grace = 0;
  S.mg = id; S.info = info; S.mgT = 0; S.tickT = 0; S.phase = 'intro'; mech('setup');
  /* twist tax: the stage is harder to read, so it gets more time and a clear call-out */
  const stg = $('stage'), flipped = stg.classList.contains('flipped'), ms = S.mechs || [];
  let tax = 1, call = '';
  if (flipped) { tax = 1.35; call = 'UPSIDE DOWN'; }
  else if (ms.includes('mirror')) { tax = 1.25; call = 'MIRRORED'; }
  else if (ms.some(k => k === 'lights' || k === 'searchlight' || k === 'blind')) tax = 1.25;
  else if (ms.includes('shrink')) tax = 1.12;
  if (tax > 1 && id !== 'handsoff' && !ctx.timeoutWin) S.mgDur = S.mgDur * tax + (flipped ? .8 : 0);
  S.twCall = call; MUSIC.set(S.isBoss ? 'boss' : S.fever > 0 ? 'fever' : 'play'); S.pt = 0; S.introDur = S.idx < 2 || S.isBoss ? .85 : .55; if (S.tierHold) { S.introDur += S.tierHold; S.tierHold = 0; }
  if (S.twCall) { S.twSeen = S.twSeen || {}; S.introDur += S.twSeen[S.twCall] ? .35 : 1.1; S.twSeen[S.twCall] = 1; }
  el.classList.add('veil');
  const w = $('word'); w.className = 'word big' + (S.isBoss ? ' boss' : '') + (info.trap ? ' trap' : '');
  w.innerHTML = `<div class="wcat${S.twCall && !S.isBoss ? ' tw' : ''}" style="--cc:${CATS[M.cat].c}">${S.isBoss ? 'BOSS ROUND · 2× POINTS' : S.twCall ? '⟲ ' + S.twCall + ' · TAKE YOUR TIME' : CATS[M.cat].n}</div><b class="an">${info.word}</b><small>${info.hint}</small><i class="tbar"><i id="tfill"></i></i>`;
  mech('intro'); SFX.rule(); vib(15);
  if (S.isBoss) bossSay(pickR(TAUNT.boss));
}
function beginPlay() { S.phase = 'play'; S.pt = 0; $('stage').classList.remove('veil'); $('word').className = 'word' + (S.isBoss ? ' boss' : '') + (S.info.trap ? ' trap' : ''); placeBombs(); mech('play'); }
/** challenges with answer options: the bomb hides as one more option */
function bombOption(box, ctx) {
  const kids = [...box.children].filter(x => x.tagName === 'BUTTON'), b = document.createElement('button'), n = kids.length + 1;
  b.className = kids[0].className.replace(/\b(done|on|ok|no)\b/g, '') + ' bombopt'; b.innerHTML = sv(BOMB);
  const at = Math.floor(S.rng() * n); at < kids.length ? box.insertBefore(b, kids[at]) : box.appendChild(b);
  const cols = n <= 4 ? n : Math.min(4, Math.ceil(n / 2));
  if (box.classList.contains('qopts')) { if (!box.classList.contains('c1')) box.className = box.className.replace(/\bc\d\b/, 'c' + cols); }
  else box.style.gridTemplateColumns = `repeat(${cols},minmax(0,1fr))`;
  b.addEventListener('pointerdown', e => { e.stopPropagation(); e.preventDefault(); if (!S || S.phase !== 'play' || S.ctx !== ctx) return; b.classList.add('boom'); ctx.fail('You tapped a BOMB!'); });
}
/* ---------- hidden bombs: every challenge hides bomb(s); tapping one costs a heart ---------- */
const BOMB_SKIP = { gemgrab: 1, catch: 1, slice: 1, dodge: 1, handsoff: 1 };
function placeBombs() {
  if (!S || BOMB_SKIP[S.mg] || S.cfg.noBombs) return;
  if (!SAVE.bombTip) { SAVE.bombTip = 1; saveNow(); toast('Bombs hide everywhere. Tap one = lose a heart!'); }
  const st = $('stage'), R = st.getBoundingClientRect(), ctx = S.ctx; if (!R.width) return;
  const box = st.querySelector('.mgroot .qopts, .mgroot .opts, .mgroot .opts3, .mgroot .swatches, .mgroot .mg-two');
  if (box && box.querySelector('button')) { bombOption(box, ctx); if (S.cfg.bombs > 1 && box.children.length < 7) bombOption(box, ctx); return; }
  const n = Math.max(S.cfg.bombs || 0, S.isBoss || ctx.d >= 3 ? 2 : 1), layer = document.createElement('div'); layer.className = 'bomblayer'; st.appendChild(layer);
  const W = R.width, H = R.height, big = r => r.width * r.height > W * H * .45;
  // rects (in stage %) of everything the player might need to tap or see
  const occ = [...st.querySelector('.mgroot').querySelectorAll('*')].map(el => el.getBoundingClientRect()).filter(r => r.width > 2 && !big(r))
    .map(r => [(r.left - R.left) / W * 100, (r.top - R.top) / H * 100, (r.right - R.left) / W * 100, (r.bottom - R.top) / H * 100]);
  const free = (x, y, h) => occ.every(([a, b, c, d]) => x + h + 1.5 < a || x - h - 1.5 > c || y + h + 1.5 < b || y - h - 1.5 > d);
  const spots = [];
  for (const size of [15, 12, 10]) {
    for (let k = 0; k < 160 && spots.length < n; k++) {
      const h = size / 2, x = h + 2 + S.rng() * (96 - size), y = h + 2 + S.rng() * (96 - size);
      if (spots.some(p => Math.hypot(p.x - x, p.y - y) < size * 1.3)) continue;
      if (free(x, y, h)) spots.push({ x, y, size });
    }
    if (spots.length >= n) break;
  }
  // crowded board: make a strip on top and let the bomb(s) roam there
  spots.forEach((p, i) => {
    const b = document.createElement('button'); b.className = 'hbomb' + (p.roam ? ' roam' : ''); b.style.cssText = `left:${p.x}%;top:${p.y}%;width:${p.size}%;animation-delay:${-i * .37}s`;
    if (p.roam) b.style.setProperty('--dir', i % 2 ? 'reverse' : 'normal');
    b.innerHTML = sv(BOMB);
    b.addEventListener('pointerdown', e => { e.stopPropagation(); e.preventDefault(); if (!S || S.phase !== 'play' || S.ctx !== ctx) return; b.classList.add('boom'); SFX.boom ? SFX.boom() : 0; ctx.fail('You tapped a BOMB!'); });
    layer.appendChild(b);
  });
}
function resolve(ok, why) {
  if (!S || S.phase !== 'play') return;
  if (ok) { const v = mechVeto(); if (v) { ok = false; why = v; } }
  S.phase = 'result'; S.pt = 0; S.idx++;
  const el = $('stage'), c = S.cfg;
  if (ok) {
    const secs = S.mgT; S.toN = 0; S.won++; S.streak++; S.best = Math.max(S.best, S.streak); S.solve.push(secs * 1000); if (secs < 1) S.fast++; if (S.info.trap) S.trapWins++;
    if (S.isBoss) S.bossWins++;
    S.ptsX = 1; mech('prewin');
    const left = Math.max(0, 1 - S.mgT / S.mgDur), pts = Math.round((100 + 60 * left) * streakMult() * (S.fever > 0 ? 2 : 1) * (S.isBoss ? 2 : 1) * (c.ptsMul || 1) * (S.ptsX || 1));
    S.score += pts; if (c.winCoins) S.coinsBonus += c.winCoins;
    softWin(pts);
    SFX.win(); vib(12); retrigger($('score'), 'bump'); mech('win', pts); JUICE.win(pts);
    if (S.bossMax) { S.bossHp -= S.isBoss ? 2 : 1; if (S.bossHp <= 0) { renderHud(); renderObjective(); S.phase = 'wait'; return setTimeout(() => S && bossDown(), 550); } }
    if (S.fever > 0) S.fever--; else if (S.streak % (c.feverEvery || 8) === 0) startFever();
    if (S.fever === 0) app().classList.remove('fever');
    if (c.goal && c.goal.type === 'streak' && S.streak >= c.goal.value) { renderHud(); renderObjective(); S.phase = 'wait'; return setTimeout(() => S && finish(true, 'goal'), 600); }
    if (c.goal && c.goal.type === 'clear' && S.won >= c.goal.value) { renderHud(); renderObjective(); S.phase = 'wait'; return setTimeout(() => S && finish(true, 'goal'), 600); }
  } else {
    if (why === 'time') S.toN = (S.toN || 0) + 1;
    mech('fail', why); JUICE.fail(why);
    if (c.noHeartLoss) { S.streak = 0; S.fever = 0; S.mistakes++; app().classList.remove('fever'); el.insertAdjacentHTML('beforeend', `<div class="verdict no"><b class="an">${why === 'time' ? "TIME'S UP!" : 'TRAPPED!'}</b><span>${esc(why && why !== 'time' ? why : '')}</span></div>`); SFX.bad(); vib([70, 40, 110]); }
    else if (S.shield) { S.shield = 0; el.insertAdjacentHTML('beforeend', `<div class="verdict sh"><b class="an">SHIELD!</b><span>${esc(why === 'time' ? 'Time ran out' : why || '')}</span></div>`); SFX.heart(); }
    else {
      S.hearts--; S.mistakes++; S.streak = 0; S.fever = 0; app().classList.remove('fever');
      el.insertAdjacentHTML('beforeend', `<div class="verdict no"><b class="an">${why === 'time' ? "TIME'S UP!" : 'TRAPPED!'}</b><span>${esc(why && why !== 'time' ? why : '')}</span></div>`);
      if (why === 'time') { SFX.timeup(); vib([40, 60, 220]); } else { SFX.bad(); vib([70, 40, 110]); } retrigger($('flash'), 'on');
      if (S.hearts <= 0) { renderHud(); S.phase = 'wait'; return lose('hearts'); }
    }
  }
  if (S.slowN > 0) S.slowN--;
  if (c.winIf && S.hearts > 0 && c.winIf(S)) { renderHud(); renderObjective(); S.phase = 'wait'; return setTimeout(() => S && finish(true, 'goal'), 600); }
  if (c.goal && c.goal.type === 'rounds' && !S.bossMax && S.idx >= c.goal.value && S.hearts > 0) { renderHud(); renderObjective(); S.phase = 'wait'; return setTimeout(() => S && finish(true, 'goal'), 600); }
  renderHud(); renderObjective();
}
/* soft win: a small pill under the stage + a calm stage dim. No particles, no full-stage overlay (fast on every phone) */
function softWin(pts) {
  const wrap = $('stagewrap') || $('stage').parentNode, st = S.streak, word = pickR(['NICE', 'GREAT', 'SHARP', 'YES', 'CLEAN', 'SMOOTH']);
  $('stage').classList.add('solved');
  wrap.querySelectorAll('.vsoft').forEach(e => e.remove());
  const d = document.createElement('div'); d.className = 'vsoft' + (st >= 3 ? ' hot' : '');
  d.innerHTML = `<i>✓</i><b class="an">${word}</b><span class="an">+${fmt(pts)}</span>${st >= 3 ? `<em>🔥 ${st}</em>` : ''}`;
  const sg = $('stage'); d.style.top = (sg.offsetTop + sg.offsetHeight - 56) + 'px'; d.style.bottom = 'auto';
  wrap.appendChild(d); setTimeout(() => d.remove(), 700);
}
function startFever() { MUSIC.set('fever'); JUICE.fever(); S.fever = 3; S.fevers++; app().classList.add('fever'); SFX.fever(); vib([30, 30, 30]); toast('FEVER! 2× POINTS', 'fev'); if (S.cfg.fireworks) confetti(30); }
function lose(reason) { S.ended = true; setTimeout(() => S && finish(false, reason), 700); }
function finish(win, reason) {
  if (!S) return; mech('end'); S.mechs = []; MUSIC.set('result'); MUSIC.pause(false); if (win) setTimeout(() => SFX.victory(), 250); S.ended = true; S.running = false; S.phase = 'idle'; app().classList.remove('fever'); $('countov').classList.remove('on');
  const c = S.cfg, avg = S.solve.length ? Math.round(S.solve.reduce((a, b) => a + b, 0) / S.solve.length) : 0;
  const r = {
    mode: c.mode, cfg: c, win, reason, score: S.score, bestCombo: S.best, gems: S.won, dodge: S.fast, rules: S.bossWins, reverseClean: S.trapWins,
    fevers: S.fevers, avg, taps: S.idx, mistakes: S.mistakes, misses: 0, hearts: Math.max(0, S.hearts), bosses: S.bosses, time: 0, coinsBonus: S.coinsBonus,
    goal: c.goal ? c.goal.type : null, timeLeft: S.gt, timeMax: c.time || 0,
    canRevive: !!c.revive && (S.revives || 0) < 2 && reason === 'hearts',
    canTime: !!c.revive && !S.timeAdded && reason === 'time' && win === false
  };
  S.onEnd(r);
}

/* ---------- boss ---------- */
function bossSay(txt) { const b = $('bossTalk'); b.textContent = txt; retrigger(b, 'on'); }
function bossDown() {
  S.bosses++; confetti(25); SFX.win();
  const rush = S.cfg.rush;
  if (rush && S.bosses < rush.length) {
    const nb = rush[S.bosses]; S.cfg.boss = nb; S.bossMax = S.bossHp = nb.hp; S.hearts = Math.min(S.maxHearts, S.hearts + 1);
    toast(`BOSS ${S.bosses + 1} / ${rush.length}`, 'fev'); bossSay(pickR(TAUNT.boss)); S.phase = 'result'; S.pt = 0; renderHud(); renderObjective(); return;
  }
  finish(true, 'boss');
}

/* ---------- loop ---------- */
function loop(now) {
  requestAnimationFrame(loop);
  const dt = Math.min(.05, (now - lastF) / 1000 || 0); lastF = now;
  if (!S || !S.running || paused || S.ended) return;
  if (S.count > 0) {
    const p = Math.ceil(S.count); S.count -= dt; const c = Math.ceil(S.count);
    if (S.count <= 0) { $('countov').classList.remove('on'); SFX.go(); nextChallenge(); } else if (c !== p) { setCount(c); SFX.count(c); }
    return;
  }
  const c = S.cfg;
  if (c.time && S.phase !== 'wait') { S.gt -= dt; if (S.gt <= 0) { S.gt = 0; renderObjective(); return finish(null, 'time'); } const sec = Math.ceil(S.gt); if (sec !== lastSec) { lastSec = sec; renderObjective(); } }
  S.pt += dt;
  if (S.phase === 'intro') { if (S.pt >= S.introDur) beginPlay(); return; }
  if (S.phase === 'result') { if (S.pt >= .45) nextChallenge(); return; }
  if (S.phase !== 'play') return;
  const ctx = S.ctx; S.tickT += dt; ctx.t = S.tickT;
  if (ctx.onTick) { ctx.onTick(S.tickT); if (!S || S.phase !== 'play') return; }
  mech('tick', dt); if (!S || S.phase !== 'play') return;
  if (S.freezeT > 0) { S.freezeT -= dt; return; }
  if (ctx.hold) return;
  S.mgT += dt;
  const fill = $('tfill'); if (fill) { const p = Math.max(0, 1 - S.mgT / S.mgDur); fill.style.transform = `scaleX(${p.toFixed(3)})`; if ((p < .3) !== fill._low) { fill._low = p < .3; fill.classList.toggle('low', fill._low); } }
  if (S.mgT >= S.mgDur) {
    if (!ctx.timeoutWin && !S.grace && performance.now() - (window.TT_LAST_TAP || 0) < 300) { S.grace = 1; S.mgDur += .35; return; }   /* finger on it at the buzzer: tiny grace */
    if (ctx.timeoutWin) resolve(true); else resolve(false, 'time');
  }
}

/* ---------- swipe detection on the stage ---------- */
let sw = null;
function onStageDown(e) { if (!S || S.phase !== 'play' || paused) return; audio(); sw = { x: e.clientX, y: e.clientY }; }
function onStageUp(e) {
  if (!sw || !S || S.phase !== 'play' || !S.ctx.onSwipe) { sw = null; return; }
  const dx = e.clientX - sw.x, dy = e.clientY - sw.y; sw = null;
  if (Math.hypot(dx, dy) < 28) return;
  S.ctx.onSwipe(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : (dy > 0 ? 'down' : 'up'));
}

/* ---------- boosters in run ---------- */
function useBoost(k) {
  if (!S || !S.running || S.ended || paused || S.count > 0 || S.used[k]) return;
  if (k === 'xray') { if (S.phase !== 'play') return; S.used[k] = 1; S.phase = 'result'; S.pt = 0; S.idx++; $('stage').insertAdjacentHTML('beforeend', '<div class="verdict sh"><b class="an">SKIPPED</b><span>No heart lost</span></div>'); toast('SKIP'); }
  else if (k === 'slow') { S.used[k] = 1; S.slowN = 3; toast('SLOW-MO · 3 challenges'); }
  else if (k === 'auto') { if (S.phase !== 'play') return; S.used[k] = 1; S.freezeT = 3; toast('TIMER FROZEN · 3s'); }
  SFX.fever(); vib(20); renderBoostBar();
}
function renderBoostBar() { if (!S) return; $('boostbar').innerHTML = S.active.map(k => `<button class="bb${S.used[k] ? ' used' : ''}" data-b="${k}" aria-label="${BOOSTERS.find(b => b.id === k).n}">${boostIcon(k)}</button>`).join(''); }

/* ---------- HUD ---------- */
function renderHud() {
  if (!S) return;
  $('score').textContent = fmt(S.score);
  /* hearts are drawn by polish.js (crack animation) */ $('mtitle').textContent = S.cfg.title;
  const c = $('combo'); c.textContent = S.streak > 1 ? `x${streakMult()} · ${S.streak} streak` : 'No streak'; c.classList.toggle('hot', streakMult() > 1);
  const fe = S.cfg.feverEvery || 8; $('fevfill').style.width = (S.fever > 0 ? S.fever / 3 * 100 : (S.streak % fe) / fe * 100) + '%'; { const ft = $('fevtxt'); if (ft) { const l = fe - (S.streak % fe); ft.textContent = S.fever > 0 ? `FEVER ON · 2× points · ${S.fever} left` : `${l} more win${l > 1 ? 's' : ''} in a row = 2× points`; } }
}
function renderObjective() {
  if (!S) return; const c = S.cfg, g = c.goal, el = $('obj');
  const tm = c.time ? `<span class="tm${S.gt <= 5 ? ' low' : ''}">${ICO.clock}${Math.ceil(S.gt)}s</span>` : '';
  let html;
  if (S.bossMax) html = `<div class="ob boss">${fuseSVG('angry')}<div class="obm"><b>${esc(c.boss.name)}</b><div class="hp"><i style="width:${Math.max(0, S.bossHp / S.bossMax * 100)}%"></i></div></div>${tm}</div>`;
  else if (g && g.type === 'rounds') html = `<div class="ob"><div class="obm"><b>Round ${Math.min(S.idx + 1, g.value)} / ${g.value}</b><div class="prog"><i style="width:${Math.min(100, S.idx / g.value * 100)}%"></i></div></div>${tm}</div>`;
  else if (g && g.type === 'streak') html = `<div class="ob"><div class="obm"><b>Win ${g.value} in a row · ${Math.min(S.streak, g.value)}/${g.value}</b><div class="prog streak"><i style="width:${Math.min(100, S.streak / g.value * 100)}%"></i></div></div>${tm}</div>`;
  else if (g && g.type === 'clear') html = `<div class="ob"><div class="obm"><b>Clear ${g.value} challenges · ${S.won}/${g.value}</b><div class="prog"><i style="width:${Math.min(100, S.won / g.value * 100)}%"></i></div></div>${tm}</div>`;
  else { const best = c.bestRef || 0; html = `<div class="ob"><div class="obm"><b>${c.objText || (best ? `Best ${fmt(best)}` : 'Set your first record')}</b>${best ? `<div class="prog"><i style="width:${Math.min(100, S.score / best * 100)}%"></i></div>` : ''}</div>${tm}</div>`; }
  el.innerHTML = html;
}

function initEngine() {
  const st = $('stagewrap');
  st.addEventListener('pointerdown', onStageDown); window.addEventListener('pointerup', onStageUp);
  st.addEventListener('touchmove', e => e.preventDefault(), { passive: false });
  $('boostbar').addEventListener('click', e => { const b = e.target.closest('[data-b]'); if (b) useBoost(b.dataset.b); });
  $('pauseBtn').onclick = () => { SFX.click(); pauseRun(); };
  document.addEventListener('visibilitychange', () => { if (document.hidden) pauseRun(); });
  requestAnimationFrame(loop);
}
