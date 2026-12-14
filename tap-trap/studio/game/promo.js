/* "TODAY ON TAP TRAP" featured pop-up: shown on the home screen when the game starts.
   A swipeable 4-card carousel (live event, today's challenges, a mode, Impossible 100) with one big PLAY button
   that follows the active card. Rotates which card leads each launch. Skips brand-new players and quick re-opens. */
(function () {
  const FT_GAP = 10 * 60e3;
  const MODE_RULES = { endless: ['3 hearts, and the pace keeps rising', 'Beat your best for bonus coins'], blitz: ['60 seconds on the clock', 'Every win adds to your score'],
    daily: ['Same challenges for every player today', 'Climb the daily tiers for gems'], boss: ['Every FUSE boss, back to back', 'Each boss down pays more coins'],
    duel: ['Race FUSE bots or a friend', 'Win to climb the duel ranks'], perfect: ['No second chances', 'The longer you last, the bigger the reward'] };

  function slides() {
    const out = [], lv = SAVE.maxLv || 1;
    /* 1. live event: the Showdown, or the first event you have not tried this week */
    try {
      evRefresh(); const L = weekLineup(weekNum()), best = id => (SAVE.ev.best || {})[id] || 0;
      const e = !best('mash') ? L.mash : (L.evs.find(x => !best(x.id)) || L.mash);
      const top = rewsFor(e, false)[4], b = best(e.id);
      out.push({ k: 'event', acc: e.acc || '#743ae8', acc2: e.acc2 || '#9a6df5', tag: `LIVE EVENT · ends in ${dur(untilWeekEnd())}`,
        ic: e.mash ? `${MICO(e.pair[0].ic)}<i class="ftplus an">+</i>${MICO(e.pair[1].ic)}` : MICO(e.ic), two: !!e.mash,
        name: e.name, sub: e.sub, rules: e.rules.slice(0, 2), foot: `<span class="ftl">Top prize</span>${rewardChips(top)}`,
        note: b ? `Your best: ${fmt(b)}` : 'You have not played this one yet', btn: 'PLAY EVENT', go: () => eventSheet(e.id) });
    } catch (e) { }
    /* 2. today's challenges */
    try {
      const st = chState(), D = todayDailies(), Sp = todaySpecials(), done = st.done || [];
      const dd = D.filter(c => done.includes(c.id)).length, sd = Sp.filter(c => done.includes(c.id)).length, nx = Sp.find(c => !done.includes(c.id)) || D.find(c => !done.includes(c.id));
      out.push({ k: 'chal', acc: '#8a55f7', acc2: '#5a24c9', tag: `NEW TODAY · resets in ${dur(untilMidnight())}`, ic: ICO.quest,
        name: '10 NEW CHALLENGES', sub: '5 Daily + 5 Sanx Special, fresh every day.',
        rules: [nx ? `Up next: ${nx.name}` : 'All done today. Legend!', 'Finish all 5 in a set to win a Crown chest'],
        foot: `<span class="ftprog"><b class="an">${dd}/5</b><small>Daily</small></span><span class="ftprog sp"><b class="an">${sd}/5</b><small>Sanx Special</small></span>`,
        btn: 'PLAY CHALLENGES', go: () => go('chal') });
    } catch (e) { }
    /* 3. a mode: rotate through unlocked ones; before any unlock, tease the next one */
    try {
      const pool = MODES.filter(m => !['campaign', 'impossible', 'practice'].includes(m.id)).concat(typeof MODES2 !== 'undefined' ? MODES2 : []);
      const open = pool.filter(m => lv >= m.lv), nxt = pool.filter(m => lv < m.lv).sort((a, b) => a.lv - b.lv)[0];
      if (open.length) {
        SAVE.ftMode = ((SAVE.ftMode || 0) + 1) % open.length; const m = open[SAVE.ftMode];
        out.push({ k: 'mode', acc: '#743ae8', acc2: '#3d1499', tag: m.tab ? 'MODE · NEW RULES' : 'GAME MODE', ic: MICO(m.ic), name: m.name, sub: m.sub,
          rules: (m.rules || MODE_RULES[m.id] || []).slice(0, 2), foot: `<span class="ftl">No lives needed</span><span class="ftl ok">Coins + XP</span>`, btn: 'PLAY MODE', go: () => startMode(m.id) });
      } else if (nxt) {
        out.push({ k: 'mode', lk: 1, acc: '#743ae8', acc2: '#3d1499', tag: `NEXT UNLOCK · LEVEL ${nxt.lv}`, ic: MICO(nxt.ic), name: nxt.name, sub: nxt.sub,
          rules: [`Reach level ${nxt.lv} to unlock it`, `You are on level ${lv}`], foot: `<span class="ftbar"><i style="width:${Math.min(100, lv / nxt.lv * 100)}%"></i></span>`, btn: 'PLAY TO UNLOCK', go: () => ACT.continue && ACT.continue() });
      }
    } catch (e) { }
    /* 4. Impossible 100 */
    try {
      const lk = lv < 10, s = impState(), left = Math.max(0, IMP_FREE + s.extra - s.plays);
      out.push({ k: 'imp', lk, acc: '#ff3b5c', acc2: '#3a0a4e', tag: lk ? 'LOCKED · LEVEL 10' : left ? `${left} FREE RUN READY` : 'WATCH AN AD FOR +3 RUNS', ic: sv(EV_ICONS.skull),
        name: 'IMPOSSIBLE 100', sub: '100 in a row. One heart. Ten tiers of chaos.',
        rules: lk ? [`Reach level 10 to enter`, `You are on level ${lv}`] : [`Your record: floor ${s.top || 0} / 100`, 'Boosters allowed, the heart stays locked'],
        foot: lk ? `<span class="ftbar red"><i style="width:${Math.min(100, lv / 10 * 100)}%"></i></span>` : `<span class="ftl">Only the best reach the top</span>`,
        btn: lk ? 'PLAY TO UNLOCK' : 'CLIMB NOW', go: () => lk ? (ACT.continue && ACT.continue()) : go('imp') });
    } catch (e) { }
    return out;
  }

  function card(s, i) {
    return `<div class="ftc ${s.lk ? 'lk' : ''} ft-${s.k}" data-i="${i}" style="--acc:${s.acc};--acc2:${s.acc2}">
      <span class="fttag">${esc(s.tag)}</span>
      <div class="fttop"><span class="ftic ${s.two ? 'two' : ''}">${s.ic}${s.lk ? `<em class="ftlock">${ICO.lock}</em>` : ''}</span>
        <div class="ftnm"><b class="an">${esc(s.name)}</b><small>${esc(s.sub)}</small></div></div>
      <ul class="ftrules">${s.rules.map(r => `<li>${esc(r)}</li>`).join('')}</ul>
      ${s.note ? `<p class="ftnote">${esc(s.note)}</p>` : ''}
      <div class="ftfoot">${s.foot}</div></div>`;
  }

  window.featuredPop = function (startAt) {
    const S2 = slides(); if (!S2.length) return;
    const n = S2.length; let cur = ((startAt != null ? startAt : (SAVE.ftIx || 0)) % n + n) % n;
    SAVE.ftIx = (cur + 1) % n; SAVE.ftLast = Date.now(); save();
    const w = sheet(`<div class="feat">${fuseSVG('grin')}<p class="kick">Today on Tap Trap</p><h2 class="an ctr">DON'T MISS THIS</h2>
      <div class="ftrail">${S2.map(card).join('')}</div>
      <div class="ftdots">${S2.map((s, i) => `<button class="${s.k}" data-d="${i}" aria-label="${esc(s.name)}"></button>`).join('')}</div>
      <button class="btn pri big ftgo" data-a="go"></button><button class="btn alt" data-a="later">Later</button></div>`, { cls: 'featov' });
    const rail = w.querySelector('.ftrail'), dots = [...w.querySelectorAll('.ftdots button')], goB = w.querySelector('[data-a=go]');
    const paint = () => { dots.forEach((d, i) => d.classList.toggle('on', i === cur)); goB.innerHTML = `${ICO.play} ${S2[cur].btn}`; goB.className = 'btn big ftgo ' + (S2[cur].k === 'imp' && !S2[cur].lk ? 'ad' : 'pri'); };
    const to = (i, smooth = true) => { cur = (i + n) % n; rail.scrollTo({ left: rail.clientWidth * cur, behavior: smooth ? 'smooth' : 'auto' }); paint(); };
    let auto = setInterval(() => { if (!w.isConnected) return clearInterval(auto); to(cur + 1); }, 4500);
    const stop = () => { clearInterval(auto); auto = 0; };
    rail.addEventListener('pointerdown', stop, { passive: true }); rail.addEventListener('touchstart', stop, { passive: true });
    let st; rail.addEventListener('scroll', () => { clearTimeout(st); st = setTimeout(() => { const i = Math.round(rail.scrollLeft / rail.clientWidth); if (i !== cur) { cur = i; paint(); } }, 80); }, { passive: true });
    dots.forEach(d => d.onclick = () => { stop(); SFX.click(); to(+d.dataset.d); });
    w.querySelectorAll('.ftc').forEach(c => c.onclick = () => { stop(); if (+c.dataset.i === cur) goB.click(); else to(+c.dataset.i); });
    goB.onclick = () => { SFX.click(); stop(); const s = S2[cur]; w.close(); setTimeout(() => s.go(), 60); };
    w.querySelector('[data-a=later]').onclick = () => { SFX.click(); stop(); w.close(); };
    requestAnimationFrame(() => to(cur, false));
    return w;
  };

  /* show on game start, once the welcome / avatar / daily-reward pop-ups are out of the way */
  function canShow() {
    return window.TT_UPD_DONE !== false && CUR === 'home' && !SHEETS.length && !document.getElementById('welcome') && !document.body.classList.contains('playing')
      && (SAVE.maxLv || 1) >= 2 && Date.now() - (SAVE.ftLast || 0) > FT_GAP;
  }
  window.addEventListener('load', () => {
    if (navigator.webdriver && !/featured/.test(location.search)) return; /* keep automated tests quiet */
    let calm = 0, tries = 0;
    const t = setInterval(() => {
      if (++tries > 60) return clearInterval(t);
      calm = canShow() ? calm + 1 : 0;
      if (calm >= 3) { clearInterval(t); featuredPop(); }
    }, 500);
  });
  ACT.featured = () => featuredPop();
})();
