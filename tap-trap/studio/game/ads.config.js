/* ================= TAP TRAP — AdMob IDs =================
   testMode: true  → Google's official TEST ads (safe while testing).
   For the Play Store release, put the real IDs below and run the
   GitHub build with "real_ads" = true (it flips testMode to false).
========================================================== */
const ADMOB = {
  appId: 'ca-app-pub-1099130688378957~5876305219',   // Tap Trap (real)
  units: {
    banner: 'ca-app-pub-1099130688378957/1494207075',      // TT_Menu_Banner
    rewarded: 'ca-app-pub-1099130688378957/9700000153',    // TT_Rewarded
    interstitial: 'ca-app-pub-1099130688378957/1065017572' // TT_Level_Break
  },
  TEST_IDS: {
    banner: 'ca-app-pub-3940256099942544/6300978111',
    rewarded: 'ca-app-pub-3940256099942544/5224354917',
    interstitial: 'ca-app-pub-3940256099942544/1033173712'
  },
  testMode: true
};
