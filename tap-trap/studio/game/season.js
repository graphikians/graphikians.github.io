'use strict';
/* ================= TAP TRAP — SEASONS, LEVEL TYPES, IMPOSSIBLE 100 =================
   1. Weekly event rotation: 12 events, 3 live per week, every event exactly once per 4-week cycle,
      plus a WEEKLY SHOWDOWN that fuses two twists into one event. Next week is previewed.
   2. Rival League: weekly table vs FUSE rival bots tuned to the player's level, ranked rewards at week end.
   3. Level types: Classic, Twist, Speed Run, Hot Streak, Minefield, Sudden Death, Marathon, Boss.
   4. IMPOSSIBLE 100: pick a target (10–100), one heart, a new tier of stacked twists every 10 clears. */

ICO.skull = sv(EV_ICONS.skull, '0 0 100 100', 'ic');

/* ---------------- 1. weekly rotation ---------------- */
const EV_BAD_PAIRS = ['lights|searchlight', 'lights|blind', 'searchlight|blind', 'glass|timebomb', 'flip|mirror', 'gold|jackpot', 'shrink|searchlight'];
function shuffled(arr, rng) { const a = arr.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rng() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
function weekLineup(wk) {
  const per = 3, cyc = Math.max(1, Math.round(EVENTS.length / per)), k = ((wk % cyc) + cyc) % cyc;
  const order = cycleOrder(Math.floor(wk / cyc));
  const evs = order.slice(k * per, k * per + per).map(id => EVENTS.find(e => e.id === id));
  return { wk, evs, mash: mashFor(wk) };
}
/* order of one 4-week cycle; the first week never repeats an event from the last week of the cycle before */
function cycleOrder(c) {
  const raw = n => shuffled(EVENTS.map(e => e.id), mulberry(hashStr('cycle' + n))), o = raw(c), tail = raw(c - 1).slice(-3);
  for (let i = 0; i < 3; i++) if (tail.includes(o[i])) { const j = o.findIndex((x, k) => k >= 3 && k < o.length - 3 && !tail.includes(x)); if (j > 0) [o[i], o[j]] = [o[j], o[i]]; }
  return o;
}
function mashFor(wk) {
  const rng = mulberry(hashStr('showdown' + wk)), ids = EVENTS.map(e => e.id), pairs = [];
  for (let i = 0; i < ids.length; i++) for (let j = i + 1; j < ids.length; j++) { const p = [ids[i], ids[j]]; if (!EV_BAD_PAIRS.includes(p.join('|')) && !EV_BAD_PAIRS.includes([p[1], p[0]].join('|'))) pairs.push(p); }
  const [a, b] = pickR(pairs, rng).map(id => EVENTS.find(e => e.id === id)), A = a.mods, B = b.mods;
  const mods = { mechs: [A.mech, B.mech], ptsMul: 2.5, durMul: Math.max(A.durMul || 1, B.durMul || 1) * 1.1, hearts: Math.min(A.hearts || 3, B.hearts || 3) };
  if (A.time || B.time) { mods.time = 40; mods.noHeartLoss = true; }
  return { id: 'mash', mash: true, name: 'Weekly Showdown', pair: [a, b], ic: a.ic, ic2: b.ic, acc: '#e0243f', acc2: '#743ae8', sub: `${a.name} + ${b.name} at the same time`,
    rules: [a.rules[0], b.rules[0], 'Both twists at once · points 2.5× · bigger rewards'], mods };
}
const weekEvents = () => weekLineup(weekNum()).evs;
const EV_MILES_M = [2500, 6000, 10000, 15000, 22000];
const EV_REW_M = [{ c: 300 }, { g: 10 }, { c: 900 }, { g: 20, boost: { shield: 2 } }, { g: 40, c: 1500 }];
const milesFor = e => e.mash ? EV_MILES_M : EV_MILES;
const rewsFor = (e, fest) => e.mash ? EV_REW_M : fest ? EV_REW.map((r, i) => i === 4 ? { item: e.prize, g: 15 } : r) : EV_REW;
function findEvent(id) { const f = activeFestival(); if (f && f.id === id) return { e: f, fest: true }; const L = weekLineup(weekNum()); if (id === 'mash') return { e: L.mash }; const e = L.evs.find(x => x.id === id) || EVENTS.find(x => x.id === id); return e ? { e } : null; }
function mashIcon(m) { return `<span class="evic mash" style="--acc:${m.acc};--acc2:${m.acc2}">${sv(EV_ICONS[m.ic])}<i>${sv(EV_ICONS[m.ic2])}</i></span>`; }
const anyIcon = (e, fest) => e.mash ? mashIcon(e) : evIcon(e, fest);

/* ---------------- 2. Rival League ---------------- */
const RIVALS = ['Maya K', 'Leo 88', 'Aiko', 'Diego R', 'Noah', 'Zara', 'Kenji', 'Amara', 'Luca', 'Priya', 'Omar', 'Sofia', 'Ethan', 'Yuki', 'Mateo', 'Chloe', 'Arjun', 'Fatima', 'Liam', 'Ines', 'Kai', 'Nia', 'Hugo', 'Mei', 'Tariq', 'Elif', 'Jonas', 'Lucia', 'Ravi'];
const LEAGUE_REW = [[1, { g: 60, c: 3000 }], [3, { g: 30, c: 2000 }], [10, { g: 15, c: 1000 }], [20, { g: 5, c: 400 }], [30, { c: 150 }]];
const leagueRew = rank => (LEAGUE_REW.find(([r]) => rank <= r) || LEAGUE_REW[4])[1];
function leagueTotal(ev = SAVE.ev) { return Object.values(ev.best || {}).reduce((a, b) => a + (b || 0), 0); }
function leagueBoard(wk, mine, final) {
  const rng = mulberry(hashStr('league' + wk)), lvF = .55 + Math.min(1, SAVE.maxLv / 160) * .95;
  const prog = final ? 1 : Math.pow(clamp(1 - untilWeekEnd() / (7 * 864e5), .06, 1), .65);
  const rows = RIVALS.map((n, i) => { const r = rng(), cap = 1200 + r * r * 30000; return { n, s: Math.round(cap * lvF * prog * (.85 + .3 * mulberry(hashStr(n + wk))()) / 10) * 10, bot: 1 }; });
  rows.push({ n: SAVE.name, s: mine, me: 1 }); rows.sort((a, b) => b.s - a.s || (a.me ? -1 : 1));
  rows.forEach((r, i) => r.rank = i + 1); return rows;
}
/* week rollover: freeze last week's league result as a pending gift */
function evRefresh() {
  if (SAVE.ev.wk !== weekNum()) {
    if (SAVE.ev.wk >= 0) { const tot = leagueTotal(); if (tot > 0) { const me = leagueBoard(SAVE.ev.wk, tot, true).find(r => r.me); SAVE.leagueGift = { wk: SAVE.ev.wk, rank: me.rank, tot, rew: leagueRew(me.rank) }; } }
    SAVE.ev = { wk: weekNum(), best: {}, got: {} }; save();
  }
  const f = activeFestival(); if (f) { const key = f._key; if (SAVE.fest.key !== key) SAVE.fest = { key, best: 0, got: [] }; }
}
function leagueSheet() {
  const rows = leagueBoard(weekNum(), leagueTotal());
  const w = sheet(`<h2 class="an ctr">RIVAL LEAGUE</h2><p class="muted ctr">Week ${weekNum() % 52 + 1} · ends in ${dur(untilWeekEnd())}<br>Your score = your best in every event this week added together.</p>
    <div class="lrows">${rows.map(r => `<div class="lrow ${r.me ? 'me' : ''} ${r.rank <= 3 ? 'top' : ''}"><b class="an">${r.rank}</b><span>${esc(r.n)}${r.bot ? '<i class="btag">BOT</i>' : ''}</span><em>${fmt(r.s)}</em></div>`).join('')}</div>
    <p class="lbl">Week-end rewards</p><div class="lrew">${[['#1', 0], ['#2–3', 1], ['#4–10', 2], ['#11–20', 3], ['#21–30', 4]].map(([n, i]) => `<div><b>${n}</b>${rewardChips(LEAGUE_REW[i][1])}</div>`).join('')}</div>
    <p class="muted sm ctr">Rivals are FUSE bots tuned to your level. Online leagues are coming.</p>`, { cls: 'tall' });
  const me = w.querySelector('.lrow.me'); if (me) setTimeout(() => me.scrollIntoView({ block: 'center' }), 60);
}
function leagueGiftPop() {
  const g = SAVE.leagueGift; if (!g) return; SAVE.leagueGift = null; save();
  revealReward(g.rew, { title: `LEAGUE RANK #${g.rank}`, sub: `Last week you scored ${fmt(g.tot)}`, adMul: 2, place: 'league', onDone: () => CUR === 'events' && renderEvents() });
}

/* ---------------- events screen + sheets ---------------- */
function evBest(e, fest) { return fest ? SAVE.fest.best : SAVE.ev.best[e.id] || 0; }
function evGot(e, fest) { return fest ? SAVE.fest.got : (SAVE.ev.got[e.id] = SAVE.ev.got[e.id] || []); }
function evCfg(e, fest) {
  const m = e.mods || {}, pool = m.cats ? MG_ALL.filter(id => m.cats.includes(MG[id].cat)) : progressPool();
  const cfg = modeCfg('endless', { mode: 'event', title: e.mash ? 'Showdown' : e.name, revive: true, backTo: 'events', pool, ptsMul: m.ptsMul, feverEvery: m.feverEvery || 8, speed: m.speed || 1, hearts: m.hearts || 3, trapP: m.trapP, bossEvery: m.bossEvery, durMul: m.durMul, winCoins: m.winCoins,
    coinMul: (m.coinMul || 1) * (isWeekend() ? 2 : 1) * (e.mash ? 1.5 : 1), fireworks: fest && e.id === 'ny', scene: fest ? 'fest' : e.mash ? 'w3' : 'w1', mech: m.mech || e.mech, mechs: m.mechs, time: m.time, noHeartLoss: m.noHeartLoss, fest: fest ? e.id : null });
  const best = evBest(e, fest), miles = milesFor(e); cfg.bestRef = best; const nm = miles.find(x => x > best);
  cfg.objText = nm ? `Next reward at ${fmt(nm)} · best ${fmt(best)}` : `All rewards won · best ${fmt(best)}`;
  cfg.extraLine = nm ? `Next reward at ${fmt(nm)}` : 'Every reward claimed. Legend.';
  cfg.evId = e.id; cfg.again = () => eventSheet(e.id);
  cfg.onSettle = (r, o) => { if (fest) { if (r.score > SAVE.fest.best) SAVE.fest.best = r.score; } else if (r.score > (SAVE.ev.best[e.id] || 0)) SAVE.ev.best[e.id] = r.score; save(); runResult(r, o); };
  return cfg;
}
function eventSheet(id) {
  evRefresh(); const hit = findEvent(id); if (!hit) return; const { e, fest } = hit;
  const best = evBest(e, fest), got = evGot(e, fest), rews = rewsFor(e, fest), miles = milesFor(e);
  const extra = `${e.mash ? `<div class="mashpair">${e.pair.map(p => `<span>${evIcon(p)}<b>${esc(p.name)}</b></span>`).join('<i class="an">+</i>')}</div>` : ''}
    <div class="evrules">${(e.rules || []).map(x => `<div>${ICO.info}<span>${esc(x)}</span></div>`).join('')}</div>
    ${isWeekend() ? '<div class="wknd">Weekend Special · 2× coins in events</div>' : ''}
    <p class="lbl">Rewards <small>best ${fmt(best)} · ends in ${dur(fest ? festEndMs(e) : untilWeekEnd())}</small></p>
    <div class="tiers">${miles.map((m, i) => `<div class="tier ${best >= m ? 'got' : ''}"><b>${fmt(m)}</b>${rewardChips(rews[i])}${best >= m && !got.includes(i) ? `<button class="btn mini" data-claim="${i}">Claim</button>` : got.includes(i) ? '<em>Claimed</em>' : ''}</div>`).join('')}</div>`;
  preRun(evCfg(e, fest), { title: e.mash ? `SHOWDOWN` : e.name, icon: anyIcon(e, fest), goal: e.sub, extraHtml: extra });
  setTimeout(() => { const top = SHEETS[SHEETS.length - 1]; top && top.querySelectorAll('[data-claim]').forEach(b => b.onclick = () => { const i = +b.dataset.claim; got.push(i); save(); top.close(); revealReward(rews[i], { title: e.name, adMul: rews[i].item ? 0 : 2, place: 'event', onDone: () => { renderEvents(); eventSheet(id); } }); }); }, 0);
}
function renderEvents() {
  evRefresh(); const f = activeFestival(), L = weekLineup(weekNum()), N = weekLineup(weekNum() + 1), d = SAVE.dt, dl = 1 + d.extra - d.tries;
  const left = untilWeekEnd(), pct = 100 - left / (7 * 864e5) * 100;
  const card = (e, fest, tag) => { const best = evBest(e, fest), got = fest ? SAVE.fest.got : SAVE.ev.got[e.id] || [], miles = milesFor(e), claim = miles.some((m, i) => best >= m && !got.includes(i));
    return `<button class="evc ${fest ? 'fest' : ''} ${e.mash ? 'mashc' : ''}" data-act="event" data-v="${e.id}" style="--acc:${e.acc};--acc2:${e.acc2 || e.acc}">${claim ? '<span class="rib">REWARD READY</span>' : ''}${tag ? `<span class="hot">${tag}</span>` : ''}${anyIcon(e, fest)}<span class="evt"><small>${fest ? 'Festival · ' : ''}ends in ${dur(fest ? festEndMs(e) : left)}</small><b class="an">${esc(e.name)}</b><em>${esc(e.sub)}</em></span><span class="miles">${miles.map(m => `<i class="${best >= m ? 'on' : ''}"></i>`).join('')}</span></button>`; };
  const rows = leagueBoard(weekNum(), leagueTotal()), me = rows.find(r => r.me), around = rows.slice(0, 3).concat(me.rank > 3 ? [me] : []);
  $('s-events').innerHTML = `${head('Events')}<div class="scroll">
    <div class="season"><div><small>SEASON WEEK ${weekNum() % 52 + 1}</small><b class="an">New events in ${dur(left)}</b></div><span class="sring" style="--p:${pct.toFixed(1)}"><i>${Math.ceil(left / 864e5)}d</i></span></div>
    ${isWeekend() ? '<div class="wknd big">WEEKEND SPECIAL · 2× coins in every event</div>' : ''}
    ${SAVE.leagueGift ? `<button class="lgift" data-act="lgift">${ICO.chest}<span><b class="an">League reward ready</b><small>Last week you finished #${SAVE.leagueGift.rank}</small></span><i>CLAIM</i></button>` : ''}
    ${f ? card(f, true) : ''}
    ${card(L.mash, false, 'SHOWDOWN')}
    <button class="evc daily ${unlocked('daily') ? '' : 'lk'}" data-act="mode" data-v="daily"><span class="evt"><small>Resets in ${dur(untilMidnight())}</small><b class="an">Daily Trap</b><em>${unlocked('daily') ? (dl > 0 ? 'One shared challenge. Play now.' : `Done today · best ${fmt(d.best)}`) : 'Unlocks at level 8'}</em></span>${ICO.cal}</button>
    <p class="lbl">This week <small>3 events · each has its own twist</small></p>${L.evs.map((e, i) => card(e, false, i === 0 ? 'HOT' : '')).join('')}
    <p class="lbl">Rival League <small>your total ${fmt(me.s)}</small></p>
    <button class="league" data-act="league">${around.map(r => `<div class="lrow ${r.me ? 'me' : ''} ${r.rank <= 3 ? 'top' : ''}"><b class="an">${r.rank}</b><span>${esc(r.n)}${r.bot ? '<i class="btag">BOT</i>' : ''}</span><em>${fmt(r.s)}</em></div>`).join('')}<small class="lmore">Full table and rewards ›</small></button>
    <p class="lbl">Next week <small>unlocks in ${dur(left)}</small></p>
    <div class="nextwk">${N.evs.concat([N.mash]).map(e => `<div class="nw">${anyIcon(e)}<b>${esc(e.mash ? 'Showdown' : e.name)}</b><small>${e.mash ? esc(e.pair.map(p => p.name).join(' + ')) : esc(e.sub)}</small></div>`).join('')}</div>
    <p class="lbl">Festivals coming</p><div class="fcoming">${upcomingFestivals(4).map(({ f, start }) => `<div class="fcard" style="--acc:${f.acc};--acc2:${f.acc2 || f.acc}">${evIcon(f, true)}<span><b class="an">${esc(f.name)}</b><small>${start.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })} · in ${dur(start - new Date())}</small></span></div>`).join('')}</div>
    <p class="muted sm ctr">12 events rotate every week. Each one returns once a month with a new partner in the Showdown.</p></div>`;
}

/* ---------------- 3. level types ---------------- */
const LT = {
  classic: { n: 'Classic', d: 'Clear 10 challenges. Keep your hearts.', ic: null },
  twist: { n: 'Twist Level', d: 'An event twist joins this level.', ic: 'bulb' },
  speed: { n: 'Speed Run', d: 'One clock for all 10 rounds. Stars for time left.', ic: 'clock' },
  streak: { n: 'Hot Streak', d: 'Win in a row. A miss resets the streak.', ic: 'fire' },
  bombs: { n: 'Minefield', d: 'Extra bombs hide in every challenge.', ic: 'bomb' },
  sudden: { n: 'Sudden Death', d: 'One heart. 7 rounds. Double coins.', ic: 'skull' },
  marathon: { n: 'Marathon', d: '15 rounds and 4 hearts. Go the distance.', ic: 'flag' }
};
EV_ICONS.fire = '<path d="M50 8C54 30 78 38 78 62A28 28 0 0 1 22 62C22 46 32 40 36 28C40 40 46 42 48 36C50 28 48 18 50 8Z" fill="#fff"/><path d="M50 52C54 60 62 62 62 72A12 12 0 0 1 38 72C38 64 46 62 50 52Z" fill="#ff6b3d"/>';
EV_ICONS.flag = '<path d="M24 92V10" stroke="#fff" stroke-width="7" stroke-linecap="round"/><path d="M28 12H82L70 30L82 48H28Z" fill="#fff"/>';
const LT_PATTERN = ['classic', 'twist', 'speed', 'classic', 'streak', 'twist', 'bombs', 'sudden', 'marathon'];
const TWIST_EASY = ['shuffle', 'flip', 'gold', 'jackpot', 'mirror'], TWIST_ALL = TWIST_EASY.concat(['shrink', 'rain', 'lights', 'searchlight', 'blind']);
function levelType(n) {
  const i = (n - 1) % 100 + 1, w = Math.ceil(n / 100), j = i % 10;
  if (j === 0) return 'boss'; if (n <= 5) return 'classic';
  let t = LT_PATTERN[(j - 1 + (w - 1) * 4) % 9];
  if (n < 12 && (t === 'sudden' || t === 'marathon' || t === 'bombs')) t = 'classic';
  if (n < 8 && t === 'speed') t = 'classic';
  return t;
}
function twistFor(n) { const pool = n < 40 ? TWIST_EASY : TWIST_ALL; return pool[hashStr('tw' + n) % pool.length]; }
function ltIcon(t) { const L = LT[t]; return L && L.ic ? `<span class="ltic lt-${t}">${sv(EV_ICONS[L.ic])}</span>` : ''; }
function applyLevelType(cfg) {
  const n = cfg.level, t = levelType(n); cfg.ltype = t; if (t === 'boss' || t === 'classic') return cfg;
  const L = LT[t]; let name = L.n, desc = L.d, rules = [];
  if (t === 'twist') { const k = twistFor(n), E = EVENTS.find(e => e.id === k); cfg.mech = k; cfg.mechs = [k]; cfg.durMul = E.mods.durMul || 1; cfg.twist = k; name = `Twist · ${E.name}`; desc = E.sub; rules = E.rules.filter(x => !/Points are worth/.test(x)).slice(0, 2); }
  if (t === 'speed') { cfg.time = Math.max(44, 56 - Math.floor(n / 500)); cfg.goalTxt = `Clear 10 rounds before ${cfg.time}s runs out`; }
  if (t === 'streak') { const v = Math.min(8, 5 + Math.floor((n % 100) / 34)); cfg.goal = { type: 'streak', value: v }; cfg.goalTxt = `Win ${v} challenges in a row`; }
  if (t === 'bombs') { cfg.bombs = 3; cfg.goalTxt = 'Clear 10 rounds. The bombs multiplied.'; }
  if (t === 'sudden') { cfg.hearts = 1; cfg.goal = { type: 'rounds', value: 7 }; cfg.coinMul = 2; cfg.goalTxt = 'Clear 7 rounds with ONE heart'; }
  if (t === 'marathon') { cfg.hearts = 4; cfg.goal = { type: 'rounds', value: 15 }; cfg.goalTxt = 'Clear 15 rounds'; }
  const isNew = !(SAVE.ltSeen || {})[t];
  cfg.preHtml = `<div class="ltype lt-${t} ${isNew ? 'new' : ''}">${isNew ? '<span class="ltnew">NEW LEVEL TYPE</span>' : ''}${ltIcon(t)}<div><small>LEVEL TYPE</small><b class="an">${esc(name)}</b><em>${esc(desc)}</em>${rules.length ? `<ul>${rules.map(r => `<li>${esc(r)}</li>`).join('')}</ul>` : ''}</div></div>`;
  cfg.onStart = () => { SAVE.ltSeen = SAVE.ltSeen || {}; if (!SAVE.ltSeen[t]) { SAVE.ltSeen[t] = 1; save(); } };
  return cfg;
}
function levelStars(r) {
  if (!r.win) return 0; const c = r.cfg, t = c.ltype;
  if (t === 'speed') { const p = r.timeMax ? r.timeLeft / r.timeMax : 0; return p >= .3 ? 3 : p >= .12 ? 2 : 1; }
  if (t === 'streak') return r.mistakes === 0 ? 3 : r.mistakes === 1 ? 2 : 1;
  if (t === 'sudden') return 3;
  if (t === 'marathon') return r.hearts >= 3 ? 3 : r.hearts === 2 ? 2 : 1;
  return clamp(r.hearts, 1, 3);
}
function ltBadge(n) { const t = levelType(n); return LT[t] && LT[t].ic ? `<i class="ltb lt-${t}">${sv(EV_ICONS[LT[t].ic])}</i>` : ''; }

/* ---------------- 4. IMPOSSIBLE 100 ---------------- */
const IMP_FREE = 1, IMP_CONT = 3, IMP_AD_RUNS = 3;
function impState() { const s = SAVE.imp = SAVE.imp || { day: '', plays: 0, extra: 0, best: {}, top: 0, won: {} }; if (s.day !== today()) { s.day = today(); s.plays = 0; s.extra = 0; } return s; }
const impReward = N => ({ c: N * N, g: N });
function impSheet(sel) {
  const s = impState(); sel = sel || SAVE.impSel || 10; const left = IMP_FREE + s.extra - s.plays, M = MECH.impossible;
  const w = sheet(`<div class="imp">
    <div class="imphead"><span class="impsk">${sv(EV_ICONS.skull)}</span><h2 class="an">IMPOSSIBLE <em>100</em></h2><p>One heart. No boosters. Ten tiers of chaos.</p></div>
    <p class="lbl">Pick your target <small>record ${s.top}/100</small></p>
    <div class="impt">${Array.from({ length: 10 }, (_, k) => { const N = (k + 1) * 10, b = s.best[N] || 0, done = b >= N; return `<button class="it ${N === sel ? 'on' : ''} ${done ? 'done' : ''}" data-n="${N}"><b class="an">${N}</b><small>${done ? 'CLEARED' : b ? `best ${b}` : '—'}</small></button>`; }).join('')}</div>
    <div class="imprew"><span>Clear <b class="an">${sel}</b> in a row</span><span class="cp">${ICO.coin}<b>${fmt(sel * sel)}</b></span><span class="cp">${ICO.gem}<b>${sel}</b></span></div>
    <p class="muted sm ctr">${s.won[sel] === today() ? 'Gems already won for this target today. Coins still pay.' : 'Gems pay on your first clear of this target each day.'}</p>
    <p class="lbl">The ten tiers</p>
    <div class="tierlad">${M.NAMES.map((n, i) => `<div class="${(i + 1) * 10 <= sel ? 'in' : ''}"><b class="an">${i * 10 + 1}–${(i + 1) * 10}</b><span>${n}</span></div>`).join('')}</div>
    <div class="evrules"><div>${ICO.info}<span>Every 10 clears is a checkpoint. If you fall, continue from it with an ad (${IMP_CONT} per run).</span></div><div>${ICO.info}<span>Every 10th challenge is a BOSS round.</span></div></div>
    ${left > 0 ? `<button class="btn pri big impgo" data-a="go">${ICO.play} START · ${left} free run${left > 1 ? 's' : ''} left</button>` : `<button class="btn ad big" data-a="ad">${ICO.play} One more run · watch ad</button>`}
  </div>`, { cls: 'tall impsheet' });
  w.querySelectorAll('[data-n]').forEach(b => b.onclick = () => { SFX.click(); SAVE.impSel = +b.dataset.n; save(); w.close(); impSheet(+b.dataset.n); });
  const go = w.querySelector('[data-a=go]'); if (go) go.onclick = () => { s.plays++; save(); w.close(); impStart(sel); };
  const ad = w.querySelector('[data-a=ad]'); if (ad) ad.onclick = () => showRewarded('impossible', () => { s.extra++; s.plays++; save(); w.close(); impStart(sel); });
}
function impStart(N) {
  const cfg = { mode: 'impossible', title: `IMPOSSIBLE ${N}`, hearts: 1, goal: { type: 'clear', value: N }, pool: MG_ALL, mechs: ['impossible'], bossEvery: 10, speed: 1.05, ramp: .03, revive: false, noRevive: true, dOff: 1, scene: 'w3', feverEvery: 10, target: N, conts: 0, noAgain: false, noHeartBoost: true };
  cfg.again = () => impSheet(N);
  cfg.onSettle = (r, o) => impSettle(r, o);
  impSplash(N, () => startRun(cfg, impEnd));
}
function impSplash(N, then) {
  const ov = document.createElement('div'); ov.className = 'impsplash';
  ov.innerHTML = `<div class="is-in"><span class="impsk">${sv(EV_ICONS.skull)}</span><small class="an">ONE HEART · TEN TIERS</small><h1 class="an">IMPOSSIBLE<br><em>${N}</em></h1><p>“${esc(pickR(['Nobody has done it. Nobody will.', 'I built this one just for you.', 'Ten tiers. One heart. Zero chance.', 'Go ahead. Prove me wrong.']))}”</p></div>`;
  document.body.appendChild(ov); requestAnimationFrame(() => ov.classList.add('on'));
  try { SFX.worldBoss(); vib([30, 60, 120]); } catch (e) { }
  setTimeout(() => { ov.classList.remove('on'); setTimeout(() => ov.remove(), 350); then(); }, 2300);
}
function impTierCard(t, name) {
  const st = $('stagewrap'); if (!st) return; S.tierHold = 1.5;
  const ks = MECH.impossible.TIERS[t - 1].map(k => (EVENTS.find(e => e.id === k) || {}).name).filter(Boolean);
  st.insertAdjacentHTML('beforeend', `<div class="tiercard"><small class="an">TIER ${t} OF 10</small><b class="an">${esc(name)}</b>${ks.length ? `<span>${ks.map(esc).join(' + ')}</span>` : ''}</div>`);
  const el = st.lastElementChild; setTimeout(() => el.remove(), 1700);
  try { SFX.boss(); vib([40, 40, 80]); JUICE.fever && 0; } catch (e) { }
}
function impEnd(r) {
  const c = r.cfg, cp = Math.floor(r.gems / 10) * 10;
  if (!r.win && cp > 0 && c.conts < IMP_CONT && S) {
    SFX.over(); vib(60);
    const w = sheet(`<div class="cont imp">${fuseSVG('laugh')}<div class="bubble">${esc(pickR(['Told you. Impossible.', 'So close to the top…', 'Checkpoint or quit?']))}</div>
      <h2 class="an ctr">FELL AT ${r.gems} / ${c.target}</h2>
      <div class="cpbadge"><small>CHECKPOINT SAVED</small><b class="an">${cp}</b></div>
      <button class="btn ad big" data-a="ad">${ICO.play} CONTINUE FROM ${cp}<small class="adsub">watch an ad</small></button>
      <p class="muted sm ctr">${IMP_CONT - c.conts} continue${IMP_CONT - c.conts > 1 ? 's' : ''} left this run · coins and gems can't buy this</p>
      <button class="btn alt" data-a="no">End run</button></div>`, { noClose: true, cls: 'lock' });
    w.querySelector('[data-a=no]').onclick = () => { w.close(); settle(r); };
    w.querySelector('[data-a=ad]').onclick = () => showRewarded('checkpoint', () => { w.close(); c.conts++; resumeFrom(cp); });
    return;
  }
  settle(r);
}
function impSettle(r, o) {
  const c = r.cfg, N = c.target, s = impState(), cleared = Math.min(N, r.gems);
  s.best[N] = Math.max(s.best[N] || 0, cleared); s.top = Math.max(s.top, cleared);
  if (r.win) {
    const rw = impReward(N), gems = s.won[N] === today() ? 0 : rw.g; s.won[N] = today();
    addCoins(rw.c); if (gems) SAVE.gems += gems;
    c.extraTitle = N === 100 ? 'THE IMPOSSIBLE IS DONE' : `IMPOSSIBLE ${N} CLEARED!`; c.extraLine = `+${fmt(rw.c)} coins${gems ? ` · +${gems} gems` : ''}. ${N < 100 ? `Next: IMPOSSIBLE ${N + 10}.` : 'FUSE has nothing left.'}`;
    setTimeout(() => { confetti(120); SFX.victory(); }, 300);
  } else { c.extraTitle = `FELL AT ${cleared} / ${N}`; c.extraLine = cleared >= (s.best[N] || 0) && cleared > 0 ? `New best for this target. ${N - cleared} to go.` : `Your best here is ${s.best[N]}. Try again.`; }
  save(); runResult(r, o);
}
