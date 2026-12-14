'use strict';
/* ================= TAP TRAP — EVENT & FESTIVAL MECHANICS =================
   Each mechanic hooks into the run: start, setup (challenge built), play (timer starts),
   tick(dt), prewin (set S.ptsX), win(pts), fail(why), end. */

const FEST_MODS = { val: { hearts: 4 }, eid: { durMul: 1.2 }, hallo: { trapP: .7, ptsMul: 1.5 }, friend: { coinMul: 2 } };
FESTIVALS.forEach(f => { f.mods = Object.assign({}, FEST_MODS[f.id] || {}, { mech: f.mech }); });

const OPT_BOX = '.mgroot .qopts, .mgroot .opts, .mgroot .opts3, .mgroot .swatches, .mgroot .mg-two';
const optBox = () => { const b = $('stage').querySelector(OPT_BOX); return b && b.querySelector('button') ? b : null; };
let MECH_CUR = '';
/* each running mechanic owns one slot in the bar, so stacked twists all stay visible */
const mbar = html => { const m = $('mechbar'); if (!m) return; if (!S || !S.mechs || S.mechs.length < 2) { m.innerHTML = html; return; }
  let sl = m.querySelector(`[data-m="${MECH_CUR}"]`); if (!sl) { if (!m.querySelector('[data-m]')) m.innerHTML = ''; sl = document.createElement('span'); sl.className = 'mslot'; sl.dataset.m = MECH_CUR; m.appendChild(sl); } sl.innerHTML = html; };
const floatTxt = (txt, cls = '') => { const st = $('stage'); if (!st) return; st.insertAdjacentHTML('beforeend', `<div class="mfloat ${cls}"><b class="an">${txt}</b></div>`); const e = st.lastElementChild; setTimeout(() => e.remove(), 1100); };
const tapGuard = (el, fn) => el.addEventListener('pointerdown', e => { e.stopPropagation(); e.preventDefault(); if (!S || S.phase !== 'play') return; fn(e); });

/* extra pick-up placed inside the answers (red envelope, gift) */
function addPickup(cls, art, onTap) {
  const box = optBox(); if (!box) return false;
  const kids = [...box.children].filter(x => x.tagName === 'BUTTON'), b = document.createElement('button'), n = kids.length + 1;
  b.className = kids[0].className.replace(/\b(done|on|ok|no|bombopt)\b/g, '') + ' pickup ' + cls; b.innerHTML = art;
  const at = Math.floor(S.rng() * n); at < kids.length ? box.insertBefore(b, kids[at]) : box.appendChild(b);
  const cols = Math.min(4, n <= 4 ? n : Math.ceil(n / 2));
  if (box.classList.contains('qopts')) { if (!box.classList.contains('c1')) box.className = box.className.replace(/\bc\d\b/, 'c' + cols); } else box.style.gridTemplateColumns = `repeat(${cols},minmax(0,1fr))`;
  tapGuard(b, () => { b.classList.add('got'); b.style.pointerEvents = 'none'; onTap(b); setTimeout(() => b.style.visibility = 'hidden', 260); });
  return true;
}
/* things that move over the stage (falling bombs, floating hearts) */
function spawnMover(cls, art, { x, y, vx = 0, vy = 30, size = 12 }, onTap) {
  const st = $('stage'); let layer = st.querySelector('.mlayer'); if (!layer) { layer = document.createElement('div'); layer.className = 'mlayer'; st.appendChild(layer); }
  const b = document.createElement('button'); b.className = 'mover ' + cls; b.innerHTML = art; b.style.width = size + '%';
  const m = { el: b, x, y, vx, vy }; S.movers = S.movers || []; S.movers.push(m);
  const put = () => { b.style.left = m.x + '%'; b.style.top = m.y + '%'; }; put(); m.put = put;
  tapGuard(b, () => { m.dead = true; b.remove(); onTap(); });
  layer.appendChild(b); return m;
}
function tickMovers(dt) {
  if (!S.movers) return;
  S.movers = S.movers.filter(m => { if (m.dead) return false; m.x += m.vx * dt; m.y += m.vy * dt; m.put(); if (m.y > 112 || m.y < -14 || m.x < -14 || m.x > 114) { m.el.remove(); return false; } return true; });
}
const ENVELOPE = sv('<rect x="22" y="12" width="56" height="76" rx="8" fill="#e0243f" stroke="#fff" stroke-width="4"/><path d="M22 30L50 50L78 30" stroke="#ff9a8a" stroke-width="5" fill="none"/><circle cx="50" cy="52" r="10" fill="#fff"/><text x="50" y="57" font-family="Anton,sans-serif" font-size="13" fill="#e0243f" text-anchor="middle">福</text>');
const GIFTBOX = sv('<rect x="16" y="38" width="68" height="50" rx="8" fill="#e0243f" stroke="#fff" stroke-width="4"/><rect x="12" y="26" width="76" height="16" rx="6" fill="#ff5a6e" stroke="#fff" stroke-width="4"/><rect x="45" y="26" width="10" height="62" fill="#2fcf6c"/><path d="M50 26Q34 6 28 18Q26 28 50 26Q74 28 72 18Q66 6 50 26Z" fill="#2fcf6c" stroke="#fff" stroke-width="3"/>');
const PHEART = sv('<path d="M50 86L16 52C2 38 12 14 32 16C42 17 48 24 50 30C52 24 58 17 68 16C88 14 98 38 84 52Z" fill="#ff3b8a" stroke="#fff" stroke-width="5"/><ellipse cx="34" cy="34" rx="8" ry="5" fill="#fff" opacity=".6" transform="rotate(-30 34 34)"/>');
const DIYA = on => `<i class="diya ${on ? 'on' : ''}">${sv('<path d="M14 58Q50 82 86 58L80 70Q50 92 20 70Z" fill="#ff6b3d"/><path d="M50 56Q38 40 50 18Q62 40 50 56Z" fill="' + (on ? '#ff8a3d' : '#3a1a5a') + '"/><path d="M50 54Q44 44 50 32Q56 44 50 54Z" fill="' + (on ? '#fff' : '#2a0f4b') + '"/>')}</i>`;

const MECH = {
  /* ---------------- weekly events ---------------- */
  shuffle: {
    start() { mbar(`<span class="mtag">SHUFFLE STORM</span><small>Answers swap every second</small>`); },
    play() { S.shT = 0; },
    tick(dt) {
      S.shT += dt; if (S.shT < .95) return; S.shT = 0;
      const box = optBox(); if (!box) return; const kids = [...box.children]; if (kids.length < 2) return;
      const first = new Map(kids.map(k => [k, k.getBoundingClientRect()]));
      for (let i = kids.length - 1; i > 0; i--) { const j = Math.floor(S.rng() * (i + 1)); [kids[i], kids[j]] = [kids[j], kids[i]]; }
      kids.forEach(k => box.appendChild(k)); SFX.shuffle();
      kids.forEach(k => { const a = first.get(k), b = k.getBoundingClientRect(); k.style.transition = 'none'; k.style.transform = `translate(${a.left - b.left}px,${a.top - b.top}px)`; requestAnimationFrame(() => { k.style.transition = 'transform .28s cubic-bezier(.3,1.3,.5,1)'; k.style.transform = ''; }); });
    }
  },
  lights: {
    start() { mbar(`<span class="mtag">LIGHTS OUT</span><small>Peek fast, then answer in the dark</small>`); },
    play() { S.ltT = 0; S.ltOn = !S.ctx.onTick; },
    tick(dt) {
      if (!S.ltOn) return; S.ltT += dt;
      const peek = .9 + Math.min(1, ($('stage').textContent.replace(/\s+/g, '').length) * .02);
      if (S.ltT > peek && !$('stage').classList.contains('dark')) { $('stage').classList.add('dark'); SFX.tick(); mbar(`<span class="mtag dark">DARK</span><small>Trust your memory</small>`); }
    },
    setup() { $('stage').classList.remove('dark'); mbar(`<span class="mtag">PEEK</span><small>The lights go out soon…</small>`); }
  },
  flip: {
    start() { mbar(`<span class="mtag">UPSIDE DOWN</span><small>Some challenges spin over</small>`); },
    setup() { const ok = !S.ctx.onSwipe && !S.ctx.onTick && !['clocks', 'clockmath'].includes(S.mg) && S.rng() < .6; $('stage').style.setProperty('--rot', ok ? '180deg' : '0deg'); $('stage').classList.toggle('flipped', ok); },
    end() { $('stage').style.removeProperty('--rot'); }
  },
  shrink: {
    start() { S.sc = 1; this.show(); },
    show() { const x = 1 + (1 - S.sc) * 4.45; S.ptsX = x; mbar(`<span class="mtag">SIZE ${Math.round(S.sc * 100)}%</span><small>Points ×${x.toFixed(1)}</small>`); $('stage').style.setProperty('--sc', S.sc); },
    prewin() { S.ptsX = 1 + (1 - S.sc) * 4.45; },
    win() { S.sc = Math.max(.55, S.sc - .045); this.show(); },
    fail() { S.sc = 1; this.show(); floatTxt('BACK TO FULL SIZE', 'bad'); },
    end() { $('stage').style.removeProperty('--sc'); }
  },
  rain: {
    start() { mbar(`<span class="mtag">BOMB RAIN</span><small>Don't touch the falling bombs</small>`); },
    play() { S.rnT = .3; },
    tick(dt) {
      tickMovers(dt); S.rnT -= dt; if (S.rnT > 0) return; S.rnT = .75 - Math.min(.35, S.idx * .02);
      spawnMover('rainb', sv(BOMB), { x: 8 + S.rng() * 84, y: -10, vx: (S.rng() - .5) * 8, vy: 26 + S.rng() * 14 + S.idx * .8, size: 11 }, () => { SFX.over && 0; S.ctx.fail('A falling BOMB got you!'); });
    },
    setup() { S.movers = []; }
  },
  glass: {
    start() { this.show(); },
    show() { const left = 8 - (S.streak % 8); mbar(`<span class="mtag">GLASS HEART</span><small>${S.shield ? 'Glass shield ready' : `Shield in ${left} wins`}</small>`); },
    win() { if (S.streak % 8 === 0 && !S.shield) { S.shield = 1; floatTxt('GLASS SHIELD!', 'good'); SFX.heart(); } this.show(); },
    fail() { this.show(); }
  },
  gold: {
    start() { S.gold = 0; this.show(); },
    show() { mbar(`<span class="mtag gold">${ICO.coin || ''}${fmt(S.gold)} GOLD</span><small>Faster = more gold</small>`); },
    win() { const g = 5 + Math.ceil(Math.max(0, 1 - S.mgT / S.mgDur) * 20); S.gold += g; floatTxt(`+${g} GOLD`, 'gold'); this.show(); },
    fail(why) { if (/BOMB/i.test(why || '')) { S.gold = Math.floor(S.gold / 2); floatTxt('HALF YOUR GOLD!', 'bad'); } this.show(); },
    end() { S.coinsBonus += S.gold || 0; }
  },


  timebomb: {
    start() { app().classList.add('nohearts'); this.show(); },
    show() { mbar(`<span class="mtag tb">${sv(BOMB)}${Math.max(0, S.gt).toFixed(1)}s</span><small>Win +2.5s · Miss −6s</small>`); },
    tick() { const t = Math.ceil(S.gt * 10); if (t !== this._t) { this._t = t; this.show(); } },
    win() { S.gt += 2.5; floatTxt('+2.5s', 'good'); this.show(); },
    fail() { S.gt = Math.max(0.01, S.gt - 6); floatTxt('−6s', 'bad'); this.show(); },
    end() { app().classList.remove('nohearts'); }
  },
  jackpot: {
    SYM: ['gem', 'star', 'coin', 'bomb'],
    start() { S.reel = []; this.show(); },
    show(spin) { const ic = k => k ? `<i class="rs ${k}${spin && k === S.reel[S.reel.length - 1] ? ' spin' : ''}">${k === 'bomb' ? sv(BOMB) : ICO[k === 'gem' ? 'gem' : k] || ''}</i>` : '<i class="rs"></i>';
      mbar(`<span class="reel">${[0, 1, 2].map(i => ic(S.reel[i])).join('')}</span><small>Three of a kind = JACKPOT</small>`); },
    win() {
      const r = S.rng(), k = r < .3 ? 'gem' : r < .58 ? 'star' : r < .84 ? 'coin' : 'bomb'; S.reel.push(k); this.show(true); SFX.tick();
      if (S.reel.length < 3) return;
      const [a, b, c] = S.reel, same = a === b && b === c, pair = a === b || b === c || a === c;
      setTimeout(() => {
        if (!S) return;
        if (same && a === 'bomb') { floatTxt('BUST!', 'bad'); S.streak = 0; renderHud(); SFX.bad(); }
        else if (same) { const p = a === 'gem' ? 2500 : 1500; S.score += p; if (a === 'gem') { SAVE.gems = (SAVE.gems || 0) + 2; floatTxt(`JACKPOT +${fmt(p)} · +2 GEMS`, 'good'); } else floatTxt(`JACKPOT +${fmt(p)}`, 'good'); confetti(90); [0, 1, 2].forEach(i => setTimeout(() => SFX.star(i), i * 110)); setTimeout(() => SFX.victory && SFX.coin(), 360); renderHud(); }
        else if (pair) { S.score += 250; floatTxt('PAIR +250', 'gold'); SFX.coin(); renderHud(); }
        S.reel = []; this.show();
      }, 420);
    },
    fail() { if (S.reel.length) { S.reel = []; floatTxt('REEL RESET', 'bad'); } this.show(); }
  },
  searchlight: {
    start() { mbar(`<span class="mtag dark">SEARCHLIGHT</span><small>Only the light shows the truth</small>`); },
    setup() { const st = $('stage'); let w = st.querySelector('.slwrap'); if (!w) { st.insertAdjacentHTML('beforeend', '<div class="slwrap"><i class="slhole"></i></div>'); } this.hole = st.querySelector('.slhole'); this.t = S.rng() * 6; this.on = !S.ctx.onSwipe; this.hole.parentNode.style.display = this.on ? '' : 'none'; this.put(); },
    put() { if (!this.hole) return; const t = this.t, x = 50 + Math.sin(t * .9) * 30 + Math.sin(t * 2.3) * 8, y = 50 + Math.cos(t * .7) * 28 + Math.sin(t * 1.7) * 8; this.hole.style.left = x + '%'; this.hole.style.top = y + '%'; },
    tick(dt) { if (!this.on) return; this.t += dt * (1 + Math.min(1, S.idx * .04)); this.put(); },
    end() { const w = $('stage').querySelector('.slwrap'); if (w) w.remove(); this.hole = null; }
  },
  mirror: {
    start() { mbar(`<span class="mtag">MIRROR WORLD</span><small>Left is right. Right is left.</small>`); },
    setup() { const on = !S.ctx.onTick || S.rng() < .5; $('stage').classList.toggle('mirror', on); if (S.ctx.onSwipe && on) { const f = S.ctx.onSwipe, sw = { left: 'right', right: 'left' }; S.ctx.onSwipe = d => f(sw[d] || d); } },
    end() { $('stage').classList.remove('mirror'); }
  },
  blind: {
    start() { mbar(`<span class="mtag">BLIND RULES</span><small>Answer before the rule shows for 3×</small>`); },
    intro() { const w = $('word'), b = w.querySelector('b'), sm = w.querySelector('small'); this.keep = [b ? b.innerHTML : '', sm ? sm.innerHTML : '']; if (b) b.innerHTML = '???'; if (sm) sm.innerHTML = 'Figure it out'; w.classList.add('blind'); this.rev = false; this.t = 0; },
    tick(dt) { if (this.rev) return; this.t += dt; if (this.t > 1.1) this.show(); },
    show() { this.rev = true; const w = $('word'), b = w.querySelector('b'), sm = w.querySelector('small'); if (b) b.innerHTML = this.keep[0]; if (sm) sm.innerHTML = this.keep[1]; w.classList.remove('blind'); retrigger(w, 'reveal'); },
    prewin() { S.ptsX = (S.ptsX || 1) * (this.rev ? 1 : 3); if (!this.rev) floatTxt('BLIND ×3', 'good'); },
    end() { $('word').classList.remove('blind'); }
  },
  /* IMPOSSIBLE: a tier of twists every 10 clears */
  impossible: {
    TIERS: [[], ['shuffle'], ['rain'], ['flip', 'shuffle'], ['lights', 'rain'], ['mirror', 'rain'], ['searchlight', 'shuffle'], ['blind', 'rain'], ['flip', 'shuffle', 'rain'], ['lights', 'shuffle', 'rain', 'mirror']],
    NAMES: ['CLEAN START', 'SHUFFLE', 'BOMB RAIN', 'UPSIDE SHUFFLE', 'DARK RAIN', 'MIRROR RAIN', 'SEARCHLIGHT', 'BLIND RAIN', 'TRIPLE THREAT', 'THE FINAL TEN'],
    start() { this.tier = -1; this.show(); },
    show() { const t = Math.max(0, this.tier); mbar(`<span class="mtag imp">TIER ${t + 1}</span><small>${this.NAMES[t]}</small>`); },
    setup() {
      const t = Math.min(9, Math.floor(S.won / 10)); if (t === this.tier) return;
      const want = this.TIERS[t], had = S.mechs.filter(k => k !== 'impossible');
      had.filter(k => !want.includes(k)).forEach(mechDrop); MECH_CUR = 'impossible';
      const first = this.tier < 0; this.tier = t;
      want.filter(k => !S.mechs.includes(k)).forEach(mechAdd); MECH_CUR = 'impossible'; this.show();
      const bar = $('mechbar'), me = bar.querySelector('[data-m="impossible"]'); if (me && bar.firstChild !== me) bar.prepend(me);
      if (!first || t > 0) { impTierCard(t + 1, this.NAMES[t]); }
    }
  },
  /* ---------------- festivals ---------------- */
  midnight: {
    start() { this.show(); },
    show() { const left = 10 - (S.idx % 10); mbar(`<span class="mtag">${left === 1 ? 'MIDNIGHT NOW' : `MIDNIGHT IN ${left}`}</span><small>Midnight rounds pay 3×</small>`); },
    setup() { S.midnight = (S.idx + 1) % 10 === 0; if (S.midnight) { floatTxt('MIDNIGHT!', 'good'); SFX.boss && SFX.boss(); } this.show(); },
    prewin() { S.ptsX = S.midnight ? 3 : 1; },
    win() { if (S.midnight) confetti(70); else if (S.streak % 5 === 0) confetti(40); this.show(); }
  },
  envelopes: {
    start() { S.envT = 0; mbar(`<span class="mtag">RED ENVELOPES</span><small>Tap them for lucky rewards</small>`); },
    play() {
      if (S.rng() > .45) return;
      addPickup('envelope', ENVELOPE, () => { if (S.rng() < .15) { SAVE.gems = (SAVE.gems || 0) + 1; floatTxt('+1 GEM', 'good'); } else { const c = 10 + Math.floor(S.rng() * 25); S.coinsBonus += c; floatTxt(`+${c} COINS`, 'gold'); } S.envT++; SFX.coin(); mbar(`<span class="mtag">${S.envT} ENVELOPE${S.envT > 1 ? "S" : ""}</span><small>Lucky you</small>`); });
    }
  },
  moon: {
    start() { S.lan = 0; this.show(); },
    show() { mbar(`<span class="mtag">${S.lan} LANTERN${S.lan === 1 ? "" : "S"}</span><small>Every win lights one (+6 coins)</small>`); },
    win() { S.lan++; S.coinsBonus += 6; floatTxt('+6', 'gold'); this.show(); }
  },
  colour: {
    start() { S.burst = 0; this.show(); },
    show() { mbar(`<span class="mtag">${S.burst ? 'COLOUR BURST' : 'HOLI'}</span><small>${S.burst ? `2× points · ${S.burst} left` : `Burst in ${5 - (S.streak % 5)} wins`}</small>`); },
    play() {
      const st = $('stage'), cols = ['#ff3b8a', '#3ee6ff', '#2fcf6c', '#9a6df5', '#ff6b3d'], n = 1 + (S.rng() < .5 ? 1 : 0);
      for (let i = 0; i < n; i++) { const s = document.createElement('i'); s.className = 'splash'; s.style.cssText = `left:${10 + S.rng() * 70}%;top:${10 + S.rng() * 70}%;--c:${pickR(cols, S.rng)};--s:${28 + S.rng() * 22}%`; st.appendChild(s); }
    },
    prewin() { S.ptsX = S.burst > 0 ? 2 : 1; },
    win() { if (S.burst > 0) S.burst--; else if (S.streak % 5 === 0) { S.burst = 3; floatTxt('COLOUR BURST!', 'good'); confetti(50); } this.show(); },
    fail() { S.burst = 0; this.show(); }
  },
  diyas: {
    start() { S.lit = 0; this.show(); },
    show() { mbar(`<span class="diyas">${Array.from({ length: 10 }, (_, i) => DIYA(i < S.lit)).join('')}</span>`); },
    win() { S.lit++; if (S.lit >= 10) { S.score += 500; S.lit = 0; floatTxt('+500 SKY ON FIRE!', 'good'); confetti(90); [0, 1, 2].forEach(i => setTimeout(() => SFX.star(i), i * 120)); renderHud(); } this.show(); },
    fail() { S.lit = 0; this.show(); }
  },
  ghost: {
    start() { mbar(`<span class="mtag">GHOST ANSWERS</span><small>They fade… keep your eyes open</small>`); },
    play() { const box = optBox(); if (!box) return; [...box.children].forEach(k => { k.classList.add('ghosty'); k.style.animationDelay = (-S.rng() * 2.4).toFixed(2) + 's'; }); }
  },
  gifts: {
    start() { S.giftN = 0; mbar(`<span class="mtag">GIFTS OR COAL?</span><small>Most gifts pay. Some bite.</small>`); },
    play() {
      if (S.rng() > .45) return;
      addPickup('gift', GIFTBOX, b => { if (S.rng() < .25) { b.classList.add('coal'); S.ctx.fail('COAL! That gift was a bomb'); } else { const c = 15 + Math.floor(S.rng() * 20); S.coinsBonus += c; S.giftN++; floatTxt(`GIFT! +${c}`, 'gold'); SFX.coin(); mbar(`<span class="mtag">${S.giftN} GIFT${S.giftN > 1 ? "S" : ""}</span><small>Most gifts pay. Some bite.</small>`); } });
    }
  },
  love: {
    start() { mbar(`<span class="mtag">VALENTINE</span><small>Tap a floating heart to heal</small>`); },
    play() { S.lvT = 1 + S.rng() * 1.5; S.lvDone = S.rng() > .35; },
    tick(dt) {
      tickMovers(dt); if (S.lvDone) return; S.lvT -= dt; if (S.lvT > 0) return; S.lvDone = true;
      spawnMover('lheart', PHEART, { x: 10 + S.rng() * 80, y: 108, vx: (S.rng() - .5) * 10, vy: -24, size: 13 }, () => { if (S.hearts < S.maxHearts + 1) { S.hearts++; renderHud(); floatTxt('+1 HEART', 'good'); SFX.heart(); } else floatTxt('FULL OF LOVE', 'good'); });
    },
    setup() { S.movers = []; }
  },
  grow: {
    start() { S.tree = 0; this.show(); },
    show() { mbar(`<span class="mtag">TREE ${S.tree}/10</span><span class="growbar"><i style="width:${S.tree * 10}%"></i></span>`); },
    win() { S.tree++; if (S.tree >= 10) { S.score += 300; S.tree = 0; floatTxt('FULL BLOOM +300', 'good'); confetti(50); renderHud(); } this.show(); },
    fail() { S.tree = 0; this.show(); }
  },
  beat: {
    start() { S.bpm = .6; S.bt = 0; mbar(`<span class="mtag">ON THE BEAT</span><small>Answer on the pulse for 2×</small>`); },
    tick(dt) { const p = Math.floor(S.bt / S.bpm); S.bt += dt; if (Math.floor(S.bt / S.bpm) !== p) retrigger($('stage'), 'beat'); },
    prewin() { const ph = S.bt % S.bpm, on = ph < .13 || ph > S.bpm - .13; S.ptsX = on ? 2 : 1; if (on) floatTxt('ON BEAT ×2', 'good'); }
  },
  buddy: {
    start() { this.show(); },
    show() { mbar(`<span class="mtag">BUDDY</span><small>${S.shield ? 'Your buddy has your back' : `Shield in ${5 - (S.streak % 5)} wins`}</small>`); },
    win() { if (S.streak % 5 === 0 && !S.shield) { S.shield = 1; floatTxt('BUDDY SHIELD!', 'good'); SFX.heart(); } this.show(); },
    fail() { this.show(); }
  }
};

/* engine hook */
function mech(ev, a, b) {
  if (!S || !S.mechs) return;
  for (const k of [...S.mechs]) { const m = MECH[k]; if (m && m[ev]) { MECH_CUR = k; try { m[ev].call(m, a, b); } catch (e) { console.warn('mech', k, ev, e); } } }
}

/* a mechanic can turn a win into a mistake (e.g. answered too fast) */
function mechVeto() { if (!S || !S.mechs) return null; for (const k of S.mechs) { const m = MECH[k]; if (m && m.veto) { MECH_CUR = k; const r = m.veto(); if (r) return r; } } return null; }
/* add or drop a mechanic mid-run (Impossible tiers) */
function mechAdd(k) { if (!S || S.mechs.includes(k) || !MECH[k]) return; S.mechs.push(k); const m = MECH[k]; MECH_CUR = k; $('mechbar').classList.add('on'); try { m.start && m.start.call(m); m.setup && m.setup.call(m); } catch (e) { console.warn(e); } }
function mechDrop(k) { if (!S) return; const i = S.mechs.indexOf(k); if (i < 0) return; const m = MECH[k]; MECH_CUR = k; try { m.end && m.end.call(m); } catch (e) { } S.mechs.splice(i, 1); const sl = $('mechbar').querySelector(`[data-m="${k}"]`); if (sl) sl.remove(); }

/* ---------- event icons for cards ---------- */
const EV_ICONS = {
  shuffle: '<path d="M14 30H32L62 70H86M14 70H32L62 30H86" stroke="#fff" stroke-width="9" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="M76 20L88 30L76 40M76 60L88 70L76 80" stroke="#fff" stroke-width="8" fill="none" stroke-linecap="round" stroke-linejoin="round"/>',
  bulb: '<path d="M50 12C30 12 20 28 22 42C24 56 36 60 36 72H64C64 60 76 56 78 42C80 28 70 12 50 12Z" fill="#fff"/><rect x="36" y="76" width="28" height="8" rx="4" fill="#fff"/><path d="M40 90H60" stroke="#fff" stroke-width="7" stroke-linecap="round"/><path d="M14 14L86 86" stroke="#2a0f6b" stroke-width="8" stroke-linecap="round"/>',
  flip: '<path d="M50 14V86" stroke="#fff" stroke-width="5" stroke-dasharray="6 6"/><path d="M40 22L12 78H40Z" fill="#fff"/><path d="M60 22L88 78H60Z" fill="none" stroke="#fff" stroke-width="6" stroke-linejoin="round"/>',
  shrink: '<rect x="14" y="14" width="72" height="72" rx="12" fill="none" stroke="#fff" stroke-width="6" stroke-dasharray="10 8"/><rect x="34" y="34" width="32" height="32" rx="8" fill="#fff"/>',
  bomb: BOMB,
  heart: '<path d="M50 86L16 52C2 38 12 14 32 16C42 17 48 24 50 30C52 24 58 17 68 16C88 14 98 38 84 52Z" fill="#fff"/><path d="M50 30L44 46L56 54L48 70" stroke="#743ae8" stroke-width="5" fill="none" stroke-linecap="round" stroke-linejoin="round"/>',
  clock: '<circle cx="50" cy="54" r="34" fill="#fff"/><rect x="42" y="8" width="16" height="10" rx="3" fill="#fff"/><path d="M50 54V32M50 54L64 64" stroke="#743ae8" stroke-width="7" stroke-linecap="round"/>',
  slot: '<rect x="10" y="22" width="80" height="56" rx="12" fill="#fff"/><rect x="18" y="32" width="18" height="36" rx="4" fill="#743ae8"/><rect x="41" y="32" width="18" height="36" rx="4" fill="#743ae8"/><rect x="64" y="32" width="18" height="36" rx="4" fill="#743ae8"/><text x="27" y="57" font-family="Anton,sans-serif" font-size="20" fill="#fff" text-anchor="middle">7</text><text x="50" y="57" font-family="Anton,sans-serif" font-size="20" fill="#fff" text-anchor="middle">7</text><text x="73" y="57" font-family="Anton,sans-serif" font-size="20" fill="#fff" text-anchor="middle">7</text>',
  search: '<circle cx="50" cy="50" r="40" fill="#1a0848"/><circle cx="58" cy="42" r="24" fill="#fff"/><circle cx="58" cy="42" r="12" fill="#c3abff"/>',
  mirror: '<path d="M50 10V90" stroke="#fff" stroke-width="5"/><path d="M42 30L14 50L42 70Z" fill="#fff"/><path d="M58 30L86 50L58 70Z" fill="none" stroke="#fff" stroke-width="6" stroke-linejoin="round"/>',
  blind: '<text x="50" y="76" font-family="Anton,sans-serif" font-size="70" fill="#fff" text-anchor="middle">?</text>',
  skull: '<path d="M50 10C28 10 14 26 14 46C14 58 20 66 28 70V84H72V70C80 66 86 58 86 46C86 26 72 10 50 10Z" fill="#fff"/><circle cx="36" cy="46" r="10" fill="#e0243f"/><circle cx="64" cy="46" r="10" fill="#e0243f"/><path d="M44 84V74M56 84V74" stroke="#e0243f" stroke-width="5"/>',
  coin: '<circle cx="50" cy="50" r="36" fill="#fff"/><circle cx="50" cy="50" r="26" fill="none" stroke="#743ae8" stroke-width="5"/><path d="M42 40H58M50 40V64" stroke="#743ae8" stroke-width="7" stroke-linecap="round"/>'
};
const FEST_ICONS = {
  fireworks: '<g stroke="#fff" stroke-width="6" stroke-linecap="round"><path d="M50 50L50 12M50 50L50 88M50 50L12 50M50 50L88 50M50 50L23 23M50 50L77 77M50 50L77 23M50 50L23 77"/></g><circle cx="50" cy="50" r="9" fill="#fff"/>',
  lanterns: '<path d="M50 6V16" stroke="#fff" stroke-width="5"/><ellipse cx="50" cy="50" rx="30" ry="34" fill="#fff"/><path d="M50 16V84M30 26Q22 50 30 74M70 26Q78 50 70 74" stroke="#e0243f" stroke-width="4" fill="none"/><path d="M50 84V96" stroke="#fff" stroke-width="5"/>',
  moon: '<path d="M44 10A40 40 0 1 0 90 56A32 32 0 1 1 44 10Z" fill="#fff"/><polygon points="72,18 75,27 84,27 77,32 80,41 72,36 64,41 67,32 60,27 69,27" fill="#fff"/>',
  powder: '<circle cx="34" cy="38" r="20" fill="#fff"/><circle cx="64" cy="34" r="16" fill="#fff" opacity=".8"/><circle cx="56" cy="66" r="22" fill="#fff" opacity=".9"/><circle cx="26" cy="70" r="10" fill="#fff" opacity=".7"/>',
  diyas: '<path d="M12 60Q50 92 88 60L80 74Q50 98 20 74Z" fill="#fff"/><path d="M50 58Q34 38 50 8Q66 38 50 58Z" fill="#fff"/>',
  bats: '<path d="M50 40C46 30 40 30 38 36C30 28 16 30 8 42C18 40 22 46 22 54C28 48 36 50 40 58C44 52 46 50 50 52C54 50 56 52 60 58C64 50 72 48 78 54C78 46 82 40 92 42C84 30 70 28 62 36C60 30 54 30 50 40Z" fill="#fff"/>',
  snow: '<g stroke="#fff" stroke-width="6" stroke-linecap="round"><path d="M50 10V90M15 30L85 70M85 30L15 70"/><path d="M40 16L50 26L60 16M40 84L50 74L60 84"/></g>',
  hearts: '<path d="M50 86L16 52C2 38 12 14 32 16C42 17 48 24 50 30C52 24 58 17 68 16C88 14 98 38 84 52Z" fill="#fff"/>',
  leaves: '<path d="M20 80Q20 24 82 16Q80 76 20 80Z" fill="#fff"/><path d="M20 80Q44 52 66 32" stroke="#2fcf6c" stroke-width="5" fill="none"/>',
  notes: '<path d="M36 74V24L80 14V64" stroke="#fff" stroke-width="7" fill="none" stroke-linejoin="round"/><ellipse cx="28" cy="76" rx="12" ry="9" fill="#fff"/><ellipse cx="72" cy="66" rx="12" ry="9" fill="#fff"/>',
  stars: '<polygon points="50,8 61,38 92,38 67,57 76,88 50,70 24,88 33,57 8,38 39,38" fill="#fff"/>'
};
function evIcon(e, fest) { const art = fest ? FEST_ICONS[e.theme] : EV_ICONS[e.ic]; return `<span class="evic" style="--acc:${e.acc};--acc2:${e.acc2 || e.acc}">${sv(art || EV_ICONS.bulb)}</span>`; }

/* ---------- festival vibe across the whole app ---------- */
let FEST_ON = undefined;
function applyFestival() {
  const f = activeFestival(), id = f ? f.id : null; if (id === FEST_ON) return; FEST_ON = id;
  const b = document.body; if (f) { b.dataset.fest = id; b.style.setProperty('--facc', f.acc); b.style.setProperty('--facc2', f.acc2 || f.acc); } else { delete b.dataset.fest; }
  window.FX && FX.theme(f ? f.theme : null, f);
}
function festSplash(force) {
  const f = activeFestival(); if (!f) return;
  const key = f._key + '|' + today(); if (!force && SAVE.festSplash === key) return; SAVE.festSplash = key; save();
  const ov = document.createElement('div'); ov.className = 'festsplash'; ov.dataset.f = f.id;
  ov.style.cssText = `--facc:${f.acc};--facc2:${f.acc2 || f.acc}`;
  ov.innerHTML = `<div class="fs-rays"></div><div class="fs-in">
    <div class="fs-tag an">${esc(f.tag || 'FESTIVAL EVENT')}</div>
    <div class="fs-fuse">${fuseSVG('laugh', f.costume)}</div>
    <h1 class="an fs-title">${esc(f.name).replace(/ (\S+)$/, '<br>$1')}</h1>
    <p class="fs-sub">${esc(f.sub)}</p>
    <div class="fs-bubble">“${esc(pickR(f.taunts || ['Let the games begin.']))}”</div>
    <button class="btn pri big fs-go">PLAY THE FESTIVAL</button>
    <button class="fs-later">Later · ends in ${dur(festEndMs(f))}</button></div>`;
  document.body.appendChild(ov);
  requestAnimationFrame(() => ov.classList.add('on'));
  try { SFX.fever(); [0, 1, 2].forEach(i => setTimeout(() => SFX.star(i), 420 + i * 140)); setTimeout(() => SFX.win(), 900); vib([20, 40, 20, 40, 60]); } catch (e) { }
  setTimeout(() => confetti(80), 500);
  const close = () => { ov.classList.remove('on'); setTimeout(() => ov.remove(), 400); };
  ov.querySelector('.fs-go').onclick = () => { close(); go('events'); setTimeout(() => eventSheet(f.id), 250); };
  ov.querySelector('.fs-later').onclick = close;
}

/* hidden dev tool: hold the Events title for 1.2s to preview any festival */
(() => {
  let t = null;
  document.addEventListener('pointerdown', e => { const h = e.target.closest('#s-events .shead h1'); if (!h) return; t = setTimeout(festPicker, 1200); });
  ['pointerup', 'pointercancel', 'pointerleave'].forEach(n => document.addEventListener(n, () => clearTimeout(t)));
})();
function festPicker() {
  const w = sheet(`<h2 class="an ctr">FESTIVAL PREVIEW</h2><p class="muted ctr">Developer tool · see any festival right now</p><div class="fpick">${FESTIVALS.map(f => `<button class="btn alt" data-f="${f.id}" style="--facc:${f.acc}">${esc(f.name)}</button>`).join('')}<button class="btn pri" data-f="">Real calendar</button></div>`);
  w.querySelectorAll('[data-f]').forEach(b => b.onclick = () => { FEST_PREVIEW = b.dataset.f || null; w.close(); applyFestival(); go('home'); if (FEST_PREVIEW) setTimeout(() => festSplash(true), 300); });
}
addEventListener('load', () => setTimeout(() => { applyFestival(); if (!document.querySelector('.ov.lock')) setTimeout(() => festSplash(), 900); }, 300));
