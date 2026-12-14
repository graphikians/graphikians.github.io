/* ============================================================
   Tap Trap — Impossible 100: full pro screen (tower climb)
   1 free run a day, then +3 runs per rewarded ad
   ============================================================ */
let IMPSEL = 0;
function impRunsLeft() { const s = impState(); return Math.max(0, IMP_FREE + s.extra - s.plays); }
impSheet = function (sel) { IMPSEL = sel || IMPSEL || SAVE.impSel || 10; go('imp'); };
function renderImp() {
  const s = impState(), M = MECH.impossible, sel = IMPSEL || SAVE.impSel || 10, left = impRunsLeft(), top = s.top || 0;
  const tierOf = N => (N / 10) - 1;
  const floors = Array.from({ length: 10 }, (_, k) => 100 - k * 10).map(N => {
    const t = tierOf(N), b = s.best[N] || 0, done = b >= N, on = N === sel, gemsToday = s.won[N] === today();
    const ks = M.TIERS[t].map(id => (EVENTS.find(e => e.id === id) || {}).name).filter(Boolean);
    return `<button class="flr ${on ? 'on' : ''} ${done ? 'done' : ''}" data-act="impsel" data-v="${N}" style="--t:${t}">
      <span class="fnum an">${N}</span>
      <span class="finfo"><b class="an">${esc(M.NAMES[t])}</b><small>${ks.length ? ks.map(esc).join(' + ') : 'Pure reflex. No twists yet.'}</small>
        <i class="fbar"><i style="width:${Math.min(100, b / N * 100)}%"></i></i></span>
      <span class="frew">${done ? `<em class="fdone">✓ CLEARED</em>` : b ? `<em class="fbest">best ${b}</em>` : ''}<span class="cp">${ICO.coin}<b>${fmt(N * N)}</b></span><span class="cp ${gemsToday ? 'dim' : ''}">${ICO.gem}<b>${N}</b></span></span>
    </button>`;
  }).join('');
  const dots = Array.from({ length: Math.max(left, 1) }, (_, i) => `<i class="${i < left ? 'on' : ''}"></i>`).join('');
  $('s-imp').innerHTML = `${head('Impossible', 'home')}<div class="scroll impscr">
    <div class="ixhero"><i class="ihrays"></i><i class="ihglow"></i>
      <span class="ihsk">${sv(EV_ICONS.skull)}</span>
      <h2 class="an">IMPOSSIBLE <em>100</em></h2><p>One heart. Ten tiers of chaos. Climb as high as you dare.</p>
      <div class="ihstats">
        <span><b class="an">${top}<small>/100</small></b><small>Record</small></span>
        <span><b class="an">${left}</b><small>Runs left</small></span>
        <span><b class="an">${IMP_CONT}</b><small>Continues / run</small></span>
      </div>
    </div>
    <div class="ixrules"><span>${boostIcon('heart')}<b>1 heart</b></span><span>${sv(EV_ICONS.skull, '0 0 100 100', 'ic')}<b>Boss every 10th</b></span><span>${ICO.play}<b>Checkpoint every 10</b></span></div>
    <p class="lbl">Pick your floor <small>tap to choose · gems once a day per floor</small></p>
    <div class="tower">${floors}<div class="tbase an">START</div></div>
  </div>
  <div class="impdock"><div class="impsel"><small>Target</small><b class="an">${sel}</b></div>
    ${left > 0 ? `<button class="btn pri big impgo2" data-act="impgo"><span class="an">${ICO.play} CLIMB TO ${sel}</span><small>${left} run${left > 1 ? 's' : ''} left today</small></button>`
      : `<button class="btn ad big impgo2" data-act="impad"><span class="an">${ICO.play} +${IMP_AD_RUNS} RUNS</span><small>watch one ad</small></button>`}
  </div>`;
  const on = $('s-imp').querySelector('.flr.on'); if (on && !window._quiet) setTimeout(() => on.scrollIntoView({ block: 'center' }), 60);
}
RENDER.imp = quietWrap(withBanner('imp', renderImp));
ACT.impsel = v => { IMPSEL = +v; SAVE.impSel = IMPSEL; save(); SFX.click && SFX.click(); window._quiet = true; RENDER.imp(); window._quiet = false; };
ACT.impgo = () => { const s = impState(); if (impRunsLeft() < 1) return RENDER.imp(); s.plays++; save(); impStart(IMPSEL || SAVE.impSel || 10); };
ACT.impad = () => showRewarded('impossible', () => { const s = impState(); s.extra += IMP_AD_RUNS; save(); toast(`+${IMP_AD_RUNS} Impossible runs`, 'ok'); window._quiet = true; RENDER.imp(); window._quiet = false; });

/* ---------------- pro level-start sheet ---------------- */
const STAR_RULE = { speed: '★★★ finish with 30% of the clock left', streak: '★★★ no mistakes at all', sudden: 'Clear it and all 3 stars are yours', marathon: '★★★ finish with 3+ hearts' };
{
  const _pr = preRun;
  preRun = function (cfg, opt = {}) {
    const out = _pr(cfg, opt), w = SHEETS[SHEETS.length - 1], pre = w && w.querySelector('.pre'); if (!pre || pre.dataset.pro) return out;
    pre.dataset.pro = 1; pre.classList.add('prepro');
    const lv = cfg.mode === 'level' ? cfg.level : 0, boss = !!(cfg.boss && cfg.mode === 'level'), t = cfg.ltype || (lv ? levelType(lv) : ''), L = LT[t];
    const W = lv ? WORLDS[Math.ceil(lv / 100) - 1] : null, st = lv ? SAVE.lv[lv] || 0 : -1, g = cfg.goal;
    const rounds = boss && cfg.boss.hp ? cfg.boss.hp : g && g.value ? g.value : '∞', hearts = cfg.hearts || 3;
    const h2 = pre.querySelector('h2'), stars = pre.querySelector('.stars3'), bi = pre.querySelector('.bossintro'), gb = pre.querySelector('.goalbox');
    const hero = document.createElement('div'); hero.className = 'prehero' + (boss ? ' boss' : '') + (t ? ' t-' + t : '');
    hero.innerHTML = `<i class="phrays"></i>${boss ? `<span class="phfuse">${fuseSVG('angry')}</span>` : ''}
      ${W ? `<small class="phworld">${esc(W.name)}${lv ? ` · ${((lv - 1) % 100) + 1}/100` : ''}</small>` : ''}
      <h2 class="an">${boss ? `BOSS · ${esc(cfg.boss.name)}` : esc(opt.title || cfg.title)}</h2>
      ${!boss && L && t !== 'classic' ? `<span class="phtype">${ltBadge(lv) || ''}<b>${esc(L.n)}</b></span><p class="phdesc">${esc(L.d)}</p>` : `<p class="phdesc">${esc(gb ? gb.textContent.trim() : '')}</p>`}
      ${st >= 0 ? `<div class="phstars">${[1, 2, 3].map(k => `<span class="${k <= st ? 'on' : ''}">${ICO.star}</span>`).join('')}</div>` : ''}`;
    [h2, stars, bi].forEach(e => e && e.remove());
    pre.prepend(hero);
    if (gb) gb.outerHTML = `<div class="pstats"><span><b class="an">${rounds}</b><small>${boss ? 'Boss HP' : g && g.type === 'clear' ? 'Clears' : 'Rounds'}</small></span><span><b class="an">${hearts}</b><small>${hearts === 1 ? 'Heart' : 'Hearts'}</small></span><span><b class="an">${boss ? 'BOSS' : st >= 3 ? '★★★' : `${st}/3`}</b><small>${boss ? 'Every win hits' : 'Your stars'}</small></span></div>
      ${lv && !boss ? `<p class="prule">${STAR_RULE[t] || '★★★ finish without losing a heart'}</p>` : ''}`;
    const go = pre.querySelector('[data-a=go]'); if (go) go.classList.add('prego');
    return out;
  };
}
