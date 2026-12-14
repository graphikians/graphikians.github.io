'use strict';
/* ================= TAP TRAP — MODES HUB (8 classic + 20 new) + HOME ================= */
let MODETAB = 'classic';
const MODE_TABS = [['classic', 'Classic'], ['hard', 'Hardcore'], ['twist', 'Twist'], ['score', 'Score Chase'], ['chill', 'Chill'], ['party', 'Party']];
const MODE_MILES = [2500, 7500, 15000], MODE_MREW = [{ c: 200 }, { g: 5, c: 300 }, { g: 15, c: 800 }];
const MODES2 = [
  /* hardcore */
  { id: 'speedladder', tab: 'hard', name: 'Speed Ladder', ic: 'clock', lv: 14, sub: 'Every win makes the timer 5% shorter.', rules: ['Each win cuts the timer by 5%', 'How high can you climb?', '3 hearts'], cfg: { mechs: ['ladder'], ptsMul: 1.2 } },
  { id: 'gauntlet', tab: 'hard', name: 'Gauntlet', ic: 'skull', lv: 30, sub: '10 bosses back to back.', rules: ['Ten FUSE bosses in a row', 'Each boss down gives 1 heart back', 'Bosses get tougher every round'], custom: () => gauntletCfg() },
  { id: 'threestrikes', tab: 'hard', name: 'Three Strikes', ic: 'fire', lv: 18, sub: 'Three mistakes. No continues. Pure speed.', rules: ['3 hearts and no revive', 'The pace ramps up fast', 'Points are worth 1.5×'], cfg: { ptsMul: 1.5, ramp: .06, revive: false } },
  { id: 'glasscannon', tab: 'hard', name: 'Glass Cannon', ic: 'heart', lv: 24, sub: 'One heart. Your multiplier never stops growing.', rules: ['You have a single heart', 'Every win in a row adds +0.25× points', 'One mistake and it is over'], cfg: { hearts: 1, mechs: ['cannon'] } },
  /* twist */
  { id: 'trapmaster', tab: 'twist', name: 'Trap Master', ic: 'bomb', lv: 16, sub: 'Every challenge is its trap version.', rules: ['FUSE plays the trap version every time', 'Read every word twice', 'Points are worth 2×'], cfg: { trapP: 1, ptsMul: 2 } },
  { id: 'mirrorrun', tab: 'twist', name: 'Mirror Run', ic: 'mirror', lv: 20, sub: 'The whole run lives in a mirror.', rules: ['The stage is flipped left to right', 'Swipes are mirrored too', 'Points are worth 1.5×'], cfg: { mechs: ['mirror'], ptsMul: 1.5, durMul: 1.15 } },
  { id: 'blackout', tab: 'twist', name: 'Blackout', ic: 'bulb', lv: 22, sub: 'One peek, then darkness. Every time.', rules: ['Each challenge goes dark after a peek', 'Answer from memory', 'Points are worth 2×'], cfg: { mechs: ['lights'], ptsMul: 2, durMul: 1.25 } },
  { id: 'chaos', tab: 'twist', name: 'Chaos', ic: 'shuffle', lv: 35, sub: 'A random new twist on every challenge.', rules: ['Every challenge rolls a random twist', 'Shuffle, flip, mirror, dark, rain, shrink, blind', 'Points are worth 2×'], cfg: { mechs: ['chaos'], ptsMul: 2 } },
  { id: 'storm', tab: 'twist', name: 'Bomb Storm', ic: 'bomb', lv: 28, sub: 'Falling bombs and shuffling answers. Together.', rules: ['Bombs rain across the stage', 'The answers keep swapping places', 'Points are worth 2.5×'], cfg: { mechs: ['rain', 'shuffle'], ptsMul: 2.5 } },
  { id: 'mystery', tab: 'twist', name: 'Mystery', ic: 'blind', lv: 26, sub: 'The rules hide. Work them out.', rules: ['Every rule is hidden for the first second', 'Answer before it shows for 3× points'], cfg: { mechs: ['blind'] } },
  /* score chase */
  { id: 'fuse', tab: 'score', name: 'Time Bomb', ic: 'clock', lv: 12, sub: 'No hearts. Only a burning fuse.', rules: ['Start with a 30 second fuse', 'Win +2.5s, mistake −6s', 'Points are worth 1.5×'], cfg: { mechs: ['timebomb'], time: 30, noHeartLoss: true, ptsMul: 1.5 } },
  { id: 'casino', tab: 'score', name: 'Jackpot Casino', ic: 'slot', lv: 17, sub: 'Every win spins the reel.', rules: ['Each win drops a symbol on the reel', 'Three of a kind = JACKPOT', 'Three bombs = BUST'], cfg: { mechs: ['jackpot'] } },
  { id: 'comboking', tab: 'score', name: 'Combo King', ic: 'fire', lv: 21, sub: 'Points only flow from streaks.', rules: ['Single wins are worth almost nothing', 'Long streaks multiply hard', 'A mistake halves your score'], cfg: { mechs: ['combo'] } },
  { id: 'don', tab: 'score', name: 'Double or Nothing', ic: 'coin', lv: 25, sub: 'Every win doubles the pot. Bank it or lose it.', rules: ['Wins go into a pot that doubles every time', 'Tap BANK to keep the pot', 'A mistake burns the whole pot'], cfg: { mechs: ['don'] } },
  /* chill */
  { id: 'zen', tab: 'chill', name: 'Zen', ic: 'heart', lv: 6, sub: 'No bombs. No hearts. Triple time. Breathe.', rules: ['3-minute relaxed session', 'No bombs, no hearts to lose', 'Coins are lower here'], cfg: { noBombs: true, noHeartLoss: true, durMul: 2.5, coinMul: .4, time: 180, trapP: 0, feverEvery: 6 } },
  { id: 'specialist', tab: 'chill', name: 'Specialist', ic: 'rule', lv: 13, sub: 'Master one category: 30 challenges.', rules: ['Pick any category you unlocked', 'Clear 30 of its challenges', '3 hearts'], custom: () => specialistSheet() },
  { id: 'ghost', tab: 'chill', name: 'Ghost Race', ic: 'star', lv: 9, sub: 'Race the ghost of your best run.', rules: ['Your best run plays as a ghost', 'Stay ahead of it, challenge by challenge', 'Beat it and you become the new ghost'], cfg: { mechs: ['ghost'] } },
  /* party */
  { id: 'passplay', tab: 'party', name: 'Pass & Play', ic: 'vs', lv: 7, sub: '2–4 friends, one phone, same challenges.', rules: ['Everyone plays the same 30-second run', 'Pass the phone when your turn ends', 'Highest score wins'], custom: () => partySheet('passplay') },
  { id: 'potato', tab: 'party', name: 'Hot Potato', ic: 'bomb', lv: 10, sub: 'Pass the phone every 3 wins. 3 strikes and out.', rules: ['Play 3 challenges, then pass the phone', 'A mistake is a strike, 3 strikes and you are out', 'Last player standing wins'], custom: () => partySheet('potato') },
  { id: 'ladder', tab: 'party', name: 'Duel Ladder', ic: 'vs', lv: 15, sub: 'Climb 10 FUSE bots, each one faster.', rules: ['45-second duel against a bot score', 'Beat it to climb one step', 'Big rewards at steps 5 and 10'], custom: () => ladderSheet() }
];
const CLASSIC_TAB = ['campaign', 'endless', 'blitz', 'daily', 'boss', 'duel', 'practice', 'perfect'];
const m2 = id => MODES2.find(m => m.id === id);
const MICO = id => ICO[id] || sv(EV_ICONS[id] || EV_ICONS.bulb, '0 0 100 100', 'ic');

/* ---------- modes screen ---------- */
function renderModes() {
  const ims = impState(), ilk = !unlocked('impossible');
  const card = (id, name, sub, lv, ic, best) => { const lk = SAVE.maxLv < lv; return `<button class="mode${lk ? ' lk' : ''}" data-act="mode" data-v="${id}"><span class="mic">${lk ? ICO.lock : MICO(ic)}</span><span class="mt"><b class="an">${name}</b><small>${sub}</small></span><em>${lk ? `Level ${lv}` : best}</em></button>`; };
  let list;
  if (MODETAB === 'classic') list = CLASSIC_TAB.map(id => { const m = MODES.find(x => x.id === id), best = id === 'campaign' ? `${Object.values(SAVE.lv).reduce((a, b) => a + b, 0)} stars` : id === 'duel' ? `${SAVE.duel.w} wins` : id === 'daily' ? `Today ${fmt(SAVE.dt.best)}` : `Best ${fmt(SAVE.best[id] || 0)}`; return card(id, m.name, m.sub, m.lv, m.ic, best); }).join('');
  else list = MODES2.filter(m => m.tab === MODETAB).map(m => { const got = (eco().ms[m.id] || 0); return card(m.id, m.name, m.sub, m.lv, m.ic, m.custom && m.id !== 'gauntlet' ? (m.id === 'ladder' ? `Step ${(SAVE.ladderStep || 0) + 1}/10` : 'Play') : `Best ${fmt(SAVE.best[m.id] || 0)}`).replace('</em>', `</em><i class="medals">${[0, 1, 2].map(i => `<s class="${i < got ? 'on' : ''}"></s>`).join('')}</i>`); }).join('');
  $('s-modes').innerHTML = `${head('Game Modes')}<div class="scroll">
    <button class="imphero ${ilk ? 'lk' : ''}" data-act="imp"><span class="impsk">${sv(EV_ICONS.skull)}</span><span><small>${ilk ? 'Unlocks at level 10' : `FEATURED · record ${ims.top} / 100`}</small><b class="an">IMPOSSIBLE <em>100</em></b><em>One heart. Ten tiers of chaos.</em></span><i class="an">${ilk ? ICO.lock : 'GO'}</i></button>
    <div class="tabs scrollx mtabs">${MODE_TABS.map(([id, n]) => `<button class="tab ${MODETAB === id ? 'on' : ''}" data-act="modetab" data-v="${id}">${n}</button>`).join('')}</div>
    <div class="modes">${list}</div>
    <button class="btn alt sm" data-act="records">${ICO.star} Records</button></div>`;
}
const _startMode = startMode;
startMode = function (id) {
  const m = m2(id); if (!m) return _startMode(id);
  if (SAVE.maxLv < m.lv) return toast(`Unlocks at level ${m.lv}`);
  if (m.custom) return m.custom();
  preRun(mode2Cfg(m), { title: m.name, icon: `<span class="evic" style="--acc:#743ae8;--acc2:#9a6df5">${MICO(m.ic)}</span>`, goal: m.sub, extraHtml: rulesHtml(m.rules) + milesHtml(m.id) });
};
const rulesHtml = rs => `<div class="evrules">${rs.map(x => `<div>${ICO.info}<span>${esc(x)}</span></div>`).join('')}</div>`;
function milesHtml(id) { const got = eco().ms[id] || 0; return `<p class="lbl">Medals <small>best ${fmt(SAVE.best[id] || 0)}</small></p><div class="mmiles">${MODE_MILES.map((v, i) => `<div class="${i < got ? 'got' : ''}"><i class="md m${i}"></i><b>${fmt(v)}</b>${rewardChips(MODE_MREW[i])}</div>`).join('')}</div>`; }
function mode2Cfg(m, extra = {}) {
  const cfg = modeCfg('endless', Object.assign({ mode: m.id, title: m.name, revive: true, scene: 'w2', bestRef: SAVE.best[m.id] || 0 }, JSON.parse(JSON.stringify(m.cfg || {})), extra));
  cfg.again = () => startMode(m.id); cfg.onSettle = (r, o) => modeSettle(m, r, o); return cfg;
}
function modeSettle(m, r, o) {
  const prev = SAVE.best[m.id] || 0; o.prevBest = prev; if (r.score > prev) { SAVE.best[m.id] = r.score; o.newBest = prev > 0; }
  const E = eco(), got = E.ms[m.id] || 0, now = MODE_MILES.filter(v => (SAVE.best[m.id] || 0) >= v).length;
  for (let i = got; i < now; i++) { grant(MODE_MREW[i]); setTimeout(() => toast(`${['Bronze', 'Silver', 'Gold'][i]} medal · ${m.name}!`, 'ok'), 700 + i * 900); }
  E.ms[m.id] = Math.max(got, now); save(); runResult(r, o);
}

/* ---------- custom modes ---------- */
function gauntletCfg() {
  const m = m2('gauntlet'), rush = Array.from({ length: 10 }, (_, k) => ({ hp: 5 + k, name: `${WORLDS[k % WORLDS.length].boss} · ${k + 1}/10` }));
  preRun(mode2Cfg(m, { boss: rush[0], rush, dOff: 2, scene: 'w3' }), { title: m.name, icon: `<span class="evic" style="--acc:#e0243f;--acc2:#743ae8">${MICO('skull')}</span>`, goal: m.sub, extraHtml: rulesHtml(m.rules) + milesHtml('gauntlet') });
}
function specialistSheet() {
  const m = m2('specialist'), unl = progressPool();
  const w = sheet(`<h2 class="an ctr">SPECIALIST</h2><p class="muted ctr">Pick a category. Clear 30 of its challenges.</p><div class="bots">${Object.keys(CATS).map(k => { const have = MG_ALL.filter(id => MG[id].cat === k && unl.includes(id)); return `<button class="bot${have.length ? '' : ' lk'}" data-cat="${k}"><span class="catdot" style="background:${CATS[k].c}"></span><span><b>${CATS[k].n}</b><small>${have.length ? `Best ${fmt(SAVE.best['spec_' + k] || 0)}` : 'Locked'}</small></span></button>`; }).join('')}</div>`, { cls: 'tall' });
  w.querySelectorAll('[data-cat]').forEach(b => b.onclick = () => { const k = b.dataset.cat, pool = MG_ALL.filter(id => MG[id].cat === k && unl.includes(id)); if (!pool.length) return toast('Not unlocked yet'); w.close();
    const cfg = mode2Cfg(m, { pool, title: `Specialist · ${CATS[k].n}`, goal: { type: 'clear', value: 30 } }); preRun(cfg, { goal: `Clear 30 ${CATS[k].n} challenges`, extraHtml: rulesHtml(m.rules) }); });
}
const LADDER = ['Rookie', 'Rookie+', 'Scout', 'Hunter', 'Striker', 'Veteran', 'Elite', 'Master', 'Champion', 'LEGEND'].map((n, i) => ({ n: `FUSE ${n}`, s: [1400, 2200, 3100, 4200, 5400, 6800, 8400, 10200, 12500, 15500][i] }));
function ladderSheet() {
  const st = SAVE.ladderStep || 0;
  const w = sheet(`<h2 class="an ctr">DUEL LADDER</h2><p class="muted ctr">Beat each bot's 45-second score to climb.</p>
    <div class="lad">${LADDER.map((b, i) => `<div class="${i < st ? 'won' : i === st ? 'cur' : ''}"><b class="an">${i + 1}</b><span>${b.n}<i class="btag">BOT</i></span><em>${fmt(b.s)}</em></div>`).reverse().join('')}</div>
    ${st >= 10 ? '<p class="ctr"><b>You beat the whole ladder. Legend.</b></p>' : `<button class="btn pri big" data-a="go">${ICO.play} DUEL ${LADDER[st].n.toUpperCase()}</button>`}`, { cls: 'tall' });
  const g = w.querySelector('[data-a=go]'); if (g) g.onclick = () => { w.close(); const b = LADDER[st], m = m2('ladder');
    const cfg = Object.assign(modeCfg('blitz'), { mode: 'ladder', title: `vs ${b.n}`, time: 45, seed: hashStr('lad' + st), pool: MG_ALL, revive: false, noRevive: true, objText: `Beat ${b.n}: ${fmt(b.s)}`, bestRef: b.s, noBoost: false });
    cfg.again = () => ladderSheet(); cfg.onSettle = (r, o) => { const win = r.score > b.s; if (win) { SAVE.ladderStep = st + 1; const rw = st + 1 === 5 ? { g: 15, c: 1000 } : st + 1 === 10 ? { g: 60, c: 5000 } : { c: 150 + st * 60 }; grant(rw); cfg.extraTitle = 'STEP CLEARED!'; cfg.extraLine = `You beat ${b.n}! ${rewardText(rw)}`; confetti(90); } else { cfg.extraTitle = `${b.n} WINS`; cfg.extraLine = `You needed ${fmt(b.s - r.score + 1)} more points.`; } save(); r.win = win; runResult(r, o); };
    vsSplash(b.n, 'none', () => startRun(cfg, onRunEnd)); };
}
const rewardText = r => [r.c ? `+${fmt(r.c)} coins` : '', r.g ? `+${r.g} gems` : ''].filter(Boolean).join(' · ');

/* party: pass & play / hot potato */
function partySheet(kind) {
  let n = 2; const m = m2(kind);
  const draw = () => `<h2 class="an ctr">${m.name.toUpperCase()}</h2><p class="muted ctr">${m.sub}</p>${rulesHtml(m.rules)}
    <p class="lbl">Players</p><div class="pcount">${[2, 3, 4].map(k => `<button class="${k === n ? 'on' : ''}" data-n="${k}"><b class="an">${k}</b></button>`).join('')}</div>
    <div class="pnames">${Array.from({ length: n }, (_, i) => `<input class="inp" maxlength="10" value="Player ${i + 1}" data-p="${i}">`).join('')}</div>
    <button class="btn pri big" data-a="go">${ICO.play} START</button>`;
  const w = sheet(draw()), bind = () => {
    w.querySelectorAll('[data-n]').forEach(b => b.onclick = () => { n = +b.dataset.n; w.querySelector('.sheet').innerHTML = draw(); bind(); });
    w.querySelector('[data-a=go]').onclick = () => { const names = [...w.querySelectorAll('[data-p]')].map((x, i) => (x.value.trim() || `Player ${i + 1}`).slice(0, 10)); w.close(); kind === 'potato' ? potatoStart(names) : passPlay(names, 0, [], hashStr('pp' + Date.now())); };
  }; bind();
}
function passTurn(name, sub, then) {
  const w = sheet(`<div class="passc"><small class="an">PASS THE PHONE TO</small><h2 class="an ctr">${esc(name)}</h2><p class="muted ctr">${sub}</p><button class="btn pri big" data-a="go">I'M READY</button></div>`, { noClose: true, cls: 'lock' });
  w.querySelector('[data-a=go]').onclick = () => { w.close(); then(); };
}
function passPlay(names, i, scores, seed) {
  if (i >= names.length) return partyBoard(names.map((n, k) => ({ n, s: scores[k] })).sort((a, b) => b.s - a.s), 'passplay');
  passTurn(names[i], `Turn ${i + 1} of ${names.length} · 30 seconds`, () => {
    const cfg = Object.assign(modeCfg('blitz'), { mode: 'passplay', title: names[i], time: 30, seed, pool: MG_ALL.filter(id => MG_UNLOCK[id] <= 40), revive: false, noRevive: true, noBoost: true, bestRef: Math.max(0, ...scores.filter(x => x != null)), objText: scores.length ? `Score to beat: ${fmt(Math.max(...scores))}` : 'Set the score to beat' });
    startRun(cfg, r => { scores.push(r.score); S = null; setTimeout(() => passPlay(names, i + 1, scores, seed), 300); });
  });
}
function potatoStart(names) {
  const cfg = Object.assign(modeCfg('endless'), { mode: 'potato', title: 'Hot Potato', noHeartLoss: true, mechs: ['potato'], revive: false, noRevive: true, noBoost: true, pool: MG_ALL.filter(id => MG_UNLOCK[id] <= 60), potato: names });
  passTurn(names[0], 'You go first · 3 challenges, then pass', () => startRun(cfg, r => { const P = r.cfg._pl || []; S = null; partyBoard(P.slice().sort((a, b) => (a.out ? 1 : 0) - (b.out ? 1 : 0) || a.strikes - b.strikes).map(p => ({ n: p.n, s: p.out ? 'OUT' : `${3 - p.strikes} ♥` })), 'potato'); }));
}
function partyBoard(rows, kind) {
  go('modes'); SFX.victory(); confetti(120);
  const w = sheet(`<div class="pboard"><small class="an">WINNER</small><h2 class="an ctr">${esc(rows[0].n)}</h2>
    <div class="lrows">${rows.map((r, i) => `<div class="lrow ${i === 0 ? 'me' : ''}"><b class="an">${i + 1}</b><span>${esc(r.n)}</span><em>${typeof r.s === 'number' ? fmt(r.s) : r.s}</em></div>`).join('')}</div>
    <button class="btn pri big" data-a="again">PLAY AGAIN</button><button class="btn alt" data-a="home">HOME</button></div>`, { noClose: true, cls: 'lock' });
  w.querySelector('[data-a=again]').onclick = () => { w.close(); partySheet(kind); };
  w.querySelector('[data-a=home]').onclick = () => { w.close(); go('home'); };
}

/* ---------- new mechanics for the modes ---------- */
Object.assign(MECH, {
  ladder: { start() { S.cfg.durMul = 1; this.show(); }, show() { mbar(`<span class="mtag">TIMER ${Math.round(S.cfg.durMul * 100)}%</span><small>Each win: −5%</small>`); }, win() { S.cfg.durMul = Math.max(.4, S.cfg.durMul * .95); this.show(); } },
  cannon: { start() { this.show(); }, show() { mbar(`<span class="mtag">×${(1 + S.streak * .25).toFixed(2)}</span><small>One heart. Keep the streak.</small>`); }, prewin() { S.ptsX = (S.ptsX || 1) * (1 + (S.streak - 1) * .25); }, win() { this.show(); } },
  chaos: {
    POOL: ['shuffle', 'flip', 'mirror', 'lights', 'rain', 'shrink', 'blind'],
    start() { this.cur = null; mbar(`<span class="mtag">CHAOS</span><small>A new twist every time</small>`); },
    setup() { if (this.cur) { mechDrop(this.cur); MECH_CUR = 'chaos'; } const k = pickR(this.POOL.filter(x => x !== this.cur), S.rng); this.cur = k; mechAdd(k); MECH_CUR = 'chaos'; mbar(`<span class="mtag">CHAOS</span><small>${(EVENTS.find(e => e.id === k) || {}).name || k}</small>`); }
  },
  combo: { start() { this.show(); }, show() { mbar(`<span class="mtag">COMBO ×${Math.max(.25, S.streak * .5).toFixed(2)}</span><small>Mistake = score halved</small>`); }, prewin() { S.ptsX = (S.ptsX || 1) * (S.streak >= 2 ? S.streak * .5 : .25); }, win() { this.show(); }, fail() { if (S.score > 0) { S.score = Math.floor(S.score / 2); floatTxt('SCORE HALVED', 'bad'); renderHud(); } this.show(); } },
  don: {
    CAP: 25000,
    start() { S.pot = 0; this.show(); },
    show() { mbar(`<span class="mtag gold">POT ${fmt(S.pot)}</span>${S.pot ? `<button class="mbank an">BANK</button>` : '<small>Win to fill the pot</small>'}`); },
    win(pts) { S.score -= pts; S.pot = S.pot ? Math.min(this.CAP, S.pot * 2) : pts; floatTxt(`POT ${fmt(S.pot)}`, 'gold'); renderHud(); if (S.pot >= this.CAP) { this.bank(); floatTxt('MAX POT · AUTO BANK', 'good'); } this.show(); },
    fail() { if (S.pot) { floatTxt(`POT LOST · ${fmt(S.pot)}`, 'bad'); S.pot = 0; } this.show(); },
    bank() { if (!S || !S.pot) return; S.score += S.pot; floatTxt(`BANKED +${fmt(S.pot)}`, 'good'); S.pot = 0; SFX.coin(); renderHud(); this.show(); }
  },
  ghost: {
    start() { const g = SAVE.ghostRun; this.g = g && g.trace && g.trace.length ? g : null; S.trace = []; this.show(); },
    at(i) { const t = this.g.trace; return i < t.length ? t[i] : t[t.length - 1]; },
    show() { if (!this.g) return mbar(`<span class="mtag">GHOST RACE</span><small>First run: you are setting the ghost</small>`); const gs = this.at(Math.max(0, S.idx - 1)), d = S.score - (S.idx ? gs : 0);
      mbar(`<span class="mtag ${d >= 0 ? '' : 'dark'}">${d >= 0 ? 'AHEAD' : 'BEHIND'} ${fmt(Math.abs(d))}</span><small>Ghost best ${fmt(this.g.score)}</small>`); },
    win() { S.trace.push(S.score); this.show(); }, fail() { S.trace.push(S.score); this.show(); },
    end() { if (S && S.score > ((SAVE.ghostRun || {}).score || 0) && S.trace.length) { SAVE.ghostRun = { score: S.score, trace: S.trace.slice(0, 400) }; save(); } }
  },
  potato: {
    start() { const names = S.cfg.potato || ['Player 1', 'Player 2']; this.pl = S.cfg._pl = names.map(n => ({ n, strikes: 0, out: false })); this.cur = 0; this.left = 3; this.show(); },
    show() { const p = this.pl[this.cur]; mbar(`<span class="mtag">${esc(p.n)}</span><small>${'♥'.repeat(3 - p.strikes)} · ${this.left} to pass</small>`); $('mtitle').textContent = p.n; },
    win() { this.left--; if (this.left <= 0) this.pass(); this.show(); },
    fail() { const p = this.pl[this.cur]; p.strikes++; floatTxt(p.strikes >= 3 ? `${p.n} IS OUT!` : `STRIKE ${p.strikes}`, 'bad');
      if (p.strikes >= 3) { p.out = true; const alive = this.pl.filter(x => !x.out); if (alive.length <= 1) { S.phase = 'wait'; setTimeout(() => S && finish(true, 'goal'), 900); return; } }
      this.pass(); this.show(); },
    pass() { const n = this.pl.length; let k = this.cur; do { k = (k + 1) % n; } while (this.pl[k].out && k !== this.cur); this.cur = k; this.left = 3; S.tierHold = 2.2; S.streak = 0;
      const st = $('stagewrap'); st.insertAdjacentHTML('beforeend', `<div class="tiercard pass"><small class="an">PASS THE PHONE</small><b class="an">${esc(this.pl[k].n)}</b><span>Your turn · 3 challenges</span></div>`); const el = st.lastElementChild; setTimeout(() => el.remove(), 2300); SFX.shuffle(); vib([40, 80, 40]); }
  }
});
document.addEventListener('pointerdown', e => { if (e.target.closest('.mbank')) { e.preventDefault(); e.stopPropagation(); MECH.don.bank(); } }, true);

/* ---------- HOME: lives + chest slots, Impossible lives in Modes now ---------- */
function renderHome() {
  const lv = Math.min(SAVE.maxLv, LEVELS_LIVE), W = WORLDS[Math.ceil(lv / 100) - 1], f = activeFestival(), fe = f || weekLineup(weekNum()).mash;
  const side = (act, ic, n, dot, extra = '') => `<button class="sicon" data-act="${act}">${ic}<small>${n}</small>${dot ? '<i class="dot"></i>' : ''}${extra}</button>`;
  const spinIc = sv('<circle cx="50" cy="50" r="42" fill="#743ae8" stroke="#fff" stroke-width="6"/><path d="M50 50L50 8A42 42 0 0 1 86 29Z M50 50L86 71A42 42 0 0 1 50 92Z M50 50L14 71A42 42 0 0 1 14 29Z" fill="#9a6df5"/><circle cx="50" cy="50" r="9" fill="#fff"/>', '0 0 100 100', 'ic');
  const adtIc = sv('<rect x="10" y="22" width="80" height="56" rx="14" fill="#9a6df5" stroke="#fff" stroke-width="6"/><path d="M42 36L64 50L42 64Z" fill="#fff"/>', '0 0 100 100', 'ic');
  $('s-home').innerHTML = `${topbar()}<div class="homeb">
    <div class="hero">
      <div class="side">${side('daily', ICO.cal, 'Daily', SAVE.daily.last !== today())}${side('spin', spinIc, 'Spin', spinReady())}${side('quests', ICO.quest, 'Quests', questDot() || trialDot() || achDot())}</div>
      <div class="fusebox"><div class="bubble">${esc(pickR(f && f.taunts ? f.taunts : TAUNT.home))}</div>${fuseSVG('grin', f ? f.costume : SAVE.eq.fuse)}</div>
      <div class="side">${side('pass', ICO.pass, 'Pass', passDot())}${side('adt', adtIc, 'Ad Track', adtDot(), `<i class="mini-prog"><i style="width:${Math.min(100, eco().adt.n / 15 * 100)}%"></i></i>`)}${side('duel', ICO.vs, 'Duels', false)}</div>
    </div>
    <h1 class="logo an"><span>TAP</span><span>TRAP</span></h1>
    <div class="playrow"><button class="playbig" data-act="continue"><span class="an">${SAVE.maxLv > LEVELS_LIVE ? 'ENDLESS' : 'PLAY'}</span><small>${SAVE.maxLv > LEVELS_LIVE ? 'All 10,000 levels cleared!' : `Level ${lv} · ${W.name}`}</small></button>${livesPill()}</div>
    ${chestRow()}
    <button class="evhero ${f ? 'fest' : ''}" data-act="event" data-v="${fe.id}" style="--acc:${fe.acc};--acc2:${fe.acc2 || fe.acc}">${anyIcon(fe, !!f)}<span><small>${f ? (f.tag || 'Festival event') : 'Weekly Showdown'} · ends in ${dur(f ? festEndMs(f) : untilWeekEnd())}</small><b class="an">${esc(f ? fe.name : fe.pair.map(p => p.name).join(' + '))}</b><em>${esc(f ? fe.sub : 'Two twists at once · 2.5× points')}</em></span><i>›</i></button>
  </div>`;
}
Object.assign(ACT, { modetab: v => { MODETAB = v; renderModes(); } });
RENDER.home = renderHome; RENDER.modes = renderModes; RENDER.shop = renderShop;
