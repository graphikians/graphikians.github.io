'use strict';
/* ================= TAP TRAP — ECONOMY & REWARDED-AD ENGINE =================
   Lives · Victory Chests · Lucky Spin · Daily Ad Track · Gem ads · Event tickets
   In-game booster bar (ad refill, game paused) · "1 round left" continues
   Pro shop: daily deals, Ad Shelf, rarity, preview, collections, chests, Ad-Free.
   Rule: no ad ever starts on its own during gameplay. Every rewarded ad is the player's choice. */

/* ---------------- state ---------------- */
function eco() {
  const d = today(), E = SAVE.eco = SAVE.eco || {};
  E.lives = E.lives || { n: 5, t: 0 }; E.chests = E.chests || [null, null, null, null];
  if (!E.spin || E.spin.day !== d) E.spin = { day: d, free: 1, ads: 0 };
  if (!E.adt || E.adt.day !== d) E.adt = { day: d, n: 0, got: [] };
  if (!E.gemAds || E.gemAds.day !== d) E.gemAds = { day: d, n: 0 };
  if (!E.tix || E.tix.day !== d) E.tix = { day: d, used: {} };
  if (!E.deal || E.deal.day !== d) E.deal = { day: d, free: 0 };
  E.shelf = E.shelf || {}; E.sets = E.sets || {}; E.ms = E.ms || {};
  return E;
}
const mmss = ms => { const s = Math.max(0, Math.ceil(ms / 1000)), h = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60), x = s % 60; return h ? `${h}h ${String(m).padStart(2, '0')}m` : `${m}:${String(x).padStart(2, '0')}`; };
const rint = (a, b) => a + Math.floor(Math.random() * (b - a + 1));

/* ---------------- 1. LIVES (campaign levels only, from level 10) ---------------- */
const LIFE_MAX = 5, LIFE_MS = 20 * 60e3, livesOn = () => SAVE.maxLv >= 10;
function lives() {
  const L = eco().lives; if (L.n >= LIFE_MAX) { L.t = 0; return L; }
  if (!L.t) L.t = Date.now(); const k = Math.floor((Date.now() - L.t) / LIFE_MS);
  if (k > 0) { L.n = Math.min(LIFE_MAX, L.n + k); L.t = L.n >= LIFE_MAX ? 0 : L.t + k * LIFE_MS; save(); }
  return L;
}
const nextLife = () => { const L = lives(); return L.n >= LIFE_MAX ? 0 : LIFE_MS - (Date.now() - L.t); };
function loseLife() { if (!livesOn()) return; const L = lives(); if (L.n > 0) { if (L.n === LIFE_MAX) L.t = Date.now(); L.n--; save(); } }
function addLife(k = 1) { const L = lives(); L.n = Math.min(LIFE_MAX, L.n + k); if (L.n >= LIFE_MAX) L.t = 0; save(); }
const HEART_BIG = sv(`<path d="${HEART_P}" fill="#ff3b5c" stroke="#fff" stroke-width="5"/>`, '0 0 100 100', 'ic');
function livesPill() {
  if (!livesOn()) return ''; const L = lives();
  return `<button class="lifepill ${L.n ? '' : 'empty'}" data-act="lives">${HEART_BIG}<b class="an">${L.n}</b><small data-life>${L.n >= LIFE_MAX ? 'FULL' : mmss(nextLife())}</small></button>`;
}
function livesSheet(then) {
  const L = lives();
  const w = sheet(`<div class="lives">
    <div class="lhearts">${Array.from({ length: LIFE_MAX }, (_, i) => `<i class="${i < L.n ? 'on' : ''}">${HEART_BIG}</i>`).join('')}</div>
    <h2 class="an ctr">${L.n ? `${L.n} ${L.n > 1 ? 'LIVES' : 'LIFE'}` : 'OUT OF LIVES'}</h2>
    <p class="muted ctr">${L.n >= LIFE_MAX ? 'You are full. Go get them.' : `Next life in <b data-lt>${mmss(nextLife())}</b>`}</p>
    ${L.n < LIFE_MAX ? `<button class="btn ad big" data-a="ad">${ICO.play} +1 LIFE · watch ad</button>` : ''}
    ${then && L.n ? `<button class="btn pri big" data-a="go">${ICO.play} PLAY</button>` : ''}
    <button class="btn alt" data-a="modes">Play a mode instead · no lives needed</button>
    <p class="muted sm ctr">Losing a level costs 1 life. Lives refill every 20 minutes. Modes and events never cost lives.</p></div>`, { cls: 'livesheet' });
  const t = setInterval(() => { if (!w.isConnected) return clearInterval(t); const e = w.querySelector('[data-lt]'); if (e) e.textContent = mmss(nextLife()); if (lives().n > L.n) { clearInterval(t); w.close(); livesSheet(then); } }, 1000);
  const ad = w.querySelector('[data-a=ad]'); if (ad) ad.onclick = () => showRewarded('life', () => { addLife(1); SFX.heart(); toast('+1 LIFE', 'ok'); w.close(); refreshLives(); if (then) then(); else livesSheet(); });
  const g = w.querySelector('[data-a=go]'); if (g) g.onclick = () => { w.close(); then(); };
  w.querySelector('[data-a=modes]').onclick = () => { w.close(); go('modes'); };
}
function refreshLives() { document.querySelectorAll('.lifepill').forEach(p => { const L = lives(); p.querySelector('b').textContent = L.n; p.querySelector('[data-life]').textContent = L.n >= LIFE_MAX ? 'FULL' : mmss(nextLife()); p.classList.toggle('empty', !L.n); }); }
setInterval(refreshLives, 1000);

/* ---------------- 2. VICTORY CHESTS ---------------- */
const CHEST = {
  silver: { n: 'Silver Chest', ms: 60 * 60e3, c: [90, 160], g: [0, 1], b: .5, item: 0, col: ['#b9a8e6', '#6d5aa8'] },
  gold: { n: 'Gold Chest', ms: 3 * 36e5, c: [260, 420], g: [1, 3], b: 1, item: .04, col: ['#ff8a5c', '#d6304a'] },
  epic: { n: 'Epic Chest', ms: 8 * 36e5, c: [650, 950], g: [5, 10], b: 2, item: .18, col: ['#9a6df5', '#5a24c9'] },
  legend: { n: 'Legend Chest', ms: 12 * 36e5, c: [1500, 2200], g: [15, 25], b: 3, item: .5, col: ['#ff5a75', '#2a0b6e'] }
};
function chestArt(t) {
  const [a, b] = CHEST[t].col;
  return sv(`<path d="M14 44Q14 18 50 18Q86 18 86 44Z" fill="${a}" stroke="#fff" stroke-width="5"/><path d="M22 40Q24 26 50 25" stroke="#fff" stroke-width="4" fill="none" opacity=".5" stroke-linecap="round"/>
    <rect x="14" y="44" width="72" height="40" rx="8" fill="${b}" stroke="#fff" stroke-width="5"/><rect x="14" y="44" width="72" height="9" fill="#2a0b6e" opacity=".35"/>
    <rect x="42" y="37" width="16" height="23" rx="4" fill="#fff"/><circle cx="50" cy="48" r="3.5" fill="${b}"/><rect x="47" y="50" width="6" height="6" rx="1" fill="${b}"/>`, '0 0 100 100', 'chart');
}
function chestRoll(boss) { const r = Math.random(); if (boss) return r < .08 ? 'legend' : r < .4 ? 'epic' : 'gold'; return r < .01 ? 'legend' : r < .06 ? 'epic' : r < .32 ? 'gold' : 'silver'; }
function addChest(t) { const E = eco(), i = E.chests.findIndex(x => !x); if (i < 0) return -1; E.chests[i] = { t, start: 0, cut: 0 }; save(); return i; }
const chestLeft = ch => ch.start ? Math.max(0, CHEST[ch.t].ms - ch.cut - (Date.now() - ch.start)) : CHEST[ch.t].ms - ch.cut;
const chestReady = ch => ch.start && chestLeft(ch) <= 0;
const anyUnlocking = () => eco().chests.some(c => c && c.start && !chestReady(c));
function chestLoot(t) {
  const C = CHEST[t], r = { c: rint(C.c[0], C.c[1]) }; const g = rint(C.g[0], C.g[1]); if (g) r.g = g;
  if (Math.random() < C.b) { r.boost = {}; for (let k = 0; k < Math.max(1, Math.floor(C.b)); k++) { const id = pickR(BOOSTERS).id; r.boost[id] = (r.boost[id] || 0) + 1; } }
  if (Math.random() < C.item) { const it = randomItem(t === 'legend' ? ['epic', 'legendary'] : ['rare', 'epic']); if (it) r.item = it; }
  return r;
}
function chestRow() {
  const E = eco();
  return `<div class="chestrow">${E.chests.map((ch, i) => { if (!ch) return `<div class="cslot empty"><small>Win a level</small></div>`;
    const ready = chestReady(ch), on = ch.start && !ready;
    return `<button class="cslot ${ready ? 'ready' : on ? 'on' : ''}" data-act="chest" data-v="${i}">${chestArt(ch.t)}<small data-ct="${i}">${ready ? 'OPEN!' : on ? mmss(chestLeft(ch)) : anyUnlocking() ? mmss(chestLeft(ch)) : 'UNLOCK'}</small></button>`; }).join('')}</div>`;
}
setInterval(() => { document.querySelectorAll('[data-ct]').forEach(e => { const ch = eco().chests[+e.dataset.ct]; if (!ch) return; const ready = chestReady(ch); e.textContent = ready ? 'OPEN!' : ch.start ? mmss(chestLeft(ch)) : e.textContent; if (ready) e.parentNode.classList.add('ready'); }); }, 1000);
function chestSheet(i) {
  const E = eco(), ch = E.chests[i]; if (!ch) return; const C = CHEST[ch.t], ready = chestReady(ch), left = chestLeft(ch), busy = anyUnlocking() && !ch.start;
  if (ready) return openChest(i);
  const w = sheet(`<div class="chests1"><div class="chbig ${ch.t}">${chestArt(ch.t)}</div><h2 class="an ctr">${C.n}</h2>
    <div class="chcont">${[`${ICO.coin}<b>${fmt(C.c[0])}–${fmt(C.c[1])}</b>`, C.g[1] ? `${ICO.gem}<b>${C.g[0] || 1}–${C.g[1]}</b>` : '', `${boostIcon('shield')}<b>Boosters</b>`, C.item ? `${ICO.star}<b>${Math.round(C.item * 100)}% shop item</b>` : ''].filter(Boolean).map(x => `<span>${x}</span>`).join('')}</div>
    <p class="muted ctr">${ch.start ? `Opens in <b data-cl>${mmss(left)}</b>` : `Unlock time ${mmss(left)}`}</p>
    ${!ch.start && !busy ? `<button class="btn pri big" data-a="start">START UNLOCKING</button>` : ''}
    ${busy ? `<p class="muted sm ctr">Another chest is unlocking. One at a time.</p>` : ''}
    ${left <= 30 * 60e3 ? `<button class="btn ad big" data-a="now">${ICO.play} OPEN NOW · watch ad</button>` : `<button class="btn ad big" data-a="cut">${ICO.play} −30 MIN · watch ad</button>`}</div>`);
  const t = setInterval(() => { if (!w.isConnected) return clearInterval(t); const e = w.querySelector('[data-cl]'); if (e) e.textContent = mmss(chestLeft(ch)); if (chestReady(ch)) { clearInterval(t); w.close(); openChest(i); } }, 1000);
  const st = w.querySelector('[data-a=start]'); if (st) st.onclick = () => { ch.start = Date.now(); save(); w.close(); SFX.click(); rerender(); };
  const now = w.querySelector('[data-a=now]'); if (now) now.onclick = () => showRewarded('chest', () => { w.close(); openChest(i, true); });
  const cut = w.querySelector('[data-a=cut]'); if (cut) cut.onclick = () => showRewarded('chest', () => { ch.cut += 30 * 60e3; save(); w.close(); toast('−30 minutes!', 'ok'); rerender(); chestSheet(i); });
}
function openChest(i, force) {
  const E = eco(), ch = E.chests[i]; if (!ch || (!force && !chestReady(ch))) return;
  E.chests[i] = null; save(); const loot = chestLoot(ch.t);
  revealReward(loot, { title: CHEST[ch.t].n.toUpperCase() + '!', sub: 'Watch an ad to double everything', adMul: loot.item ? 0 : 2, place: 'chest', onDone: rerender });
}
function rerender() { if (RENDER[CUR]) RENDER[CUR](); }

/* ---------------- 3. LUCKY SPIN ---------------- */
const SPIN = [
  { r: { c: 60 }, w: 22, l: '60' }, { r: { g: 2 }, w: 14, l: '2', gem: 1 }, { r: { c: 150 }, w: 18, l: '150' }, { r: { boost: { xray: 1 } }, w: 13, l: 'SKIP', b: 'xray' },
  { r: { c: 300 }, w: 12, l: '300' }, { r: { g: 5 }, w: 8, l: '5', gem: 1 }, { r: { boost: { radar: 2 } }, w: 11, l: '×2', b: 'radar' }, { r: { g: 25, c: 1000 }, w: 2, l: 'JACKPOT', jack: 1 }
];
function spinReady() { const s = eco().spin; return s.free > 0; }
function spinSheet() {
  const s = eco().spin, n = SPIN.length, seg = 360 / n;
  const slices = SPIN.map((x, i) => { const a0 = (i * seg - 90 - seg / 2) * Math.PI / 180, a1 = ((i + 1) * seg - 90 - seg / 2) * Math.PI / 180, p = (a, r) => `${50 + r * Math.cos(a)} ${50 + r * Math.sin(a)}`;
    const mid = (i * seg - 90) * Math.PI / 180, tx = 50 + 31 * Math.cos(mid), ty = 50 + 31 * Math.sin(mid), fill = x.jack ? 'url(#spj)' : i % 2 ? '#9a6df5' : '#743ae8';
    const ic = x.gem ? ICO.gem : x.b ? boostIcon(x.b) : x.jack ? '' : ICO.coin;
    return `<path d="M50 50L${p(a0, 48)}A48 48 0 0 1 ${p(a1, 48)}Z" fill="${fill}" stroke="#fff" stroke-width=".8"/>
      <g transform="translate(${tx} ${ty}) rotate(${i * seg})"><text y="${x.jack ? 2 : -1}" font-family="Anton,Impact,sans-serif" font-size="${x.jack ? 6 : 7}" fill="#fff" text-anchor="middle">${x.l}</text>${ic ? `<g transform="translate(-4.5 1) scale(.09)">${ic.replace(/<svg[^>]*>|<\/svg>/g, '')}</g>` : ''}</g>`; }).join('');
  const w = sheet(`<div class="spin"><h2 class="an ctr">LUCKY SPIN</h2><p class="muted ctr">${s.free ? '1 free spin today' : s.ads < 3 ? `Extra spins: ${3 - s.ads} left today` : 'Come back tomorrow for more spins'}</p>
    <div class="wheelbox"><i class="pointer"></i><svg class="wheel" viewBox="0 0 100 100"><defs><linearGradient id="spj" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ff5a75"/><stop offset="1" stop-color="#c41d3c"/></linearGradient></defs>${slices}<circle cx="50" cy="50" r="49" fill="none" stroke="#fff" stroke-width="1.5"/></svg><span class="hub">${fuseSVG('grin')}</span></div>
    ${s.free ? `<button class="btn pri big" data-a="spin">SPIN · FREE</button>` : s.ads < 3 ? `<button class="btn ad big" data-a="ad">${ICO.play} SPIN · watch ad</button>` : `<button class="btn alt big" disabled>NO SPINS LEFT</button>`}
    <p class="muted sm ctr">Jackpot: 25 gems + 1,000 coins</p></div>`, { cls: 'spinov' });
  let spinning = false;
  const go2 = () => {
    if (spinning) return; spinning = true; const tot = SPIN.reduce((a, b) => a + b.w, 0); let r = Math.random() * tot, k = 0; while (r >= SPIN[k].w) { r -= SPIN[k].w; k++; }
    const wh = w.querySelector('.wheel'), turns = 5 * 360 + (360 - k * seg) + (Math.random() - .5) * seg * .6; wh.style.transition = 'transform 4.2s cubic-bezier(.12,.8,.18,1)'; wh.style.transform = `rotate(${turns}deg)`;
    let tk = 0; const ticks = setInterval(() => { tk++; SFX.tick(); if (tk > 26) clearInterval(ticks); }, 60 + 0);
    w.querySelectorAll('[data-a]').forEach(b => b.disabled = true);
    setTimeout(() => { w.close(); const x = SPIN[k]; if (x.jack) { confetti(140); SFX.victory(); } revealReward(x.r, { title: x.jack ? 'JACKPOT!!!' : 'YOU WON!', place: 'spin', onDone: rerender }); }, 4400);
  };
  const f = w.querySelector('[data-a=spin]'); if (f) f.onclick = () => { s.free--; save(); go2(); };
  const a = w.querySelector('[data-a=ad]'); if (a) a.onclick = () => showRewarded('spin', () => { s.ads++; save(); go2(); });
}

/* ---------------- 4. DAILY AD TRACK ---------------- */
const ADT = [{ n: 3, r: { c: 250 } }, { n: 6, r: { g: 5 } }, { n: 10, r: { c: 700, boost: { radar: 2 } } }, { n: 15, r: 'item' }];
const _adWatched = adWatched;
adWatched = function () { _adWatched(); const t = eco().adt; t.n++; save(); const m = ADT.find(x => x.n === t.n); if (m) setTimeout(() => toast(`Ad Track reward ready (${t.n} ads)`, 'ok'), 600); };
function adtDot() { const t = eco().adt; return ADT.some((m, i) => t.n >= m.n && !t.got.includes(i)); }
function adtSheet() {
  const t = eco().adt, max = ADT[ADT.length - 1].n;
  const w = sheet(`<div class="adt"><h2 class="an ctr">DAILY AD TRACK</h2><p class="muted ctr">Every ad you choose to watch today moves you forward. Resets in ${dur(untilMidnight())}.</p>
    <div class="adtbar"><i style="width:${Math.min(100, t.n / max * 100)}%"></i>${ADT.map(m => `<span class="${t.n >= m.n ? 'on' : ''}" style="left:${m.n / max * 100}%"><b class="an">${m.n}</b></span>`).join('')}</div>
    <div class="adtlist">${ADT.map((m, i) => { const got = t.got.includes(i), can = t.n >= m.n && !got; return `<div class="adtrow ${got ? 'got' : ''}"><b class="an">${m.n} ads</b><div class="chips">${m.r === 'item' ? `<span class="rc rare">${ICO.star}<b>Rare shop item</b></span>` : rewardChips(m.r)}</div>${got ? '<em>✓</em>' : can ? `<button class="btn mini" data-c="${i}">Claim</button>` : `<em>${t.n}/${m.n}</em>`}</div>`; }).join('')}</div>
    <p class="muted sm ctr">Ads count from anywhere: chests, spins, lives, boosters, events and the shop.</p></div>`);
  w.querySelectorAll('[data-c]').forEach(b => b.onclick = () => { const i = +b.dataset.c, m = ADT[i]; t.got.push(i); save(); w.close();
    let r = m.r; if (r === 'item') { const it = randomItem(['rare', 'epic']); r = it ? { item: it } : { g: 30 }; }
    revealReward(r, { title: 'AD TRACK REWARD', onDone: rerender }); });
}

/* ---------------- 5. RARITY, ITEMS, SHOP ---------------- */
const RAR = { common: 'Common', rare: 'Rare', epic: 'Epic', legendary: 'Legendary', special: 'Special' };
function rarity(it) { if (it.fest || it.pass) return 'special'; if (it.g) return 'legendary'; if (it.p >= 20000) return 'epic'; if (it.p >= 10000) return 'rare'; return 'common'; }
function allItems() { const out = []; for (const cat in SHOP) SHOP[cat].forEach(it => { if (it.p || it.g) out.push({ cat, it, rar: rarity(it) }); }); return out; }
function randomItem(rars) { const pool = allItems().filter(x => rars.includes(x.rar) && !owns(x.cat, x.it.id) && !x.it.fest && !x.it.pass); if (!pool.length) return null; const x = pickR(pool); return { cat: x.cat, id: x.it.id }; }
const CAT_N = { skin: 'Gem Skin', board: 'Board', fx: 'Tap Effect', boom: 'Explosion', sound: 'Sound Pack', fuse: 'FUSE Look', frame: 'Frame' };
const AD_FREE_PRICE = 10000000;
const SETS = [
  { id: 'neon', n: 'Neon Night', items: [['skin', 'neon'], ['board', 'midnight'], ['fx', 'lightning'], ['frame', 'ring']], r: { g: 25, c: 2500 } },
  { id: 'ocean', n: 'Ocean Dream', items: [['skin', 'crystal'], ['board', 'ocean'], ['fx', 'stars'], ['sound', 'bubble']], r: { g: 20, c: 2000 } },
  { id: 'arcade', n: 'Pixel Arcade', items: [['skin', 'pixel'], ['fx', 'pixels'], ['boom', 'pixel'], ['sound', 'retro']], r: { g: 30, c: 3000 } },
  { id: 'cosmic', n: 'Cosmic Legend', items: [['skin', 'galaxy'], ['board', 'aurora'], ['fx', 'rainbow'], ['frame', 'legend']], r: { g: 150, c: 10000 } }
];
const SHOP_TABS2 = [{ id: 'feat', n: 'Featured' }, { id: 'chests', n: 'Chests' }, { id: 'boost', n: 'Boosters' }, { id: 'skin', n: 'Gem Skins' }, { id: 'board', n: 'Boards' }, { id: 'fx', n: 'Tap Effects' }, { id: 'boom', n: 'Explosions' }, { id: 'sound', n: 'Sounds' }, { id: 'fuse', n: 'FUSE Looks' }, { id: 'frame', n: 'Frames' }];
const SHOP_CHESTS = [{ t: 'silver', c: 700 }, { t: 'gold', c: 1800 }, { t: 'epic', g: 60 }, { t: 'legend', g: 180 }];
function dailyDeals() {
  const rng = mulberry(hashStr('deal' + today())), pool = shuffled(allItems().filter(x => x.it.p && !x.it.fest), rng).slice(0, 6);
  return pool.map((x, i) => ({ ...x, off: i === 0 ? 100 : [30, 40, 50][Math.floor(rng() * 3)] }));
}
function shelfItems() {
  const rng = mulberry(hashStr('shelf' + weekNum())), all = allItems().filter(x => !x.it.fest && !x.it.pass), pick = r => shuffled(all.filter(x => x.rar === r), rng)[0];
  return [pick('rare'), pick('epic'), pick('epic'), pick('legendary')].filter(Boolean).map(x => ({ ...x, ads: x.rar === 'legendary' ? 15 : x.rar === 'epic' ? 8 : 5 }));
}
function itemCard(cat, it, extra) {
  const r = rarity(it), own = owns(cat, it.id), eq = SAVE.eq[cat] === it.id;
  return `<div class="item r-${r} ${eq ? 'on' : ''}"><button class="ith" data-act="preview" data-v="${cat}:${it.id}">${itemThumb(cat, it.id)}<i class="rtag">${RAR[r]}</i></button><b>${esc(it.n)}</b><div class="ia">${extra != null ? extra : itemAction(cat, it, own, eq)}</div></div>`;
}
function itemAction(cat, it, own, eq) {
  const tr = SAVE.trial[cat] && SAVE.trial[cat].id === it.id, tleft = 10 - (SAVE.trialDay === today() ? SAVE.trialN : 0);
  if (eq && !tr) return '<em class="eq">Equipped</em>';
  if (own) return `<button class="btn mini" data-act="equip" data-v="${cat}:${it.id}">Equip</button>`;
  if (it.fest) return `<em>${FESTIVALS.find(f => f.id === it.fest).name} prize</em>`;
  if (it.pass) return `<em>Trap Pass tier ${it.pass}</em>`;
  if (it.g) return `<button class="btn mini gem" data-act="buy" data-v="${cat}:${it.id}">${ICO.gem}${fmt(it.g)}</button>`;
  return `<button class="btn mini" data-act="buy" data-v="${cat}:${it.id}">${ICO.coin}${fmt(price(it.p))}</button>${tr ? `<em class="tr">Trial · ${Math.max(1, Math.ceil((SAVE.trial[cat].until - Date.now()) / 6e4))}m</em>` : tleft > 0 && rarity(it) !== 'legendary' ? `<button class="btn mini ghost" data-act="trial" data-v="${cat}:${it.id}">Try 30m</button>` : ''}`;
}
function renderShop() {
  checkTrials(); if (!SHOP_TABS2.find(t => t.id === SHOPTAB)) SHOPTAB = 'feat'; const E = eco();
  const tabs = `<div class="tabs scrollx">${SHOP_TABS2.map(t => `<button class="tab ${SHOPTAB === t.id ? 'on' : ''}" data-act="shoptab" data-v="${t.id}">${t.n}</button>`).join('')}</div>`;
  let body = '';
  if (SHOPTAB === 'feat') {
    const deals = dailyDeals(), shelf = shelfItems(), gl = 5 - E.gemAds.n;
    body = `<div class="shead2"><b class="an">DAILY DEALS</b><small>New deals in ${dur(untilMidnight())}</small></div>
      <div class="grid">${deals.map((d, i) => { const own = owns(d.cat, d.it.id), p = Math.round(d.it.p * (100 - d.off) / 100);
        const act = own ? '<em class="eq">Owned</em>' : d.off === 100 ? (E.deal.free ? '<em>Claimed</em>' : `<button class="btn mini ad" data-act="dealfree" data-v="${i}">${ICO.play} FREE</button>`) : `<button class="btn mini" data-act="deal" data-v="${i}">${ICO.coin}${fmt(p)}</button><s>${fmt(d.it.p)}</s>`;
        return itemCard(d.cat, d.it, act).replace('<div class="item', `<div class="item deal${d.off === 100 ? ' free' : ''}`).replace('</button><b>', `</button><span class="off">${d.off === 100 ? 'FREE' : '−' + d.off + '%'}</span><b>`); }).join('')}</div>
      <button class="gemad ${gl > 0 ? '' : 'done'}" data-act="gemad">${ICO.gem}<span><b class="an">FREE GEMS</b><small>${gl > 0 ? `+3 gems per ad · ${gl} left today` : 'Come back tomorrow'}</small></span><i class="an">${gl > 0 ? '▶ +3' : '✓'}</i></button>
      <div class="shead2"><b class="an">AD SHELF</b><small>Watch ads, own the item · resets in ${dur(untilWeekEnd())}</small></div>
      <div class="shelf">${shelf.map(x => { const k = x.cat + ':' + x.it.id, got = E.shelf[k] || 0, own = owns(x.cat, x.it.id);
        return `<div class="shrow r-${x.rar}"><button class="ith" data-act="preview" data-v="${k}">${itemThumb(x.cat, x.it.id)}</button><span><i class="rtag">${RAR[x.rar]}</i><b>${esc(x.it.n)}</b><small>${CAT_N[x.cat]}</small><div class="prog"><i style="width:${Math.min(100, got / x.ads * 100)}%"></i></div></span>${own ? '<em class="eq">Owned</em>' : `<button class="btn mini ad" data-act="shelf" data-v="${k}:${x.ads}">${ICO.play} ${got}/${x.ads}</button>`}</div>`; }).join('')}</div>
      <div class="shead2"><b class="an">COLLECTIONS</b><small>Own the full set for a big bonus</small></div>
      <div class="sets">${SETS.map(st => { const have = st.items.filter(([c, id]) => owns(c, id)).length, done = have === st.items.length, got = E.sets[st.id];
        return `<div class="setc ${done ? 'done' : ''}"><div class="setth">${st.items.map(([c, id]) => `<button class="${owns(c, id) ? 'own' : ''}" data-act="preview" data-v="${c}:${id}">${itemThumb(c, id)}</button>`).join('')}</div><div class="setm"><b class="an">${st.n}</b><small>${have}/${st.items.length} owned</small><div class="chips">${rewardChips(st.r)}</div></div>${got ? '<em>✓</em>' : done ? `<button class="btn mini" data-act="setclaim" data-v="${st.id}">Claim</button>` : ''}</div>`; }).join('')}</div>
      <div class="adfree ${SAVE.adfree ? 'done' : ''}"><div><small>THE ULTIMATE ITEM</small><b class="an">AD-FREE FOREVER</b><em>Removes banner and between-level ads. Reward ads stay optional.</em>
        <div class="prog"><i style="width:${Math.min(100, SAVE.coins / AD_FREE_PRICE * 100)}%"></i></div><small>${fmt(Math.min(SAVE.coins, AD_FREE_PRICE))} / ${fmt(AD_FREE_PRICE)} coins</small></div>
        ${SAVE.adfree ? '<em class="eq">Owned</em>' : `<button class="btn mini" data-act="adfree" ${SAVE.coins < AD_FREE_PRICE ? 'disabled' : ''}>${ICO.coin}10M</button>`}</div>`;
  } else if (SHOPTAB === 'chests') {
    body = `<div class="cshop">${SHOP_CHESTS.map(x => { const C = CHEST[x.t]; return `<div class="cbuy ${x.t}"><div class="chbig">${chestArt(x.t)}</div><b class="an">${C.n}</b>
      <ul><li>${fmt(C.c[0])}–${fmt(C.c[1])} coins</li><li>${C.g[1] ? `${C.g[0] || 0}–${C.g[1]} gems` : 'Bonus gem chance'}</li><li>${Math.max(1, Math.floor(C.b))} booster${C.b >= 2 ? 's' : ''}${C.b < 1 ? ` (${Math.round(C.b * 100)}%)` : ''}</li><li>${C.item ? `${Math.round(C.item * 100)}% shop item` : 'No shop items'}</li></ul>
      <button class="btn mini ${x.g ? 'gem' : ''}" data-act="cbuy" data-v="${x.t}">${x.g ? ICO.gem + fmt(x.g) : ICO.coin + fmt(x.c)}</button></div>`; }).join('')}</div>
      <p class="muted sm ctr">Odds are shown on every chest. Win free chests by clearing levels.</p>`;
  } else if (SHOPTAB === 'boost') {
    body = `<div class="blist">${BOOSTERS.map(b => `<div class="brow">${boostIcon(b.id)}<span><b>${b.n} <i>×${SAVE.boost[b.id] || 0}</i></b><small>${b.d}</small></span><div class="bb2">${AD3.includes(b.id) ? `<button class="btn mini ad b3ad" data-act="bad3" data-v="${b.id}">${ICO.play} FREE ×${AD3_N}</button>` : ''}<button class="btn mini" data-act="bbuy" data-v="${b.id}:1">${ICO.coin}${fmt(b.p)}</button><button class="btn mini ghost" data-act="bbuy" data-v="${b.id}:5">×5 ${ICO.coin}${fmt(Math.round(b.p * 4.5))}</button></div></div>`).join('')}</div>
      <button class="btn ad" data-act="freeboost">${ICO.play} Free booster · watch ad</button>`;
  } else {
    const items = SHOP[SHOPTAB], order = { common: 0, rare: 1, epic: 2, legendary: 3, special: 4 }, coup = SAVE.coupons.length ? Math.max(...SAVE.coupons) : 0;
    body = `${coup ? `<div class="wknd">${coup}% coupon ready · applies to your next coin purchase</div>` : ''}<div class="grid">${items.slice().sort((a, b) => (a.p === 0 && !a.g && !a.fest && !a.pass ? -1 : 0) || order[rarity(a)] - order[rarity(b)]).map(it => itemCard(SHOPTAB, it)).join('')}</div>
      <p class="muted sm ctr">Tap any item to preview it · Legendary items: gems or the Ad Shelf only</p>`;
  }
  $('s-shop').innerHTML = `${head('Shop')}${tabs}<div class="scroll">${body}</div>`;
}
function itemPreview(cat, id) {
  const it = SHOP[cat].find(x => x.id === id); if (!it) return; const r = rarity(it), own = owns(cat, id), eq = SAVE.eq[cat] === id;
  const w = sheet(`<div class="prev r-${r}"><div class="prevstage"><div class="prevth">${itemThumb(cat, id)}</div><i class="glow"></i></div>
    <span class="rtag big">${RAR[r]}</span><h2 class="an ctr">${esc(it.n)}</h2><p class="muted ctr">${CAT_N[cat]}</p>
    <div class="previa">${itemAction(cat, it, own, eq)}</div></div>`);
  w.querySelectorAll('[data-act]').forEach(b => b.addEventListener('click', () => setTimeout(() => w.close(), 0)));
}

/* ---------------- 6. GEM ADS, DEALS, SHELF, SETS, CHESTS, AD-FREE ---------------- */
Object.assign(ACT, {
  lives: () => livesSheet(), chest: v => chestSheet(+v), spin: () => spinSheet(), adt: () => adtSheet(), preview: v => { const [c, id] = v.split(':'); itemPreview(c, id); },
  gemad: () => { const E = eco(); if (E.gemAds.n >= 5) return toast('Come back tomorrow'); showRewarded('gems', () => { E.gemAds.n++; addGems(3); save(); SFX.coin(); toast('+3 GEMS', 'ok'); renderShop(); }); },
  deal: v => { const d = dailyDeals()[+v], p = Math.round(d.it.p * (100 - d.off) / 100); if (owns(d.cat, d.it.id)) return; if (SAVE.coins < p) return toast(`You need ${fmt(p - SAVE.coins)} more coins`); addCoins(-p, false); SAVE.own[d.cat].push(d.it.id); equip(d.cat, d.it.id); SFX.win(); confetti(); toast(`${d.it.n} unlocked!`, 'ok'); },
  dealfree: v => { const E = eco(), d = dailyDeals()[+v]; if (E.deal.free || owns(d.cat, d.it.id)) return; showRewarded('deal', () => { E.deal.free = 1; SAVE.own[d.cat].push(d.it.id); equip(d.cat, d.it.id); SFX.win(); confetti(); toast(`${d.it.n} is yours!`, 'ok'); }); },
  shelf: v => { const [cat, id, n] = v.split(':'), E = eco(), k = cat + ':' + id; if (owns(cat, id)) return; showRewarded('shelf', () => { E.shelf[k] = (E.shelf[k] || 0) + 1; if (E.shelf[k] >= +n) { SAVE.own[cat].push(id); delete E.shelf[k]; equip(cat, id); confetti(120); SFX.victory(); toast(`${itemName(cat, id)} unlocked!`, 'ok'); } else { save(); toast(`${E.shelf[k]}/${n} · keep going`, 'ok'); renderShop(); } }); },
  setclaim: v => { const E = eco(), st = SETS.find(s => s.id === v); if (!st || E.sets[v] || !st.items.every(([c, id]) => owns(c, id))) return; E.sets[v] = 1; save(); revealReward(st.r, { title: `${st.n.toUpperCase()} COMPLETE`, sub: 'Collection bonus', onDone: renderShop }); },
  cbuy: v => { const x = SHOP_CHESTS.find(c => c.t === v); if (x.g) { if (SAVE.gems < x.g) return toast('Not enough gems'); addGems(-x.g); } else { if (SAVE.coins < x.c) return toast(`You need ${fmt(x.c - SAVE.coins)} more coins`); addCoins(-x.c, false); } const loot = chestLoot(v); revealReward(loot, { title: CHEST[v].n.toUpperCase() + '!', place: 'chest', onDone: renderShop }); },
  adfree: () => { if (SAVE.adfree) return; if (SAVE.coins < AD_FREE_PRICE) return toast('Not enough coins yet'); addCoins(-AD_FREE_PRICE, false); SAVE.adfree = true; save(); confetti(160); SFX.victory(); window.TT_BANNER_WANTED = false; toast('AD-FREE FOREVER!', 'ok'); renderShop(); }
});
const _maybeInter = maybeInterstitial;
maybeInterstitial = async function () { if (SAVE.adfree) return; if (Date.now() - (SAVE.lastReward || 0) < 3 * 60e3) return; return _maybeInter(); };
const _go = go;
go = function (n) { _go(n); window.TT_BANNER_WANTED = !SAVE.adfree; };

/* ---------------- 7. EVENT TICKETS (3 free per event per day) ---------------- */
const TIX_FREE = 3;
const tixLeft = id => Math.max(0, TIX_FREE - (eco().tix.used[id] || 0));
function useTix(id) { const t = eco().tix; t.used[id] = (t.used[id] || 0) + 1; save(); }

/* ---------------- 8. preRun gate: lives, event tickets, passive boosters only ---------------- */
const _preRun = preRun;
preRun = function (cfg, opt = {}) {
  if (cfg.mode === 'level' && livesOn() && lives().n < 1) return livesSheet(() => _preRun(cfg, opt));
  if (cfg.mode === 'event' && cfg.evId) {
    const id = cfg.evId, left = tixLeft(id);
    opt.extraHtml = (opt.extraHtml || '') + `<div class="tix ${left ? '' : 'out'}">${ICO.ticket}<span><b>${left ? `${left} of ${TIX_FREE} free tries today` : 'Free tries used'}</b><small>${left ? 'Then 1 ad = 1 more try' : 'Watch an ad for one more try'}</small></span></div>`;
    opt.onPlay = c => { if (tixLeft(id) > 0) { useTix(id); startRun(c, onRunEnd); return; }
      const w = sheet(`<div class="unl">${ICO.ticket}<h2 class="an ctr">ONE MORE TRY?</h2><p class="muted ctr">Your 3 free tries for today are used.</p><button class="btn ad big" data-a="ad">${ICO.play} +1 TRY · watch ad</button><button class="btn alt" data-a="no">Not now</button></div>`, { noClose: true, cls: 'lock' });
      w.querySelector('[data-a=ad]').onclick = () => showRewarded('ticket', () => { w.close(); startRun(c, onRunEnd); });
      w.querySelector('[data-a=no]').onclick = () => { w.close(); for (const k in c.boosts || {}) SAVE.boost[k]++; save(); }; };
  }
  if (cfg.mode === 'level' && livesOn()) opt.extraHtml = (opt.extraHtml || '') + `<div class="livesline">${livesPill()}<small>Losing costs 1 life</small></div>`;
  return _preRun(cfg, opt);
};

/* ---------------- 9. runs: lose a life, win a chest ---------------- */
const _processRun = processRun;
processRun = function (r) {
  const c = r.cfg; if (c.mode === 'level' && !r.win) loseLife();
  const o = _processRun(r);
  if (c.mode === 'level' && r.win) { const t = chestRoll(c.goal && c.goal.type === 'boss'); o.chestT = t; o.chestSlot = addChest(t); }
  return o;
};
const _levelResult = levelResult;
levelResult = function (r, o) {
  _levelResult(r, o);
  if (!o.chestT) return; const top = SHEETS[SHEETS.length - 1], earn = top && top.querySelector('.earn'); if (!earn) return;
  earn.insertAdjacentHTML('afterend', o.chestSlot >= 0 ? `<div class="chwon ${o.chestT}">${chestArt(o.chestT)}<span><b class="an">${CHEST[o.chestT].n} won!</b><small>Added to your chest slots</small></span></div>`
    : `<div class="chwon full">${chestArt(o.chestT)}<span><b class="an">Chest slots full!</b><small>Open a chest to make room. This one is lost.</small></span></div>`);
};

/* ---------------- 10. "SO CLOSE" continue (up to 2 per run) ---------------- */
function offerContinue(r) {
  SFX.over(); vib(60);
  const c = r.cfg, time = r.canTime, g = c.goal; let head = time ? "TIME'S UP!" : 'TRAPPED!', line = time ? 'Get 10 more seconds and finish it.' : 'Continue with 2 hearts and keep everything.', pct = 0;
  if (!time && g && (g.type === 'rounds' || g.type === 'clear')) { const done = g.type === 'clear' ? r.gems : r.taps, left = Math.max(1, g.value - done); pct = Math.min(99, done / g.value * 100); head = `${left} ROUND${left > 1 ? 'S' : ''} LEFT!`; line = left <= 2 ? 'You are SO close. Don\'t let FUSE win now.' : `${done} of ${g.value} done. Keep your progress.`; }
  else if (!time && c.boss && S) { pct = Math.min(99, (1 - S.bossHp / S.bossMax) * 100); head = `BOSS AT ${Math.max(1, Math.round(S.bossHp / S.bossMax * 100))}% HP!`; line = 'One more push takes him down.'; }
  else if (!time && c.bestRef) { pct = Math.min(99, r.score / c.bestRef * 100); head = r.score >= c.bestRef ? 'NEW RECORD RUN!' : `${fmt(c.bestRef - r.score)} FROM YOUR BEST`; line = 'Keep this run alive.'; }
  const lifeNote = c.mode === 'level' && livesOn() ? `<p class="muted sm ctr">Giving up costs 1 life</p>` : '';
  const w = sheet(`<div class="cont so">${fuseSVG('laugh')}<div class="bubble">${esc(pickR(TAUNT.lose))}</div>
    <h2 class="an ctr soh">${head}</h2>${pct ? `<div class="soprog"><i style="width:${pct.toFixed(0)}%"></i><b>${pct.toFixed(0)}%</b></div>` : ''}<p class="muted ctr">${line}</p>
    <div class="ring5"><span class="an" id="c5">7</span></div>
    <button class="btn ad big" data-a="ad">${ICO.play} ${time ? '+10 SECONDS' : 'CONTINUE'}<small class="adsub">watch an ad${S && S.revives ? ' · last chance' : ''}</small></button>
    <button class="btn alt" data-a="no">Give up</button>${lifeNote}</div>`, { noClose: true, cls: 'lock' });
  let n = 7, done = false;
  const tick = setInterval(() => { n--; const e = w.querySelector('#c5'); if (e) e.textContent = Math.max(0, n); if (n <= 0) end(); }, 1000);
  const end = () => { if (done) return; done = true; clearInterval(tick); w.close(); settle(r); };
  w.querySelector('[data-a=no]').onclick = end;
  w.querySelector('[data-a=ad]').onclick = () => { if (done) return; done = true; clearInterval(tick); showRewarded(time ? 'time' : 'revive', () => { w.close(); reviveRun(time ? 'time' : 'heart'); }); };
}

/* ---------------- 11. IN-GAME BOOSTER BAR ---------------- */
function boostLive(k) { if (!S) return false; if (k === 'auto') return S.freezeT > 0; if (k === 'slow') return S.slowN > 0; if (k === 'radar') return $('stage').classList.contains('radar'); return false; }
function boostKey() { return S ? [S.idx, S.phase === 'play' ? 1 : 0, ...IG_BOOSTS.map(k => (SAVE.boost[k] || 0) + (boostLive(k) ? 'L' : '') + (S.usedAt && S.usedAt[k] === S.idx ? 'U' : ''))].join('/') : ''; }
/* the bar refreshes itself: new round, a booster running out, a refill */
setInterval(() => { if (!S || !S.running || S.ended) return; const bar = $('boostbar'); if (bar && bar._key !== boostKey()) renderBoostBar(); }, 250);
function adBoost3(k) {
  const name = BOOSTERS.find(b => b.id === k).n; MUSIC.pause(true); paused = true; app().classList.add('paused');
  const w = sheet(`<div class="unl igb ig3">${boostIcon(k)}<span class="x3 an">×${AD3_N}</span><h2 class="an ctr">+${AD3_N} ${esc(name.toUpperCase())}</h2><p class="muted ctr">Game paused. Watch one ad and get ${AD3_N} ${esc(name)} boosters. Run out again? Watch again.</p>
    <button class="btn ad big" data-a="ad">${ICO.play} WATCH AD · GET ${AD3_N}</button><button class="btn alt" data-a="no">Back to the game</button></div>`, { noClose: true, cls: 'lock' });
  const back = () => { w.close(); resumeRun(); renderBoostBar(); };
  w.querySelector('[data-a=no]').onclick = back;
  w.querySelector('[data-a=ad]').onclick = () => showRewarded('ingame', () => { if (!S) return w.close(); SAVE.boost[k] = (SAVE.boost[k] || 0) + AD3_N; save(); SFX.coin && SFX.coin(); toast(`+${AD3_N} ${name}`, 'ok'); back(); });
}
const IG_BOOSTS = ['xray', 'auto', 'heart', 'slow', 'radar'], IG_AD_MAX = 3, IG_NAME = { xray: 'Skip', auto: 'Freeze', heart: 'Heart', slow: 'Slow-Mo', radar: 'Radar' };
/* these three refill ×3 per ad, every time they run out — no per-run cap */
const AD3 = ['auto', 'heart', 'slow'], AD3_N = 3;
const noHeartRun = () => !!(S && (S.cfg.noHeartLoss || S.cfg.noHeartBoost || app().classList.contains('nohearts')));
function renderBoostBar() {
  if (!S) return; const bar = $('boostbar'); if (S.cfg.noBoost) { bar.innerHTML = ''; bar.classList.remove('on'); return; } bar.classList.add('on');
  S.adB = S.adB || 0; S.adUsed = S.adUsed || {}; S.usedAt = S.usedAt || {};
  bar._key = boostKey();
  bar.innerHTML = IG_BOOSTS.map(k => { const n = SAVE.boost[k] || 0, live = boostLive(k), cool = !live && S.usedAt[k] === S.idx, a3 = AD3.includes(k), off = k === 'heart' && noHeartRun();
    const adOk = !off && !n && (a3 || (S.adB < IG_AD_MAX && !S.adUsed[k])), glow = adOk && a3;
    return `<button class="bb ${cool ? 'used' : ''} ${live ? 'live' : ''} ${off || (!n && !adOk) ? 'lock' : ''} ${glow && !live && !cool ? 'adglow' : ''}" data-b="${k}" aria-label="${BOOSTERS.find(b => b.id === k).n}">${boostIcon(k)}<small>${live ? (k === 'slow' ? `ON · ${S.slowN}` : 'ON') : cool ? 'Next round' : IG_NAME[k]}</small>${n ? `<i class="bn">${n}</i>` : glow ? `<i class="bn ad">▶ +${AD3_N}</i>` : adOk ? `<i class="bn ad">▶ AD</i>` : ''}</button>`; }).join('');
}
function useBoost(k) {
  if (!S || !S.running || S.ended || paused || S.count > 0 || S.cfg.noBoost) return;
  S.usedAt = S.usedAt || {}; if (S.usedAt[k] === S.idx) return toast('Once per challenge');
  if (k === 'heart' && noHeartRun()) return toast(S.cfg.noHeartBoost ? 'One heart. That is the rule.' : 'No hearts in this mode');
  if (!(SAVE.boost[k] > 0)) return adBoost(k);
  if (k === 'heart') { if (S.hearts >= S.maxHearts && S.maxHearts >= 5) return toast('Hearts are full'); if (S.hearts >= S.maxHearts) S.maxHearts++; }
  const needPlay = k === 'xray' || k === 'auto' || k === 'radar'; if (needPlay && S.phase !== 'play') return;
  SAVE.boost[k]--; save(); S.usedAt[k] = S.idx;
  if (k === 'xray') { S.phase = 'result'; S.pt = 0; S.idx++; $('stage').insertAdjacentHTML('beforeend', '<div class="verdict sh"><b class="an">SKIPPED</b><span>No heart lost</span></div>'); toast('SKIP'); }
  else if (k === 'slow') { S.slowN = 3; toast('SLOW-MO · 3 challenges'); }
  else if (k === 'auto') { S.freezeT = 3; toast('TIMER FROZEN · 3s'); }
  else if (k === 'heart') { S.hearts++; renderHud(); toast('+1 HEART', 'ok'); }
  else if (k === 'radar') { const st = $('stage'); st.classList.add('radar'); clearTimeout(S.radarT); S.radarT = setTimeout(() => st.classList.remove('radar'), 3000); toast('BOMB RADAR · 3s'); }
  SFX.fever(); vib(20); renderBoostBar();
}
function adBoost(k) {
  if (AD3.includes(k)) return adBoost3(k);
  if (S.adB >= IG_AD_MAX) return toast('Ad boosters used up for this run'); if (S.adUsed[k]) return toast('Already refilled this run');
  const name = BOOSTERS.find(b => b.id === k).n; MUSIC.pause(true); paused = true; app().classList.add('paused');
  const w = sheet(`<div class="unl igb">${boostIcon(k)}<h2 class="an ctr">+1 ${esc(name.toUpperCase())}</h2><p class="muted ctr">The game is paused. Watch an ad, then it's yours. ${IG_AD_MAX - S.adB} ad booster${IG_AD_MAX - S.adB > 1 ? 's' : ''} left this run.</p>
    <button class="btn ad big" data-a="ad">${ICO.play} WATCH AD</button><button class="btn alt" data-a="no">Back to the game</button></div>`, { noClose: true, cls: 'lock' });
  const back = () => { w.close(); resumeRun(); renderBoostBar(); };
  w.querySelector('[data-a=no]').onclick = back;
  w.querySelector('[data-a=ad]').onclick = () => showRewarded('ingame', () => { if (!S) return w.close(); SAVE.boost[k] = (SAVE.boost[k] || 0) + 1; S.adB++; S.adUsed[k] = 1; save(); toast(`+1 ${name}`, 'ok'); back(); });
}

ACT.bad3 = k => { if (!AD3.includes(k)) return; const b = BOOSTERS.find(x => x.id === k); showRewarded('booster', () => { SAVE.boost[k] = (SAVE.boost[k] || 0) + AD3_N; save(); SFX.coin && SFX.coin(); toast(`+${AD3_N} ${b.n}`, 'ok'); renderShop(); }); };
