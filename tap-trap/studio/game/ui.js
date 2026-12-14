'use strict';
/* ================= TAP TRAP — SCREENS, MODES, META ================= */
let CUR = 'home', MAPW = 0, SHOPTAB = 'boost', CHALTAB = 'quests';

/* ---------- navigation ---------- */
function go(name) {
  CUR = name;
  document.querySelectorAll('.scr').forEach(s => s.classList.toggle('on', s.id === 's-' + name));
  app().classList.toggle('playing', name === 'play');
  window.TT_BANNER_WANTED = name !== 'play';
  if (name !== 'play') { checkTrials(); dailyRefresh(); $('bg').style.background = ''; }
  if (RENDER[name]) RENDER[name]();
  renderNav();
}
function renderNav() {
  const tabs = [['home', 'Home'], ['modes', 'Modes'], ['events', 'Events'], ['chal', 'Challenges'], ['shop', 'Shop']];
  const dots = { home: homeDot(), events: eventsDot(), chal: chalDot() };
  $('nav').innerHTML = tabs.map(([id, n]) => `<button data-act="nav" data-v="${id}" class="${CUR === id || (CUR === 'map' && id === 'home') ? 'on' : ''}">${sv(NAV[id], '0 0 100 100')}<span>${n}</span>${dots[id] ? '<i class="dot"></i>' : ''}</button>`).join('');
}
const topbar = () => `<div class="top"><button class="prof" data-act="settings">${frameSVG(SAVE.eq.frame)}<span><b>${esc(SAVE.name)}</b><small>Level ${Math.min(SAVE.maxLv, LEVELS_LIVE)}</small></span></button>
  <div class="cur"><span class="cp">${ICO.coin}<b data-coins>${fmt(SAVE.coins)}</b></span><span class="cp">${ICO.gem}<b data-gems>${fmt(SAVE.gems)}</b></span><button class="gear" data-act="settings" aria-label="Settings">${ICO.gear}</button></div></div>`;
const head = (t, back) => `${topbar()}<div class="shead">${back ? `<button class="back" data-act="nav" data-v="${back}" aria-label="Back">‹</button>` : ''}<h1 class="an">${t}</h1></div>`;

/* ---------- progress helpers ---------- */
const unlocked = id => SAVE.maxLv >= (MODES.find(m => m.id === id) || { lv: 1 }).lv;
function progressTiles() { const m = SAVE.maxLv; return { colors: m > 6, shapes: m > 11, double: m > 20, ice: m > 55, fake: m > 105, heart: true }; }
function progressRules() { const m = SAVE.maxLv, r = []; if (m > 11) r.push('circle'); if (m > 25) r.push('hands'); if (m > 52) r.push('blue'); if (m > 103) r.push('reverse'); return r.length ? r : ['circle']; }
function levelArena(n) {
  const w = Math.ceil(n / 50), i = (n - 1) % 50 + 1;
  if (i % 10 === 0) return [['grid', 'conveyor', 'field', 'conveyor', 'orbit'], ['rain', 'hive', 'rain', 'hive', 'orbit'], ['orbit', 'conveyor', 'rain', 'hive', 'orbit']][w - 1][i / 10 - 1];
  if (w === 1) return i <= 5 ? 'grid' : i % 4 === 2 ? 'conveyor' : i % 4 === 0 ? 'field' : 'grid';
  if (w === 2) return ['rain', 'hive', 'grid', 'rain', 'hive', 'conveyor', 'rain', 'hive', 'field'][(i - 1) % 10 % 9];
  return ['orbit', 'hive', 'field', 'conveyor', 'rain', 'orbit', 'grid', 'hive', 'field'][(i - 1) % 10 % 9];
}
function unlockedArenas() { const m = SAVE.maxLv, a = ['grid']; if (m > 6) a.push('conveyor'); if (m > 8) a.push('field'); if (m > 50) a.push('orbit'); if (m > 51) a.push('rain'); if (m > 52) a.push('hive'); return a; }
const ARENA_ALL = ['grid', 'conveyor', 'field', 'rain', 'hive', 'orbit'];
const ALL_TILES = { colors: 1, shapes: 1, double: 1, ice: 1, fake: 1, heart: 1 }, ALL_RULES = ['circle', 'blue', 'hands', 'reverse'];
function starsIn(w) { let s = 0; for (let n = (w - 1) * 100 + 1; n <= w * 100; n++) s += SAVE.lv[n] || 0; return s; }
const INTRO = { 2: 'New challenge: Bigger! Tap the bigger number. Unless it says SMALLER…', 4: 'New: Wait For It! Tap the moment FUSE blows, never before.', 6: 'New: Odd Arrow! Find the arrow pointing differently.', 8: "New: Hands Off! Don't touch anything, whatever it says.", 12: 'New: Arrow Chain! Swipe a whole row of arrows.', 16: 'New: Odd Shade! One square is a tiny bit lighter.', 22: 'New: Cup Shuffle! Follow the cup with the gem.', 28: 'New: Flash Count! Count the dots before they vanish.', 52: 'Welcome to Number Lab! New: Math Snap. True or false, fast.', 55: 'New: 1→9 Rush! Tap the numbers in order.', 58: 'New: Not 7! Tap every number except 7.', 62: 'New: Colour Lie! Tap the ink colour, not the word.', 70: 'New: Flash Order! Watch the pads, then repeat.', 103: 'Welcome to Mind Palace! New: Shadow Match. Watch for mirrors.', 106: 'New: Same or Mirror? Turned around, or flipped?', 110: 'New: Bomb Path! Swipe the gem to the goal.' };

/* ---------- configs ---------- */
function progressPool() { return MG_ALL.filter(id => MG_UNLOCK[id] === 1 || MG_UNLOCK[id] < SAVE.maxLv); }
function introFor(n) {
  const w = Math.ceil(n / 100), i = (n - 1) % 100 + 1, out = [];
  if (i === 1) { const W = WORLDS[w - 1]; out.push(`Welcome to ${W.name}! New category: ${CATS[W.cat].n}.`); }
  if (INTRO[n]) out.push(INTRO[n]);
  return out.join(' ');
}
function levelCfg(n) {
  const w = Math.ceil(n / 100), i = (n - 1) % 100 + 1, W = WORLDS[w - 1], isBoss = i % 10 === 0, pool = MG_ALL.filter(id => MG_UNLOCK[id] <= n);
  const freshOld = MG_ALL.find(id => MG_UNLOCK[id] === n && !NEW_CATS.includes(id));
  const cfg = { mode: 'level', level: n, world: w, title: `Level ${n}`, hearts: 3, goal: { type: 'rounds', value: 10 }, pool, first: i === 1 ? W.cat : freshOld, featured: W.cat, dOff: Math.floor((n - 1) / 400) + Math.floor(i / 34), speed: 1 + Math.min(.5, (n - 1) * .00005) + i * .0015, ramp: .02, feverEvery: 8, revive: true, scene: W.scene, worldHue: W.hue };
  if (isBoss) {
    const final = i === 100;
    cfg.boss = { hp: final ? 14 + Math.floor(w / 10) : 8 + Math.floor(w / 20) + Math.floor(i / 30), name: final ? W.boss : `${W.boss} ${i / 10}` };
    cfg.goal = { type: 'boss' }; cfg.title = final ? 'WORLD BOSS' : `Boss ${n}`; cfg.dOff += 1;
  }
  return applyLevelType(cfg);
}
function modeCfg(id, extra = {}) {
  const b = { hearts: 3, pool: progressPool(), feverEvery: 8, speed: 1, ramp: .035, scene: 'w1' };
  const C = {
    endless: { mode: 'endless', title: 'Endless', revive: true, bestRef: SAVE.best.endless },
    blitz: { mode: 'blitz', title: 'Blitz 60', time: 60, ramp: .03, bestRef: SAVE.best.blitz },
    perfect: { mode: 'perfect', title: 'Perfect Run', hearts: 1, bestRef: SAVE.best.perfect, objText: 'One mistake ends the run' },
    daily: { mode: 'daily', title: 'Daily Trap', time: 60, seed: hashStr('daily' + today()), pool: MG_ALL, dOff: 1, bestRef: SAVE.dt.best, objText: `Today's best ${fmt(SAVE.dt.best)}`, scene: 'w2' },
    practice: { mode: 'practice', title: 'Practice', revive: true, bestRef: SAVE.best.practice, scene: 'w3' },
    boss: id === 'boss' ? bossRushCfg() : {}
  };
  return Object.assign(b, C[id] || {}, extra);
}
function bossRushCfg() {
  const beaten = Math.max(1, Math.floor((SAVE.maxLv - 1) / 10)), n = Math.min(5, beaten);
  const rush = Array.from({ length: n }, (_, k) => ({ hp: 6 + k * 2, name: `${WORLDS[Math.min(2, Math.floor(k / 2))].boss} · Round ${k + 1}` }));
  return { mode: 'boss', title: 'Boss Rush', boss: rush[0], rush, revive: true, dOff: 2, bestRef: SAVE.best.boss, scene: 'w3' };
}
function practiceSheet() {
  const unl = progressPool(), w = sheet(`<h2 class="an ctr">PRACTICE</h2><p class="muted ctr">Train one category. Full coins, no pressure.</p><div class="bots">${Object.keys(CATS).map(k => { const ids = MG_ALL.filter(id => MG[id].cat === k), have = ids.filter(id => unl.includes(id)); return `<button class="bot${have.length ? '' : ' lk'}" data-cat="${k}"><span class="catdot" style="background:${CATS[k].c}"></span><span><b>${CATS[k].n}</b><small>${have.length ? have.map(id => MG[id].n).join(' · ') : `Unlocks at level ${Math.min(...ids.map(id => MG_UNLOCK[id]))}`}</small></span>${have.length ? '<em>›</em>' : ICO.lock}</button>`; }).join('')}</div>`);
  w.querySelectorAll('[data-cat]').forEach(b => b.onclick = () => { const k = b.dataset.cat, pool = MG_ALL.filter(id => MG[id].cat === k && unl.includes(id)); if (!pool.length) return toast('Not unlocked yet'); w.close(); preRun(modeCfg('practice', { pool, title: `Practice · ${CATS[k].n}` }), { goal: `Endless ${CATS[k].n} challenges` }); });
}

/* ---------- pre-run sheet (objective + boosters) ---------- */
function preRun(cfg, opt = {}) {
  const sel = {}, g = cfg.goal;
  const goalTxt = cfg.goalTxt || (cfg.boss && cfg.mode === 'level' ? `Defeat ${cfg.boss.name}. Every win hits him!` : g && g.type === 'clear' ? `Clear ${g.value} challenges` : g && g.type === 'rounds' ? `Clear ${g.value} rounds` : (opt.goal || MODES.find(m => m.id === cfg.mode)?.sub || ''));
  const st = cfg.mode === 'level' ? SAVE.lv[cfg.level] || 0 : -1;
  const w = sheet(`<div class="pre">
    ${cfg.boss && cfg.mode === 'level' ? `<div class="bossintro">${fuseSVG('angry')}<span class="an">BOSS</span></div>` : ''}
    <h2 class="an ctr">${esc(opt.title || cfg.title)}</h2>
    ${st >= 0 ? `<div class="stars3 ctr">${[1, 2, 3].map(k => `<span class="${k <= st ? 'on' : ''}">${ICO.star}</span>`).join('')}</div>` : ''}
    <div class="goalbox">${opt.icon || (cfg.boss ? ICO.fuse : ICO.gemT)}<b>${esc(goalTxt)}</b></div>
    ${cfg.mode === 'level' && introFor(cfg.level) ? `<div class="intro">${ICO.info}<span>${introFor(cfg.level)}</span></div>` : ''}
    ${opt.extraHtml || cfg.preHtml || ''}
    ${opt.noBoost ? '' : `<p class="lbl">Start boosters <small>more in the game bar</small></p><div class="boosts">${BOOSTERS.filter(b => b.type === 'passive').map(b => `<button class="bst" data-k="${b.id}">${boostIcon(b.id)}<small>${b.n}</small><i>${SAVE.boost[b.id] || 0}</i></button>`).join('')}</div>
    <button class="btn ad sm" data-a="free">${ICO.play} Free booster · watch ad</button>`}
    <button class="btn pri big" data-a="go">${ICO.play} PLAY</button></div>`);
  const upd = () => w.querySelectorAll('.bst').forEach(b => { const k = b.dataset.k; b.classList.toggle('sel', !!sel[k]); b.classList.toggle('empty', !(SAVE.boost[k] > 0)); b.querySelector('i').textContent = SAVE.boost[k] || 0; });
  w.querySelectorAll('.bst').forEach(b => b.onclick = () => {
    const k = b.dataset.k; SFX.click();
    if (sel[k]) delete sel[k]; else if (!(SAVE.boost[k] > 0)) { toast('Get more in the Shop or watch an ad'); return; } else if (Object.keys(sel).length >= 3) { toast('Max 3 boosters'); return; } else sel[k] = 1;
    upd();
  });
  const fr = w.querySelector('[data-a=free]');
  if (fr) fr.onclick = () => showRewarded('booster', () => { const k = pickR(BOOSTERS).id; SAVE.boost[k] = (SAVE.boost[k] || 0) + 1; if (Object.keys(sel).length < 3) sel[k] = 1; save(); upd(); toast(`+1 ${BOOSTERS.find(b => b.id === k).n}`); fr.remove(); });
  w.querySelector('[data-a=go]').onclick = () => {
    for (const k in sel) SAVE.boost[k]--; save();
    cfg.boosts = sel; w.close(); (opt.onPlay || (c => startRun(c, onRunEnd)))(cfg);
  };
  upd();
}

/* ---------- run end ---------- */
function onRunEnd(r) {
  if ((r.canRevive || r.canTime) && !r.cfg.noRevive) return offerContinue(r);
  settle(r);
}
function offerContinue(r) {
  SFX.over(); vib(60);
  const time = r.canTime;
  const w = sheet(`<div class="cont">${fuseSVG('laugh')}<div class="bubble">${esc(pickR(TAUNT.lose))}</div>
    <h2 class="an ctr">${time ? "TIME'S UP!" : 'TRAPPED!'}</h2>
    <p class="muted ctr">${time ? 'So close. Get 10 more seconds?' : 'Keep your score and continue with 2 hearts?'}</p>
    <div class="ring5"><span class="an" id="c5">5</span></div>
    <button class="btn ad big" data-a="ad">${ICO.play} ${time ? '+10 SECONDS' : 'REVIVE'} · watch ad</button>
    <button class="btn alt" data-a="no">No thanks</button></div>`, { noClose: true, cls: 'lock' });
  let n = 5, done = false;
  const tick = setInterval(() => { n--; const e = w.querySelector('#c5'); if (e) e.textContent = Math.max(0, n); if (n <= 0) end(); }, 1000);
  const end = () => { if (done) return; done = true; clearInterval(tick); w.close(); settle(r); };
  w.querySelector('[data-a=no]').onclick = end;
  w.querySelector('[data-a=ad]').onclick = () => { if (done) return; done = true; clearInterval(tick); showRewarded(time ? 'time' : 'revive', () => { w.close(); reviveRun(time ? 'time' : 'heart'); }); };
}
/** Applies all progress from a finished run. Returns summary. */
function processRun(r) {
  const st = SAVE.st, c = r.cfg, out = { coins: 0, stars: 0, newStars: 0, newBest: false, prevBest: 0, unlocks: [], bossWin: false };
  st.gems += r.gems; st.dodge += r.dodge; st.fevers += r.fevers; st.combo = Math.max(st.combo, r.bestCombo); st.runs++;
  let coins = Math.floor(r.score / 35) * (c.coinMul || 1) + r.coinsBonus;
  if (c.mode === 'level' && r.win) {
    const n = c.level, s = levelStars(r), prev = SAVE.lv[n] || 0; out.stars = s;
    if (s > prev) { out.newStars = s - prev; st.stars += s - prev; coins += (s - prev) * 15; SAVE.lv[n] = s; }
    if (!prev) { coins += 30; st.levels++; }
    if (r.mistakes === 0) st.clean++;
    if (c.goal.type === 'boss') { st.bosses++; coins += 100; out.bossWin = true; }
    if (n >= SAVE.maxLv) { const before = SAVE.maxLv; SAVE.maxLv = Math.min(LEVELS_LIVE + 1, n + 1); out.unlocks = MODES.filter(m => m.lv > before && m.lv <= SAVE.maxLv && !SAVE.unl[m.id]); out.unlocks.forEach(m => SAVE.unl[m.id] = 1); }
    SAVE.box = (SAVE.box || 0) + 1;
  }
  if (c.mode === 'boss') { st.bosses += r.bosses; coins += r.bosses * 60; }
  if (['endless', 'blitz', 'practice', 'perfect', 'boss'].includes(c.mode)) { out.prevBest = SAVE.best[c.mode] || 0; if (r.score > out.prevBest) { SAVE.best[c.mode] = r.score; out.newBest = out.prevBest > 0; } }
  out.coins = Math.round(coins); addCoins(out.coins);
  // quests
  const qv = { gems: r.gems, runs: 1, combo: r.bestCombo, rules: r.rules, fevers: r.fevers, levels: c.mode === 'level' && r.win ? 1 : 0, score: r.score, stars: out.newStars, dodge: r.dodge, bosses: out.bossWin ? 1 : c.mode === 'boss' ? r.bosses : 0 };
  const msgs = [];
  [...SAVE.dq.list, ...SAVE.wq.list].forEach(q => { if (q.done) return; const def = QUESTS.find(x => x.k === q.k), v = qv[q.k] || 0; q.p = def.max ? Math.max(q.p, v) : q.p + v; if (q.p >= q.n) { q.p = q.n; q.done = 1; msgs.push('Quest complete: ' + q.t); } });
  // trials
  TRIALS.forEach(t => { if (!SAVE.trials[t.id] && t.test(r)) { SAVE.trials[t.id] = 1; msgs.push('Trial complete: ' + t.name); } });
  // achievements (new tier reached)
  ACH.forEach(a => { const v = achVal(a.k), lvl = a.a.filter(x => v >= x).length, seen = (SAVE.achSeen || {})[a.k] || 0; if (lvl > seen) { SAVE.achSeen = SAVE.achSeen || {}; SAVE.achSeen[a.k] = lvl; msgs.push(`Achievement: ${a.n} ${['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X'][lvl - 1]}`); } });
  if (msgs.length) { toast(msgs[0], 'ok'); if (msgs.length > 1) toast(`+${msgs.length - 1} more in Quests`, 'ok'); }
  // trap pass
  passSeason(); const xp = Math.min(60, 10 + Math.floor(r.score / 60)) * (SAVE.pass.x2 > 0 ? 2 : 1); if (SAVE.pass.x2 > 0) SAVE.pass.x2--; SAVE.pass.xp += xp; out.xp = xp;
  save(); return out;
}
const achVal = k => k === 'levels' ? SAVE.st.levels : SAVE.st[k] || 0;

function settle(r) {
  const c = r.cfg, o = processRun(r);
  if (c.onSettle) return c.onSettle(r, o);
  if (c.mode === 'level') return levelResult(r, o);
  runResult(r, o);
}
function after(fn) { maybeInterstitial().then(fn); }
function levelResult(r, o) {
  const c = r.cfg, win = r.win;
  win ? SFX.win() : SFX.over();
  const box = SAVE.box >= 5;
  const w = sheet(`<div class="res ${win ? 'win' : 'lose'}">
    <div class="resfuse">${fuseSVG(win ? 'shock' : 'laugh')}<div class="bubble">${esc(pickR(win ? TAUNT.win : TAUNT.lose))}</div></div>
    <h2 class="an ctr">${win ? (o.bossWin ? 'BOSS DEFEATED!' : 'LEVEL CLEAR!') : (r.reason === 'time' ? "TIME'S UP!" : 'TRAPPED!')}</h2>
    ${win ? `<div class="stars3 big ctr">${[1, 2, 3].map(k => `<span class="${k <= o.stars ? 'on' : ''}" style="animation-delay:${.2 + k * .25}s">${ICO.star}</span>`).join('')}</div>` : ''}
    <div class="bigscore an">${fmt(r.score)}</div>
    <div class="earn"><span class="cp">${ICO.coin}<b>+${fmt(o.coins)}</b></span><span class="cp">${ICO.pass}<b>+${o.xp} XP</b></span></div>
    ${win ? `<div class="boxbar">${ICO.chest}<div class="prog"><i style="width:${Math.min(100, SAVE.box / 5 * 100)}%"></i></div><b>${Math.min(5, SAVE.box)}/5</b></div>` : `<p class="muted ctr">Read the word. Trust nothing.</p>`}
    ${o.coins > 0 ? `<button class="btn ad" data-a="x2">${ICO.play} 2× coins · watch ad</button>` : ''}
    ${win && c.level < LEVELS_LIVE ? `<button class="btn pri big" data-a="next">NEXT LEVEL</button>` : `<button class="btn pri big" data-a="retry">${win ? 'PLAY AGAIN' : 'RETRY'}</button>`}
    <div class="row2 r3"><button class="btn alt" data-a="home">${ICO.home || ''}HOME</button><button class="btn alt" data-a="map">MAP</button><button class="btn alt" data-a="share">${ICO.share} SHARE</button></div></div>`, { noClose: true, cls: 'lock' });
  if (win) { SFX.star(0); [1, 2].forEach(k => k < o.stars && setTimeout(() => SFX.star(k), 250 * k)); confetti(); }
  const x2 = w.querySelector('[data-a=x2]'); if (x2) x2.onclick = () => showRewarded('coins', () => { addCoins(o.coins); SFX.coin(); x2.remove(); toast(`+${fmt(o.coins)} coins`); });
  const nx = w.querySelector('[data-a=next]'); if (nx) nx.onclick = () => { w.close(); after(() => postLevel(o, () => preRun(levelCfg(c.level + 1)))); };
  const rt = w.querySelector('[data-a=retry]'); if (rt) rt.onclick = () => { w.close(); after(() => postLevel(o, () => preRun(levelCfg(c.level)))); };
  w.querySelector('[data-a=map]').onclick = () => { w.close(); after(() => { MAPW = c.world; go('map'); postLevel(o, () => { }); }); };
  w.querySelector('[data-a=home]').onclick = () => { w.close(); after(() => { go('home'); postLevel(o, () => { }); }); };
  w.querySelector('[data-a=share]').onclick = () => shareRun(r);
  if (box) w.querySelector('.boxbar')?.classList.add('ready');
}
/** chain of popups after a level: unlocks → trap box → notification ask */
function postLevel(o, next) {
  const q = [];
  o.unlocks.forEach(m => q.push(done => unlockPop(m, done)));
  if (SAVE.box >= 5) q.push(done => openBox(done));
  if (SAVE.maxLv > 3 && !SAVE.notifAsked && window.TT_NOTIF) q.push(done => { SAVE.notifAsked = true; save(); notifPop(done); });
  const run = () => { const f = q.shift(); if (f) f(run); else next(); };
  if (CUR !== 'map' && CUR !== 'home') go('map');
  run();
}
function unlockPop(m, done) {
  SFX.win(); confetti();
  const w = sheet(`<div class="unl"><div class="unlic">${ICO[m.ic] || ICO.star}</div><p class="kick ctr">New mode unlocked</p><h2 class="an ctr">${m.name}</h2><p class="muted ctr">${m.sub}</p><button class="btn pri" data-a="ok">AWESOME</button></div>`, { noClose: true, cls: 'lock' });
  w.querySelector('[data-a=ok]').onclick = () => { w.close(); done(); };
}
function notifPop(done) {
  const w = sheet(`<div class="unl">${fuseSVG('grin')}<h2 class="an ctr">Want a heads-up?</h2><p class="muted ctr">We'll remind you when your Trap Box is ready and before your streak ends. No spam.</p><button class="btn pri" data-a="y">YES, REMIND ME</button><button class="btn alt" data-a="n">Not now</button></div>`, { noClose: true, cls: 'lock' });
  w.querySelector('[data-a=y]').onclick = async () => { w.close(); try { await window.TT_NOTIF(); } catch (e) { } done(); };
  w.querySelector('[data-a=n]').onclick = () => { w.close(); done(); };
}
function openBox(done) {
  SAVE.box = 0; save();
  const r = Math.random() < .6 ? { c: 100 + Math.floor(Math.random() * 16) * 10 } : { boost: { [pickR(BOOSTERS).id]: 1 }, c: 50 };
  revealReward(r, { title: 'TRAP BOX!', sub: 'Every 5 cleared levels', adMul: 3, place: 'box', onDone: () => done && done() });
}
function runResult(r, o) {
  const c = r.cfg; SFX.over();
  const best = c.mode === 'daily' ? SAVE.dt.best : SAVE.best[c.mode] || r.score, nb = o.newBest;
  const rank = !r.avg ? '' : r.avg < 900 ? 'Lightning' : r.avg < 1200 ? 'Sharp' : r.avg < 1600 ? 'Quick' : 'Rookie';
  const near = nb ? `You beat your old best by ${fmt(r.score - o.prevBest)}.` : (o.prevBest && r.score >= o.prevBest * .8 && r.score < o.prevBest ? `So close! Only ${fmt(o.prevBest - r.score)} points from your best.` : 'One more run. You know the traps now.');
  const w = sheet(`<div class="res">
    <div class="resfuse">${fuseSVG(nb || r.win ? 'shock' : 'laugh')}<div class="bubble">${esc(pickR(nb || r.win ? TAUNT.win : TAUNT.lose))}</div></div>
    <h2 class="an ctr">${c.extraTitle && r.win ? c.extraTitle : nb ? 'NEW RECORD!' : c.extraTitle || 'RUN OVER'}</h2>
    <div class="bigscore an">${fmt(r.score)}</div>
    <p class="muted ctr">${c.extraLine || near}</p>
    <div class="stats"><div><small>Best</small><b>${fmt(best)}</b></div><div><small>Best combo</small><b>${r.bestCombo}</b></div><div><small>Avg solve time</small><b>${r.avg ? (r.avg / 1000).toFixed(2) + 's' : '—'}</b></div><div><small>${c.mode === 'boss' ? 'Bosses beaten' : 'Challenges cleared'}</small><b>${c.mode === 'boss' ? r.bosses : r.gems}</b></div></div>
    ${rank ? `<p class="rank an ctr">Rank: ${rank}</p>` : ''}
    <div class="earn"><span class="cp">${ICO.coin}<b>+${fmt(o.coins)}</b></span><span class="cp">${ICO.pass}<b>+${o.xp} XP</b></span></div>
    ${o.coins > 0 ? `<button class="btn ad" data-a="x2">${ICO.play} 2× coins · watch ad</button>` : ''}
    ${c.noAgain ? '' : `<button class="btn pri big" data-a="again">PLAY AGAIN</button>`}
    <div class="row2 ${c.backTo === 'events' ? 'r3' : ''}">${c.backTo === 'events' ? '<button class="btn alt" data-a="events">EVENTS</button>' : ''}<button class="btn alt" data-a="home">HOME</button><button class="btn alt" data-a="share">${ICO.share} SHARE</button></div></div>`, { noClose: true, cls: 'lock' });
  const x2 = w.querySelector('[data-a=x2]'); if (x2) x2.onclick = () => showRewarded('coins', () => { addCoins(o.coins); SFX.coin(); x2.remove(); toast(`+${fmt(o.coins)} coins`); });
  const ag = w.querySelector('[data-a=again]'); if (ag) ag.onclick = () => { w.close(); after(() => (c.again ? c.again() : startMode(c.mode))); };
  w.querySelector('[data-a=home]').onclick = () => { w.close(); after(() => go('home')); };
  const evb = w.querySelector('[data-a=events]'); if (evb) evb.onclick = () => { w.close(); after(() => go('events')); };
  w.querySelector('[data-a=share]').onclick = () => shareRun(r);
  if (nb) confetti();
}

/* ---------- modes ---------- */
function startMode(id) {
  if (!unlocked(id)) { const m = MODES.find(x => x.id === id); toast(`Unlocks at level ${m.lv}`); return; }
  if (id === 'campaign') { MAPW = 0; return go('map'); }
  if (id === 'duel') return duelSheet();
  if (id === 'impossible') return impSheet();
  if (id === 'daily') return dailyTrap();
  if (id === 'practice') return practiceSheet();
  preRun(modeCfg(id));
}
function dailyTrap() {
  dailyRefresh(); const d = SAVE.dt, left = 1 + d.extra - d.tries;
  const tiers = [1500, 3000, 5000, 7500], rew = [{ c: 100 }, { c: 200 }, { g: 5 }, { g: 10, c: 300 }];
  const extra = `<div class="tiers">${tiers.map((t, i) => `<div class="tier ${d.best >= t ? 'got' : ''}"><b>${fmt(t)}</b>${rewardChips(rew[i])}${d.best >= t && !d.got.includes(i) ? `<button class="btn mini" data-claim="${i}">Claim</button>` : d.got.includes(i) ? '<em>Claimed</em>' : ''}</div>`).join('')}</div>
    <p class="muted ctr">Same tiles for every player today · ${left > 0 ? `${left} attempt${left > 1 ? 's' : ''} left` : 'No attempts left'} · resets in ${dur(untilMidnight())}</p>
    ${left <= 0 && d.extra < 2 ? `<button class="btn ad" data-a="more">${ICO.play} Extra attempt · watch ad</button>` : ''}`;
  const cfg = modeCfg('daily', { again: null, noAgain: 1, backTo: 'events', extraLine: `Daily best: ${fmt(Math.max(d.best, 0))}` });
  cfg.onSettle = (r, o) => { if (r.score > SAVE.dt.best) { SAVE.dt.best = r.score; save(); } runResult(r, o); };
  preRun(cfg, { title: 'Daily Trap', icon: ICO.cal, goal: '60 seconds. One shared challenge.', extraHtml: extra, onPlay: c => { if (1 + SAVE.dt.extra - SAVE.dt.tries <= 0) { toast('No attempts left today'); return; } SAVE.dt.tries++; save(); startRun(c, onRunEnd); } });
  setTimeout(() => {
    const top = SHEETS[SHEETS.length - 1]; if (!top) return;
    top.querySelectorAll('[data-claim]').forEach(b => b.onclick = () => { const i = +b.dataset.claim; SAVE.dt.got.push(i); save(); top.close(); revealReward(rew[i], { title: 'Daily Trap reward', adMul: 2, place: 'daily', onDone: dailyTrap }); });
    const m = top.querySelector('[data-a=more]'); if (m) m.onclick = () => showRewarded('daily', () => { SAVE.dt.extra++; save(); top.close(); dailyTrap(); });
  }, 0);
}

/* ---------- duels ---------- */
function duelSheet() {
  SAVE.duel.day !== today() && (SAVE.duel = Object.assign(SAVE.duel, { day: today(), ads: 0 }));
  const w = sheet(`<h2 class="an ctr">DUELS</h2><p class="muted ctr">Same tiles for both players · 45 seconds · higher score wins</p>
    <p class="lbl">Challenge the World</p>
    <div class="bots">${BOTS.map(b => { const lk = SAVE.maxLv < b.lv; return `<button class="bot${lk ? ' lk' : ''}" data-bot="${b.id}">${fuseSVG(lk ? 'grin' : 'angry', b.cos)}<span><b>${b.name}</b><small>${lk ? `Unlocks at level ${b.lv}` : `Scores ${fmt(b.lo)}–${fmt(b.hi)}`}</small></span>${lk ? ICO.lock : '<em>›</em>'}</button>`; }).join('')}</div>
    <p class="lbl">Challenge a Friend</p>
    <div class="friend"><button class="btn pri" data-a="make">${ICO.share} Create a challenge</button><button class="btn alt" data-a="code">Enter a friend's code</button></div>
    <p class="muted sm ctr">Wins ${SAVE.duel.w} · Losses ${SAVE.duel.l}</p>`);
  w.querySelectorAll('[data-bot]').forEach(b => b.onclick = () => { const bot = BOTS.find(x => x.id === b.dataset.bot); if (SAVE.maxLv < bot.lv) return toast(`Unlocks at level ${bot.lv}`); w.close(); betSheet(bot); });
  w.querySelector('[data-a=make]').onclick = () => { w.close(); friendCreate(); };
  w.querySelector('[data-a=code]').onclick = () => { w.close(); friendEnter(); };
}
function duelCfg(seed, title) { return Object.assign(modeCfg('blitz'), { mode: 'duel', title, time: 45, seed, pool: MG_ALL, dOff: 1, bestRef: 0, noRevive: 1, revive: false, noBoost: true }); }
function betSheet(bot) {
  const bets = [100, 500, 1000, 5000], adsLeft = 5 - SAVE.duel.ads;
  const w = sheet(`<div class="vsbox"><div>${frameSVG(SAVE.eq.frame)}<b>${esc(SAVE.name)}</b></div><span class="an">VS</span><div>${fuseSVG('angry', bot.cos)}<b>${bot.name}</b></div></div>
    <p class="lbl">Bet coins · win 2×</p><div class="bets">${bets.map(b => `<button class="btn ${SAVE.coins >= b ? 'pri' : 'off'}" data-bet="${b}">${ICO.coin}${fmt(b)}</button>`).join('')}</div>
    <button class="btn ad" data-a="ad" ${adsLeft > 0 ? '' : 'disabled'}>${ICO.play} Watch ad · win 200 coins <small>(${adsLeft} left today)</small></button>`);
  const play = (bet, viaAd) => {
    w.close(); const seed = Math.floor(Math.random() * 1e9), rr = mulberry(seed ^ 0x5f3759df), botScore = Math.round((bot.lo + rr() * (bot.hi - bot.lo)) / 10) * 10;
    if (bet) addCoins(-bet, false);
    const cfg = duelCfg(seed, 'Duel');
    cfg.objText = `${bot.name} is playing the same board…`;
    cfg.onSettle = (r, o) => duelResult(r, o, { bot, botScore, bet, viaAd });
    vsSplash(bot.name, bot.cos, () => startRun(cfg, onRunEnd));
  };
  w.querySelectorAll('[data-bet]').forEach(b => b.onclick = () => { const v = +b.dataset.bet; if (SAVE.coins < v) return toast('Not enough coins'); play(v, false); });
  const a = w.querySelector('[data-a=ad]'); if (a && adsLeft > 0) a.onclick = () => showRewarded('duel', () => { SAVE.duel.ads++; save(); play(0, true); });
}
function vsSplash(name, cos, cb) {
  const w = sheet(`<div class="vssplash"><div>${frameSVG(SAVE.eq.frame)}<b>${esc(SAVE.name)}</b></div><span class="an">VS</span><div>${fuseSVG('angry', cos)}<b>${esc(name)}</b></div></div>`, { noClose: true, cls: 'lock vsov' });
  SFX.boss(); setTimeout(() => { w.close(); cb(); }, 1600);
}
function duelResult(r, o, d) {
  const win = r.score > d.botScore; let prize = 0;
  if (win) { prize = d.bet ? d.bet * 2 : d.viaAd ? 200 : 100; addCoins(prize); SAVE.duel.w++; } else SAVE.duel.l++;
  save(); win ? SFX.win() : SFX.over(); if (win) confetti();
  const w = sheet(`<div class="res ${win ? 'win' : 'lose'}"><h2 class="an ctr">${win ? 'YOU WIN!' : 'YOU LOSE'}</h2>
    <div class="vsres"><div class="${win ? 'w' : ''}"><small>${esc(SAVE.name)}</small><b class="an">${fmt(r.score)}</b></div><div class="${win ? '' : 'w'}"><small>${d.bot.name}</small><b class="an">${fmt(d.botScore)}</b></div></div>
    <div class="earn">${win ? `<span class="cp">${ICO.coin}<b>+${fmt(prize)}</b></span>` : d.bet ? `<span class="cp">${ICO.coin}<b>−${fmt(d.bet)}</b></span>` : ''}<span class="cp">${ICO.coin}<b>+${fmt(o.coins)} run</b></span></div>
    <button class="btn pri big" data-a="again">REMATCH</button><div class="row2"><button class="btn alt" data-a="home">HOME</button><button class="btn alt" data-a="share">${ICO.share} SHARE</button></div></div>`, { noClose: true, cls: 'lock' });
  w.querySelector('[data-a=again]').onclick = () => { w.close(); after(() => betSheet(d.bot)); };
  w.querySelector('[data-a=home]').onclick = () => { w.close(); after(() => go('home')); };
  w.querySelector('[data-a=share]').onclick = () => shareRun(r);
}
/* friend challenge codes: seed + score + name, checksummed, no server needed */
const b64e = s => btoa(unescape(encodeURIComponent(s))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const b64d = s => decodeURIComponent(escape(atob(s.replace(/-/g, '+').replace(/_/g, '/'))));
function makeCode(seed, score, name) { const n = b64e(name.slice(0, 14)), k = (hashStr(seed + '|' + score + '|' + name) % 46656).toString(36); return `TT-${seed.toString(36)}-${score.toString(36)}-${n}-${k}`; }
function readCode(code) {
  try { const p = code.trim().split('-'); if (p.length < 5 || p[0].toUpperCase() !== 'TT') return null; const seed = parseInt(p[1], 36), score = parseInt(p[2], 36); const name = b64d(p.slice(3, -1).join('-')), k = (hashStr(seed + '|' + score + '|' + name) % 46656).toString(36); if (k !== p[p.length - 1]) return null; return { seed, score, name, ok: true }; } catch (e) { return null; }
}
function friendCreate() {
  const seed = Math.floor(Math.random() * 1e9), cfg = duelCfg(seed, 'Challenge');
  cfg.objText = 'Set a score for your friend to beat';
  cfg.onSettle = (r, o) => {
    const code = makeCode(seed, r.score, SAVE.name), text = `I scored ${fmt(r.score)} in Tap Trap. Same board, can you beat me? 😈\nOpen Tap Trap → Duels → Enter a friend's code:\n${code}\n${PLAY_URL}`;
    const w = sheet(`<h2 class="an ctr">CHALLENGE READY</h2><div class="bigscore an">${fmt(r.score)}</div><p class="muted ctr">Send this code. Your friend plays the exact same board.</p><div class="code">${code}</div>
      <button class="btn pri big" data-a="send">${ICO.share} SEND TO FRIENDS</button><button class="btn alt" data-a="home">HOME</button>`, { noClose: true, cls: 'lock' });
    w.querySelector('[data-a=send]').onclick = () => shareText(text);
    w.querySelector('[data-a=home]').onclick = () => { w.close(); after(() => go('home')); };
  };
  preRun(cfg, { title: 'Challenge a Friend', icon: ICO.vs, goal: 'Play 45 seconds, then send your score' });
}
function friendEnter(prefill = '') {
  const w = sheet(`<h2 class="an ctr">ENTER CODE</h2><p class="muted ctr">Paste the code your friend sent you</p><input class="inp" id="codeIn" maxlength="80" placeholder="TT-…" value="${esc(prefill)}" autocomplete="off"><button class="btn pri big" data-a="go">ACCEPT CHALLENGE</button>`);
  w.querySelector('[data-a=go]').onclick = () => {
    const v = w.querySelector('#codeIn').value, d = readCode(v);
    if (!d || !(d.seed >= 0) || !(d.score >= 0)) return toast('That code does not look right');
    SAVE.codes = SAVE.codes || []; const key = d.seed + ':' + d.score;
    if (SAVE.codes.includes(key)) return toast('You already played this challenge');
    SAVE.codes.push(key); if (SAVE.codes.length > 200) SAVE.codes.shift(); save(); w.close();
    const cfg = duelCfg(d.seed, 'vs ' + d.name.slice(0, 10)); cfg.objText = `Beat ${d.name}: ${fmt(d.score)}`;
    cfg.onSettle = (r, o) => {
      const win = r.score > d.score; if (win) { addCoins(100); confetti(); SFX.win(); } else SFX.over();
      const text = win ? `I beat your ${fmt(d.score)} with ${fmt(r.score)} in Tap Trap! 😎 ${PLAY_URL}` : `You got me: ${fmt(r.score)} vs your ${fmt(d.score)} in Tap Trap. Rematch? ${PLAY_URL}`;
      const s = sheet(`<div class="res ${win ? 'win' : 'lose'}"><h2 class="an ctr">${win ? 'YOU WIN!' : 'YOU LOSE'}</h2><div class="vsres"><div class="${win ? 'w' : ''}"><small>${esc(SAVE.name)}</small><b class="an">${fmt(r.score)}</b></div><div class="${win ? '' : 'w'}"><small>${esc(d.name)}</small><b class="an">${fmt(d.score)}</b></div></div>
        ${win ? `<div class="earn"><span class="cp">${ICO.coin}<b>+100</b></span></div>` : ''}<button class="btn pri big" data-a="tell">${ICO.share} TELL ${esc(d.name.toUpperCase().slice(0, 10))}</button><button class="btn alt" data-a="home">HOME</button></div>`, { noClose: true, cls: 'lock' });
      s.querySelector('[data-a=tell]').onclick = () => shareText(text);
      s.querySelector('[data-a=home]').onclick = () => { s.close(); after(() => go('home')); };
    };
    vsSplash(d.name, 'none', () => startRun(cfg, onRunEnd));
  };
}

/* ---------- daily login, quests, pass ---------- */
function dailyRefresh() {
  const d = today();
  if (SAVE.dt.day !== d) SAVE.dt = { day: d, tries: 0, extra: 0, best: 0, got: [] };
  if (SAVE.dq.day !== d) { const r = mulberry(hashStr('q' + d)), pool = QUESTS.slice(), tier = SAVE.maxLv < 20 ? 0 : SAVE.maxLv < 60 ? 1 : 2; SAVE.dq = { day: d, rerolls: 0, list: [0, 1, 2].map(() => { const q = pool.splice(Math.floor(r() * pool.length), 1)[0]; return mkQuest(q, q.d[tier], 0); }) }; }
  if (SAVE.wq.wk !== weekNum()) { const r = mulberry(weekNum() * 104729), pool = QUESTS.slice(); SAVE.wq = { wk: weekNum(), chest: 0, list: Array.from({ length: 7 }, () => { const q = pool.splice(Math.floor(r() * pool.length), 1)[0]; return mkQuest(q, q.w, 1); }) }; }
  evRefresh(); passSeason(); save();
}
const mkQuest = (q, n, weekly) => ({ k: q.k, n, t: q.t.replace('{n}', fmt(n)), p: 0, done: 0, got: 0, rew: weekly ? { c: 300, g: 5 } : { c: 100 + Math.floor(n % 3) * 50 } });
function dailyLogin() {
  const d = today(); if (SAVE.daily.last === d) return false;
  const gap = SAVE.daily.last ? Math.round((new Date(d) - new Date(SAVE.daily.last)) / 864e5) : 1;
  const proceed = keep => {
    SAVE.daily.streak = keep ? SAVE.daily.streak + 1 : 1; const idx = (SAVE.daily.streak - 1) % 7; SAVE.daily.last = d; save();
    const w = sheet(`<h2 class="an ctr">DAILY REWARD</h2><p class="muted ctr">Day ${SAVE.daily.streak} streak · come back tomorrow for more</p>
      <div class="days">${DAILY.map((r, i) => `<div class="day ${i < idx ? 'past' : i === idx ? 'now' : ''}"><small>Day ${i + 1}</small>${i === 6 ? ICO.chest : r.g ? ICO.gem : r.boost ? boostIcon(Object.keys(r.boost)[0]) : ICO.coin}<b>${r.c ? fmt(r.c) : r.g ? r.g : '×' + Object.values(r.boost)[0]}</b></div>`).join('')}</div>
      <button class="btn ad big" data-a="ad">${ICO.play} Claim 2× · watch ad</button><button class="btn alt" data-a="ok">Claim</button>`, { noClose: true, cls: 'lock' });
    const fin = m => { grant(DAILY[idx], m); w.close(); confetti(); SFX.coin(); toast('Daily reward claimed!', 'ok'); renderHome(); };
    w.querySelector('[data-a=ok]').onclick = () => fin(1);
    w.querySelector('[data-a=ad]').onclick = () => showRewarded('daily', () => fin(2));
  };
  if (gap === 2 && SAVE.daily.streak >= 3) {
    const w = sheet(`<div class="unl">${fuseSVG('laugh')}<h2 class="an ctr">STREAK IN DANGER!</h2><p class="muted ctr">You missed a day. Save your ${SAVE.daily.streak}-day streak?</p><button class="btn ad big" data-a="ad">${ICO.play} Save streak · watch ad</button><button class="btn alt" data-a="no">Start over</button></div>`, { noClose: true, cls: 'lock' });
    w.querySelector('[data-a=ad]').onclick = () => showRewarded('streak', () => { w.close(); proceed(true); });
    w.querySelector('[data-a=no]').onclick = () => { w.close(); proceed(false); };
  } else proceed(gap === 1);
  return true;
}
function passSeason() { const s = seasonNum(); if (SAVE.pass.season !== s) SAVE.pass = { season: s, xp: 0, got: [], x2: 0 }; }
const PASS_XP = 100, PASS_T = 40;
function passReward(t) {
  const ex = { 10: { item: { cat: 'frame', id: 'season1' } }, 20: { item: { cat: 'fuse', id: 'visor' } }, 30: { item: { cat: 'board', id: 'prism' } }, 40: { item: { cat: 'skin', id: 'season1' } } }[t];
  if (ex) return owns(ex.item.cat, ex.item.id) ? { g: 30 } : ex;
  if (t % 9 === 0) return { coupon: 50 };
  return [{ c: 80 }, { boost: { shield: 1 } }, { coupon: 20 }, { c: 120 }, { trialTicket: 1 }, { boost: { slow: 1 } }, { g: 5 }, { c: 150 }, { coupon: 30 }][t % 9];
}
function passSheet() {
  passSeason(); const p = SAVE.pass, tier = Math.min(PASS_T, Math.floor(p.xp / PASS_XP));
  const w = sheet(`<div class="passhd">${ICO.pass}<div><h2 class="an">TRAP PASS</h2><small>Season ${p.season} · ends in ${dur(untilSeasonEnd())}</small></div></div>
    <div class="pxp"><b>Tier ${tier}/${PASS_T}</b><div class="prog"><i style="width:${tier >= PASS_T ? 100 : (p.xp % PASS_XP)}%"></i></div><small>${tier >= PASS_T ? 'Maxed' : `${p.xp % PASS_XP}/${PASS_XP} XP`}</small></div>
    ${p.x2 > 0 ? `<div class="wknd">2× XP active · ${p.x2} runs left</div>` : `<button class="btn ad" data-a="x2">${ICO.play} 2× XP for 3 runs · watch ad</button>`}
    <p class="muted sm">Earn XP from every run. Exclusive Season items at tiers 10, 20, 30 and 40.</p>
    <div class="ladder">${Array.from({ length: PASS_T }, (_, k) => { const t = k + 1, r = passReward(t), can = t <= tier && !p.got.includes(t), done = p.got.includes(t); return `<div class="rung ${t <= tier ? 'reach' : ''} ${r.item ? 'ex' : ''}"><span class="tn an">${t}</span><div class="rw">${rewardChips(r)}</div>${can ? `<button class="btn mini" data-t="${t}">Claim</button>` : done ? '<em>✓</em>' : `<em class="lk">${ICO.lock}</em>`}</div>`; }).join('')}</div>`, { cls: 'tall' });
  const x2 = w.querySelector('[data-a=x2]'); if (x2) x2.onclick = () => showRewarded('pass', () => { SAVE.pass.x2 = 3; save(); w.close(); passSheet(); toast('2× XP for your next 3 runs', 'ok'); });
  w.querySelectorAll('[data-t]').forEach(b => b.onclick = () => { const t = +b.dataset.t; SAVE.pass.got.push(t); save(); w.close(); revealReward(passReward(t), { title: `Tier ${t}`, onDone: passSheet }); });
  const cur = w.querySelector('.rung:not(.reach)'); if (cur) setTimeout(() => cur.scrollIntoView({ block: 'center' }), 60);
}

/* ---------- dots ---------- */
const questDot = () => [...SAVE.dq.list, ...SAVE.wq.list].some(q => q.done && !q.got) || (SAVE.wq.list.length && SAVE.wq.list.every(q => q.got) && !SAVE.wq.chest);
const trialDot = () => TRIALS.some(t => SAVE.trials[t.id] === 1);
const achDot = () => ACH.some(a => a.a.filter(x => achVal(a.k) >= x).length > (SAVE.ach[a.k] || 0));
const chalDot = () => typeof chState === 'function' && !chState().seen;
const passDot = () => { const tier = Math.min(PASS_T, Math.floor(SAVE.pass.xp / PASS_XP)); for (let t = 1; t <= tier; t++) if (!SAVE.pass.got.includes(t)) return true; return false; };
function eventsDot() { evRefresh(); const f = activeFestival(); const L = weekLineup(weekNum()), ws = L.evs.concat([L.mash]).some(e => milesFor(e).some((m, i) => (SAVE.ev.best[e.id] || 0) >= m && !(SAVE.ev.got[e.id] || []).includes(i))); return ws || (f && EV_MILES.some((m, i) => SAVE.fest.best >= m && !SAVE.fest.got.includes(i))); }
const homeDot = () => passDot() || SAVE.box >= 5;

/* ---------- HOME ---------- */
function renderHome() {
  const lv = Math.min(SAVE.maxLv, LEVELS_LIVE), W = WORLDS[Math.ceil(lv / 100) - 1], f = activeFestival(), fe = f || weekLineup(weekNum()).mash, ims = impState(), ilk = !unlocked('impossible');
  const side = (act, ic, n, dot, extra = '') => `<button class="sicon" data-act="${act}">${ic}<small>${n}</small>${dot ? '<i class="dot"></i>' : ''}${extra}</button>`;
  $('s-home').innerHTML = `${topbar()}<div class="homeb">
    <div class="hero">
      <div class="side">${side('daily', ICO.cal, 'Daily', SAVE.daily.last !== today())}${side('quests', ICO.quest, 'Quests', questDot())}${side('pass', ICO.pass, 'Pass', passDot())}</div>
      <div class="fusebox"><div class="bubble">${esc(pickR(f && f.taunts ? f.taunts : TAUNT.home))}</div>${fuseSVG('grin', f ? f.costume : SAVE.eq.fuse)}</div>
      <div class="side">${side('box', ICO.chest, 'Trap Box', SAVE.box >= 5, `<i class="mini-prog"><i style="width:${Math.min(100, SAVE.box / 5 * 100)}%"></i></i>`)}${side('duel', ICO.vs, 'Duels', false)}${side('records', ICO.star, 'Records', false)}</div>
    </div>
    <h1 class="logo an"><span>TAP</span><span>TRAP</span></h1>
    <button class="playbig" data-act="continue"><span class="an">${SAVE.maxLv > LEVELS_LIVE ? 'ENDLESS' : 'PLAY'}</span><small>${SAVE.maxLv > LEVELS_LIVE ? 'All 10,000 levels cleared!' : `Level ${lv} · ${W.name}`}</small></button>
    <button class="evhero ${f ? 'fest' : ''}" data-act="event" data-v="${fe.id}" style="--acc:${fe.acc};--acc2:${fe.acc2 || fe.acc}">${anyIcon(fe, !!f)}<span><small>${f ? (f.tag || 'Festival event') : 'Weekly Showdown'} · ends in ${dur(f ? festEndMs(f) : untilWeekEnd())}</small><b class="an">${esc(f ? fe.name : fe.pair.map(p => p.name).join(' + '))}</b><em>${esc(f ? fe.sub : 'Two twists at once · 2.5× points')}</em></span><i>›</i></button>
    <button class="imphero ${ilk ? 'lk' : ''}" data-act="imp"><span class="impsk">${sv(EV_ICONS.skull)}</span><span><small>${ilk ? 'Unlocks at level 10' : `Record ${ims.top} / 100`}</small><b class="an">IMPOSSIBLE <em>100</em></b><em>One heart. Ten tiers of chaos.</em></span><i class="an">${ilk ? ICO.lock : 'GO'}</i></button>
    <div class="qmodes">${['endless', 'blitz', 'daily'].map(id => { const m = MODES.find(x => x.id === id), lk = !unlocked(id); return `<button class="qm${lk ? ' lk' : ''}" data-act="mode" data-v="${id}">${lk ? ICO.lock : ICO[m.ic]}<b>${m.name}</b><small>${lk ? `Level ${m.lv}` : id === 'daily' ? (1 + SAVE.dt.extra - SAVE.dt.tries > 0 ? 'Ready' : 'Done today') : `Best ${fmt(SAVE.best[id] || 0)}`}</small></button>`; }).join('')}</div>
  </div>`;
}

/* ---------- MAP ---------- */
function renderMap() {
  const curW = Math.ceil(Math.min(SAVE.maxLv, LEVELS_LIVE) / 100); if (!MAPW) MAPW = curW; const W = WORLDS[MAPW - 1], start = (MAPW - 1) * 100;
  const body = `<button class="wban" style="--a:${W.acc}" data-act="worlds"><div><small>World ${W.id} of 100 · tap to change</small><h2 class="an">${esc(W.name)}</h2><p>${esc(W.teach)}</p></div><span class="ws">${ICO.star}<b>${starsIn(MAPW)}/300</b></span></button>
    <div class="path" id="path">${Array.from({ length: 100 }, (_, k) => { const n = start + k + 1, boss = n % 10 === 0, big = n % 100 === 0, st = SAVE.lv[n] || 0, lk = n > SAVE.maxLv, cur = n === SAVE.maxLv, x = Math.sin(k * .75) * 30; return `<div class="nrow" style="--x:${x}%"><button class="node ${boss ? 'boss' : ''} ${big ? 'final' : ''} ${lk ? 'lk' : ''} ${cur ? 'cur' : ''}" data-act="level" data-v="${n}">${boss ? fuseSVG(lk ? 'grin' : st ? 'shock' : 'angry') : `<b class="an">${n}</b>${ltBadge(n)}`}${lk && !boss ? '' : `<span class="ns">${[1, 2, 3].map(i => `<i class="${i <= st ? 'on' : ''}"></i>`).join('')}</span>`}</button></div>`; }).join('')}</div>`;
  $('s-map').innerHTML = `${head('World Map', 'home')}<div class="scroll" id="mapScroll">${body}</div>`;
  $('s-map').style.setProperty('--wh', W.hue);
  const c = $('s-map').querySelector('.node.cur'); if (c) setTimeout(() => c.scrollIntoView({ block: 'center' }), 30);
}
function worldPicker() {
  const w = sheet(`<h2 class="an ctr">100 WORLDS</h2><p class="muted ctr">Every world brings a brand-new category</p><div class="wgrid">${WORLDS.map(W => { const lk = (W.id - 1) * 100 + 1 > SAVE.maxLv; return `<button class="wcard ${lk ? 'lk' : ''} ${W.id === MAPW ? 'on' : ''}" data-w="${W.id}" style="--h:${W.hue}"><b class="an">${W.id}</b><span>${esc(W.name)}</span><small>${lk ? ICO.lock + ' Locked' : `${ICO.star} ${starsIn(W.id)}/300`}</small></button>`; }).join('')}</div>`, { cls: 'tall' });
  w.querySelectorAll('.wcard').forEach(b => b.onclick = () => { const id = +b.dataset.w; if ((id - 1) * 100 + 1 > SAVE.maxLv) return toast(`Finish World ${id - 1} to unlock`); MAPW = id; w.close(); renderMap(); });
  const on = w.querySelector('.wcard.on'); if (on) setTimeout(() => on.scrollIntoView({ block: 'center' }), 50);
}

/* ---------- MODES ---------- */
function renderModes() {
  $('s-modes').innerHTML = `${head('Game Modes')}<div class="scroll"><div class="modes">${MODES.map(m => { const lk = !unlocked(m.id), best = m.id === 'campaign' ? `${Object.values(SAVE.lv).reduce((a, b) => a + b, 0)} stars` : m.id === 'duel' ? `${SAVE.duel.w} wins` : m.id === 'daily' ? `Today ${fmt(SAVE.dt.best)}` : `Best ${fmt(SAVE.best[m.id] || 0)}`; return `<button class="mode${lk ? ' lk' : ''}" data-act="mode" data-v="${m.id}"><span class="mic">${lk ? ICO.lock : ICO[m.ic]}</span><span class="mt"><b class="an">${m.name}</b><small>${m.sub}</small></span><em>${lk ? `Level ${m.lv}` : best}</em></button>`; }).join('')}</div></div>`;
}

/* ---------- CHALLENGES ---------- */
function renderChal() {
  dailyRefresh();
  const tabs = `<div class="tabs">${[['quests', 'Quests', questDot()], ['trials', 'Trials', trialDot()], ['ach', 'Achievements', achDot()]].map(([id, n, d]) => `<button class="tab ${CHALTAB === id ? 'on' : ''}" data-act="chaltab" data-v="${id}">${n}${d ? '<i class="dot"></i>' : ''}</button>`).join('')}</div>`;
  let body = '';
  if (CHALTAB === 'quests') {
    const q = (x, i, wk) => `<div class="qrow ${x.got ? 'done' : ''}"><div class="qt"><b>${esc(x.t)}</b><div class="prog"><i style="width:${x.p / x.n * 100}%"></i></div><small>${fmt(x.p)}/${fmt(x.n)}</small></div><div class="qr">${rewardChips(x.rew)}${x.got ? '<em>✓</em>' : x.done ? `<button class="btn mini" data-act="qclaim" data-v="${wk}${i}">Claim</button>` : !wk && SAVE.dq.rerolls < 3 ? `<button class="btn mini ghost" data-act="qreroll" data-v="${i}">↻ ad</button>` : ''}</div></div>`;
    const allW = SAVE.wq.list.every(x => x.got);
    body = `<p class="lbl">Daily quests <small>reset in ${dur(untilMidnight())}</small></p>${SAVE.dq.list.map((x, i) => q(x, i, '')).join('')}
      <p class="lbl">Weekly challenges <small>reset in ${dur(untilWeekEnd())}</small></p>${SAVE.wq.list.map((x, i) => q(x, i, 'w')).join('')}
      <div class="wchest ${allW && !SAVE.wq.chest ? 'ready' : ''}">${ICO.chest}<span><b>Weekly chest</b><small>Finish all 7 weekly challenges</small></span>${SAVE.wq.chest ? '<em>✓</em>' : allW ? '<button class="btn mini" data-act="wchest">Open</button>' : `<em>${SAVE.wq.list.filter(x => x.got).length}/7</em>`}</div>`;
  } else if (CHALTAB === 'trials') {
    const done = TRIALS.filter(t => SAVE.trials[t.id]).length;
    body = `<p class="lbl">Trap Trials <small>${done}/${TRIALS.length} complete</small></p><div class="trials">${TRIALS.map(t => { const s = SAVE.trials[t.id] || 0; return `<div class="trial ${s ? 'ok' : ''}"><b>${esc(t.name)}</b><small>${esc(t.desc)}</small><div class="tr">${rewardChips(t.rew)}${s === 1 ? `<button class="btn mini" data-act="tclaim" data-v="${t.id}">Claim</button>` : s === 2 ? '<em>✓</em>' : ''}</div></div>`; }).join('')}</div>`;
  } else {
    body = `<div class="achs">${ACH.map(a => { const v = achVal(a.k), lvl = a.a.filter(x => v >= x).length, got = SAVE.ach[a.k] || 0, nx = a.a[Math.min(got, 9)], can = lvl > got; return `<div class="ach"><div class="am"><b>${a.n} <span>${got}/10</span></b><small>${a.t.replace('{n}', fmt(nx))}</small><div class="prog"><i style="width:${got >= 10 ? 100 : Math.min(100, v / nx * 100)}%"></i></div></div>${got >= 10 ? '<em>MAX</em>' : can ? `<button class="btn mini" data-act="aclaim" data-v="${a.k}">Claim</button>` : `<em>${fmt(v)}/${fmt(nx)}</em>`}</div>`; }).join('')}</div>`;
  }
  $('s-chal').innerHTML = `${head('Challenges')}${tabs}<div class="scroll">${body}</div>`;
}

/* ---------- SHOP ---------- */
function renderShop() {
  checkTrials();
  const tabs = `<div class="tabs scrollx">${SHOP_TABS.map(t => `<button class="tab ${SHOPTAB === t.id ? 'on' : ''}" data-act="shoptab" data-v="${t.id}">${t.n}</button>`).join('')}</div>`;
  let body;
  const coup = SAVE.coupons.length ? Math.max(...SAVE.coupons) : 0;
  if (SHOPTAB === 'boost') body = `<div class="blist">${BOOSTERS.map(b => `<div class="brow">${boostIcon(b.id)}<span><b>${b.n} <i>×${SAVE.boost[b.id] || 0}</i></b><small>${b.d}</small></span><div class="bb2"><button class="btn mini" data-act="bbuy" data-v="${b.id}:1">${ICO.coin}${fmt(b.p)}</button><button class="btn mini ghost" data-act="bbuy" data-v="${b.id}:5">×5 ${ICO.coin}${fmt(Math.round(b.p * 4.5))}</button></div></div>`).join('')}</div>
    <button class="btn ad" data-act="freeboost">${ICO.play} Free booster · watch ad</button>`;
  else {
    const items = SHOP[SHOPTAB], tleft = 10 - (SAVE.trialDay === today() ? SAVE.trialN : 0);
    body = `${coup ? `<div class="wknd">${coup}% coupon ready · applies to your next coin purchase</div>` : ''}<div class="grid">${items.map(it => {
      const own = owns(SHOPTAB, it.id), eq = SAVE.eq[SHOPTAB] === it.id, tr = SAVE.trial[SHOPTAB] && SAVE.trial[SHOPTAB].id === it.id;
      let act;
      if (eq && !tr) act = '<em class="eq">Equipped</em>';
      else if (own) act = `<button class="btn mini" data-act="equip" data-v="${SHOPTAB}:${it.id}">Equip</button>`;
      else if (it.fest) act = `<em>${FESTIVALS.find(f => f.id === it.fest).name} prize</em>${it.p ? `<button class="btn mini" data-act="buy" data-v="${SHOPTAB}:${it.id}">${ICO.coin}${fmt(price(it.p))}</button>` : ''}`;
      else if (it.pass) act = `<em>Trap Pass tier ${it.pass}</em>`;
      else if (it.g) act = `<button class="btn mini gem" data-act="buy" data-v="${SHOPTAB}:${it.id}">${ICO.gem}${fmt(it.g)}</button>`;
      else act = `<button class="btn mini" data-act="buy" data-v="${SHOPTAB}:${it.id}">${ICO.coin}${fmt(price(it.p))}</button>${tr ? `<em class="tr">Trial · ${Math.max(1, Math.ceil((SAVE.trial[SHOPTAB].until - Date.now()) / 6e4))}m</em>` : tleft > 0 ? `<button class="btn mini ghost" data-act="trial" data-v="${SHOPTAB}:${it.id}">Try 30m</button>` : ''}`;
      return `<div class="item ${eq ? 'on' : ''}"><div class="ith">${itemThumb(SHOPTAB, it.id)}</div><b>${it.n}</b><div class="ia">${act}</div></div>`;
    }).join('')}</div><p class="muted sm ctr">Free trials: ${Math.max(0, tleft)} left today · Gem items are premium (no trial)</p>`;
  }
  $('s-shop').innerHTML = `${head('Shop')}${tabs}<div class="scroll">${body}</div>`;
}
const price = p => { const c = SAVE.coupons.length ? Math.max(...SAVE.coupons) : 0; return Math.round(p * (100 - c) / 100); };
function buyItem(cat, id) {
  const it = SHOP[cat].find(x => x.id === id); if (!it || owns(cat, id)) return;
  if (it.g) { if (SAVE.gems < it.g) return toast('Not enough gems'); addGems(-it.g); }
  else { const p = price(it.p); if (SAVE.coins < p) return toast(`You need ${fmt(p - SAVE.coins)} more coins`); addCoins(-p, false); if (SAVE.coupons.length) { const c = Math.max(...SAVE.coupons); SAVE.coupons.splice(SAVE.coupons.indexOf(c), 1); } }
  SAVE.own[cat].push(id); equip(cat, id); SFX.win(); confetti(); toast(`${it.n} unlocked!`, 'ok');
}
function equip(cat, id) { delete SAVE.trial[cat]; SAVE.eq[cat] = id; save(); if (cat === 'board') applyBoard(); renderShop(); }
function startTrial(cat, id) {
  if (SAVE.trialDay !== today()) { SAVE.trialDay = today(); SAVE.trialN = 0; }
  if (SAVE.trialN >= 10) return toast('No trials left today');
  const go2 = () => { SAVE.trialN++; const prev = SAVE.trial[cat] ? SAVE.trial[cat].prev : SAVE.eq[cat]; SAVE.trial[cat] = { id, until: Date.now() + 30 * 6e4, prev }; SAVE.eq[cat] = id; save(); if (cat === 'board') applyBoard(); renderShop(); toast('30-minute trial started', 'ok'); };
  if (SAVE.trialTickets > 0) { SAVE.trialTickets--; go2(); } else showRewarded('trial', go2);
}
function checkTrials() { let ch = false; for (const cat in SAVE.trial) { const t = SAVE.trial[cat]; if (Date.now() > t.until) { if (SAVE.eq[cat] === t.id && !owns(cat, t.id)) SAVE.eq[cat] = owns(cat, t.prev) ? t.prev : SHOP[cat][0].id; delete SAVE.trial[cat]; ch = true; toast(`${itemName(cat, t.id)} trial ended`); } } if (ch) { save(); applyBoard(); } }

/* ---------- settings / info ---------- */
function settingsSheet() {
  const tg = (k, n) => `<button class="tgl ${SAVE.set[k] ? 'on' : ''}" data-k="${k}"><span>${n}</span><i></i></button>`;
  const w = sheet(`<h2 class="an ctr">SETTINGS</h2>
    <label class="lbl" for="nm">Player name</label><input class="inp" id="nm" maxlength="14" value="${esc(SAVE.name)}" autocomplete="off">
    <p class="lbl">Frame</p><div class="frames">${SAVE.own.frame.map(f => `<button class="fr ${SAVE.eq.frame === f ? 'on' : ''}" data-f="${f}">${frameSVG(f)}</button>`).join('')}</div>
    ${tg('sound', 'Sound effects')}${tg('music', 'Music')}${tg('vib', 'Vibration')}${tg('shake', 'Screen shake')}
    <button class="btn alt" data-a="how">How to play</button>
    ${window.TT_PRIV ? '<button class="btn alt" data-a="priv">Ad privacy choices</button>' : ''}
    <div class="row2"><a class="btn alt" href="https://graphikians.github.io/tap-trap/privacy.html" target="_blank" rel="noopener">Privacy policy</a><a class="btn alt" href="${PLAY_URL}" target="_blank" rel="noopener">Rate Tap Trap</a></div>
    <p class="muted sm ctr">Tap Trap v${VERSION} · Support: graphikiansfunshow@gmail.com</p>`, { onClose: () => { renderNav(); RENDER[CUR] && RENDER[CUR](); } });
  const nm = w.querySelector('#nm'); nm.onchange = () => { const v = nm.value.replace(/[^\p{L}\p{N} _.-]/gu, '').trim().slice(0, 14); if (v) { SAVE.name = v; save(); } nm.value = SAVE.name; };
  w.querySelectorAll('.tgl').forEach(b => b.onclick = () => { const k = b.dataset.k; SAVE.set[k] = !SAVE.set[k]; b.classList.toggle('on', SAVE.set[k]); save(); audio(); });
  w.querySelectorAll('.fr').forEach(b => b.onclick = () => { SAVE.eq.frame = b.dataset.f; save(); w.querySelectorAll('.fr').forEach(x => x.classList.toggle('on', x === b)); });
  w.querySelector('[data-a=how]').onclick = howToPlay;
  const pv = w.querySelector('[data-a=priv]'); if (pv) pv.onclick = () => window.TT_PRIV();
}
function howToPlay(first) {
  const row = (ic, b, s) => `<div class="hrow">${ic}<span><b>${b}</b><small>${s}</small></span></div>`;
  const w = sheet(`<h2 class="an ctr">HOW TO PLAY</h2>
    ${row(sv('<rect x="8" y="30" width="84" height="40" rx="12" fill="#743ae8"/><text x="50" y="60" font-family="Anton,Impact,sans-serif" font-size="26" fill="#fff" text-anchor="middle">SWIPE!</text>'), 'Read the big word', 'Every few seconds a new mini-challenge: arrows, numbers, colours, memory…')}
    ${row(sv('<path d="M12 38H54V16L90 50L54 84V62H12Z" fill="#ff3b5c"/>'), 'Watch for the trap', 'Red arrows, SMALLER, THE WORD… one twist changes the answer')}
    ${row(sv(BOMB), 'Never tap a bomb', 'A bomb hides in every challenge, often as one of the answers. Tap it and you lose a heart')}
    ${row(ICO.clock, 'Beat the timer', 'Faster answers score more. Mistakes cost a heart')}
    ${row(sv(gemArt('circle', 'prism')), 'Streak and Fever', 'Win in a row for ×2, ×3, ×5. Every 8 in a row: Fever, 2× points')}
    ${row(fuseSVG('grin'), 'Beat FUSE', 'Every 10th level is a boss, every 100th a World Boss. Every win drains his health')}
    <button class="btn pri big" data-a="ok">${first ? "LET'S GO" : 'GOT IT'}</button>`, { noClose: !!first, cls: first ? 'lock' : '' });
  w.querySelector('[data-a=ok]').onclick = () => { w.close(); if (first) { SAVE.tut = true; save(); preRun(levelCfg(1)); } };
}
function recordsSheet() {
  const r = (n, v) => `<div><small>${n}</small><b>${v}</b></div>`;
  sheet(`<h2 class="an ctr">RECORDS</h2><div class="stats">${r('Endless', fmt(SAVE.best.endless || 0))}${r('Blitz 60', fmt(SAVE.best.blitz || 0))}${r('Practice', fmt(SAVE.best.practice || 0))}${r('Perfect Run', fmt(SAVE.best.perfect || 0))}${r('Boss Rush', fmt(SAVE.best.boss || 0))}${r('Impossible', `${impState().top} / 100`)}${r('Best combo', SAVE.st.combo)}${r('Challenges cleared', fmt(SAVE.st.gems))}${r('Fast clears', fmt(SAVE.st.dodge))}${r('Bosses defeated', SAVE.st.bosses)}${r('Fevers', fmt(SAVE.st.fevers))}${r('Stars', fmt(SAVE.st.stars) + '/30,000')}${r('Duels won', SAVE.duel.w)}</div>`);
}

/* ---------- share ---------- */
function shareText(text) {
  if (window.TT_SHARE_TEXT) return window.TT_SHARE_TEXT(text);
  try { navigator.clipboard.writeText(text).then(() => toast('Copied! Paste it in WhatsApp', 'ok'), () => toast('Could not copy')); } catch (e) { toast('Could not copy'); }
}
function shareRun(r) {
  const label = r.cfg.mode === 'level' ? `Level ${r.cfg.level}` : r.cfg.title;
  const text = `I scored ${fmt(r.score)} in Tap Trap (${label})! 😈 Can you beat me?\n${PLAY_URL}`;
  if (window.TT_SHARE_IMG) { try { return window.TT_SHARE_IMG(shareCanvas(r, label), text); } catch (e) { } }
  shareText(text);
}
function shareCanvas(r, label) {
  const c = document.createElement('canvas'); c.width = 1080; c.height = 1920; const x = c.getContext('2d');
  const g = x.createLinearGradient(0, 0, 0, 1920); g.addColorStop(0, '#8b55f7'); g.addColorStop(.5, '#5a24c9'); g.addColorStop(1, '#1d0a52'); x.fillStyle = g; x.fillRect(0, 0, 1080, 1920);
  x.textAlign = 'center'; x.fillStyle = '#fff'; x.font = '200px Anton, Impact, sans-serif'; x.fillText('TAP', 540, 380); x.fillStyle = '#ff3b5c'; x.fillText('TRAP', 540, 590);
  x.fillStyle = '#fff'; x.font = '600 56px Outfit, sans-serif'; x.fillText(label, 540, 760);
  x.font = '300px Anton, Impact, sans-serif'; x.fillText(fmt(r.score), 540, 1100);
  x.font = '600 52px Outfit, sans-serif'; x.fillText(`Best combo ${r.bestCombo}   ·   ${r.avg ? r.avg + ' ms' : ''}`, 540, 1220);
  x.fillStyle = '#fff'; roundRect(x, 190, 1420, 700, 150, 75); x.fill(); x.fillStyle = '#743ae8'; x.font = '84px Anton, Impact, sans-serif'; x.fillText('CAN YOU BEAT ME?', 540, 1525);
  x.fillStyle = 'rgba(255,255,255,.8)'; x.font = '600 44px Outfit, sans-serif'; x.fillText('Get Tap Trap on Google Play', 540, 1720);
  return c;
}
function roundRect(x, a, b, w, h, r) { x.beginPath(); x.moveTo(a + r, b); x.arcTo(a + w, b, a + w, b + h, r); x.arcTo(a + w, b + h, a, b + h, r); x.arcTo(a, b + h, a, b, r); x.arcTo(a, b, a + w, b, r); x.closePath(); }

/* ---------- actions ---------- */
const ACT = {
  nav: v => go(v), settings: settingsSheet, records: recordsSheet,
  continue: () => { if (!SAVE.tut) return howToPlay(true); if (SAVE.maxLv > LEVELS_LIVE) return startMode('endless'); preRun(levelCfg(SAVE.maxLv)); },
  level: v => { const n = +v; if (n > SAVE.maxLv) return toast('Clear the previous level first'); preRun(levelCfg(n)); },
  world: v => { MAPW = +v; renderMap(); }, worlds: () => worldPicker(),
  mode: v => startMode(v), event: v => eventSheet(v), imp: () => startMode('impossible'), league: () => leagueSheet(), lgift: () => leagueGiftPop(), daily: () => { if (!dailyLogin()) toast('Come back tomorrow for the next reward'); },
  quests: () => { CHALTAB = 'quests'; go('chal'); }, pass: passSheet, duel: () => startMode('duel'),
  box: () => { if (SAVE.box >= 5) openBox(() => renderHome()); else toast(`Clear ${5 - SAVE.box} more level${5 - SAVE.box > 1 ? 's' : ''} to open the Trap Box`); },
  chaltab: v => { CHALTAB = v; renderChal(); }, shoptab: v => { SHOPTAB = v; renderShop(); },
  qclaim: v => { const wk = v[0] === 'w', i = +v.replace('w', ''), q = (wk ? SAVE.wq : SAVE.dq).list[i]; if (!q || !q.done || q.got) return; q.got = 1; SAVE.pass.xp += 50; save(); revealReward(q.rew, { title: 'Quest complete!', sub: '+50 Pass XP', adMul: 2, place: 'quest', onDone: renderChal }); },
  qreroll: v => showRewarded('reroll', () => { const i = +v, used = SAVE.dq.list.map(q => q.k), pool = QUESTS.filter(q => !used.includes(q.k)), q = pickR(pool), tier = SAVE.maxLv < 20 ? 0 : SAVE.maxLv < 60 ? 1 : 2; SAVE.dq.list[i] = mkQuest(q, q.d[tier], 0); SAVE.dq.rerolls++; save(); renderChal(); }),
  wchest: () => { SAVE.wq.chest = 1; save(); revealReward({ c: 1000, g: 20 }, { title: 'WEEKLY CHEST!', adMul: 2, place: 'chest', onDone: renderChal }); },
  tclaim: v => { const t = TRIALS.find(x => x.id === v); if (SAVE.trials[v] !== 1) return; SAVE.trials[v] = 2; save(); revealReward(t.rew, { title: t.name, sub: 'Trial complete', onDone: renderChal }); },
  aclaim: v => { const a = ACH.find(x => x.k === v), got = SAVE.ach[v] || 0, r = { c: 50 * (got + 1) * (got + 1), g: (got + 1) % 5 === 0 ? 10 : 0 }; SAVE.ach[v] = got + 1; save(); revealReward(r, { title: `${a.n} ${got + 1}`, onDone: renderChal }); },
  bbuy: v => { const [k, n] = v.split(':'), b = BOOSTERS.find(x => x.id === k), cost = n === '5' ? Math.round(b.p * 4.5) : b.p; if (SAVE.coins < cost) return toast(`You need ${fmt(cost - SAVE.coins)} more coins`); addCoins(-cost, false); SAVE.boost[k] = (SAVE.boost[k] || 0) + +n; save(); SFX.coin(); renderShop(); },
  freeboost: () => showRewarded('booster', () => { const k = pickR(BOOSTERS).id; SAVE.boost[k] = (SAVE.boost[k] || 0) + 1; save(); renderShop(); toast(`+1 ${BOOSTERS.find(b => b.id === k).n}`, 'ok'); }),
  buy: v => { const [c, id] = v.split(':'); buyItem(c, id); }, equip: v => { const [c, id] = v.split(':'); equip(c, id); SFX.click(); }, trial: v => { const [c, id] = v.split(':'); startTrial(c, id); }
};
const RENDER = { home: renderHome, map: renderMap, modes: renderModes, events: renderEvents, chal: renderChal, shop: renderShop };

/* ---------- boot ---------- */
function boot() {
  applyBoard(); initEngine();
  document.addEventListener('click', e => { const b = e.target.closest('[data-act]'); if (!b) return; SFX.click(); audio(); const f = ACT[b.dataset.act]; f && f(b.dataset.v, b); });
  document.addEventListener('pointerdown', () => audio(), { once: true });
  dailyRefresh();
  const away = SAVE.lastOpen ? (Date.now() - SAVE.lastOpen) / 864e5 : 0; SAVE.lastOpen = Date.now(); save();
  go('home');
  setTimeout(() => {
    if (away >= 2 && SAVE.st && SAVE.st.runs > 0) revealReward({ c: 500, boost: { auto: 3, heart: 3, slow: 3 } }, { title: 'WELCOME BACK!', sub: 'FUSE missed you. Here is a comeback kit.', adMul: 2, place: 'welcome', onDone: () => dailyLogin() });
    else if (SAVE.runs > 0 || SAVE.daily.last) dailyLogin();
  }, 500);
  setInterval(() => { if (CUR === 'home' || CUR === 'events') { const s = document.querySelectorAll('.sheet').length; if (!s) RENDER[CUR](); } }, 60000);
}
window.addEventListener('load', boot);
