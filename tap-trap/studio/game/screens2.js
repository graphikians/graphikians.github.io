'use strict';
/* ================= TAP TRAP — SCREENS v2 =================
   Events: pro game layout, no Rival League.
   Challenges: only Daily + Sanx Special, arena-style.
   Quests: its own screen from Home (Quests · Trials · Achievements). */

const withBanner = (k, fn) => function () { fn.apply(this, arguments); const scr = $('s-' + k), hd = scr && scr.querySelector('.shead'); if (hd && !scr.querySelector('.fbar') && TL[k]) hd.insertAdjacentHTML('afterend', fbar(k)); };
const evTile = (e, fest, cls = '') => {
  const best = evBest(e, fest), miles = milesFor(e), got = fest ? SAVE.fest.got : SAVE.ev.got[e.id] || [], claim = miles.some((m, i) => best >= m && !got.includes(i)), done = miles.filter(m => best >= m).length;
  return `<button class="etile ${cls} ${fest ? 'fest' : ''}" data-act="event" data-v="${e.id}" style="--acc:${e.acc};--acc2:${e.acc2 || e.acc}">
    <i class="etrays"></i>${claim ? '<span class="erib an">REWARD!</span>' : ''}
    <span class="etic">${anyIcon(e, fest)}</span>
    <span class="etx"><small>${fest ? esc(e.tag || 'FESTIVAL') : e.mash ? 'WEEKLY SHOWDOWN' : 'LIVE EVENT'} · ${dur(fest ? festEndMs(e) : untilWeekEnd())}</small><b class="an">${esc(e.mash ? e.pair.map(p => p.name).join(' + ') : e.name)}</b><em>${esc(e.mash ? 'Two twists at once · 2.5× points' : e.sub)}</em>
      <span class="eprog"><i style="width:${done / miles.length * 100}%"></i></span><span class="estep">${done}/${miles.length} rewards · best ${fmt(best)}</span></span>
    <span class="ego an">PLAY</span></button>`;
};

/* ---------------- EVENTS ---------------- */
function renderEventsPro() {
  evRefresh(); const f = activeFestival(), L = weekLineup(weekNum()), N = weekLineup(weekNum() + 1), d = SAVE.dt, dl = 1 + d.extra - d.tries, left = untilWeekEnd(), pct = 100 - left / (7 * 864e5) * 100;
  $('s-events').innerHTML = `${head('Events')}<div class="scroll evpro">
    <div class="wkband"><span class="wkring" style="--p:${pct.toFixed(1)}"><b class="an">${Math.ceil(left / 864e5)}</b><small>DAYS</small></span><div><small>SEASON WEEK ${weekNum() % 52 + 1}</small><b class="an">Fresh traps every week</b><em>New events in ${dur(left)}</em></div>${isWeekend() ? '<span class="wkx an">2× COINS</span>' : ''}</div>
    ${f ? evTile(f, true, 'big') : ''}
    ${evTile(L.mash, false, 'big mash')}
    <p class="lbl">Live this week <small>3 events · 3 twists</small></p>
    <div class="elist">${L.evs.map(e => evTile(e, false)).join('')}</div>
    <button class="etile daily ${unlocked('daily') ? '' : 'lk'}" data-act="mode" data-v="daily" style="--acc:#743ae8;--acc2:#9a6df5"><span class="etic"><span class="evic">${ICO.cal}</span></span><span class="etx"><small>DAILY TRAP · resets in ${dur(untilMidnight())}</small><b class="an">One challenge. The whole world.</b><em>${unlocked('daily') ? (dl > 0 ? 'Same run for every player today' : `Done today · best ${fmt(d.best)}`) : 'Unlocks at level 8'}</em></span><span class="ego an">${unlocked('daily') ? 'PLAY' : ICO.lock}</span></button>
    <p class="lbl">Coming next week</p>
    <div class="nextrow">${N.evs.concat([N.mash]).map(e => `<div class="nx" style="--acc:${e.acc};--acc2:${e.acc2 || e.acc}">${anyIcon(e)}<b>${esc(e.mash ? 'Showdown' : e.name)}</b><i class="nlk">${ICO.lock}</i></div>`).join('')}</div>
    <p class="lbl">Festivals ahead</p>
    <div class="fline">${upcomingFestivals(4).map(({ f: x, start }) => `<div class="fl" style="--acc:${x.acc};--acc2:${x.acc2 || x.acc}">${evIcon(x, true)}<b class="an">${esc(x.name)}</b><small>${start.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}</small></div>`).join('')}</div>
  </div>`;
}
/* event screen: league stat -> time left */
{ const _res = renderEventScreen; renderEventScreen = function () { _res.apply(this, arguments); const st = $('s-event').querySelectorAll('.estats div'); if (st[2]) { const hit = EVCUR && findEvent(EVCUR); st[2].innerHTML = `<small>Ends in</small><b class="an">${dur(hit && hit.fest ? festEndMs(hit.e) : untilWeekEnd())}</b>`; } }; }
RENDER.event = renderEventScreen;

/* ---------------- CHALLENGES ---------------- */
if (CHALTAB !== 'special') CHALTAB = 'daily';
function renderChalPro() {
  if (CHALTAB !== 'daily' && CHALTAB !== 'special') CHALTAB = 'daily';
  const st = chState(); st.seen = 1; save();
  const sp = CHALTAB === 'special', list = sp ? todaySpecials() : todayDailies(), done = list.filter(x => st.done.includes(x.id)).length, crown = sp ? st.crownS : st.crownD, ct = sp ? 'legend' : 'epic';
  const dDone = todayDailies().filter(x => st.done.includes(x.id)).length, sDone = todaySpecials().filter(x => st.done.includes(x.id)).length;
  const card = (ch, i) => { const ok = st.done.includes(ch.id), rule = ch.kind === 'daily' ? ch.T.d(ch.t, ch.T.k === 'cat' ? ch.T.b(ch.t, mulberry(hashStr(ch.id + today()))) : {}) : ch.goalTxt;
    return `<button class="ctk ${sp ? 'sp' : ''} ${ok ? 'done' : ''}" data-act="chplay" data-v="${ch.id}">
      <span class="ctn an">${i + 1}</span>
      <span class="ctic">${chIcon(ch)}${!sp ? `<i class="tier an">${DTIER[ch.t]}</i>` : ''}</span>
      <span class="ctx"><small>${sp ? SPX[ch.mk].n.toUpperCase() : `TIER ${DTIER[ch.t]}`}</small><b class="an">${esc(ch.name)}</b><em>${esc(sp ? SPX[ch.mk].d : rule)}</em>${sp ? `<em class="cgoal">${esc(rule)}</em>` : ''}<span class="chips">${rewardChips(ch.r)}</span></span>
      ${ok ? '<span class="stamp an">CLEARED</span>' : '<span class="cgo an">PLAY</span>'}</button>`; };
  $('s-chal').innerHTML = `${head('Challenges')}<div class="scroll chpro">
    <div class="cseg"><button class="${!sp ? 'on' : ''}" data-act="chaltab" data-v="daily">${ICO.cal}<span><b class="an">DAILY</b><small>${dDone}/5 cleared</small></span></button><button class="${sp ? 'on sp' : ''}" data-act="chaltab" data-v="special"><span class="sxmini an">S</span><span><b class="an">SANX SPECIAL</b><small>${sDone}/5 cleared</small></span></button></div>
    <div class="carena ${sp ? 'sp' : ''}"><i class="carays"></i>
      <div class="cal"><small>${sp ? 'FRESH RULES EVERY DAY' : 'NEW CHALLENGES EVERY DAY'}</small><b class="an">${done} / 5 CLEARED</b><div class="cstars">${[0, 1, 2, 3, 4].map(k => `<i class="${k < done ? 'on' : ''}">${ICO.star}</i>`).join('')}</div><em>Refresh in ${dur(untilMidnight())}</em></div>
      <div class="ccrown ${crown ? 'got' : done === 5 ? 'ready' : ''}">${chestArt(ct)}<small class="an">${crown ? 'CLAIMED' : sp ? 'SANX CROWN' : 'DAILY CROWN'}</small></div></div>
    <div class="clist">${list.map(card).join('')}</div>
    <p class="muted sm ctr">${sp ? '100 Sanx Specials · 20 brand-new mechanics · 5 new every day' : '100 Daily Challenges · 5 new every day, tuned to your level'}</p></div>`;
}

/* ---------------- QUESTS (from Home) ---------------- */
let QTAB = 'quests';
function renderQuests() {
  if (!['quests', 'trials', 'ach'].includes(QTAB)) QTAB = 'quests';
  const keep = CHALTAB; CHALTAB = QTAB; _renderChalOld(); CHALTAB = keep;
  const src = $('s-chal'), body = src.querySelector('.scroll'); const html = body ? body.innerHTML : '';
  const tabs = `<div class="tabs qtabs">${[['quests', 'Quests', questDot()], ['trials', 'Trials', trialDot()], ['ach', 'Achievements', achDot()]].map(([id, n, d]) => `<button class="tab ${QTAB === id ? 'on' : ''}" data-act="qtab" data-v="${id}">${n}${d ? '<i class="dot"></i>' : ''}</button>`).join('')}</div>`;
  $('s-quests').innerHTML = `${head('Quests', 'home')}${tabs}<div class="scroll qpro">${html}</div>`;
  src.innerHTML = '';
}
Object.assign(TL, { quests: [['grin', 'Quests! Little jobs, little rewards. Try not to fail them.'], ['smug', 'Achievements? I have all of them.'], ['wink', 'Trials are where heroes go to cry.'], ['laugh', 'Claim fast. I might change my mind.']] });

/* ---------------- wiring ---------------- */
const _evP = quietWrap(withBanner('events', renderEventsPro)), _chP = quietWrap(withBanner('chal', renderChalPro)), _qP = quietWrap(withBanner('quests', renderQuests));
renderEvents = _evP; RENDER.events = _evP;
renderChal = function () { return CUR === 'quests' ? _qP() : _chP(); }; RENDER.chal = renderChal; RENDER.quests = _qP;
Object.assign(ACT, {
  quests: () => { QTAB = 'quests'; go('quests'); },
  qtab: v => { QTAB = v; window._quiet = false; _qP(); const s = $('s-quests').querySelector('.scroll'); if (s) s.scrollTop = 0; },
  chaltab: v => { CHALTAB = v; window._quiet = false; _chP(); const s = $('s-chal').querySelector('.scroll'); if (s) s.scrollTop = 0; }
});
/* nav: Quests belongs to Home */
{ const _rn = renderNav; renderNav = function () { _rn(); if (CUR === 'quests') { const b = $('nav').querySelector('[data-v=home]'); b && b.classList.add('on'); } }; }
