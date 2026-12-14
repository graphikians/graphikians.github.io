'use strict';
/* ================= TAP TRAP — PLAYABLE CHALLENGES =================
   DAILY CHALLENGES: 100 challenges (20 types × 5 tiers), 5 new every day, picked to the player's level.
   SANX SPECIAL: 100 challenges built on 20 brand-new mechanics × 5 formats, 5 new every day.
   Finish one → reward right away. Finish all 5 → crown chest. */

/* ---------------- 20 brand-new mechanics (Sanx Special) ---------------- */
function shuffleOptsOnce() {
  const box = optBox(); if (!box) return; const kids = [...box.children]; if (kids.length < 2) return;
  const first = new Map(kids.map(k => [k, k.getBoundingClientRect()]));
  for (let i = kids.length - 1; i > 0; i--) { const j = Math.floor(S.rng() * (i + 1)); [kids[i], kids[j]] = [kids[j], kids[i]]; }
  kids.forEach(k => box.appendChild(k)); SFX.shuffle();
  kids.forEach(k => { const a = first.get(k), b = k.getBoundingClientRect(); k.style.transition = 'none'; k.style.transform = `translate(${a.left - b.left}px,${a.top - b.top}px)`; requestAnimationFrame(() => { k.style.transition = 'transform .28s cubic-bezier(.3,1.3,.5,1)'; k.style.transform = ''; }); });
}
const SPX = {
  patience: { n: 'Patience', d: 'Answer only in the second half of the timer. Too early is a mistake.',
    m: { setup() { this.go = false; mbar(`<span class="mtag dark">WAIT…</span><small>Too early = mistake</small>`); }, tick() { if (S.ctx.timeoutWin) return; const g = S.mgT >= S.mgDur * .45; if (g !== this.go) { this.go = g; mbar(g ? `<span class="mtag">GO!</span><small>Answer now</small>` : `<span class="mtag dark">WAIT…</span><small>Too early = mistake</small>`); if (g) SFX.tick(); } }, veto() { return !S.ctx.timeoutWin && S.mgT < S.mgDur * .45 ? 'Too early! Wait for GO' : null; } } },
  lightning: { n: 'Lightning Hands', d: 'Every answer must land in the first half of the timer.',
    m: { start() { mbar(`<span class="mtag">⚡ FAST</span><small>Slow answers don't count</small>`); }, veto() { return !S.ctx.timeoutWin && S.mgT > Math.max(1.3, S.mgDur * .5) ? 'Too slow! First half only' : null; } } },
  blink: { n: 'Strobe', d: 'The stage blinks out every second. Read between the flashes.',
    m: { start() { mbar(`<span class="mtag dark">STROBE</span><small>Blink… blink…</small>`); }, play() { this.t = 0; }, tick(dt) { this.t += dt; $('stage').classList.toggle('blinkoff', this.t % 1.3 > .9); }, end() { $('stage').classList.remove('blinkoff'); } } },
  quake: { n: 'Earthquake', d: 'The whole stage shakes. Steady fingers win.',
    m: { start() { mbar(`<span class="mtag">EARTHQUAKE</span><small>Hold steady</small>`); }, setup() { $('stage').classList.add('quake'); }, end() { $('stage').classList.remove('quake'); } } },
  colorless: { n: 'Colorblind', d: 'All colour is drained. Shapes, numbers and words only.',
    m: { start() { mbar(`<span class="mtag dark">NO COLOUR</span><small>Trust shapes, not colours</small>`); }, setup() { $('stage').classList.add('gray'); $('word').classList.add('gray'); }, end() { $('stage').classList.remove('gray'); $('word').classList.remove('gray'); } } },
  tide: { n: 'Rising Tide', d: 'Darkness rises from the bottom as the timer runs. Beat the tide.',
    m: { start() { mbar(`<span class="mtag">RISING TIDE</span><small>Answer before it covers you</small>`); }, setup() { $('stage').insertAdjacentHTML('beforeend', '<i class="tide"></i>'); this.el = $('stage').querySelector('.tide'); }, tick() { if (this.el && S.mgDur) this.el.style.transform = `scaleY(${Math.min(.88, S.mgT / S.mgDur * .95).toFixed(3)})`; } } },
  defuse: { n: 'Defuse Duty', d: 'Keep tapping DEFUSE before the 6-second fuse burns out, while you play.',
    m: { start() { S.fuseT = 6; this.show(); }, show() { mbar(`<span class="mtag tb">${sv(BOMB)}${Math.max(0, S.fuseT).toFixed(1)}s</span><button class="mdefuse an">DEFUSE</button>`); },
      tick(dt) { S.fuseT -= dt; const t = Math.ceil(S.fuseT * 10); if (t !== this._t) { this._t = t; this.show(); } if (S.fuseT <= 0) { S.fuseT = 6; S.ctx.fail('The fuse blew!'); } },
      defuse() { if (!S || S.phase !== 'play') return; S.fuseT = 6; S.score += 40; floatTxt('DEFUSED +40', 'good'); SFX.coin(); renderHud(); this.show(); } } },
  golden: { n: 'Golden Five', d: 'Every 5th challenge is GOLDEN: 5× points, but a miss costs 2 hearts.',
    m: { start() { this.show(); }, show() { const g = (S.idx + 1) % 5 === 0; mbar(`<span class="mtag ${g ? 'gold' : ''}">${g ? '★ GOLDEN ROUND' : `GOLDEN IN ${5 - ((S.idx + 1) % 5)}`}</span><small>5× points · miss = −2 hearts</small>`); },
      setup() { this.g = (S.idx + 1) % 5 === 0; $('stage').classList.toggle('golden', this.g); this.show(); if (this.g) floatTxt('GOLDEN!', 'gold'); }, prewin() { if (this.g) S.ptsX = (S.ptsX || 1) * 5; }, fail() { if (this.g && S.hearts > 1) { S.hearts--; floatTxt('−2 HEARTS', 'bad'); } } } },
  echo: { n: 'Echo', d: 'Every challenge comes twice in a row. Solve it, then solve its echo.',
    m: { start() { mbar(`<span class="mtag">ECHO</span><small>Every challenge, twice</small>`); }, setup() { if (S.idx % 2 === 1) floatTxt('ECHO!', 'good'); } } },
  noclock: { n: 'No Clock', d: 'The timer is invisible. Feel the time.',
    m: { start() { app().classList.add('noclock'); mbar(`<span class="mtag dark">NO CLOCK</span><small>The timer is hidden</small>`); }, end() { app().classList.remove('noclock'); } } },
  fog: { n: 'Fog Bank', d: 'Every challenge starts in thick fog. Answer early for 2× points.',
    m: { start() { mbar(`<span class="mtag">FOG</span><small>Early answer = 2×</small>`); }, tick() { const b = Math.max(0, 7 - S.mgT * 5.5); $('stage').style.setProperty('--fog', b.toFixed(1) + 'px'); this.b = b; }, setup() { $('stage').style.setProperty('--fog', '7px'); $('stage').classList.add('fog'); }, prewin() { if (this.b > 2) { S.ptsX = (S.ptsX || 1) * 2; floatTxt('FOG ×2', 'good'); } }, end() { $('stage').classList.remove('fog'); } } },
  swapmid: { n: 'Midway Swap', d: 'Halfway through every timer, the answers jump to new places.',
    m: { start() { mbar(`<span class="mtag">MIDWAY SWAP</span><small>Watch the halfway mark</small>`); }, play() { this.done = false; }, tick() { if (!this.done && S.mgT > S.mgDur * .5) { this.done = true; shuffleOptsOnce(); } } } },
  mirrorflash: { n: 'Mirror Flicker', d: 'The stage flips into a mirror and back, again and again.',
    m: { start() { mbar(`<span class="mtag">FLICKER</span><small>Mirror on… mirror off…</small>`); }, play() { this.t = 0; }, tick(dt) { this.t += dt; $('stage').classList.toggle('mirror', Math.floor(this.t / 1.2) % 2 === 1); } } },
  panic: { n: 'Panic Clock', d: 'Fewer hearts, less time. Every mistake speeds the clock up.',
    m: { start() { this.show(); }, show() { mbar(`<span class="mtag">TIME ${Math.round(S.cfg.durMul * 100)}%</span><small>Lose a heart, lose time</small>`); }, setup() { S.cfg.durMul = [.6, .6, .75, .9, 1, 1.1][Math.min(5, S.hearts)]; this.show(); } } },
  heal: { n: 'Second Wind', d: 'Start with one heart. Every 4 wins in a row grows a new one.',
    m: { start() { this.show(); }, show() { mbar(`<span class="mtag">SECOND WIND</span><small>Heart in ${4 - (S.streak % 4)} wins</small>`); }, win() { if (S.streak % 4 === 0 && S.hearts < 4) { S.hearts++; if (S.hearts > S.maxHearts) S.maxHearts = S.hearts; floatTxt('+1 HEART', 'good'); SFX.heart(); renderHud(); } this.show(); }, fail() { this.show(); } } },
  drain: { n: 'Leaky Bucket', d: 'Your score leaks away every second. Keep winning to stay ahead.',
    m: { start() { mbar(`<span class="mtag dark">LEAKING</span><small>−40 points every second</small>`); }, tick(dt) { if (S.score > 0) { S.score = Math.max(0, S.score - 40 * dt); const v = Math.floor(S.score); if (v !== this.v) { this.v = v; $('score').textContent = fmt(v); } } }, win() { S.score = Math.floor(S.score); } } },
  tiny: { n: 'Microscope', d: 'The stage is tiny. Precision taps only.',
    m: { start() { $('stage').style.setProperty('--sc', .7); mbar(`<span class="mtag">MICROSCOPE</span><small>70% stage</small>`); }, end() { $('stage').style.removeProperty('--sc'); } } },
  tilt: { n: 'Tilt', d: 'The stage sways side to side like a ship at sea.',
    m: { start() { mbar(`<span class="mtag">TILT</span><small>Sea legs required</small>`); this.t = 0; }, tick(dt) { this.t += dt; $('stage').style.setProperty('--rot', (Math.sin(this.t * 2.2) * 11).toFixed(2) + 'deg'); }, end() { $('stage').style.removeProperty('--rot'); } } },
  ghostbomb: { n: 'Ghost Bombs', d: 'Bombs vanish a moment after they appear. Remember where they were.',
    m: { start() { mbar(`<span class="mtag dark">GHOST BOMBS</span><small>Remember the bombs</small>`); }, play() { this.t = 0; $('stage').classList.remove('ghostb'); }, tick(dt) { this.t += dt; if (this.t > .75) $('stage').classList.add('ghostb'); }, end() { $('stage').classList.remove('ghostb'); } } },
  beatlock: { n: 'On The Beat', d: 'Answers only count when the stage pulses. Tap in rhythm.',
    m: { start() { this.p = .8; this.t = 0; mbar(`<span class="mtag">ON THE BEAT</span><small>Tap when it pulses</small>`); }, tick(dt) { const a = Math.floor(this.t / this.p); this.t += dt; if (Math.floor(this.t / this.p) !== a) { retrigger($('stage'), 'beat'); } }, veto() { if (S.ctx.timeoutWin) return null; const ph = this.t % this.p; return ph < .22 || ph > this.p - .14 ? null : 'Off the beat!'; } } }
};
Object.keys(SPX).forEach(k => { MECH['sp_' + k] = SPX[k].m; });
document.addEventListener('pointerdown', e => { if (e.target.closest('.mdefuse')) { e.preventDefault(); e.stopPropagation(); MECH.sp_defuse.defuse(); } }, true);

/* ---------------- formats + builders ---------------- */
const SP_FMT = [
  { k: 'sprint', n: m => `${m} Sprint`, d: 'Clear 8 challenges', cfg: { goal: { type: 'clear', value: 8 }, hearts: 3 }, r: { c: 280, g: 4 } },
  { k: 'surv', n: m => `${m} Survivor`, d: 'Survive 45 seconds with 2 hearts', cfg: { time: 45, hearts: 2, surviveOK: true }, r: { c: 300, g: 4 } },
  { k: 'streak', n: m => `${m} Streak`, d: 'Win 6 in a row', cfg: { goal: { type: 'streak', value: 6 }, hearts: 3 }, r: { c: 320, g: 5 } },
  { k: 'rush', n: m => `${m} Rush`, d: 'Score 4,000 in 60 seconds', cfg: { time: 60, hearts: 3, scoreGoal: 4000 }, r: { c: 320, g: 5 } },
  { k: 'iron', n: m => `Iron ${m}`, d: 'Clear 12 challenges with one heart', cfg: { goal: { type: 'clear', value: 12 }, hearts: 1 }, r: { c: 600, g: 10 } }
];
const SPECIALS = []; Object.keys(SPX).forEach(mk => SP_FMT.forEach(f => SPECIALS.push({ id: `sp-${mk}-${f.k}`, kind: 'special', mk, name: f.n(SPX[mk].n), goalTxt: f.d, rules: [SPX[mk].d, f.d], fmt: f, r: f.r })));
if (SPECIALS.some(s => s.mk === 'heal')) SPECIALS.filter(s => s.mk === 'heal').forEach(s => { s.fmt = Object.assign({}, s.fmt, { cfg: Object.assign({}, s.fmt.cfg, { hearts: 1 }) }); });

const DTIER = ['I', 'II', 'III', 'IV', 'V'], DREW = [{ c: 120 }, { c: 200, g: 1 }, { c: 300, g: 2 }, { c: 450, g: 4 }, { c: 700, g: 6 }];
const DT = [
  { k: 'warm', n: 'Warm Up', b: t => ({ goal: { type: 'clear', value: 6 + t * 2 } }), d: t => `Clear ${6 + t * 2} challenges` },
  { k: 'streakh', n: 'Streak Hunter', b: t => ({ goal: { type: 'streak', value: 4 + t } }), d: t => `Win ${4 + t} in a row` },
  { k: 'onelife', n: 'One Life', b: t => ({ hearts: 1, goal: { type: 'clear', value: 5 + t * 2 } }), d: t => `Clear ${5 + t * 2} with one heart` },
  { k: 'tattack', n: 'Time Attack', b: t => ({ time: 32 + t * 6, goal: { type: 'clear', value: 6 + t * 2 } }), d: t => `Clear ${6 + t * 2} in ${32 + t * 6} seconds` },
  { k: 'score', n: 'Score Sprint', b: t => ({ time: 45, scoreGoal: 1500 + t * 1500 }), d: t => `Score ${fmt(1500 + t * 1500)} in 45 seconds` },
  { k: 'shuffle', n: 'Shuffle Survivor', b: t => ({ mechs: ['shuffle'], goal: { type: 'clear', value: 6 + t * 2 } }), d: t => `Clear ${6 + t * 2} while answers shuffle` },
  { k: 'dark', n: 'Dark Mode', b: t => ({ mechs: ['lights'], durMul: 1.25, goal: { type: 'clear', value: 5 + t * 2 } }), d: t => `Clear ${5 + t * 2} in the dark` },
  { k: 'mirror', n: 'Mirror Mind', b: t => ({ mechs: ['mirror'], durMul: 1.15, goal: { type: 'clear', value: 5 + t * 2 } }), d: t => `Clear ${5 + t * 2} in the mirror` },
  { k: 'rain', n: 'Bomb Rain', b: t => ({ mechs: ['rain'], goal: { type: 'clear', value: 6 + t * 2 } }), d: t => `Clear ${6 + t * 2} under falling bombs` },
  { k: 'flip', n: 'Upside Down', b: t => ({ mechs: ['flip'], goal: { type: 'clear', value: 6 + t * 2 } }), d: t => `Clear ${6 + t * 2} upside down` },
  { k: 'shrink', n: 'Shrinker', b: t => ({ mechs: ['shrink'], goal: { type: 'clear', value: 6 + t * 2 } }), d: t => `Clear ${6 + t * 2} as the stage shrinks` },
  { k: 'blind', n: 'Blind Guess', b: t => ({ mechs: ['blind'], goal: { type: 'clear', value: 5 + t * 2 } }), d: t => `Clear ${5 + t * 2} with hidden rules` },
  { k: 'spot', n: 'Spotlight', b: t => ({ mechs: ['searchlight'], durMul: 1.3, goal: { type: 'clear', value: 5 + t * 2 } }), d: t => `Clear ${5 + t * 2} under the searchlight` },
  { k: 'cat', n: 'Category Ace', b: (t, rng) => { const cats = [...new Set(progressPool().map(id => MG[id].cat))], c = pickR(cats, rng); return { pool: MG_ALL.filter(id => MG[id].cat === c && progressPool().includes(id)), catN: CATS[c].n, goal: { type: 'clear', value: 6 + t * 2 } }; }, d: (t, x) => `Clear ${6 + t * 2} ${x.catN} challenges` },
  { k: 'boss', n: 'Boss Slayer', b: t => ({ boss: { hp: 6 + t * 2, name: `FUSE Brute ${DTIER[t]}` }, dOff: 1 + Math.floor(t / 2) }), d: t => `Defeat a boss with ${6 + t * 2} HP` },
  { k: 'fever', n: 'Fever Fire', b: t => ({ feverEvery: 6, winIf: s => s.fevers >= t + 1 }), d: t => `Trigger FEVER ${t + 1} time${t ? 's' : ''}` },
  { k: 'trap', n: 'Trap Spotter', b: t => ({ trapP: 1, goal: { type: 'clear', value: 5 + t * 2 } }), d: t => `Clear ${5 + t * 2} trap versions` },
  { k: 'speed', n: 'Speed Demon', b: t => ({ speed: 1.25 + t * .05, goal: { type: 'clear', value: 6 + t * 2 } }), d: t => `Clear ${6 + t * 2} at ${Math.round((1.25 + t * .05) * 100)}% speed` },
  { k: 'mines', n: 'Minefield', b: t => ({ bombs: 3, goal: { type: 'clear', value: 6 + t * 2 } }), d: t => `Clear ${6 + t * 2} with triple bombs` },
  { k: 'fuse', n: 'Fuse Runner', b: t => ({ mechs: ['timebomb'], time: 30, noHeartLoss: true, winIf: s => s.won >= 8 + t * 3 }), d: t => `Clear ${8 + t * 3} before the fuse burns out` }
];
const DAILIES = []; DT.forEach(T => [0, 1, 2, 3, 4].forEach(t => DAILIES.push({ id: `d-${T.k}-${t}`, kind: 'daily', T, t, name: `${T.n} ${DTIER[t]}`, r: DREW[t] })));

/* ---------------- daily picks ---------------- */
function chState() { const d = today(); if (!SAVE.ch || SAVE.ch.day !== d) SAVE.ch = { day: d, done: [], crownD: 0, crownS: 0, seen: 0 }; return SAVE.ch; }
function todayDailies() {
  const rng = mulberry(hashStr('dch' + today())), base = Math.min(4, Math.floor(SAVE.maxLv / 45)), tiers = [Math.max(0, base - 1), base, base, Math.min(4, base + 1), Math.min(4, base + 2)];
  const types = shuffled(DT, rng).slice(0, 5); return types.map((T, i) => DAILIES.find(x => x.T === T && x.t === tiers[i]));
}
function todaySpecials() { const rng = mulberry(hashStr('sanx' + today())), mks = shuffled(Object.keys(SPX), rng).slice(0, 5), fm = shuffled(SP_FMT, rng);
  return mks.map((mk, i) => SPECIALS.find(s => s.mk === mk && s.fmt.k === fm[i % fm.length].k)); }
function chalCfg(ch) {
  let x, goalTxt;
  if (ch.kind === 'daily') { const rng = mulberry(hashStr(ch.id + today())); x = ch.T.b(ch.t, rng); goalTxt = ch.T.d(ch.t, x); }
  else { x = JSON.parse(JSON.stringify(ch.fmt.cfg)); x.mechs = ['sp_' + ch.mk]; if (ch.mk === 'echo') x.repeat = true; if (ch.mk === 'heal') x.hearts = 1; goalTxt = ch.goalTxt; }
  const cfg = modeCfg('endless', Object.assign({ mode: 'chal', title: ch.name, revive: true, scene: ch.kind === 'special' ? 'w3' : 'w2', hearts: 3 }, x));
  if (x.scoreGoal) { cfg.winIf = s => s.score >= x.scoreGoal; cfg.objText = `Score ${fmt(x.scoreGoal)}`; }
  if (x.boss) { cfg.goal = null; }
  cfg.goalTxt = goalTxt; cfg.chId = ch.id;
  cfg.again = () => playChal(ch.id);
  cfg.onSettle = (r, o) => chalSettle(ch, r, o);
  return cfg;
}
const findChal = id => DAILIES.find(x => x.id === id) || SPECIALS.find(x => x.id === id);
function playChal(id) {
  const ch = findChal(id); if (!ch) return; const cfg = chalCfg(ch), st = chState(), done = st.done.includes(id);
  const tag = ch.kind === 'special' ? `<span class="chtag sp an">SANX SPECIAL</span>` : `<span class="chtag an">DAILY · TIER ${DTIER[ch.t]}</span>`;
  preRun(cfg, { title: ch.name, icon: chIcon(ch), goal: cfg.goalTxt, extraHtml: `<div class="chpre">${tag}${done ? '<em>Completed today · play for fun</em>' : ''}</div>${rulesHtml(ch.kind === 'special' ? ch.rules : [cfg.goalTxt, 'Finish it and the reward is yours instantly'])}<p class="lbl">Reward</p><div class="chips">${rewardChips(ch.r)}</div>` });
}
function chalSettle(ch, r, o) {
  const c = r.cfg, ok = r.win === true || (c.surviveOK && r.reason === 'time' && r.hearts > 0), st = chState();
  if (ok && !st.done.includes(ch.id)) {
    st.done.push(ch.id); save(); confetti(100); SFX.victory();
    const set = ch.kind === 'special' ? todaySpecials() : todayDailies(), all = set.every(x => st.done.includes(x.id)), crownK = ch.kind === 'special' ? 'crownS' : 'crownD';
    revealReward(ch.r, { title: 'CHALLENGE COMPLETE!', sub: ch.name, adMul: 2, place: 'challenge', onDone: () => {
      if (all && !st[crownK]) { st[crownK] = 1; save(); const t = ch.kind === 'special' ? 'legend' : 'epic'; revealReward(chestLoot(t), { title: ch.kind === 'special' ? 'SANX CROWN!' : 'DAILY CROWN!', sub: `All 5 done · ${CHEST[t].n}`, adMul: 2, place: 'chest', onDone: () => go('chal') }); }
      else go('chal'); } });
    return;
  }
  c.extraTitle = ok ? 'CLEARED AGAIN!' : 'CHALLENGE FAILED'; c.extraLine = ok ? 'Already rewarded today. Nice run though.' : `Goal: ${c.goalTxt}. Try again!`;
  runResult(r, o);
}
const CH_IC = { warm: 'star', streakh: 'fire', onelife: 'heart', tattack: 'clock', score: 'coin', shuffle: 'shuffle', dark: 'bulb', mirror: 'mirror', rain: 'bomb', flip: 'flip', shrink: 'shrink', blind: 'blind', spot: 'search', cat: 'rule', boss: 'skull', fever: 'fire', trap: 'bomb', speed: 'clock', mines: 'bomb', fuse: 'clock' };
function chIcon(ch) { if (ch.kind === 'special') return `<span class="evic sxic"><b class="an">S</b></span>`; const k = CH_IC[ch.T.k] || 'star'; return `<span class="evic" style="--acc:#743ae8;--acc2:#9a6df5">${EV_ICONS[k] ? sv(EV_ICONS[k]) : MICO(k)}</span>`; }

/* ---------------- Challenges screen ---------------- */
const _renderChalOld = renderChal;
if (!['daily', 'special', 'quests', 'trials', 'ach'].includes(CHALTAB)) CHALTAB = 'daily';
CHALTAB = 'daily';
function renderChal2() {
  const st = chState(); st.seen = 1; save();
  const tabs = `<div class="tabs scrollx">${[['daily', 'Daily', 0], ['special', 'Sanx Special', 0], ['quests', 'Quests', questDot()], ['trials', 'Trials', trialDot()], ['ach', 'Achievements', achDot()]].map(([id, n, d]) => `<button class="tab ${CHALTAB === id ? 'on' : ''}" data-act="chaltab" data-v="${id}">${n}${d ? '<i class="dot"></i>' : ''}</button>`).join('')}</div>`;
  if (CHALTAB !== 'daily' && CHALTAB !== 'special') { _renderChalOld(); const t = $('s-chal').querySelector('.tabs'); if (t) t.outerHTML = tabs; return; }
  const sp = CHALTAB === 'special', list = sp ? todaySpecials() : todayDailies(), done = list.filter(x => st.done.includes(x.id)).length, crown = sp ? st.crownS : st.crownD, ct = sp ? 'legend' : 'epic';
  const card = ch => { const ok = st.done.includes(ch.id), cfg = ch.kind === 'daily' ? ch.T.d(ch.t, ch.T.k === 'cat' ? ch.T.b(ch.t, mulberry(hashStr(ch.id + today()))) : {}) : ch.goalTxt;
    return `<button class="chc ${sp ? 'sp' : ''} ${ok ? 'done' : ''}" data-act="chplay" data-v="${ch.id}">${chIcon(ch)}<span class="cht"><small>${sp ? `SANX SPECIAL · ${SPX[ch.mk].n.toUpperCase()}` : `TIER ${DTIER[ch.t]}`}</small><b class="an">${esc(ch.name)}</b><em>${esc(sp ? SPX[ch.mk].d : cfg)}</em>${sp ? `<em class="g2">${esc(cfg)}</em>` : ''}<span class="chips">${rewardChips(ch.r)}</span></span>${ok ? '<i class="chk">✓</i>' : '<i class="chgo an">PLAY</i>'}</button>`; };
  $('s-chal').innerHTML = `${head('Challenges')}${tabs}<div class="scroll">
    <div class="chhead ${sp ? 'sp' : ''}"><div><small>${sp ? 'SANX SPECIAL · FRESH RULES DAILY' : 'DAILY CHALLENGES'}</small><b class="an">${done}/5 done</b><em>New challenges in ${dur(untilMidnight())}</em></div>
      <div class="crown ${crown ? 'got' : done === 5 ? 'ready' : ''}">${chestArt(ct)}<small>${crown ? 'Claimed' : 'All 5'}</small></div></div>
    <div class="chbar"><i style="width:${done / 5 * 100}%"></i></div>
    <div class="chlist">${list.map(card).join('')}</div>
    <p class="muted sm ctr">${sp ? '100 Sanx Specials on 20 brand-new mechanics · 5 new every day' : '100 Daily Challenges · 5 new every day, tuned to your level'}</p></div>`;
}
renderChal = renderChal2; RENDER.chal = renderChal2;
Object.assign(ACT, { chplay: v => playChal(v) });
