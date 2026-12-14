/* ================= TAP TRAP — UPDATES =================
   1. Live updates (no Play Store): new game code is fetched from GitHub Pages and applied
      the next time the player leaves and reopens the game. Store build only.
   2. Play Store update pop-up: when a new store version exists, a pro pop-up offers UPDATE NOW
      (Google's in-app update screen); versions marked as required must be updated to keep playing.
   Test builds (sideloaded APKs with test ads) never take live updates.
======================================================= */
(function () {
  const C = window.Capacitor;
  window.TT_UPD_DONE = true;
  if (!C || !C.isNativePlatform || !C.isNativePlatform()) return;
  const P = n => (C.Plugins && C.Plugins[n]) || (C.registerPlugin ? C.registerPlugin(n) : null);
  const CU = P('CapacitorUpdater'), PU = P('AppUpdate'), App = P('App');
  const LIVE = 'https://graphikians.github.io/tap-trap/live/latest.json';
  const store = window.TT_CHANNEL === 'store';
  const LS = { get: k => { try { return localStorage.getItem(k); } catch (e) { return null; } }, set: (k, v) => { try { localStorage.setItem(k, v); } catch (e) { } } };

  /* the running code booted fine: keep it (otherwise the updater rolls back to the last good version) */
  window.addEventListener('load', () => setTimeout(async () => {
    try { await CU.notifyAppReady(); } catch (e) { }
    /* tidy: delete old downloaded bundles we no longer need */
    try {
      const cur = (await CU.current()).bundle.id, pend = LS.get('ttLiveId'), L = (await CU.list()).bundles || [];
      for (const b of L) if (b.id !== cur && b.id !== pend && b.id !== 'builtin') { try { await CU.delete({ id: b.id }); } catch (e) { } }
    } catch (e) { }
  }, 1500));

  if (!store) return;
  window.TT_UPD_DONE = false;
  const done = () => { window.TT_UPD_DONE = true; };
  setTimeout(done, 8000);

  (async () => {
    let man = null, build = 0;
    try { build = parseInt((await App.getInfo()).build, 10) || 0; } catch (e) { }
    try { const r = await fetch(LIVE + '?t=' + Date.now(), { cache: 'no-store' }); if (r.ok) man = await r.json(); } catch (e) { }

    /* ---- 1. Play Store version check (in-app update pop-up) ---- */
    let shown = false;
    try {
      const info = await PU.getAppUpdateInfo();
      if (info && info.updateAvailability === 2) {
        const must = !!(man && man.forceBelow && build && build < man.forceBelow);
        const day = new Date().toISOString().slice(0, 10);
        if (must || LS.get('ttUpdAsk') !== day) { LS.set('ttUpdAsk', day); shown = true; updatePop(must, info); }
      }
    } catch (e) { /* not installed from Play, or no Play services */ }
    if (!shown) done();

    /* ---- 2. live update: download now, apply on next background / relaunch ---- */
    try {
      if (!man || !man.url || !(man.n > (window.TT_WEB_N || 0))) return;
      if (man.minNative && build < man.minNative) return;
      if (LS.get('ttLiveN') === String(man.n)) return;           /* already downloaded and queued */
      const b = await CU.download({ url: man.url, version: 'live-' + man.n });
      await CU.next({ id: b.id });
      LS.set('ttLiveN', String(man.n)); LS.set('ttLiveId', b.id);
    } catch (e) { console.warn('live update skipped', e); }
  })();

  function updatePop(must, info) {
    const w = sheet(`<div class="unl"><div class="unlic"><svg class="ic" viewBox="0 0 100 100"><circle cx="50" cy="50" r="42" fill="#743ae8"/><path d="M50 24v38M33 46l17 17 17-17" fill="none" stroke="#fff" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/><path d="M30 74h40" stroke="#fff" stroke-width="9" stroke-linecap="round"/></svg></div><p class="kick">${must ? 'Update required' : 'Update available'}</p>
      <h2 class="an ctr">NEW VERSION!</h2>
      <p class="muted ctr">${must ? 'This version of Tap Trap is too old to keep playing. Update now, it only takes a few seconds.' : 'Fresh fixes and new fun are ready. It only takes a few seconds.'}</p>
      <button class="btn pri big" data-a="up">${ICO.play} UPDATE NOW</button>
      ${must ? '' : '<button class="btn alt" data-a="later">Later</button>'}</div>`, must ? { noClose: true, cls: 'lock' } : {});
    w.querySelector('[data-a=up]').onclick = async () => {
      SFX.click && SFX.click();
      try { if (info.immediateUpdateAllowed) { await PU.performImmediateUpdate(); } else await PU.openAppStore(); }
      catch (e) { try { await PU.openAppStore(); } catch (e2) { toast('Open the Play Store to update'); } }
      if (!must) { w.close(); done(); }
    };
    const l = w.querySelector('[data-a=later]'); if (l) l.onclick = () => { SFX.click && SFX.click(); w.close(); done(); };
  }
})();
