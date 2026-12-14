'use strict';
/* ================= TAP TRAP — 18 MICRO-CHALLENGES =================
   Each challenge: setup(c) builds its DOM inside c.el and returns { word, hint, trap }.
   c = { el, rng, d (difficulty), trapP, win(), fail(why), onSwipe, onTick(t), hold, timeoutWin, setDur(s) }
==================================================================== */
const CATS = {
  arrows: { n: 'Arrows', c: '#9a6df5' }, numbers: { n: 'Numbers', c: '#3b8cf6' }, colours: { n: 'Colours', c: '#ff6bd5' },
  reflex: { n: 'Reflex', c: '#ff3b5c' }, memory: { n: 'Memory', c: '#3ee6ff' }, shapes: { n: 'Shapes', c: '#2fcf6c' }, logic: { n: 'Logic', c: '#743ae8' }
};
const DIRS = ['right', 'down', 'left', 'up'], OPP = { right: 'left', left: 'right', up: 'down', down: 'up' }, ANG = { right: 0, down: 90, left: 180, up: 270 };
const arrowSVG = (dir, cls = '') => `<svg viewBox="0 0 100 100" class="arw ${cls}" style="transform:rotate(${ANG[dir]}deg)"><path d="M12 38H54V16L90 50L54 84V62H12Z" stroke-linejoin="round"/></svg>`;
const pk = (a, r) => a[Math.floor(r() * a.length)];
const shuffle = (a, r) => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const tapOn = (el, fn) => el.addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); fn(e); });
/* every shape is clearly one-handed (chiral): a mirror copy can never pass for a rotated copy */
const SHAPES = {
  bolt: 'M58 4L18 58H46L36 96L84 38H56Z',
  letterF: 'M22 6H84V26H44V42H74V62H44V94H22Z',
  seven: 'M14 8H86V28L52 94H28L62 28H14Z',
  pee: 'M22 6H58A26 26 0 0 1 58 58H44V94H22Z',
  hook: 'M30 6H52V64A14 14 0 0 0 80 64V54H96V64A30 30 0 0 1 36 64V22H30Z'
};
const shapeSVG = (k, fill, flip = false, rot = 0) => `<svg viewBox="0 0 100 100" style="transform:rotate(${rot}deg) scaleX(${flip ? -1 : 1})"><path d="${SHAPES[k]}" fill="${fill}" stroke="#fff" stroke-width="3" stroke-linejoin="round"/></svg>`;
const INK = { RED: '#ff3b5c', BLUE: '#3b8cf6', GREEN: '#2fcf6c', PURPLE: '#9a6df5' };

const MG = {
  /* ---------- ARROWS ---------- */
  swipe: {
    cat: 'arrows', n: 'Swipe It', base: 2.4, setup(c) {
      const dir = pk(DIRS, c.rng), trap = c.rng() < c.trapP, need = trap ? OPP[dir] : dir;
      c.el.innerHTML = `<div class="mg-c"><div class="bigarw ${trap ? 'red' : ''}">${arrowSVG(dir)}</div><p class="mg-sub">swipe anywhere</p></div>`;
      c.onSwipe = d => d === need ? c.win() : c.fail('Wrong way!');
      return { word: trap ? 'OPPOSITE!' : 'SWIPE!', hint: trap ? 'Red arrow: swipe the other way' : 'Swipe the way the arrow points', trap };
    }
  },
  oddarrow: {
    cat: 'arrows', n: 'Odd Arrow', base: 2.6, setup(c) {
      const g = c.d < 2 ? 3 : 4, base = pk(DIRS, c.rng), odd = Math.floor(c.rng() * g * g), oddDir = pk(DIRS.filter(x => x !== base), c.rng), trap = c.d >= 2 && c.rng() < c.trapP;
      c.el.innerHTML = `<div class="mg-grid g${g} ${trap ? 'mgspin' : ''}">${Array.from({ length: g * g }, (_, i) => `<button class="cell">${arrowSVG(i === odd ? oddDir : base)}</button>`).join('')}</div>`;
      c.el.querySelectorAll('.cell').forEach((b, i) => tapOn(b, () => i === odd ? c.win() : c.fail('Not that one!')));
      return { word: 'ODD ONE!', hint: trap ? 'They spin. Find the arrow that points differently' : 'Tap the arrow pointing a different way', trap };
    }
  },
  chain: {
    cat: 'arrows', n: 'Arrow Chain', base: 2.6, setup(c) {
      const len = 3 + Math.min(2, Math.floor(c.d / 2)), seq = Array.from({ length: len }, () => ({ d: pk(DIRS, c.rng), red: c.d >= 1 && c.rng() < c.trapP * .6 }));
      let k = 0; c.dur = 2.4 + len * .5;
      const draw = () => { c.el.innerHTML = `<div class="mg-c"><div class="chain">${seq.map((s, i) => `<span class="ch ${i < k ? 'done' : i === k ? 'now' : ''} ${s.red ? 'red' : ''}">${arrowSVG(s.d)}</span>`).join('')}</div><p class="mg-sub">swipe them in order</p></div>`; };
      draw();
      c.onSwipe = d => { const s = seq[k], need = s.red ? OPP[s.d] : s.d; if (d !== need) return c.fail('Broke the chain!'); k++; if (k >= len) c.win(); else { draw(); SFX.hit(k); } };
      return { word: 'SWIPE ALL!', hint: 'Left to right. Red ones go the opposite way', trap: seq.some(s => s.red) };
    }
  },
  /* ---------- NUMBERS ---------- */
  bigger: {
    cat: 'numbers', n: 'Bigger', base: 2.2, setup(c) {
      const mx = c.d < 2 ? 20 : c.d < 4 ? 99 : 999, gap = c.d < 2 ? 3 + Math.floor(c.rng() * 6) : 1 + Math.floor(c.rng() * 4);
      let a = 1 + Math.floor(c.rng() * (mx - gap)), b = a + gap; if (c.rng() < .5) [a, b] = [b, a];
      const trap = c.rng() < c.trapP, want = trap ? Math.min(a, b) : Math.max(a, b);
      c.el.innerHTML = `<div class="mg-two">${[a, b].map(n => `<button class="numcard an">${n}</button>`).join('')}</div>`;
      c.el.querySelectorAll('.numcard').forEach((el, i) => tapOn(el, () => ([a, b][i] === want ? c.win() : c.fail(trap ? 'It said SMALLER!' : 'That was smaller!'))));
      return { word: trap ? 'SMALLER!' : 'BIGGER!', hint: trap ? 'Tap the smaller number' : 'Tap the bigger number', trap };
    }
  },
  rush: {
    cat: 'numbers', n: '1→9 Rush', base: 2.4, setup(c) {
      const N = 4 + Math.min(5, c.d), cells = shuffle(Array.from({ length: 9 }, (_, i) => i), c.rng).slice(0, N); let next = 1; c.dur = 1.6 + N * .45;
      const at = {}; cells.forEach((cell, i) => at[cell] = i + 1);
      c.el.innerHTML = `<div class="mg-grid g3">${Array.from({ length: 9 }, (_, i) => at[i] ? `<button class="cell num an" data-n="${at[i]}">${at[i]}</button>` : '<span class="cell empty"></span>').join('')}</div>`;
      c.el.querySelectorAll('[data-n]').forEach(b => tapOn(b, () => { if (+b.dataset.n !== next) return c.fail(`Next was ${next}!`); b.classList.add('done'); next++; SFX.hit(next); if (next > N) c.win(); }));
      return { word: `1 → ${N}!`, hint: 'Tap the numbers in order', trap: false };
    }
  },
  math: {
    cat: 'numbers', n: 'Math Snap', base: 2.8, setup(c) {
      const op = c.d >= 3 && c.rng() < .4 ? '×' : c.rng() < .5 ? '+' : '−', R = c.rng;
      let a, b, res;
      if (op === '×') { a = 2 + Math.floor(R() * 8); b = 2 + Math.floor(R() * 8); res = a * b; }
      else { a = 2 + Math.floor(R() * (c.d < 2 ? 15 : 60)); b = 1 + Math.floor(R() * (c.d < 2 ? 10 : 40)); if (op === '−' && b > a) [a, b] = [b, a]; res = op === '+' ? a + b : a - b; }
      const truth = R() < .5, shown = truth ? res : res + pk([-10, -2, -1, 1, 2, 10], R);
      c.el.innerHTML = `<div class="mg-c"><div class="eq an">${a} ${op} ${b} = ${shown}</div><div class="mg-two tf"><button class="tfb ok an">TRUE</button><button class="tfb no an">FALSE</button></div></div>`;
      const [t, f] = c.el.querySelectorAll('.tfb');
      tapOn(t, () => truth ? c.win() : c.fail(`It was ${res}!`)); tapOn(f, () => !truth ? c.win() : c.fail('It was true!'));
      return { word: 'TRUE?', hint: 'Is the sum right?', trap: false };
    }
  },
  not7: {
    cat: 'numbers', n: 'Not 7', base: 3.2, setup(c) {
      const sevens = 2 + (c.d >= 3 ? 1 : 0), nums = shuffle([...Array(sevens).fill(7), ...Array.from({ length: 9 - sevens }, () => pk([1, 2, 3, 4, 5, 6, 8, 9], c.rng))], c.rng);
      const trap = c.d >= 2, cols = ['#9a6df5', '#3b8cf6', '#2fcf6c', '#ff6bd5']; let left = 9 - sevens;
      c.el.innerHTML = `<div class="mg-grid g3">${nums.map(n => `<button class="cell num an" style="${trap ? `color:${pk(cols, c.rng)}` : ''}" data-n="${n}">${n}</button>`).join('')}</div>`;
      c.el.querySelectorAll('[data-n]').forEach(b => tapOn(b, () => { if (b.classList.contains('done')) return; if (b.dataset.n === '7') return c.fail('That was a 7!'); b.classList.add('done'); left--; SFX.hit(9 - left); if (!left) c.win(); }));
      return { word: 'NOT 7!', hint: 'Tap every number except 7', trap };
    }
  },
  count: {
    cat: 'numbers', n: 'Flash Count', base: 2.4, setup(c) {
      const R = c.rng, trap = c.d >= 2 && R() < c.trapP, n = 3 + Math.floor(R() * (3 + Math.min(4, c.d))), other = trap ? 2 + Math.floor(R() * 4) : 0;
      const dots = shuffle([...Array(n).fill('p'), ...Array(other).fill('b')], R), pos = [];
      dots.forEach(() => { let x, y, k = 0; do { x = 12 + R() * 76; y = 12 + R() * 76; k++; } while (k < 40 && pos.some(p => Math.hypot(p[0] - x, p[1] - y) < 13)); pos.push([x, y]); });
      const opts = shuffle([n, n + pk([1, 2], R), Math.max(1, n - pk([1, 2], R))].filter((v, i, a) => a.indexOf(v) === i), R);
      while (opts.length < 3) opts.push(n + 3 + opts.length);
      c.el.innerHTML = `<div class="dots">${dots.map((d, i) => `<i class="dot2 ${d}" style="left:${pos[i][0]}%;top:${pos[i][1]}%"></i>`).join('')}</div><div class="opts hide">${opts.map(o => `<button class="opt an">${o}</button>`).join('')}</div>`;
      c.hold = true;
      c.onTick = t => { if (c.hold && t > .9 + Math.max(0, .3 - c.d * .05)) { c.hold = false; c.el.querySelector('.dots').classList.add('gone'); c.el.querySelector('.opts').classList.remove('hide'); } };
      c.el.querySelectorAll('.opt').forEach(b => tapOn(b, () => { if (c.hold) return; +b.textContent === n ? c.win() : c.fail(`It was ${n}!`); }));
      return { word: trap ? 'COUNT PURPLE!' : 'HOW MANY?', hint: trap ? 'Only the purple dots count' : 'Count the dots before they vanish', trap };
    }
  },
  /* ---------- COLOURS ---------- */
  colorlie: {
    cat: 'colours', n: 'Colour Lie', base: 2.4, setup(c) {
      const names = Object.keys(INK), word = pk(names, c.rng), ink = pk(names.filter(x => x !== word), c.rng), trap = c.d >= 1 && c.rng() < c.trapP, want = trap ? word : ink;
      c.el.innerHTML = `<div class="mg-c"><div class="lie an" style="color:${INK[ink]}">${word}</div><div class="swatches">${shuffle(names.slice(), c.rng).map(k => `<button class="sw" data-k="${k}" style="background:${INK[k]}" aria-label="${k}"></button>`).join('')}</div></div>`;
      c.el.querySelectorAll('.sw').forEach(b => tapOn(b, () => b.dataset.k === want ? c.win() : c.fail(trap ? 'It asked for the WORD!' : 'That was the word, not the ink!')));
      return { word: trap ? 'THE WORD!' : 'INK COLOUR!', hint: trap ? 'Tap the colour the word says' : 'Tap the colour of the ink, not the word', trap };
    }
  },
  oddshade: {
    cat: 'colours', n: 'Odd Shade', base: 2.6, setup(c) {
      const g = c.d < 1 ? 3 : c.d < 3 ? 4 : 5, h = pk([265, 215, 330, 150, 190], c.rng), l = 52 + Math.floor(c.rng() * 8), dl = Math.max(4, 16 - c.d * 2.2), odd = Math.floor(c.rng() * g * g);
      c.el.innerHTML = `<div class="mg-grid g${g} shade">${Array.from({ length: g * g }, (_, i) => `<button class="cell sq" style="background:hsl(${h},80%,${i === odd ? l + dl : l}%)"></button>`).join('')}</div>`;
      c.el.querySelectorAll('.cell').forEach((b, i) => tapOn(b, () => i === odd ? c.win() : c.fail('Look closer!')));
      return { word: 'ODD SHADE!', hint: 'One square is a tiny bit lighter', trap: false };
    }
  },
  /* ---------- REFLEX ---------- */
  wait: {
    cat: 'reflex', n: 'Wait For It', base: 1, setup(c) {
      const delay = .8 + c.rng() * 1.8; let go = false; c.hold = true;
      c.el.innerHTML = `<div class="mg-c wait"><div class="wfuse">${fuseSVG('grin')}</div><div class="wgo an">WAIT…</div></div>`;
      c.onTick = t => { if (!go && t >= delay) { go = true; c.hold = false; c.setDur(Math.max(.5, .95 - c.d * .06)); const w = c.el.querySelector('.wait'); w.classList.add('boom'); w.querySelector('.wgo').textContent = 'TAP!'; w.querySelector('.wfuse').innerHTML = fuseSVG('shock'); SFX.boss(); } };
      tapOn(c.el, () => go ? c.win() : c.fail('Too early!'));
      return { word: 'WAIT…', hint: 'Tap the moment FUSE blows. Not before!', trap: true };
    }
  },
  gemgrab: {
    cat: 'reflex', n: 'Gem Grab', base: 4, setup(c) {
      const need = 3 + Math.min(3, Math.floor(c.d / 2)); let got = 0, nextT = 0, bStreak = 0, spawned = 0; const slots = Array(9).fill(null); c.dur = 2.2 + need * .85;
      c.el.innerHTML = `<div class="mg-grid g3 sockets">${Array.from({ length: 9 }, () => '<button class="cell sk"></button>').join('')}</div><div class="need an">0/${need}</div>`;
      const cells = [...c.el.querySelectorAll('.cell')];
      cells.forEach((b, i) => tapOn(b, () => { const s = slots[i]; if (!s) return; slots[i] = null; b.innerHTML = ''; if (s.bomb) return c.fail('Bomb!'); got++; SFX.hit(got); c.el.querySelector('.need').textContent = `${got}/${need}`; if (got >= need) c.win(); }));
      c.onTick = t => {
        slots.forEach((s, i) => { if (s && t > s.until) { slots[i] = null; cells[i].innerHTML = ''; } });
        if (t >= nextT) { const free = slots.map((s, i) => s ? -1 : i).filter(i => i >= 0); if (free.length) { const i = pk(free, c.rng), gemOn = slots.some(x => x && !x.bomb); let bomb = c.rng() < .34; if (bStreak >= 2 || !gemOn || spawned < 2) bomb = false; spawned++; bStreak = bomb ? bStreak + 1 : 0; slots[i] = { bomb, until: t + (bomb ? Math.max(.6, 1 - c.d * .05) : Math.max(.85, 1.2 - c.d * .05)) }; cells[i].innerHTML = `<div class="ti in">${sv(SHADOW + (bomb ? BOMB : gemArt(pk(['circle', 'square', 'diamond'], c.rng), pk(['purple', 'blue', 'green'], c.rng))))}</div>`; } nextT = t + Math.max(.2, .36 - c.d * .02); }
      };
      return { word: 'GRAB GEMS!', hint: `Tap ${need} gems. Never a bomb`, trap: true };
    }
  },
  handsoff: {
    cat: 'reflex', n: 'Hands Off', base: 2.4, setup(c) {
      /* the board does everything it can to make you tap: real-looking gems, fake buttons, fake wins, FUSE daring you.
         Harder levels mix two temptations and run longer. Touch anything = fail. */
      c.timeoutWin = true; c.dur = 2.4 + Math.min(1.2, c.d * .2);
      const R = c.rng, rp = a => a[Math.floor(R() * a.length)];
      const V = {
        gems: () => `<div class="ho-gems">${Array.from({ length: 6 + Math.min(4, c.d) }, () => `<span class="ho-gem" style="left:${6 + R() * 78}%;top:${6 + R() * 74}%;--dx:${(R() - .5) * 60}px;--dy:${(R() - .5) * 60}px;animation-delay:${-R() * 1.4}s">${sv(gemArt(rp(['circle', 'diamond', 'heart', 'star']), rp(['purple', 'blue', 'green'])))}<b class="an">+50</b></span>`).join('')}</div>`,
        button: () => `<div class="ho-btnwrap"><button class="ho-btn an" tabindex="-1"><span class="ho-cd">3</span></button><small>Tap when it says NOW</small></div>`,
        chest: () => `<div class="ho-chest"><div class="ho-shake">${typeof chestArt === 'function' ? chestArt(rp(['gold', 'epic'])) : ICO.chest}</div><span class="ho-pill an">FREE CHEST · TAP TO OPEN</span></div>`,
        fakewin: () => `<div class="ho-fake"><div class="vsoft ho-pillwin"><i>✓</i><b class="an">GREAT</b><span class="an">+160</span></div><button class="ho-next an" tabindex="-1">NEXT ▶</button></div>`,
        fuse: () => `<div class="ho-fuse">${fuseSVG('grin')}<div class="ho-bub"><span>${rp(['Tap me. I dare you.', 'Just one little tap…', 'Go on. Nobody is watching.', 'Free gems if you tap!'])}</span></div></div>`,
        lures: corner => { const slots = corner ? shuffle([[4, 4], [58, 4], [4, 82], [58, 82]], R) : shuffle([[8, 10], [52, 14], [14, 40], [56, 44], [10, 70], [54, 74]], R); return `<div class="lures">${slots.slice(0, corner ? 4 : 3 + Math.min(3, c.d)).map(([x, y]) => `<span class="lure an" style="left:${x + R() * (corner ? 2 : 8)}%;top:${y + R() * (corner ? 2 : 6)}%;animation-delay:${-R() * 2}s">${rp(['TAP ME!', 'FREE GEMS', '+500', 'PRESS!', 'BONUS!', 'x2 COINS'])}</span>`).join('')}</div>`; },
        coins: () => `<div class="ho-rain">${Array.from({ length: 9 }, () => `<span style="left:${4 + R() * 88}%;animation-duration:${1.1 + R() * .9}s;animation-delay:${-R() * 2}s">${ICO.coin}</span>`).join('')}<div class="ho-pill an ho-top">CATCH THE COINS!</div></div>`
      };
      /* one temptation early; from difficulty 3 a centre piece (button / chest / fake win / FUSE) plus a moving layer (gems / coins / lures) */
      const CENTRE = ['button', 'chest', 'fakewin', 'fuse'], LAYER = ['gems', 'coins', 'lures'];
      const html = c.d < 1 ? V[rp(['lures', 'gems', 'fuse'])]() : c.d < 3 ? V[rp(CENTRE.concat(LAYER))]() : V[rp(LAYER)](true) + V[rp(CENTRE)]();
      c.el.innerHTML = `<div class="ho-board">${html}</div>`;
      /* the fake countdown and the fake win appear mid-round, right when the player relaxes */
      const cd = c.el.querySelector('.ho-cd'), fk = c.el.querySelector('.ho-fake');
      c.onTick = t => {
        if (cd) { const p = Math.floor(t / (c.dur / 4)), lbl = ['3', '2', '1', 'NOW!'][Math.min(3, p)]; if (cd.textContent !== lbl) { cd.textContent = lbl; cd.parentNode.classList.toggle('now', lbl === 'NOW!'); } }
        if (fk && t > c.dur * .45 && !fk.classList.contains('on')) fk.classList.add('on');
      };
      tapOn(c.el, () => c.fail(rp(['You touched it!', 'Gotcha! It was bait.', 'FUSE fooled you!'])));
      return { word: 'HANDS OFF!', hint: "Don't touch ANYTHING until the timer ends", trap: true };
    }
  },
  /* ---------- MEMORY ---------- */
  cups: {
    cat: 'memory', n: 'Cup Shuffle', base: 2.2, setup(c) {
      const n = c.d >= 4 ? 4 : 3, swaps = Math.min(8, 3 + c.d), step = Math.max(.24, .42 - c.d * .03); let gem = Math.floor(c.rng() * n), order = Array.from({ length: n }, (_, i) => i), done = 0;
      const xs = i => (100 / n) * (i + .5);
      c.el.innerHTML = `<div class="cups">${order.map(i => `<button class="cup" data-i="${i}" style="left:${xs(i)}%">${i === gem ? `<span class="under">${sv(gemArt('circle', 'purple'))}</span>` : ''}<span class="cupb"></span></button>`).join('')}</div>`;
      const cups = [...c.el.querySelectorAll('.cup')]; c.hold = true; cups.forEach(cp => cp.classList.add('up'));
      const plan = []; for (let k = 0; k < swaps; k++) { const a = Math.floor(c.rng() * n); let b = Math.floor(c.rng() * (n - 1)); if (b >= a) b++; plan.push([a, b]); }
      c.onTick = t => {
        if (t > .7 && cups[0].classList.contains('up')) cups.forEach(cp => cp.classList.remove('up'));
        if (t > 1) { const due = Math.min(swaps, Math.floor((t - 1) / step) + 1); while (done < due) { const [a, b] = plan[done]; const ia = order.indexOf(a), ib = order.indexOf(b); [order[ia], order[ib]] = [order[ib], order[ia]]; done++; } cups.forEach((cp, ci) => cp.style.left = xs(order.indexOf(ci)) + '%'); }
        if (done >= swaps && c.hold && t > 1 + swaps * step + .2) c.hold = false;
      };
      cups.forEach((cp, ci) => tapOn(cp, () => { if (c.hold) return; cp.classList.add('up'); ci === gem ? c.win() : c.fail('Wrong cup!'); }));
      return { word: 'FIND THE GEM!', hint: 'Follow the cup with the gem', trap: false };
    }
  },
  flash: {
    cat: 'memory', n: 'Flash Order', base: 2.6, setup(c) {
      const len = 3 + Math.min(3, Math.floor(c.d / 2)), seq = []; while (seq.length < len) { const v = Math.floor(c.rng() * 9); if (seq[seq.length - 1] !== v) seq.push(v); }
      const trap = c.d >= 3 && c.rng() < c.trapP, want = trap ? seq.slice().reverse() : seq; let k = 0, shown = -1; const step = Math.max(.32, .5 - c.d * .03);
      c.el.innerHTML = `<div class="mg-grid g3 pads">${Array.from({ length: 9 }, () => '<button class="cell pad"></button>').join('')}</div>`;
      const pads = [...c.el.querySelectorAll('.pad')]; c.hold = true; c.dur = 1.4 + len * .55;
      c.onTick = t => { const i = Math.floor((t - .3) / step); if (c.hold && t > .3 && i !== shown) { shown = i; pads.forEach(p => p.classList.remove('lit')); if (i < len) { pads[seq[i]].classList.add('lit'); SFX.hit(i * 3); } else { c.hold = false; c.el.querySelector('.pads').classList.add('go'); } } };
      pads.forEach((p, i) => tapOn(p, () => { if (c.hold) return; if (i !== want[k]) return c.fail('Wrong order!'); retrigger(p, 'tap'); k++; SFX.hit(k); if (k >= len) c.win(); }));
      return { word: trap ? 'REVERSE IT!' : 'REPEAT!', hint: trap ? 'Tap the flashes in reverse order' : 'Watch, then tap the same order', trap };
    }
  },
  /* ---------- SHAPES ---------- */
  shadow: {
    cat: 'shapes', n: 'Shadow Match', base: 2.4, setup(c) {
      const keys = Object.keys(SHAPES), k = pk(keys, c.rng), other = pk(keys.filter(x => x !== k), c.rng), rot = c.d >= 2 ? pk([0, 90, 180, 270], c.rng) : 0;
      const opts = shuffle([{ s: k, f: false, ok: 1 }, { s: k, f: true }, { s: other, f: false }], c.rng);
      c.el.innerHTML = `<div class="mg-c"><div class="shadowbox">${shapeSVG(k, '#1d0a52', false, rot)}</div><div class="opts3">${opts.map(o => `<button class="sopt">${shapeSVG(o.s, '#9a6df5', o.f, rot)}</button>`).join('')}</div></div>`;
      c.el.querySelectorAll('.sopt').forEach((b, i) => tapOn(b, () => opts[i].ok ? c.win() : c.fail(opts[i].s === k ? 'That one is mirrored!' : 'Different shape!')));
      return { word: 'MATCH!', hint: 'Tap the shape that fits the shadow. Watch for mirrors', trap: true };
    }
  },
  mirror: {
    cat: 'shapes', n: 'Same or Mirror', base: 2.6, setup(c) {
      const k = pk(Object.keys(SHAPES), c.rng), flip = c.rng() < .5, rot = pk([90, 180, 270, 45, 135], c.rng);
      c.el.innerHTML = `<div class="mg-c"><div class="mirpair"><div>${shapeSVG(k, '#9a6df5')}</div><div>${shapeSVG(k, '#743ae8', flip, rot)}</div></div><div class="mg-two tf"><button class="tfb ok an">SAME</button><button class="tfb no an">MIRROR</button></div></div>`;
      const [s, m] = c.el.querySelectorAll('.tfb');
      tapOn(s, () => !flip ? c.win() : c.fail('It was mirrored!')); tapOn(m, () => flip ? c.win() : c.fail('It was the same!'));
      return { word: 'SAME?', hint: 'Turned around, or mirrored?', trap: false };
    }
  },
  /* ---------- LOGIC ---------- */
  path: {
    cat: 'logic', n: 'Bomb Path', base: 3.6, setup(c) {
      const g = c.d < 2 ? 3 : 4, R = c.rng; let x = 0, y = g - 1; const path = new Set([`${x},${y}`]);
      while (x < g - 1 || y > 0) { if (x < g - 1 && (y === 0 || R() < .5)) x++; else y--; path.add(`${x},${y}`); }
      const bombs = new Set(); for (let yy = 0; yy < g; yy++) for (let xx = 0; xx < g; xx++) { const key = `${xx},${yy}`; if (!path.has(key) && R() < .7) bombs.add(key); }
      let px = 0, py = g - 1; c.dur = 2.6 + g * .6;
      const draw = () => { c.el.innerHTML = `<div class="mg-grid g${g} pathg">${Array.from({ length: g * g }, (_, i) => { const xx = i % g, yy = Math.floor(i / g), key = `${xx},${yy}`; return `<span class="cell pc">${xx === px && yy === py ? sv(gemArt('circle', 'purple')) : bombs.has(key) ? sv(BOMB) : xx === g - 1 && yy === 0 ? '<b class="goal an">GOAL</b>' : ''}</span>`; }).join('')}</div><p class="mg-sub">swipe to move</p>`; };
      draw();
      c.onSwipe = d => { const nx = px + (d === 'right' ? 1 : d === 'left' ? -1 : 0), ny = py + (d === 'down' ? 1 : d === 'up' ? -1 : 0); if (nx < 0 || ny < 0 || nx >= g || ny >= g) return; if (bombs.has(`${nx},${ny}`)) return c.fail('Boom!'); px = nx; py = ny; draw(); SFX.hit(px + py); if (px === g - 1 && py === 0) c.win(); };
      return { word: 'GUIDE IT!', hint: 'Swipe the gem to the goal. Avoid bombs', trap: true };
    }
  }
};
/** level at which each challenge first appears in the campaign */
const MG_UNLOCK = { swipe: 1, gemgrab: 1, bigger: 2, wait: 4, oddarrow: 6, handsoff: 8, chain: 12, oddshade: 16, cups: 22, count: 28, math: 52, rush: 55, not7: 58, colorlie: 62, flash: 70, shadow: 103, mirror: 106, path: 110 };
const MG_ALL = Object.keys(MG);
