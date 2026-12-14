'use strict';
/* ================= TAP TRAP — PRO AUDIO ENGINE =================
   Everything is synthesised live with Web Audio (no files, tiny app size):
   master chain = SFX bus + music bus -> glue compressor -> limiter -> out, with a shared reverb send.
   Music is a lookahead step-sequencer with 5 moods: menu, play, fever, boss, result. */

const AU = { ac: null, master: null, sfx: null, music: null, verb: null, comp: null, mfilt: null, noise: null, started: false };

function audio() {
  if (!AU.ac) {
    try {
      const ac = AU.ac = new (window.AudioContext || window.webkitAudioContext)({ latencyHint: 'interactive' });
      const comp = AU.comp = ac.createDynamicsCompressor(); comp.threshold.value = -16; comp.knee.value = 10; comp.ratio.value = 4; comp.attack.value = .004; comp.release.value = .18;
      const lim = ac.createDynamicsCompressor(); lim.threshold.value = -2; lim.knee.value = 0; lim.ratio.value = 20; lim.attack.value = .001; lim.release.value = .08;
      AU.master = ac.createGain(); AU.master.gain.value = .9;
      comp.connect(lim).connect(AU.master).connect(ac.destination);
      AU.sfx = ac.createGain(); AU.sfx.gain.value = .85; AU.sfx.connect(comp);
      AU.mfilt = ac.createBiquadFilter(); AU.mfilt.type = 'lowpass'; AU.mfilt.frequency.value = 2600; AU.mfilt.Q.value = .5;
      // soften the chiptune: tame the buzzy top end, add a little warmth underneath
      const warm = ac.createBiquadFilter(); warm.type = 'lowshelf'; warm.frequency.value = 220; warm.gain.value = 3;
      AU.music = ac.createGain(); AU.music.gain.value = 0; AU.music.connect(AU.mfilt).connect(warm).connect(AU.master); // music skips the compressor so it stays soft and steady
      // reverb: generated stereo impulse (soft hall)
      const len = ac.sampleRate * 1.9, ir = ac.createBuffer(2, len, ac.sampleRate);
      for (let ch = 0; ch < 2; ch++) { const d = ir.getChannelData(ch); for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3.2); }
      AU.verb = ac.createConvolver(); AU.verb.buffer = ir; const vg = ac.createGain(); vg.gain.value = .32; AU.verb.connect(vg).connect(comp);
      // white noise buffer for drums, whooshes and explosions
      const nb = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate), nd = nb.getChannelData(0); for (let i = 0; i < nd.length; i++) nd[i] = Math.random() * 2 - 1; AU.noise = nb;
    } catch (e) { AU.ac = null; }
  }
  if (AU.ac && AU.ac.state === 'suspended') AU.ac.resume().catch(() => { });
  if (AU.ac && !AU.started) { AU.started = true; SND.load(); MUSIC.start(); }
}
document.addEventListener('visibilitychange', () => { if (!AU.ac) return; const tr = typeof MUSIC !== 'undefined' && MUSIC.track; if (document.hidden) { AU.ac.suspend().catch(() => { }); tr && tr.el.pause(); } else { AU.ac.resume().catch(() => { }); tr && SAVE.set.music && tr.el.play().catch(() => { }); } });

/* ---------- voices ---------- */
const now = () => AU.ac.currentTime;
const mtof = m => 440 * Math.pow(2, (m - 69) / 12);
// one oscillator voice with ADSR, optional pitch slide, filter, pan and reverb send
function voice(o) {
  const ac = AU.ac, t = o.t ?? now(), dur = o.d ?? .2, out = o.bus || AU.sfx;
  const g = ac.createGain(), peak = o.v ?? .2, a = o.a ?? .004, r = o.r ?? dur;
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(peak, t + a); g.gain.setTargetAtTime(o.s != null ? peak * o.s : 0.0001, t + a, (o.dec ?? r) / 4);
  if (o.s != null) g.gain.setTargetAtTime(0.0001, t + dur, r / 5);
  let node = g;
  if (o.drive) { const ws = ac.createWaveShaper(), k = o.drive, n = 1024, c = new Float32Array(n); for (let i = 0; i < n; i++) { const x = i / (n - 1) * 2 - 1; c[i] = (1 + k) * x / (1 + k * Math.abs(x)); } ws.curve = c; g.connect(ws); node = ws; }
  if (o.f) { const f = ac.createBiquadFilter(); f.type = o.ft || 'lowpass'; f.frequency.setValueAtTime(o.f, t); if (o.fUp) { f.frequency.exponentialRampToValueAtTime(o.fUp, t + (o.fUpT || .08)); } if (o.fTo) f.frequency.exponentialRampToValueAtTime(o.fTo, t + (o.fT || dur)); f.Q.value = o.q ?? 1; node.connect(f); node = f; }
  if (o.pan && ac.createStereoPanner) { const p = ac.createStereoPanner(); p.pan.value = o.pan; node.connect(p); node = p; }
  node.connect(out); if (o.verb) { const s = ac.createGain(); s.gain.value = o.verb; node.connect(s).connect(AU.verb); }
  const freqs = [].concat(o.freq), oscs = [];
  freqs.forEach((fq, i) => {
    (o.uni ? [-o.uni, o.uni] : [0]).forEach(dt => {
      const osc = ac.createOscillator(); osc.type = o.type || 'sine'; osc.frequency.setValueAtTime(fq, t); osc.detune.value = dt;
      if (o.to) osc.frequency.exponentialRampToValueAtTime(Math.max(20, fq * o.to), t + (o.toT || dur));
      const og = ac.createGain(); og.gain.value = 1 / Math.sqrt(freqs.length * (o.uni ? 2 : 1)); osc.connect(og).connect(g);
      osc.start(t); osc.stop(t + dur + r + .05); oscs.push(osc);
    });
  });
  return { g, oscs };
}
// FM bell: crystalline UI / coin / chime sounds
function bell(freq, t, v = .14, d = .6, ratio = 3.5, idx = 2.2, verb = .35, bus) {
  const ac = AU.ac, car = ac.createOscillator(), mod = ac.createOscillator(), mg = ac.createGain(), g = ac.createGain();
  car.frequency.value = freq; mod.frequency.value = freq * ratio; mg.gain.setValueAtTime(freq * idx, t); mg.gain.exponentialRampToValueAtTime(freq * .05, t + d);
  mod.connect(mg).connect(car.frequency); car.connect(g);
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + .003); g.gain.exponentialRampToValueAtTime(.0001, t + d);
  g.connect(bus || AU.sfx); if (verb) { const s = ac.createGain(); s.gain.value = verb; g.connect(s).connect(AU.verb); }
  car.start(t); mod.start(t); car.stop(t + d + .05); mod.stop(t + d + .05);
}
// filtered noise burst: hats, snares, whooshes, explosions
function noise(o) {
  const ac = AU.ac, t = o.t ?? now(), d = o.d ?? .1, src = ac.createBufferSource(); src.buffer = AU.noise; src.loop = true;
  const f = ac.createBiquadFilter(); f.type = o.ft || 'highpass'; f.frequency.setValueAtTime(o.f || 6000, t); if (o.fTo) f.frequency.exponentialRampToValueAtTime(o.fTo, t + d); f.Q.value = o.q ?? .8;
  const g = ac.createGain(), v = o.v ?? .1; g.gain.setValueAtTime(o.a ? 0 : v, t); if (o.a) g.gain.linearRampToValueAtTime(v, t + o.a); g.gain.exponentialRampToValueAtTime(.0001, t + d);
  src.connect(f).connect(g).connect(o.bus || AU.sfx); if (o.verb) { const s = ac.createGain(); s.gain.value = o.verb; g.connect(s).connect(AU.verb); }
  src.start(t, Math.random() * 1.5); src.stop(t + d + .05);
}
function kick(t, v = .9, bus) { voice({ t, freq: 150, to: .28, toT: .12, type: 'sine', v, a: .001, d: .32, r: .3, bus }); noise({ t, f: 3000, ft: 'bandpass', d: .02, v: v * .25, bus }); }
function snare(t, v = .35, bus) { noise({ t, f: 1800, ft: 'bandpass', q: .6, d: .18, v, bus, verb: .2 }); voice({ t, freq: 220, to: .6, type: 'triangle', v: v * .6, d: .09, bus }); }
function clap(t, v = .3, bus) { [0, .011, .022].forEach(k => noise({ t: t + k, f: 1400, ft: 'bandpass', q: 1.2, d: .12, v, bus, verb: .25 })); }
function hat(t, v = .08, open = false, bus) { noise({ t, f: 8000, d: open ? .22 : .04, v, bus }); }


/* ---------- recorded sound bank (CC0, see audio/CREDITS.txt) with synth fallback ---------- */
const SND = {
  buf: {}, loading: false,
  // loudness trims (dB) so every sample sits at the same level
  trim: { boom: 1.5, boss: -1, coins: 0, correct: 2.5, fanfare: 3, fever: -4.5, go: -.3, heart: -2.8, over: 4.9, pause_in: 1.7, pause_out: 7.5, pickup: 4.3, shuffle: 14, star: 3.3, tick: -3, tick2: -1.4, timeout: .8, trap: -1.2, ui_click: -1.5, ui_move: 4.7, wrong: -1.7,
    vo_1: 2.4, vo_2: 2.3, vo_3: 3.5, vo_begin: 2.3, vo_combo: 2.1, vo_final_round: 2.7, vo_flawless_victory: 3.1, vo_game_over: 3.2, vo_you_win: 2.6, vo_time: 2.5,
    mus_menu: -3.7, mus_play1: -4.6, mus_play2: -4.6, mus_boss: -4.1, mus_result: -.8 },
  sfx: ['ui_click', 'ui_move', 'correct', 'star', 'coins', 'pickup', 'wrong', 'timeout', 'over', 'boom', 'tick', 'tick2', 'go', 'fever', 'heart', 'fanfare', 'pause_in', 'pause_out', 'trap', 'boss', 'shuffle', 'vo_1', 'vo_2', 'vo_3', 'vo_begin', 'vo_combo', 'vo_you_win', 'vo_game_over', 'vo_final_round', 'vo_flawless_victory', 'vo_time'],
  music: [],
  async get(n) { try { const r = await fetch(`audio/${n}.ogg`); if (!r.ok) return; const a = await r.arrayBuffer(); this.buf[n] = await new Promise((ok, no) => AU.ac.decodeAudioData(a, ok, no)); if (n.startsWith('mus_')) MUSIC.apply(); } catch (e) { } },
  load() { if (this.loading || !AU.ac) return; this.loading = true; (async () => { for (const n of this.sfx) await this.get(n); })(); MUSIC.apply(); }
};
function sample(name, o = {}) {
  const b = SND.buf[name]; if (!b || !AU.ac) return false;
  const src = AU.ac.createBufferSource(), g = AU.ac.createGain(); src.buffer = b; src.playbackRate.value = o.rate || 1;
  g.gain.value = (o.vol ?? 1) * Math.pow(10, (SND.trim[name] || 0) / 20) * .9;
  src.connect(g).connect(o.bus || AU.sfx); if (o.verb) { const s = AU.ac.createGain(); s.gain.value = o.verb; g.connect(s).connect(AU.verb); }
  src.start(o.t ?? now()); return true;
}
const semis = n => Math.pow(2, n / 12);
const STEP = [0, 2, 4, 5, 7, 9, 11, 12, 14, 16, 17, 19];

/* ---------- sound effects ---------- */
const SCALE = [0, 2, 4, 7, 9, 12, 14, 16, 19, 21, 24, 26, 28, 31, 33, 36]; // major pentatonic: always pleasant as combos climb
const PACKS = {
  arcade: (f, t) => { voice({ t, freq: f, type: 'triangle', v: .3, d: .18, uni: 6, verb: .18 }); voice({ t, freq: f * 2, type: 'sine', v: .1, d: .1 }); },
  bubble: (f, t) => { voice({ t, freq: f * .8, to: 1.7, toT: .07, type: 'sine', v: .24, d: .12, verb: .2 }); },
  retro: (f, t) => { voice({ t, freq: f, type: 'square', v: .08, d: .1, f: 3500 }); voice({ t: t + .05, freq: f * 1.5, type: 'square', v: .06, d: .08, f: 3500 }); },
  drums: (f, t) => { voice({ t, freq: f * .5, to: .5, type: 'sine', v: .35, d: .16 }); noise({ t, f: 2500, ft: 'bandpass', d: .05, v: .12 }); }
};
const on = () => SAVE.set.sound && AU.ac;
const SFX = {
  click() { if (!on()) return; const t = now(); voice({ t, freq: 1500, to: .6, toT: .05, type: 'sine', v: .3, d: .07, a: .002 }); voice({ t, freq: 3000, type: 'sine', v: .06, d: .03 }); noise({ t, f: 4000, ft: 'bandpass', q: 2, d: .02, v: .08 }); },
  hit(c = 0) { if (!on()) return; (PACKS[SAVE.eq.sound] || PACKS.arcade)(mtof(72 + SCALE[Math.min(c, SCALE.length - 1)]), now()); },
  // correct answer: bright two-note chime that climbs with the streak
  win() {
    if (!on()) return; const t = now(), st = (typeof S !== 'undefined' && S && S.streak) || 0, base = 72 + SCALE[Math.min(st, 8)];
    (PACKS[SAVE.eq.sound] || PACKS.arcade)(mtof(base), t);
    bell(mtof(base + 7), t + .07, .16, .55, 3.01, 1.4, .3); bell(mtof(base + 12), t + .14, .11, .7, 3.01, 1, .4);
    noise({ t: t + .05, f: 9000, d: .25, v: .025, a: .02, verb: .3 });
  },
  // wrong answer / timer out: soft low thud + detuned buzz (clear, never shrill)
  bad() { if (!on()) return; const t = now(); voice({ t, freq: [110, 116.5], type: 'sawtooth', v: .16, d: .32, f: 900, fTo: 200, to: .7 }); voice({ t, freq: 70, to: .5, type: 'sine', v: .4, d: .25 }); noise({ t, f: 600, ft: 'lowpass', d: .12, v: .12 }); },
  miss() { if (!on()) return; voice({ freq: 330, to: .6, type: 'triangle', v: .2, d: .14 }); },
  // bomb: real explosion
  boom() {
    if (!on()) return; const t = now();
    noise({ t, f: 5000, ft: 'lowpass', fTo: 120, d: .9, v: .55, q: .5, verb: .35 });
    voice({ t, freq: 95, to: .3, toT: .5, type: 'sine', v: .7, d: .6, a: .001 });
    voice({ t, freq: [60, 63], type: 'sawtooth', v: .12, d: .4, f: 400, fTo: 60 });
    for (let i = 0; i < 6; i++) noise({ t: t + .05 + Math.random() * .35, f: 2500 + Math.random() * 3000, ft: 'bandpass', q: 3, d: .04, v: .08 });
  },
  rule() { if (!on()) return; const t = now(); voice({ t, freq: [523, 554], type: 'square', v: .06, d: .1, f: 2400 }); voice({ t: t + .1, freq: [784, 831], type: 'square', v: .06, d: .14, f: 2400 }); noise({ t, f: 4000, ft: 'bandpass', d: .2, v: .04 }); },
  tick() { if (!on()) return; const t = now(); voice({ t, freq: 1100, to: .8, toT: .03, type: 'sine', v: .4, d: .1, a: .002 }); voice({ t, freq: 2200, type: 'triangle', v: .08, d: .05 }); noise({ t, f: 2500, ft: 'bandpass', q: 3, d: .03, v: .12 }); },
  go() {
    if (!on()) return; const t = now();
    noise({ t, f: 400, ft: 'bandpass', fTo: 6000, d: .35, v: .12, a: .2, q: 1.5 });
    [60, 64, 67, 72].forEach(m => voice({ t: t + .2, freq: mtof(m + 12), type: 'sawtooth', v: .07, d: .35, uni: 9, f: 6000, fTo: 1500, verb: .3 }));
    kick(t + .2, .6);
  },
  heart() { if (!on()) return; const t = now(); [76, 79, 84, 88].forEach((m, i) => bell(mtof(m), t + i * .06, .1, .6, 2, 1.5, .35)); },
  coin() { if (!on()) return; const t = now(); bell(mtof(83), t, .18, .25, 2, 1.2, .15); bell(mtof(88), t + .07, .2, .5, 2, 1.2, .3); },
  star(i = 0) { if (!on()) return; const t = now(), m = [79, 83, 86][i] || 86; bell(mtof(m), t, .16, 1.1, 3.01, 1.8, .45); bell(mtof(m + 12), t, .05, .8, 3.01, 1, .4); noise({ t, f: 9000, d: .5, v: .03, a: .05, verb: .4 }); },
  fever() {
    if (!on()) return; const t = now();
    noise({ t, f: 300, ft: 'bandpass', fTo: 9000, d: .6, v: .14, a: .5, q: 2 });
    [60, 64, 67, 71, 72, 76, 79, 84].forEach((m, i) => voice({ t: t + .1 + i * .045, freq: mtof(m + 12), type: 'sawtooth', v: .06, d: .18, uni: 8, f: 7000, verb: .25 }));
    noise({ t: t + .55, f: 5000, d: 1.2, v: .1, verb: .4 }); kick(t + .55, .8);
  },
  over() {
    if (!on()) return; const t = now();
    [[67, 0], [63, .22], [60, .44], [55, .7]].forEach(([m, k]) => voice({ t: t + k, freq: [mtof(m), mtof(m) * 1.004], type: 'triangle', v: .14, d: .5, f: 2200, verb: .35 }));
    voice({ t: t + .7, freq: mtof(43), type: 'sine', v: .3, d: 1.1 });
  },
  victory() {
    if (!on()) return; const t = now();
    [[72, 0], [76, .1], [79, .2], [84, .32]].forEach(([m, k]) => voice({ t: t + k, freq: mtof(m), type: 'sawtooth', v: .07, d: .28, uni: 8, f: 6000, verb: .3 }));
    [60, 64, 67, 72].forEach(m => voice({ t: t + .45, freq: mtof(m + 12), type: 'sawtooth', v: .05, d: .9, uni: 10, f: 5000, fTo: 1800, verb: .4 }));
    kick(t + .45, .7); noise({ t: t + .45, f: 6000, d: 1.2, v: .08, verb: .4 });
  },
  boss() {
    if (!on()) return; const t = now();
    voice({ t, freq: [mtof(38), mtof(38) * 1.01, mtof(45)], type: 'sawtooth', v: .2, d: .8, f: 1400, fTo: 300, verb: .3 });
    voice({ t, freq: 55, to: .5, type: 'sine', v: .5, d: .9 }); noise({ t, f: 2000, ft: 'lowpass', fTo: 100, d: .8, v: .2 });
  }
};


/* recorded versions first, synth as the fallback */
(() => {
  const syn = Object.assign({}, SFX), st = () => (typeof S !== 'undefined' && S && S.streak) || 0;
  const P = (fn, alt) => function (...a) { if (!on()) return; if (!fn(...a)) alt && alt.apply(SFX, a); };
  Object.assign(SFX, {
    click: P(() => sample('ui_click', { vol: .8 }), syn.click),
    hit: P(c => sample('correct', { rate: semis(STEP[Math.min(c || 0, STEP.length - 1)]) }), syn.hit),
    win: P(() => { const k = st(); const ok = sample('correct', { rate: semis(STEP[Math.min(k, STEP.length - 1)]), verb: .12 }); if (ok && k > 0 && k % 5 === 0) sample('pickup', { t: now() + .08, rate: 1.2, vol: .7 }); return ok; }, syn.win),
    bad: P(() => sample('wrong'), syn.bad),
    miss: P(() => sample('timeout', { vol: .7 }), syn.miss),
    boom: P(() => { const ok = sample('boom', { verb: .25 }); if (ok) voice({ freq: 70, to: .4, type: 'sine', v: .45, d: .45 }); return ok; }, syn.boom),
    rule: P(() => sample('trap'), syn.rule),
    tick: P(() => sample('tick'), syn.tick),
    count(n) { if (!on()) return; if (!sample('vo_' + n, { vol: .95 })) syn.tick(); sample('tick2', { vol: .5 }); },
    go: P(() => { const ok = sample('go'); sample('vo_begin', { t: now() + .02 }); return ok; }, syn.go),
    heart: P(() => sample('heart'), syn.heart),
    coin: P(() => sample('coins', { vol: .8 }), syn.coin),
    star: P(i => sample('star', { rate: semis([0, 4, 7][i] || 7), verb: .25 }), syn.star),
    fever: P(() => { const ok = sample('fever'); sample('vo_combo', { t: now() + .35 }); return ok; }, syn.fever),
    over: P(() => { const ok = sample('over'); sample('vo_game_over', { t: now() + .55 }); return ok; }, syn.over),
    victory: P(() => { const ok = sample('fanfare', { verb: .2 }); const flawless = typeof S !== 'undefined' && S && S.mistakes === 0; sample(flawless ? 'vo_flawless_victory' : 'vo_you_win', { t: now() + .45 }); return ok; }, syn.victory),
    boss: P(() => { const ok = sample('boss'); if (ok) voice({ freq: 55, to: .5, type: 'sine', v: .4, d: .8 }); return ok; }, syn.boss),
    pause(p) { if (on()) sample(p ? 'pause_in' : 'pause_out'); },
    shuffle() { if (on()) sample('shuffle', { vol: .6, rate: .95 + Math.random() * .1 }); },
    worldBoss() { if (on()) sample('vo_final_round'); },
    // TIME'S UP: last heartbeat, then a cinematic BRAAM, a clock-tower strike and the announcer
    timeup() {
      if (!on()) return; const t = now(); MUSIC.hush(1.6);
      voice({ t, freq: 110, to: .45, toT: .12, type: 'sine', v: .9, a: .003, d: .22 });                                         // final heartbeat
      noise({ t, f: 500, ft: 'lowpass', d: .1, v: .4 });
      const h = t + .09;
      voice({ t: h, freq: [55, 55.4, 110, 82.4, 164.8], type: 'sawtooth', v: .5, a: .015, d: 1.5, r: 1.2, drive: 3, f: 220, fUp: 1600, fUpT: .12, fTo: 260, fT: 1.4, q: 2, verb: .55 }); // BRAAM
      voice({ t: h, freq: 55, to: .7, toT: 1.2, type: 'sine', v: .85, a: .005, d: 1.4 });                                           // sub drop
      noise({ t: h, f: 3500, ft: 'lowpass', fTo: 150, d: .9, v: .35, verb: .4 });                                                 // impact air
      bell(196, h + .02, .22, 2.6, 1.41, 3.2, .6); bell(392 * 1.007, h + .02, .07, 1.8, 2.76, 2, .5);                               // clock-tower strike
      sample('vo_time', { t: h + .22, vol: 1.05 });
      return true;
    },
    // real "lub-dub" heartbeat for the last seconds; k = 0..1 urgency (louder + tighter as time runs out)
    heartbeat(k = .5) {
      if (!on()) return; const t = now(), v = .55 + k * .45;
      const thump = (t0, amp) => {
        voice({ t: t0, freq: 120, to: .5, toT: .09, type: 'sine', v: amp * .9, a: .004, d: .16, r: .14 });          // body (felt)
        voice({ t: t0, freq: 240, to: .5, toT: .06, type: 'triangle', v: amp * .28, a: .003, d: .08 });             // harmonic so phone speakers can play it
        noise({ t: t0, f: 420, ft: 'lowpass', q: .7, d: .07, v: amp * .5 });                                          // soft knock
      };
      thump(t, v); thump(t + .17 - k * .03, v * .72);
    }
  });
})();

/* ---------- music: lookahead step sequencer ---------- */
// chord progressions as MIDI roots + chord tones; each song = tempo + progression + which layers play
const SONGS = {
  menu: { bpm: 92, prog: [[57, [0, 3, 7, 10]], [53, [0, 4, 7, 11]], [48, [0, 4, 7, 11]], [55, [0, 4, 7, 9]]], kick: [0, 10], snare: [], clap: [8], hat: 'soft', bass: 'whole', arp: 'gentle', pad: 1, lead: 0 },
  play: { bpm: 122, prog: [[57, [0, 3, 7, 10]], [53, [0, 4, 7, 11]], [48, [0, 4, 7, 11]], [55, [0, 4, 7, 10]]], kick: [0, 4, 8, 12], snare: [], clap: [4, 12], hat: 'off', bass: 'drive', arp: 'run', pad: 1, lead: 0 },
  fever: { bpm: 128, prog: [[53, [0, 4, 7, 11]], [55, [0, 4, 7, 10]], [57, [0, 3, 7, 10]], [52, [0, 3, 7, 10]]], kick: [0, 4, 8, 12], snare: [], clap: [4, 12], hat: 'busy', bass: 'drive', arp: 'run', pad: 1, lead: 1 },
  boss: { bpm: 126, prog: [[50, [0, 3, 7]], [50, [0, 3, 8]], [46, [0, 4, 7]], [48, [0, 4, 7]]], kick: [0, 3, 6, 8, 11, 14], snare: [4, 12], clap: [], hat: 'off', bass: 'boss', arp: 'dark', pad: 1, lead: 0 },
  result: { bpm: 84, prog: [[53, [0, 4, 7, 11]], [55, [0, 4, 7, 9]]], kick: [], snare: [], clap: [], hat: 'none', bass: 'whole', arp: 'gentle', pad: 1, lead: 0 }
};
const MUSIC = {
  song: 'menu', next: 'menu', step: 0, nextT: 0, timer: null, vol: .03, duck: false,
  start() { if (this.timer || !AU.ac) return; this.nextT = now() + .1; this.timer = setInterval(() => this.pump(), 25); this.fade(); },
  set(name) { if (SONGS[name]) this.next = name; this.fade(); this.apply(); },
  // recorded tracks: crossfade between moods; fever = the play track sped up
  track: null, playPick: 'mus_play1',
  trackFor(m) { return m === 'menu' ? 'mus_result' : m === 'boss' ? 'mus_boss' : m === 'result' ? 'mus_result' : this.playPick; },
  newRun() { this.playPick = this.playPick === 'mus_play1' ? 'mus_play2' : 'mus_play1'; },
  els: {},
  el(name) {   // music streams from the file (a few hundred KB in memory instead of ~25 MB decoded per track)
    if (this.els[name]) return this.els[name];
    const el = new Audio(`audio/${name}.ogg`); el.loop = true; el.preload = 'auto'; el.crossOrigin = 'anonymous';
    /* Android WebView often routes media-element audio into Web Audio as silence, so in the app the
       track plays straight from the element and its volume is set by hand */
    const NATIVE = !!(window.Capacitor && Capacitor.isNativePlatform && Capacitor.isNativePlatform());
    let node = null; if (!NATIVE) try { node = AU.ac.createMediaElementSource(el); } catch (e) { }
    const g = AU.ac.createGain(); g.gain.value = 0; if (node) node.connect(g).connect(AU.music);
    if (!node) el.volume = 0;
    return (this.els[name] = { el, g, name, direct: !node, gT: 0 });
  },
  apply() {
    if (!AU.ac || !SND.loading) return; const want = this.trackFor(this.next), rate = this.next === 'fever' ? 1.08 : 1, t = now();
    const tr = this.el(want);
    if (this.track && this.track.name === want) { tr.el.playbackRate = rate; return; }
    if (this.track) { const old = this.track; old.g.gain.setTargetAtTime(0, t, .25); if (old.direct) { old.gT = 0; old.el.volume = 0; } setTimeout(() => { if (this.track !== old) old.el.pause(); }, 1500); }
    tr.gT = Math.pow(10, (SND.trim[want] || 0) / 20) * 2.2;
    tr.el.playbackRate = rate; tr.g.gain.cancelScheduledValues(t); tr.g.gain.setValueAtTime(0, t); tr.g.gain.setTargetAtTime(Math.pow(10, (SND.trim[want] || 0) / 20) * 2.2, t + .05, .3);
    const pr = tr.el.play(); if (pr && pr.catch) pr.catch(() => { });
    this.track = tr; this.lastV = -1; this.fade();
  },
  pause(p) { if (p !== this.duck && typeof S !== 'undefined' && S && S.running) SFX.pause(p); this.duck = p; if (!AU.ac) return; AU.mfilt.frequency.setTargetAtTime(p ? 600 : 2600, now(), .15); this.fade(); },
  hushT: 0, hush(sec) { this.hushT = performance.now() + sec * 1000; if (AU.ac) AU.music.gain.setTargetAtTime(0, now(), .05); if (this.track && this.track.direct) this.track.el.volume = 0; },
  lastV: -1,
  fade() { if (!AU.ac) return; if (performance.now() < this.hushT) { this.lastV = -1; return; } const v = SAVE.set.music && !document.hidden ? this.vol * (this.duck ? .55 : 1) * (this.next === 'menu' || this.next === 'result' ? 1 : .95) : 0; const tr = this.track; if (tr && tr.direct) tr.el.volume = Math.max(0, Math.min(1, v * tr.gT * .9)); if (tr) { if (v === 0 && !tr.el.paused) tr.el.pause(); else if (v > 0 && tr.el.paused && !document.hidden) tr.el.play().catch(() => { }); } if (Math.abs(v - this.lastV) < 1e-4) return; this.lastV = v; AU.music.gain.setTargetAtTime(v, now(), .4); },
  pump() {
    if (!AU.ac) return; this.fade();
    while (this.nextT < now() + .12) { this.play(this.step, this.nextT); const sec = 60 / SONGS[this.song].bpm / 4; this.nextT += sec; this.step++; }
  },
  play(step, t) {
    const s16 = step % 16; if (s16 === 0 && this.next !== this.song) { this.song = this.next; }
    if (!SAVE.set.music || this.track) return;
    const S_ = SONGS[this.song], bus = AU.music, bar = Math.floor(step / 16), [root, ch] = S_.prog[bar % S_.prog.length], beat = 60 / S_.bpm;
    const fest = document.body.dataset.fest;
    if (S_.kick.includes(s16)) kick(t, .8, bus);
    if (S_.snare.includes(s16)) snare(t, .3, bus);
    if (S_.clap.includes(s16)) clap(t, .22, bus);
    if (S_.hat === 'off' && s16 % 4 === 2) hat(t, .07, s16 === 14, bus);
    if (S_.hat === 'busy' && s16 % 2 === 0) hat(t, s16 % 4 === 2 ? .08 : .04, s16 % 8 === 6, bus);
    if (S_.hat === 'soft' && s16 % 4 === 2) hat(t, .035, false, bus);
    if (fest === 'xmas' && s16 % 2 === 1) noise({ t, f: 9000, ft: 'bandpass', q: 6, d: .08, v: .05, bus }); // sleigh bells
    // bass
    const bn = mtof(root - 12);
    if (S_.bass === 'whole' && s16 === 0) voice({ t, freq: bn, type: 'sine', v: .32, d: beat * 3.6, a: .02, s: .7, r: .4, bus });
    if (S_.bass === 'drive' && s16 % 2 === 0) voice({ t, freq: [bn, bn * 2.003], type: 'sawtooth', v: s16 % 4 === 0 ? .16 : .12, d: beat * .42, f: 900, fTo: 300, q: 4, bus });
    if (S_.bass === 'boss' && [0, 3, 6, 8, 11, 14].includes(s16)) voice({ t, freq: [bn * .5, bn * .501, bn], type: 'sawtooth', v: .17, d: beat * .5, f: 650, fTo: 140, q: 6, bus });
    // pad: soft detuned chord, once per bar
    if (S_.pad && s16 === 0) voice({ t, freq: ch.map(i => mtof(root + i + 12)), type: 'sawtooth', v: this.song === 'menu' || this.song === 'result' ? .07 : .045, d: beat * 3.9, a: .35, s: .8, r: .9, uni: 12, f: 1300, verb: .4, bus });
    // arpeggio
    const tones = ch.map(i => root + i + 24);
    if (S_.arp === 'gentle' && s16 % 4 === 0) { const m = tones[(s16 / 4 + bar) % tones.length]; bell(mtof(m), t, .045, .9, 2, .9, .45, bus); }
    if (S_.arp === 'run' && s16 % 2 === 0) { const m = tones[(s16 / 2) % tones.length] + (s16 >= 8 ? 12 : 0); voice({ t, freq: mtof(m), type: 'square', v: .035, d: beat * .22, f: 2600, verb: .25, pan: s16 % 4 ? .3 : -.3, bus }); }
    if (S_.arp === 'dark' && s16 % 4 === 2) voice({ t, freq: mtof(tones[0] - 12), type: 'square', v: .04, d: beat * .3, f: 1400, verb: .3, bus });
    // fever lead: catchy hook on top
    if (S_.lead) { const hook = [12, null, 7, null, 9, 12, null, 14, 12, null, 9, 7, null, 4, 7, null]; const h = hook[s16]; if (h != null) voice({ t, freq: mtof(root + 24 + h), type: 'sawtooth', v: .045, d: beat * .4, uni: 7, f: 4200, verb: .3, bus }); }
  }
};
document.addEventListener('pointerdown', () => { audio(); const tr = MUSIC.track; if (tr && tr.el.paused && SAVE.set.music && !document.hidden) { tr.el.play().catch(() => { }); MUSIC.lastV = -1; MUSIC.fade(); } }, { passive: true });
/* silence the game while a full-screen ad plays, then bring it back */
addEventListener('load', () => {
  const hush = async (fn, args) => { try { AU.ac && AU.ac.suspend(); } catch (e) { } try { return await fn(...args); } finally { try { AU.ac && !document.hidden && AU.ac.resume(); } catch (e) { } } };
  ['TT_NATIVE_REWARDED', 'TT_NATIVE_INTER'].forEach(k => { const f = window[k]; if (typeof f === 'function') window[k] = (...a) => hush(f, a); });
});
