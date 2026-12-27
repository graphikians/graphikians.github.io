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
4. Power 10 page is built automatically from ONE design file: `p10/power10/template.html` (builder `p10/power10/build.py`,
   run by the daily release). Optional: add the app's look colours to `LOOK` in build.py (accent, ring, highlight, dark hero);
   without it the brand colour + white ring is used. To change Power 10 for ALL apps, edit template.html only.
5. Screenshot home + Power 10 + one tool page, check, then commit and push (Cloudflare deploys in ~90 s).
