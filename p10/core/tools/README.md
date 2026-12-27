# SANX client app style — tools

Every client app uses ONE font set (Anton CAPS + Inter, from `p10/core/`) and its own brand colours.
Festive Gold is always gold. Footer: "Sanx is human and can make mistakes." + "Designed & Developed by SANX" → https://sanx.club.

## New client app checklist
1. Build the app folder (index.html, app/sgx.js, sw.js, tools/) from an existing app.
2. Add the app to `APPS` in `p10/connectors/build.py` (colour, hero, helper). Fonts/h1 are set by step 3.
3. `python3 p10/core/tools/app_style.py <app-folder>`
   - fonts → core (index + Updates-for-All tool pages), CORE block (core.js) in index, core loader in app js,
     builder fonts → core, h1/tabs = 1, service-worker version bump.
   - Two-colour brand? Add it to `ACCENT` in app_style.py first (2nd colour for NEW badges, section ticks, Naya Offer).
4. Power 10 page: `python3 p10/core/tools/power10_look.py <app>/tools/power10.html <accent> <ring> <highlight> [heroDark]`
   - accent = HO GAYA button / NEW tag, ring = progress ring (white on single-colour brands), highlight = "COMPLETE" word.
5. Screenshot home + Power 10 + one tool page, check, then commit and push (Cloudflare deploys in ~90 s).
