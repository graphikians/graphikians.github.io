'use strict';
/* ================= TAP TRAP — CORE (save, audio, helpers, rewards, ads) ================= */
const $ = id => document.getElementById(id);
const fmt = n => { n = Math.floor(n || 0); return n >= 1e7 ? Math.round(n / 1e6) + 'M' : n >= 1e6 ? (n / 1e6).toFixed(1).replace(/\.0$/, '') + 'M' : n >= 1e5 ? Math.round(n / 1e3) + 'K' : n.toLocaleString('en-US'); };
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const pickR = (a, r = Math.random) => a[Math.floor(r() * a.length)];
function mulberry(a) { return function () { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const hashStr = s => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };

/* ---------- dates (local) ---------- */
const today = () => { const d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
const dayNum = () => { const d = new Date(); return Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5); };
const weekNum = () => Math.floor((dayNum() + 3) / 7);
const seasonNum = () => { const d = new Date(); return Math.max(1, (d.getFullYear() - 2026) * 12 + d.getMonth() - 10); };
function untilWeekEnd() { const d = new Date(), wd = (d.getDay() + 6) % 7, end = new Date(d.getFullYear(), d.getMonth(), d.getDate() + (7 - wd)); return end - d; }
function untilMidnight() { const d = new Date(), e = new Date(d.getFullYear(), d.getMonth(), d.getDate() + 1); return e - d; }
function untilSeasonEnd() { const d = new Date(), e = new Date(d.getFullYear(), d.getMonth() + 1, 1); return e - d; }
const dur = ms => { const h = Math.floor(ms / 36e5), d = Math.floor(h / 24); return d >= 1 ? `${d}d ${h % 24}h` : h >= 1 ? `${h}h ${Math.floor(ms / 6e4) % 60}m` : `${Math.max(1, Math.floor(ms / 6e4))}m`; };
const isWeekend = () => { const g = new Date().getDay(); return g === 5 || g === 6 || g === 0; };
/* festival window for a given date: [start, endExclusive] as Date, or null */
function festWindow(f, d = new Date()) {
  const y = d.getFullYear(), mk = (yy, md, add = 0) => { const [m, dd] = md.split('-').map(Number); return new Date(yy, m - 1, dd + add); };
  const tryYear = yy => {
    let from, to;
    if (f.dates) { const w = f.dates[yy]; if (!w) return null; from = mk(yy, w[0]); to = mk(yy, w[1], 1); }
    else { from = mk(yy, f.from); to = mk(f.from > f.to ? yy + 1 : yy, f.to, 1); }
    return d >= from && d < to ? [from, to] : null;
  };
  return tryYear(y) || tryYear(y - 1);
}
let FEST_PREVIEW = null; // dev preview: set from the hidden settings menu
function activeFestival() {
  if (FEST_PREVIEW) { const f = FESTIVALS.find(x => x.id === FEST_PREVIEW); if (f) return Object.assign(f, { _key: f.id + '-preview', _end: new Date(Date.now() + 5 * 864e5) }); }
  for (const f of FESTIVALS) { const w = festWindow(f); if (w) return Object.assign(f, { _key: f.id + w[0].getFullYear(), _end: w[1] }); }
  return null;
}
function festEndMs(f) { return Math.max(0, (f._end || new Date()) - new Date()); }
/* next festivals coming up (for the "coming soon" list) */
function upcomingFestivals(n = 4) {
  const now = new Date(), out = [];
  for (const f of FESTIVALS) {
    for (let k = 1; k <= 400; k += 1) { const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() + k); const w = festWindow(f, d); if (w && w[0] > now) { out.push({ f, start: w[0] }); break; } }
  }
  return out.sort((a, b) => a.start - b.start).slice(0, n);
}

/* ---------- save ---------- */
const DEF = () => ({
  v: 1, name: 'Player' + (1000 + Math.floor(Math.random() * 9000)), coins: 300, gems: 10, lv: {}, maxLv: 1, best: {},
  boost: { shield: 2, heart: 1, slow: 2, xray: 2, auto: 1, radar: 2 },
  own: { skin: ['classic'], board: ['violet'], fx: ['sparkle'], boom: ['classic'], sound: ['arcade'], fuse: ['none'], frame: ['none'] },
  eq: { skin: 'classic', board: 'violet', fx: 'sparkle', boom: 'classic', sound: 'arcade', fuse: 'none', frame: 'none' },
  trial: {}, trialDay: '', trialN: 0, coupons: [],
  st: { gems: 0, dodge: 0, bosses: 0, fevers: 0, combo: 0, runs: 0, coins: 0, clean: 0, stars: 0, levels: 0 },
  daily: { last: '', streak: 0, idx: 0 }, dq: { day: '', list: [], rerolls: 0 }, wq: { wk: -1, list: [] },
  trials: {}, ach: {}, pass: { season: 0, xp: 0, got: [], x2: 0 }, dt: { day: '', tries: 0, extra: 0, best: 0, got: [] },
  ev: { wk: -1, best: {}, got: {} }, fest: { key: '', best: 0, got: [] }, box: 0, unl: {}, duel: { day: '', ads: 0, w: 0, l: 0 },
  set: { sound: true, music: true, vib: true, shake: true }, lastOpen: 0, notifAsked: false, tut: false, inter: 0, runs: 0
});
let SAVE;
(() => {
  let raw = {}; try { raw = JSON.parse(localStorage.getItem('tt_save') || '{}') || {}; } catch (e) { }
  const d = DEF(); SAVE = Object.assign(d, raw);
  ['boost', 'own', 'eq', 'st', 'daily', 'dq', 'wq', 'pass', 'dt', 'ev', 'fest', 'duel', 'set'].forEach(k => { SAVE[k] = Object.assign(DEF()[k], raw[k] || {}); });
})();
let saveT = 0;
function save() { clearTimeout(saveT); saveT = setTimeout(saveNow, 150); }
function saveNow() { try { localStorage.setItem('tt_save', JSON.stringify(SAVE)); } catch (e) { } }

/* ---------- audio lives in audio.js ---------- */
const vib = p => { if (!SAVE.set.vib) return; try { navigator.vibrate && navigator.vibrate(p); } catch (e) { } };

/* ---------- UI helpers ---------- */
function retrigger(el, cls) { if (!el) return; el.classList.remove(cls); void el.offsetWidth; el.classList.add(cls); }
let toastQ = [], toastOn = false;
function toast(msg, kind = '') { toastQ.push([msg, kind]); if (!toastOn) nextToast(); }
function nextToast() {
  const it = toastQ.shift(); if (!it) { toastOn = false; return; } toastOn = true;
  const e = $('toast'); e.className = 'toast ' + it[1]; e.textContent = it[0]; retrigger(e, 'on'); setTimeout(nextToast, 1500);
}
const SHEETS = [];
function sheet(html, opt = {}) {
  const w = document.createElement('div'); w.className = 'ov on sh' + (opt.cls ? ' ' + opt.cls : '');
  w.innerHTML = `<div class="sheet">${opt.noClose ? '' : '<button class="x" aria-label="Close">✕</button>'}${html}</div>`;
  $('overlays').appendChild(w); SHEETS.push(w);
  const close = () => { if (!w.isConnected) return; w.remove(); SHEETS.splice(SHEETS.indexOf(w), 1); opt.onClose && opt.onClose(); };
  w.close = close;
  if (!opt.noClose) { w.querySelector('.x').onclick = () => { SFX.click(); close(); }; w.addEventListener('pointerdown', e => { if (e.target === w) close(); }); }
  return w;
}
function closeTopSheet() { const s = SHEETS[SHEETS.length - 1]; if (s && !s.classList.contains('lock')) { s.close(); return true; } return false; }

/* ---------- currencies & rewards ---------- */
function addCoins(n, track = true) { SAVE.coins += n; if (track && n > 0) SAVE.st.coins += n; save(); refreshBars(); }
function addGems(n) { SAVE.gems += n; save(); refreshBars(); }
function refreshBars() { document.querySelectorAll('[data-coins]').forEach(e => e.textContent = fmt(SAVE.coins)); document.querySelectorAll('[data-gems]').forEach(e => e.textContent = fmt(SAVE.gems)); }
function grant(r, mul = 1) {
  if (!r) return;
  if (r.c) addCoins(Math.round(r.c * mul));
  if (r.g) addGems(Math.round(r.g * mul));
  if (r.boost) for (const k in r.boost) SAVE.boost[k] = (SAVE.boost[k] || 0) + r.boost[k] * mul;
  if (r.item && !owns(r.item.cat, r.item.id)) SAVE.own[r.item.cat].push(r.item.id);
  if (r.coupon) SAVE.coupons.push(r.coupon);
  if (r.trialTicket) SAVE.trialTickets = (SAVE.trialTickets || 0) + r.trialTicket * mul;
  save(); refreshBars();
}
const owns = (cat, id) => (SAVE.own[cat] || []).includes(id);
function rewardChips(r, mul = 1) {
  const out = [];
  if (r.c) out.push(`<span class="rc">${ICO.coin}<b>${fmt(r.c * mul)}</b></span>`);
  if (r.g) out.push(`<span class="rc">${ICO.gem}<b>${fmt(r.g * mul)}</b></span>`);
  if (r.boost) for (const k in r.boost) out.push(`<span class="rc">${boostIcon(k)}<b>${r.boost[k] * mul}× ${BOOSTERS.find(b => b.id === k).n}</b></span>`);
  if (r.item) out.push(`<span class="rc rare">${itemThumb(r.item.cat, r.item.id)}<b>${itemName(r.item.cat, r.item.id)}</b></span>`);
  if (r.coupon) out.push(`<span class="rc">${ICO.tag}<b>${r.coupon}% shop coupon</b></span>`);
  if (r.trialTicket) out.push(`<span class="rc">${ICO.ticket}<b>${r.trialTicket * mul} trial ticket</b></span>`);
  return out.join('');
}
/** Reward reveal popup. adMul>1 offers "watch ad for ×adMul" instead of the plain claim. */
function revealReward(r, { title = 'Reward!', sub = '', adMul = 0, place = 'reward', onDone } = {}) {
  SFX.coin(); vib(20);
  const w = sheet(`<div class="reveal"><div class="burst"></div><h2 class="an">${esc(title)}</h2>${sub ? `<p class="muted">${esc(sub)}</p>` : ''}
    <div class="chips">${rewardChips(r)}</div>
    ${adMul > 1 ? `<button class="btn ad" data-a="ad">${ICO.play} Watch ad · ${adMul}× reward</button>` : ''}
    <button class="btn ${adMul > 1 ? 'alt' : 'pri'}" data-a="ok">${adMul > 1 ? 'No thanks, claim' : 'Claim'}</button></div>`, { noClose: true, cls: 'lock' });
  const done = mul => { grant(r, mul); w.close(); confetti(); onDone && onDone(mul); };
  w.querySelector('[data-a=ok]').onclick = () => done(1);
  const ad = w.querySelector('[data-a=ad]'); if (ad) ad.onclick = () => showRewarded(place, () => done(adMul));
}

/* ---------- ads (web demo; native.js replaces with AdMob) ---------- */
function showRewarded(place, cb) {
  if (window.TT_NATIVE_REWARDED) return window.TT_NATIVE_REWARDED(place, cb);
  const w = sheet(`<div class="adbox"><div class="adtag">AD · demo</div><div class="an adbig" id="adn">3</div><p class="muted">In the Play Store app a real rewarded video plays here.</p></div>`, { noClose: true, cls: 'lock adov' });
  let n = 3; const t = setInterval(() => { n--; const e = w.querySelector('#adn'); if (e) e.textContent = n; if (n <= 0) { clearInterval(t); w.close(); adWatched(); cb(); } }, 700);
}
function adWatched() { SAVE.lastReward = Date.now(); save(); }
async function maybeInterstitial() {
  SAVE.inter = (SAVE.inter || 0) + 1; save();
  if (SAVE.maxLv < 8 || SAVE.inter < 3) return;
  if (Date.now() - (SAVE.lastReward || 0) < 60e3 || Date.now() - (SAVE.lastInter || 0) < 120e3) return;
  if (window.TT_NATIVE_INTER) { const ok = await window.TT_NATIVE_INTER(); if (ok) { SAVE.inter = 0; SAVE.lastInter = Date.now(); save(); } }
}

/* ---------- FX ---------- */
function confetti(n = 40) {
  const fx = $('fx'), W = innerWidth;
  for (let i = 0; i < n; i++) {
    const p = document.createElement('i'); p.className = 'cf';
    p.style.cssText = `left:${Math.random() * W}px;top:-12px;background:${pickR(['#9a6df5', '#3ee6ff', '#ff6bd5', '#fff', '#743ae8', '#ff3b5c'])};--dx:${(Math.random() - .5) * 160}px;--r:${Math.random() * 720}deg;animation-duration:${1.2 + Math.random()}s;animation-delay:${Math.random() * .3}s`;
    fx.appendChild(p); setTimeout(() => p.remove(), 2600);
  }
}
