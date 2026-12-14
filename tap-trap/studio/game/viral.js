/* ============================================================
   Tap Trap — Engagement & viral layer
   1. Result screen: near-miss + instant retry, auto next level, coin multiplier wheel
   2. In-run surprises: golden gem drop, Lucky Round
   3. Retention: play streak + Streak Freeze, welcome-back gift, smarter notifications
   4. Viral: pro share card with avatar + Friend Challenge codes
   5. Long-term: Collection Album, sawtooth difficulty + soft easing after fails
   ============================================================ */

/* ---------------- 1. RESULT SCREEN ---------------- */
function quickStart(cfg) {
  if (cfg.mode === 'level' && livesOn() && lives().n < 1) return livesSheet(() => startRun(cfg, onRunEnd));
  startRun(cfg, onRunEnd);
}
const MW_SEG = [2, 3, 2, 5, 2, 3, 2];
function multWheel(host, coins, onUsed) {
  host.insertAdjacentHTML('beforeend', `<div class="mwheel"><div class="mwsegs">${MW_SEG.map(m => `<span class="m${m}">×${m}</span>`).join('')}</div><i class="mwneedle"></i>
    <button class="btn ad big mwgo">${ICO.play} STOP &amp; WATCH AD<small class="adsub">multiply your ${fmt(coins)} coins</small></button></div>`);
  const box = host.querySelector('.mwheel'), nd = box.querySelector('.mwneedle'), segs = box.querySelector('.mwsegs');
  requestAnimationFrame(() => nd.style.setProperty('--mwx', (segs.clientWidth * .86) + 'px'));
  box.querySelector('.mwgo').onclick = () => {
    if (box.classList.contains('stop')) return;
    const bx = segs.getBoundingClientRect(), nx = nd.getBoundingClientRect(), p = Math.min(.999, Math.max(0, (nx.left + nx.width / 2 - bx.left) / bx.width));
    const k = Math.floor(p * MW_SEG.length), m = MW_SEG[k];
    nd.style.transform = 'none'; nd.style.left = (p * 100) + '%'; box.classList.add('stop'); segs.children[k].classList.add('hit'); SFX.coin && SFX.coin(); vib(25); onUsed && onUsed();
    const b = box.querySelector('.mwgo'); b.innerHTML = `<b class="an">×${m}</b> WATCH AD · +${fmt(coins * (m - 1))} coins`;
    b.onclick = () => showRewarded('coins', () => { addCoins(coins * (m - 1)); SFX.victory && SFX.victory(); confetti(60); toast(`×${m}! +${fmt(coins * (m - 1))} coins`, 'ok'); box.classList.add('done'); b.disabled = true; b.innerHTML = `${ICO.coin} ×${m} COLLECTED`; });
  };
}
{
  const _lr = levelResult;
  levelResult = function (r, o) {
    const c = r.cfg, n = c.level;
    /* soft easing memory: count fails on this level */
    SAVE.lvFail = SAVE.lvFail || {};
    if (r.win) delete SAVE.lvFail[n]; else SAVE.lvFail[n] = (SAVE.lvFail[n] || 0) + 1;
    save();
    _lr(r, o);
    const w = SHEETS[SHEETS.length - 1]; if (!w) return; const res = w.querySelector('.res'); if (!res) return;
    /* coin multiplier wheel replaces the plain 2× button */
    const x2 = res.querySelector('[data-a=x2]');
    if (x2 && o.coins > 0) { const holder = document.createElement('div'); x2.replaceWith(holder); multWheel(holder, o.coins, () => stopAuto()); }
    let stopAuto = () => { };
    if (!r.win) {
      /* near-miss: how close was it */
      const g = c.goal; let line = '', pct = 0;
      if (g && (g.type === 'rounds' || g.type === 'clear')) { const done = g.type === 'clear' ? r.gems : r.taps, left = Math.max(1, g.value - done); pct = Math.min(99, Math.round(done / g.value * 100)); line = left === 1 ? 'ONE round from clearing it!' : `Only ${left} rounds from clearing it!`; }
      else if (c.boss && r.cfg.boss) { line = 'The boss is hurt. One more try!'; pct = 60; }
      const tries = SAVE.lvFail[n] || 1;
      const h2 = res.querySelector('h2');
      let anc = h2; while (anc && anc.parentElement && anc.parentElement !== res) anc = anc.parentElement;
      if (anc && line) anc.insertAdjacentHTML('afterend', `<div class="nearmiss"><b class="an">${line}</b><div class="soprog"><i style="width:${pct}%"></i><b>${pct}%</b></div><small>${tries >= 3 ? 'FUSE is getting nervous. Next try is a bit kinder.' : `Attempt ${tries} · winners keep pressing retry`}</small></div>`);
      const rt = res.querySelector('[data-a=retry]');
      const wh = res.querySelector('.mwheel'); if (rt && wh) wh.parentElement.before(rt);
      if (rt) { rt.classList.add('qretry'); rt.innerHTML = `<span class="an">⚡ RETRY</span><small>instant · same level</small>`; rt.onclick = () => { w.close(); after(() => quickStart(levelCfg(n))); }; }
    } else if (n < LEVELS_LIVE) {
      /* auto next level with a teaser of what's coming */
      const nx = res.querySelector('[data-a=next]');
      if (nx) {
        const nc = levelCfg(n + 1), t = levelType(n + 1), tag = nc.boss ? `BOSS: ${nc.boss.name}` : (LT[t] ? LT[t].n : 'Classic');
        const sub = `<small class="nxsub">Level ${n + 1} · ${esc(tag)}</small>`;
        nx.classList.add('nx2'); nx.innerHTML = `<span class="an">NEXT LEVEL</span>${sub}`;
        const hasPost = o.unlocks.length || SAVE.box >= 5 || (SAVE.maxLv > 3 && !SAVE.notifAsked && window.TT_NOTIF);
        if (!hasPost) {
          let s = 4; nx.classList.add('auto'); nx.innerHTML = `<span class="an">NEXT LEVEL <em class="cd">${s}</em></span>${sub}<i class="autobar"></i>`;
          const iv = setInterval(() => { if (!w.isConnected) return clearInterval(iv); s--; const e = nx.querySelector('.cd'); if (e) e.textContent = s; if (s <= 0) { clearInterval(iv); nx.click(); } }, 1000);
          stopAuto = () => { clearInterval(iv); nx.classList.remove('auto'); nx.innerHTML = `<span class="an">NEXT LEVEL</span>${sub}`; };
          w.addEventListener('pointerdown', e => { if (!e.target.closest('[data-a=next]')) stopAuto(); }, { capture: true });
        }
      }
    }
    resDock(res);
  };
}

/* the actions always sit in a dock at the bottom of the result sheet: no scrolling to find NEXT */
function resDock(res) {
  if (res.querySelector('.resdock')) return;
  const main = res.querySelector('[data-a=next], [data-a=retry]'); if (!main) return;
  const dock = document.createElement('div'); dock.className = 'resdock';
  const wh = res.querySelector('.mwheel'); if (wh) dock.appendChild(wh.parentElement === res ? wh : wh.parentElement);
  dock.appendChild(main);
  const row = res.querySelector('.row2'); if (row) dock.appendChild(row);
  res.appendChild(dock); res.classList.add('docked');
}

/* ---------------- 2. IN-RUN SURPRISES ---------------- */
{
  const _nc = nextChallenge;
  nextChallenge = function () {
    _nc();
    if (!S || S.luckyUsed || S.idx < 2 || S.isBoss || S.cfg.noLucky) return;
    if (Math.random() < .07) {
      S.luckyNow = 1; S.luckyUsed = 1;
      const wc = $('word').querySelector('.wcat'); if (wc) { wc.textContent = 'LUCKY ROUND · 2× POINTS + COINS'; wc.classList.add('lucky'); }
      $('word').classList.add('luckyw'); vib([15, 30, 15]);
    }
  };
  const _bp = beginPlay;
  beginPlay = function () {
    _bp();
    if (!S || S.gemDropUsed || S.idx < 2 || S.cfg.mode === 'passplay') return;
    if (Math.random() < .08) { S.gemDropUsed = 1; setTimeout(gemDrop, 350 + Math.random() * 700); }
  };
  const _rs = resolve;
  resolve = function (ok, why) {
    const lucky = S && S.luckyNow && S.phase === 'play', before = S ? S.score : 0;
    _rs(ok, why);
    if (!lucky || !S) return; S.luckyNow = 0; $('word').classList.remove('luckyw');
    if (S.score > before) { const add = S.score - before; S.score += add; S.coinsBonus += 25; toast(`LUCKY! +${fmt(add)} · +25 coins`, 'ok'); }
  };
}
function gemDrop() {
  if (!S || !S.running || S.ended || S.phase !== 'play') return;
  const sw = $('stagewrap'), g = Math.random() < .12 ? 25 : 5 + Math.floor(Math.random() * 6);
  const el = document.createElement('button'); el.className = 'gdrop' + (g >= 25 ? ' mega' : ''); el.setAttribute('aria-label', 'Golden gem');
  el.innerHTML = `${ICO.gem}<b class="an">+${g}</b>`;
  el.style.top = (18 + Math.random() * 40) + '%'; el.style.setProperty('--gw', (sw.clientWidth + 80) + 'px');
  sw.appendChild(el);
  const grab = e => { e.stopPropagation(); e.preventDefault(); if (el.dataset.got) return; el.dataset.got = 1; addGems(g); SFX.coin && SFX.coin(); vib(30); el.classList.add('got'); toast(`GOLDEN GEM · +${g} gems`, 'ok'); setTimeout(() => el.remove(), 600); };
  el.addEventListener('pointerdown', grab);
  setTimeout(() => { if (!el.dataset.got) { el.classList.add('gone'); setTimeout(() => el.remove(), 400); } }, 2800);
}

/* ---------------- 3. RETENTION ---------------- */
/* Streak Freeze: protects the daily streak on a missed day (max 2 held) */
const SFZ_MAX = 2, SFZ_GEMS = 40;
const sfz = () => SAVE.sfz || 0;
{
  const _dl = dailyLogin;
  dailyLogin = function () {
    const d = today();
    if (SAVE.daily.last && SAVE.daily.last !== d && SAVE.daily.streak >= 1) {
      const gap = Math.round((new Date(d) - new Date(SAVE.daily.last)) / 864e5);
      if (gap >= 2 && sfz() >= gap - 1) {
        SAVE.sfz = sfz() - (gap - 1);
        const y = new Date(d); y.setDate(y.getDate() - 1); SAVE.daily.last = y.toISOString().slice(0, 10); save();
        setTimeout(() => toast(`❄ Streak Freeze saved your ${SAVE.daily.streak}-day streak!`, 'ok'), 900);
      }
    }
    return _dl();
  };
}
function streakSheet() {
  const s = SAVE.daily.streak || 0, f = sfz(), adToday = (SAVE.sfzAd || '') === today();
  const w = sheet(`<div class="stk"><div class="stkfire"><i class="stkglow"></i>${sv(EV_ICONS.fire, '0 0 100 100', 'ic')}<b class="an">${s}</b></div>
    <h2 class="an ctr">${s ? `${s}-DAY STREAK` : 'START A STREAK'}</h2><p class="muted ctr">Play every day to keep it alive. Day 7 gives a chest, and every week the rewards grow.</p>
    <div class="stkdays">${[1, 2, 3, 4, 5, 6, 7].map(k => `<span class="${k <= ((s - 1) % 7) + 1 && s ? 'on' : ''}">${k === 7 ? ICO.chest : k}</span>`).join('')}</div>
    <div class="sfzbox"><div class="sfzic">❄</div><span><b>Streak Freeze · ${f}/${SFZ_MAX}</b><small>Missed a day? A freeze saves your streak automatically.</small></span></div>
    ${f < SFZ_MAX ? `<button class="btn ad big" data-a="ad" ${adToday ? 'disabled' : ''}>${ICO.play} ${adToday ? 'Free freeze used today' : 'FREE FREEZE · watch ad'}</button><button class="btn pri" data-a="gem">${ICO.gem} Buy freeze · ${SFZ_GEMS}</button>` : `<p class="ctr sfzfull">Fully protected. Two freezes ready.</p>`}
    <button class="btn alt" data-a="ok">Got it</button></div>`);
  const fin = () => { save(); w.close(); streakSheet(); renderHome(); };
  const ad = w.querySelector('[data-a=ad]'); if (ad && !adToday) ad.onclick = () => showRewarded('streak', () => { SAVE.sfz = Math.min(SFZ_MAX, sfz() + 1); SAVE.sfzAd = today(); toast('+1 Streak Freeze ❄', 'ok'); fin(); });
  const gm = w.querySelector('[data-a=gem]'); if (gm) gm.onclick = () => { if (SAVE.gems < SFZ_GEMS) return toast(`You need ${SFZ_GEMS - SAVE.gems} more gems`); addGems(-SFZ_GEMS); SAVE.sfz = Math.min(SFZ_MAX, sfz() + 1); toast('+1 Streak Freeze ❄', 'ok'); fin(); };
  w.querySelector('[data-a=ok]').onclick = () => w.close();
}
ACT.streak = streakSheet;

/* home: streak flame next to the player's level */
{
  const _rh = renderHome;
  renderHome = function () {
    _rh();
    const sm = document.querySelector('#s-home .top .prof small'); if (!sm || sm.querySelector('.stkpill')) return;
    const s = SAVE.daily.streak || 0;
    const pill = document.createElement('i'); pill.className = 'stkpill' + (s ? '' : ' off'); pill.innerHTML = `${sv(EV_ICONS.fire, '0 0 100 100', '')}<b>${s}</b>${sfz() ? '<em>❄</em>' : ''}`;
    pill.onclick = e => { e.stopPropagation(); streakSheet(); };
    sm.appendChild(pill);
  };
  RENDER.home = renderHome;
}

/* notifications: clear, plain-English plan (heads-up pop-ups on the "tt_alerts" channel) */
window.TT_NOTIF_PLAN = function () {
  const out = [], now = Date.now(), at = (d, h, m = 0) => { const t = new Date(now); t.setDate(t.getDate() + d); t.setHours(h, m, 0, 0); return t; };
  const s = SAVE.daily.streak || 0, playedToday = SAVE.daily.last === today(), lv = (SAVE.maxLv || 1);
  let st = at(playedToday ? 1 : 0, 19, 30); if (st.getTime() < now + 6e4) st = at(1, 19, 30);
  out.push({ id: 101, title: s > 1 ? `🔥 ${s}-day streak! Don't let it go boom 💣` : '💣 New bombs are hidden. Tap smart!', body: s > 1 ? `Tap in for one quick level before midnight to keep it.${sfz() ? ' (A Streak Freeze is ready if you need it.)' : ''}` : `Level ${lv} is ready. Tap the gems, dodge the bombs. One try?`, schedule: { at: st } });
  try {
    const E = eco(), ready = E.chests.filter(ch => ch && ch.start).map(chestLeft).filter(ms => ms > 6e4).sort((a, b) => a - b)[0];
    if (ready) out.push({ id: 102, title: '🎁 Your chest is ready. Tap to open!', body: 'Coins, gems and boosters inside. Grab them before the timer goes boom.', schedule: { at: new Date(now + ready) } });
  } catch (e) { }
  try { if (livesOn() && lives().n < LIFE_MAX) { const full = (LIFE_MAX - lives().n - 1) * LIFE_MS + nextLife(); if (full > 6e4) out.push({ id: 103, title: '❤️ Lives full! Time to tap', body: 'All 5 lives are back. Tap fast, skip the bombs, beat your next level.', schedule: { at: new Date(now + full) } }); } } catch (e) { }
  { const t = new Date(now), dd = (8 - t.getDay()) % 7 || 7; out.push({ id: 104, title: '🏆 New Tap Trap events are live', body: 'New rules, new bombs, new rewards. Tap to play.', schedule: { at: at(dd, 11, 0) } }); }
  out.push({ id: 105, title: '🎡 Free Lucky Spin ready. Tap to spin!', body: 'Free coins and gems on the wheel. No bombs on this one.', schedule: { at: at(1, 12, 15) } });
  out.push({ id: 106, title: '⚡ 5 new tap challenges today', body: 'Fast taps, tricky bombs, bonus rewards. Can you clear all 5?', schedule: { at: at(2, 18, 0) } });
  out.push({ id: 107, title: '💣 The bombs missed you!', body: 'A welcome-back gift is waiting: 500 coins + free boosters. Tap to claim.', schedule: { at: at(5, 18, 30) } });
  return out.map(n => Object.assign(n, { isExactNotification: false, channelId: 'tt_alerts', smallIcon: 'ic_stat_icon', iconColor: '#743ae8' }));
};

/* ---------------- 4. VIRAL: share card + Friend Challenge ---------------- */
const B36 = n => n.toString(36).toUpperCase();
function chalCode(lv, ms) {
  const v = lv * 10000 + Math.min(9999, Math.max(100, Math.round(ms))), body = B36(v);
  let sum = 0; for (const ch of body) sum = (sum * 31 + ch.charCodeAt(0)) % 36; return 'TT' + body + B36(sum);
}
function readCode(code) {
  const c = String(code || '').toUpperCase().replace(/[^A-Z0-9]/g, ''); if (!c.startsWith('TT') || c.length < 5) return null;
  const body = c.slice(2, -1), chk = c.slice(-1); let sum = 0; for (const ch of body) sum = (sum * 31 + ch.charCodeAt(0)) % 36;
  if (B36(sum) !== chk) return null; const v = parseInt(body, 36); if (!v) return null;
  const lv = Math.floor(v / 10000), ms = v % 10000; if (lv < 1 || lv > LEVELS_LIVE || ms < 100) return null; return { lv, ms, code: c };
}
function svgImg(svgStr) { return new Promise(res => { const i = new Image(); i.onload = () => res(i); i.onerror = () => res(null); i.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svgStr.replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" width="400" height="400" ')); }); }
async function proShareCanvas(r, label, code) {
  const c = document.createElement('canvas'); c.width = 1080; c.height = 1920; const x = c.getContext('2d');
  const g = x.createLinearGradient(0, 0, 0, 1920); g.addColorStop(0, '#9a6df5'); g.addColorStop(.45, '#5a24c9'); g.addColorStop(1, '#170642'); x.fillStyle = g; x.fillRect(0, 0, 1080, 1920);
  x.save(); x.translate(540, 760); x.fillStyle = 'rgba(255,255,255,.06)'; for (let i = 0; i < 18; i++) { x.rotate(Math.PI / 9); x.beginPath(); x.moveTo(0, 0); x.lineTo(-90, -1400); x.lineTo(90, -1400); x.closePath(); x.fill(); } x.restore();
  x.textAlign = 'center'; x.fillStyle = '#fff'; x.font = '150px Anton, Impact, sans-serif'; x.fillText('TAP', 400, 230); x.fillStyle = '#ff3b5c'; x.fillText('TRAP', 690, 230);
  const av = await svgImg(frameSVG(SAVE.eq.frame)); if (av) { x.save(); x.shadowColor = 'rgba(0,0,0,.45)'; x.shadowBlur = 40; x.drawImage(av, 340, 330, 400, 400); x.restore(); }
  x.fillStyle = '#fff'; x.font = '700 64px Outfit, sans-serif'; x.fillText(SAVE.name, 540, 800);
  x.fillStyle = 'rgba(255,255,255,.75)'; x.font = '600 46px Outfit, sans-serif'; x.fillText(label, 540, 870);
  const win = r.win !== false, stars = r.cfg.mode === 'level' && win ? (SAVE.lv[r.cfg.level] || 0) : 0;
  x.font = '230px Anton, Impact, sans-serif'; x.fillStyle = '#fff'; x.fillText(win ? (r.avg ? `${r.avg}ms` : fmt(r.score)) : fmt(r.score), 540, 1130);
  x.fillStyle = 'rgba(255,255,255,.8)'; x.font = '600 44px Outfit, sans-serif'; x.fillText(r.avg ? 'average reaction time' : 'points', 540, 1200);
  if (stars) { x.font = '110px sans-serif'; x.fillText('★'.repeat(stars) + '☆'.repeat(3 - stars), 540, 1340); }
  x.fillStyle = '#fff'; roundRect(x, 150, 1420, 780, 230, 60); x.fill();
  x.fillStyle = '#743ae8'; x.font = '78px Anton, Impact, sans-serif'; x.fillText('CAN YOU BEAT ME?', 540, 1515);
  if (code) { x.fillStyle = '#ff3b5c'; x.font = '700 58px Outfit, sans-serif'; x.fillText(`Code: ${code}`, 540, 1600); }
  x.fillStyle = 'rgba(255,255,255,.85)'; x.font = '600 42px Outfit, sans-serif'; x.fillText('Free on Google Play · Tap Trap', 540, 1760);
  return c;
}
shareRun = async function (r) {
  const lvl = r.cfg.mode === 'level' ? r.cfg.level : r.cfg.chal ? r.cfg.chal.lv : 0, label = lvl ? `Level ${lvl}` : r.cfg.title;
  const code = lvl && r.avg && r.win !== false ? chalCode(lvl, r.avg) : '';
  const text = code ? `I cleared Level ${lvl} in Tap Trap with a ${r.avg}ms reaction 😈 Beat me! Enter code ${code} in Modes → Friend Challenge.\n${PLAY_URL}`
    : `I scored ${fmt(r.score)} in Tap Trap (${label})! 😈 Can you beat me?\n${PLAY_URL}`;
  try { const cv = await proShareCanvas(r, label, code); if (window.TT_SHARE_IMG) return window.TT_SHARE_IMG(cv, text); if (navigator.canShare) { const b = await new Promise(res => cv.toBlob(res, 'image/png')); const f = new File([b], 'tap-trap.png', { type: 'image/png' }); if (navigator.canShare({ files: [f] })) return navigator.share({ files: [f], text }); } } catch (e) { }
  shareText(text);
};
function friendSheet(pre) {
  const w = sheet(`<div class="fch">${fuseSVG('smug')}<h2 class="an ctr">FRIEND CHALLENGE</h2><p class="muted ctr">Got a code from a friend? Play their level and beat their reaction time. Win and you both look good. You get the gems.</p>
    <input class="fcin an" maxlength="12" placeholder="TT······" value="${esc(pre || '')}" autocomplete="off" autocapitalize="characters">
    <button class="btn pri big" data-a="go">${ICO.play} ACCEPT CHALLENGE</button>
    <p class="muted sm ctr">Clear any level, tap SHARE and your own code goes out with it.</p></div>`);
  const inp = w.querySelector('.fcin');
  w.querySelector('[data-a=go]').onclick = () => {
    const d = readCode(inp.value); if (!d) { inp.classList.add('bad'); setTimeout(() => inp.classList.remove('bad'), 500); return toast('That code doesn\'t look right'); }
    w.close(); const cfg = levelCfg(d.lv); Object.assign(cfg, { mode: 'friend', title: `Beat ${d.ms}ms`, chal: d, revive: false, onSettle: friendResult, noLucky: true });
    preRun(cfg, { title: `Level ${d.lv} · beat ${d.ms}ms`, extraHtml: `<div class="intro">${ICO.info}<span>Clear the level with an average reaction under <b>${d.ms}ms</b>. Reward: 30 gems.</span></div>` });
  };
  setTimeout(() => inp.focus(), 250);
}
function friendResult(r, o) {
  const d = r.cfg.chal, beat = r.win && r.avg && r.avg <= d.ms; SAVE.fch = SAVE.fch || {};
  const first = beat && !SAVE.fch[d.code]; if (first) { SAVE.fch[d.code] = 1; addGems(30); save(); }
  beat ? (SFX.victory(), confetti(120)) : SFX.over();
  const w = sheet(`<div class="res ${beat ? 'win' : 'lose'}"><div class="resfuse">${fuseSVG(beat ? 'shock' : 'laugh')}</div>
    <h2 class="an ctr">${beat ? 'CHALLENGE WON!' : r.win ? 'TOO SLOW!' : 'TRAPPED!'}</h2>
    <div class="vsrow"><span><small>Friend</small><b class="an">${d.ms}ms</b></span><i class="an">VS</i><span><small>You</small><b class="an">${r.win && r.avg ? r.avg + 'ms' : '—'}</b></span></div>
    ${first ? `<div class="earn"><span class="cp">${ICO.gem}<b>+30</b></span></div>` : beat ? '<p class="muted ctr">Already won this one. Gems are paid once per code.</p>' : ''}
    ${r.win && r.avg ? `<button class="btn ad" data-a="send">${ICO.share} SEND YOUR CODE BACK</button>` : ''}
    <button class="btn pri big" data-a="again">TRY AGAIN</button><button class="btn alt" data-a="home">HOME</button></div>`, { noClose: true, cls: 'lock' });
  const sb = w.querySelector('[data-a=send]'); if (sb) sb.onclick = () => shareRun(r);
  w.querySelector('[data-a=again]').onclick = () => { w.close(); friendSheet(d.code); };
  w.querySelector('[data-a=home]').onclick = () => { w.close(); go('home'); };
}
ACT.friend = () => friendSheet();
{
  const _rm = renderModes;
  renderModes = function () {
    _rm();
    const sc = $('s-modes').querySelector('.scroll'); if (!sc || sc.querySelector('.fcard2')) return;
    sc.insertAdjacentHTML('afterbegin', `<button class="fcard2" data-act="friend"><span class="fcic">${ICO.vs}</span><span><small>Play with friends</small><b class="an">Friend Challenge</b><em>Enter a code · beat their time · win 30 gems</em></span><i>›</i></button>`);
  };
  RENDER.modes = renderModes;
}

/* ---------------- 5. LONG-TERM ---------------- */
/* sawtooth difficulty + quiet easing after 3 fails */
{
  const _lc = levelCfg;
  levelCfg = function (n) {
    const cfg = _lc(n), i = (n - 1) % 100 + 1, k = i % 10;
    if (!cfg.boss && (k === 1 || k === 2)) { cfg.speed = (cfg.speed || 1) * .92; cfg.dOff = Math.max(0, (cfg.dOff || 0) - 1); cfg.breather = 1; }
    if (!cfg.boss && (k === 8 || k === 9)) cfg.speed = (cfg.speed || 1) * 1.05;
    const f = (SAVE.lvFail || {})[n] || 0;
    if (f >= 1 && f < 3) cfg.durMul = (cfg.durMul || 1) * (f >= 2 ? 1.12 : 1.06);
    if (f >= 3) { cfg.durMul = (cfg.durMul || 1) * (f >= 5 ? 1.3 : 1.18); cfg.trapP = Math.max(0, (cfg.trapP != null ? cfg.trapP : .3) - .1); cfg.preHtml = (cfg.preHtml || '') + `<div class="intro ease">${ICO.info}<span>FUSE is going a little easier on you. Don't tell anyone.</span></div>`; }
    return cfg;
  };
}

/* Collection Album: every cosmetic, completion milestones */
const ALBUM_CATS = [['avatar', 'Avatars'], ['skin', 'Gem skins'], ['board', 'Boards'], ['fuse', 'FUSE looks'], ['frame', 'Frames'], ['fx', 'Tap effects'], ['boom', 'Explosions'], ['sound', 'Sound packs']];
const ALBUM_MS = [[10, { g: 15 }], [25, { g: 40 }], [50, { g: 100, c: 2000 }], [75, { g: 200, c: 5000 }], [100, { g: 500, c: 20000 }]];
function albumStats() {
  let got = 0, all = 0; const per = ALBUM_CATS.filter(([k]) => SHOP[k]).map(([k, n]) => { const a = SHOP[k].length, o = SHOP[k].filter(it => owns(k, it.id)).length; got += o; all += a; return { k, n, a, o }; });
  return { got, all, pct: all ? Math.floor(got / all * 100) : 0, per };
}
const albumDot = () => { const s = albumStats(), c = SAVE.albumGot || []; return ALBUM_MS.some(([p]) => s.pct >= p && !c.includes(p)); };
function renderAlbum() {
  const s = albumStats(), claimed = SAVE.albumGot || [];
  return `<div class="alb"><div class="albhero"><div class="albring" style="--p:${s.pct}"><b class="an">${s.pct}%</b><small>${s.got}/${s.all}</small></div><span><b class="an">COLLECTION</b><small>Every look you own. Fill the album, unlock big rewards.</small></span></div>
    <div class="albms">${ALBUM_MS.map(([p, r]) => { const ok = s.pct >= p, got = claimed.includes(p); return `<button class="albm ${ok ? 'ok' : ''} ${got ? 'got' : ''}" ${ok && !got ? `data-act="albclaim" data-v="${p}"` : ''}><b class="an">${p}%</b><small>${r.g ? `${ICO.gem}${r.g}` : ''}${r.c ? ` ${ICO.coin}${fmt(r.c)}` : ''}</small>${got ? '<i>✓</i>' : ok ? '<em>CLAIM</em>' : ''}</button>`; }).join('')}</div>
    ${s.per.map(p => `<div class="albcat"><div class="albch"><b class="an">${p.n}</b><small>${p.o}/${p.a}</small><div class="prog"><i style="width:${p.o / p.a * 100}%"></i></div></div>
      <div class="albgrid">${SHOP[p.k].map(it => { const o = owns(p.k, it.id); return `<button class="albi ${o ? 'own' : 'lk'}" data-act="preview" data-v="${p.k}:${it.id}">${itemThumb(p.k, it.id)}${o ? '' : `<i class="albq">${ICO.lock}</i>`}</button>`; }).join('')}</div></div>`).join('')}</div>`;
}
ACT.albclaim = v => { const p = +v, m = ALBUM_MS.find(x => x[0] === p), s = albumStats(); SAVE.albumGot = SAVE.albumGot || []; if (!m || s.pct < p || SAVE.albumGot.includes(p)) return; SAVE.albumGot.push(p); save(); revealReward(m[1], { title: `ALBUM ${p}%!`, sub: 'Collector reward', onDone: () => RENDER.quests() }); };
{
  const tabHtml = () => `<div class="tabs qtabs">${[['quests', 'Quests', questDot()], ['trials', 'Trials', trialDot()], ['ach', 'Awards', achDot()], ['album', 'Album', albumDot()]].map(([id, n, d]) => `<button class="tab ${QTAB === id ? 'on' : ''}" data-act="qtab" data-v="${id}">${n}${d ? '<i class="dot"></i>' : ''}</button>`).join('')}</div>`;
  const renderQuestsV = function () {
    if (QTAB === 'album') { $('s-quests').innerHTML = `${head('Quests', 'home')}${tabHtml()}<div class="scroll qpro">${renderAlbum()}</div>`; return; }
    renderQuests(); const t = $('s-quests').querySelector('.qtabs'); if (t) t.outerHTML = tabHtml();
  };
  const _qP2 = quietWrap(withBanner('quests', renderQuestsV));
  renderChal = function () { return CUR === 'quests' ? _qP2() : _chP(); }; RENDER.chal = renderChal; RENDER.quests = _qP2;
  ACT.qtab = v => { QTAB = v; window._quiet = false; _qP2(); const s = $('s-quests').querySelector('.scroll'); if (s) s.scrollTop = 0; };
}
