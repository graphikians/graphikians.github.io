/* ================= TAP TRAP — ANDROID APP BRIDGE =================
   Runs only inside the Capacitor Android app. Does nothing on the web.
   AdMob (rewarded / interstitial / menu banner), consent, share,
   local notifications, back button, internet check.
=================================================================== */
(function () {
  const C = window.Capacitor;
  if (!C || !C.isNativePlatform || !C.isNativePlatform()) return;
  const P = n => (C.Plugins && C.Plugins[n]) || (C.registerPlugin ? C.registerPlugin(n) : null);
  const Ad = P('AdMob'), App = P('App'), Share = P('Share'), FS = P('Filesystem'), LN = P('LocalNotifications'), SB = P('StatusBar'), SP = P('SplashScreen');
  const T = ADMOB.testMode, id = k => T ? ADMOB.TEST_IDS[k] : ADMOB.units[k];
  document.body.classList.add('isApp');
  try { SB && SB.hide(); } catch (e) { } try { SP && SP.hide(); } catch (e) { }

  /* ---------- internet required (earning is ads-only) ---------- */
  let offSheet = null;
  const net = () => {
    if (!navigator.onLine && !offSheet) { offSheet = sheet(`<div class="unl">${fuseSVG('shock')}<h2 class="an ctr">NO INTERNET</h2><p class="muted ctr">Tap Trap needs an internet connection. Connect and you're back in.</p></div>`, { noClose: true, cls: 'lock' }); }
    else if (navigator.onLine && offSheet) { offSheet.close(); offSheet = null; }
  };
  window.addEventListener('online', net); window.addEventListener('offline', net); setTimeout(net, 800);

  /* ---------- AdMob init + consent ---------- */
  let ready = false;
  (async () => {
    try {
      await Ad.initialize({ initializeForTesting: T });
      try { const c = await Ad.requestConsentInfo(); window.TT_PRIV_REQ = c.privacyOptionsRequirementStatus === 'REQUIRED'; if (c.isConsentFormAvailable && c.status === 'REQUIRED') await Ad.showConsentForm(); } catch (e) { }
      ready = true; preR(); preI();
    } catch (e) { console.warn('AdMob init failed', e); }
  })();
  window.TT_PRIV = async () => { try { await Ad.showPrivacyOptionsForm(); } catch (e) { try { const c = await Ad.requestConsentInfo(); if (c.isConsentFormAvailable) await Ad.showConsentForm(); } catch (e2) { toast('Privacy options are not available right now'); } } };

  /* ---------- rewarded ---------- */
  let rLoaded = false, rLoading = false;
  async function preR() { if (rLoaded || rLoading) return; rLoading = true; try { await Ad.prepareRewardVideoAd({ adId: id('rewarded'), isTesting: T }); rLoaded = true; } catch (e) { rLoaded = false; } rLoading = false; }
  window.TT_NATIVE_REWARDED = async (place, cb) => {
    if (!ready) { toast('Ad not ready yet. Try again in a moment'); return; }
    let got = false; const h = await Ad.addListener('onRewardedVideoAdReward', () => { got = true; });
    try {
      if (!rLoaded) { toast('Loading ad…'); await Ad.prepareRewardVideoAd({ adId: id('rewarded'), isTesting: T }); }
      rLoaded = false; AU.master && (AU.master.gain.value = 0);
      await Ad.showRewardVideoAd();
    } catch (e) { h.remove(); AU.master && (AU.master.gain.value = 1); preR(); toast('No ad available right now. Try again soon'); return; }
    h.remove(); AU.master && (AU.master.gain.value = 1); adWatched(); preR();
    if (got) cb(); else toast('Watch the full ad to get the reward');
  };

  /* ---------- interstitial (never during gameplay) ---------- */
  let iLoaded = false;
  async function preI() { if (iLoaded) return; try { await Ad.prepareInterstitial({ adId: id('interstitial'), isTesting: T }); iLoaded = true; } catch (e) { iLoaded = false; } }
  window.TT_NATIVE_INTER = async () => {
    if (!ready || !iLoaded) { preI(); return false; }
    iLoaded = false; AU.master && (AU.master.gain.value = 0);
    try { await Ad.showInterstitial(); } catch (e) { }
    AU.master && (AU.master.gain.value = 1); preI(); return true;
  };

  /* ---------- banner: menus only, content always sits above it ---------- */
  let bOn = false, bMade = false;
  /* reserve the banner's real height (+ a gap) so menus and popups always sit above it */
  const est = () => Math.max(Math.ceil(Math.min(innerWidth, 520) * 50 / 320), Math.round(Math.min(90, Math.max(50, innerHeight * .15 * .5))));
  let banH = 0; const setBan = h => document.documentElement.style.setProperty('--ban', (h ? h + 8 : 0) + 'px');
  try { Ad.addListener('bannerAdSizeChanged', i => { if (!i || !i.height) return; let h = i.height; if (h > innerHeight * .2) h = h / (devicePixelRatio || 1); banH = Math.max(est(), Math.ceil(h)); if (bOn) setBan(banH); }); } catch (e) { }
  setInterval(async () => {
    if (!ready) return;
    const want = !!window.TT_BANNER_WANTED && !SAVE.adfree && !document.querySelector('.ov.sh.lock, .festsplash, .impsplash, .spinov, #welcome');
    try {
      if (want && !bOn) { bOn = true; setBan(banH || est()); if (!bMade) { await Ad.showBanner({ adId: id('banner'), adSize: 'ADAPTIVE_BANNER', position: 'BOTTOM_CENTER', margin: 0, isTesting: T }); bMade = true; } else await Ad.resumeBanner(); }
      else if (!want && bOn) { bOn = false; setBan(0); await Ad.hideBanner(); }
    } catch (e) { bOn = false; setBan(0); }
  }, 400);

  /* ---------- share ---------- */
  window.TT_SHARE_TEXT = async text => { try { await Share.share({ text, dialogTitle: 'Share Tap Trap' }); } catch (e) { } };
  window.TT_SHARE_IMG = async (canvas, text) => {
    try { const data = canvas.toDataURL('image/png').split(',')[1]; const f = await FS.writeFile({ path: 'tap-trap-score.png', data, directory: 'CACHE' }); await Share.share({ title: 'Tap Trap', text, files: [f.uri], dialogTitle: 'Share your score' }); }
    catch (e) { if (!String(e).includes('cancel')) window.TT_SHARE_TEXT(text); }
  };

  /* ---------- local notifications ---------- */
  if (LN) {
    const plan = async () => {
      try {
        const p = await LN.checkPermissions(); if (p.display !== 'granted') return;
        try { await LN.createChannel({ id: 'tt_alerts', name: 'Game alerts', description: 'Streaks, lives, chests and new events', importance: 5, visibility: 1, vibration: true, lights: true, lightColor: '#9a6df5' }); } catch (e) { }
        const pend = await LN.getPending(); if (pend.notifications.length) await LN.cancel({ notifications: pend.notifications.map(n => ({ id: n.id })) });
        const at = new Date(); at.setHours(19, 30, 0, 0); if (at.getTime() < Date.now() + 6e4) at.setDate(at.getDate() + 1);
        const list = window.TT_NOTIF_PLAN ? window.TT_NOTIF_PLAN() : [{ id: 101, title: '💣 New bombs are hidden. Tap smart!', body: SAVE.daily.streak > 1 ? `Your ${SAVE.daily.streak}-day streak ends tonight. One quick run?` : 'New quests are ready. Can you beat today\'s Daily Trap?', schedule: { at }, isExactNotification: false }];
        if (!window.TT_NOTIF_PLAN && SAVE.box >= 5) list.push({ id: 102, title: 'Your Trap Box is ready 🎁', body: 'Coins, gems and boosters inside. Tap to open!', schedule: { at: new Date(Date.now() + 3 * 36e5) }, isExactNotification: false });
        await LN.schedule({ notifications: list });
      } catch (e) { }
    };
    window.TT_NOTIF = async () => { try { const q = await LN.requestPermissions(); if (q.display === 'granted') plan(); } catch (e) { } };
    App && App.addListener('appStateChange', ({ isActive }) => { if (!isActive) plan(); });
  }

  /* ---------- back button ---------- */
  App && App.addListener('backButton', () => {
    if (closeTopSheet()) return;
    if (CUR === 'play') { if (S && S.running && !S.ended) pauseRun(); return; }
    if (SHEETS.length) return;
    if (CUR !== 'home') { go(CUR === 'map' ? 'home' : 'home'); return; }
    const w = sheet(`<div class="unl">${fuseSVG('laugh')}<h2 class="an ctr">LEAVING ALREADY?</h2><p class="muted ctr">Your next level is right here, waiting.</p><button class="btn pri" data-a="s">KEEP PLAYING</button><button class="btn alt" data-a="q">EXIT</button></div>`);
    w.querySelector('[data-a=s]').onclick = () => w.close();
    w.querySelector('[data-a=q]').onclick = () => App.exitApp();
  });
})();
