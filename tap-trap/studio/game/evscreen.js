'use strict';
/* ================= TAP TRAP — EVENT SCREENS =================
   Tapping any event (weekly, Showdown, festival) opens its own full screen:
   hero banner, how it plays, reward road, your stats, big PLAY. */
let EVCUR = null;
function eventSheet(id) { evRefresh(); if (!findEvent(id)) return; EVCUR = id; go('event'); }
function renderEventScreen() {
  const hit = EVCUR && findEvent(EVCUR); if (!hit) return go('events');
  const { e, fest } = hit, best = evBest(e, fest), got = evGot(e, fest), rews = rewsFor(e, fest), miles = milesFor(e);
  const left = fest ? festEndMs(e) : untilWeekEnd(), tl = tixLeft(e.id);
  const me = leagueBoard(weekNum(), leagueTotal()).find(r => r.me), top = miles[miles.length - 1];
  const nextI = miles.findIndex(m => best < m), pct = Math.min(100, best / top * 100);
  const icon = e.mash ? `<div class="ehpair">${e.pair.map(p => evIcon(p)).join('<i class="an">+</i>')}</div>` : fest ? `<div class="ehfuse">${fuseSVG('laugh', e.costume)}</div>` : `<div class="ehic">${evIcon(e, false)}</div>`;
  $('s-event').innerHTML = `${head(e.mash ? 'Showdown' : fest ? 'Festival' : 'Event', 'events')}<div class="scroll evscr">
    <div class="ehero ${fest ? 'fest' : ''} ${e.mash ? 'mash' : ''}" style="--acc:${e.acc};--acc2:${e.acc2 || e.acc}">
      <i class="ehrays"></i>
      <span class="ehtag an">${fest ? esc(e.tag || 'FESTIVAL EVENT') : e.mash ? 'WEEKLY SHOWDOWN' : 'LIVE EVENT'} · ENDS IN ${dur(left).toUpperCase()}</span>
      ${icon}
      <h1 class="an">${esc(e.mash ? e.pair.map(p => p.name).join(' + ') : e.name)}</h1>
      <p>${esc(e.mash ? 'Two twists at the same time · 2.5× points' : e.sub)}</p>
      ${isWeekend() ? '<span class="ehwk an">WEEKEND · 2× COINS</span>' : ''}
    </div>
    <div class="estats">
      <div><small>Your best</small><b class="an">${fmt(best)}</b></div>
      <div><small>Free tries</small><b class="an">${tl}/${TIX_FREE}</b></div>
      <div><small>League</small><b class="an">#${me.rank}</b></div>
    </div>
    <p class="lbl">How it plays</p>
    <div class="esteps">${(e.rules || []).map((x, i) => `<div><b class="an">${i + 1}</b><span>${esc(x)}</span></div>`).join('')}</div>
    <p class="lbl">Reward road <small>${nextI < 0 ? 'every reward reached' : `next at ${fmt(miles[nextI])}`}</small></p>
    <div class="road"><div class="roadbar"><i style="height:${pct}%"></i></div>
      ${miles.map((m, i) => { const reached = best >= m, claimed = got.includes(i);
        return `<div class="rstop ${reached ? 'on' : ''} ${i === nextI ? 'next' : ''}"><span class="rdot an">${i + 1}</span><div class="rbody"><b class="an">${fmt(m)}</b>${!reached ? `<small class="need">${fmt(m - best)} to go</small>` : ''}<div class="chips">${rewardChips(rews[i])}</div></div>${reached && !claimed ? `<button class="btn mini" data-act="evclaim" data-v="${i}">Claim</button>` : claimed ? '<em>✓</em>' : ''}</div>`; }).join('')}
    </div>
    <div class="eplay"><button class="btn pri big" data-act="evplay">${ICO.play} PLAY${tl ? '' : ' · watch ad'}</button><small>${tl ? `${tl} free ${tl > 1 ? 'tries' : 'try'} left today` : 'Free tries used · an ad gives one more'}</small></div>
  </div>`;
}
function evPlay() {
  const hit = findEvent(EVCUR); if (!hit) return; const { e, fest } = hit;
  preRun(evCfg(e, fest), { title: e.mash ? 'SHOWDOWN' : e.name, icon: anyIcon(e, fest), goal: e.mash ? e.pair.map(p => p.name).join(' + ') : e.sub });
}
function evClaim(i) {
  const hit = findEvent(EVCUR); if (!hit) return; const { e, fest } = hit, got = evGot(e, fest), rews = rewsFor(e, fest);
  if (got.includes(+i) || evBest(e, fest) < milesFor(e)[+i]) return; got.push(+i); save();
  revealReward(rews[+i], { title: e.mash ? 'SHOWDOWN REWARD' : e.name, adMul: rews[+i].item ? 0 : 2, place: 'event', onDone: renderEventScreen });
}
Object.assign(ACT, { evplay: evPlay, evclaim: evClaim });
RENDER.event = renderEventScreen;

/* nav: the event screen belongs to the Events tab */
const _renderNav = renderNav;
renderNav = function () { _renderNav(); if (CUR === 'event') { const b = $('nav').querySelector('[data-v=events]'); b && b.classList.add('on'); } };
/* leaving a run from an event goes back to that event's screen */
const _quitRun = quitRun;
quitRun = function () { const ev = S && S.cfg.mode === 'event' && EVCUR; _quitRun(); if (ev) go('event'); };

/* home: Impossible 100 is back on the home screen */
const _renderHome = renderHome;
renderHome = function () {
  _renderHome(); const ims = impState(), ilk = !unlocked('impossible'), ev = $('s-home').querySelector('.evhero'); if (!ev) return;
  ev.insertAdjacentHTML('afterend', `<button class="imphero home ${ilk ? 'lk' : ''}" data-act="imp"><span class="impsk">${sv(EV_ICONS.skull)}</span><span><small>${ilk ? 'Unlocks at level 10' : `Record ${ims.top} / 100`}</small><b class="an">IMPOSSIBLE <em>100</em></b><em>One heart. Ten tiers of chaos.</em></span><i class="an">${ilk ? ICO.lock : 'GO'}</i></button>`);
};
RENDER.home = renderHome;
