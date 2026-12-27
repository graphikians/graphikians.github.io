#!/usr/bin/env python3
"""SANX Power 10 — builds the Power 10 ("Aaj ka Mission") page for every client app from ONE design file
(p10/power10/template.html). Change the template once -> every app gets it on the next build/release.

Per-app settings come from p10/connectors/build.py APPS (colour, theme, helper, up) plus LOOK below.
A new app needs nothing here: without a LOOK entry it gets accent = brand colour, white progress ring.
Pages are built only for apps that have Power 10 data (<app>/power10.json) or already have the page.
"""
import os, importlib.util
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.abspath(os.path.join(HERE, '..', '..'))
s = importlib.util.spec_from_file_location('cb', os.path.join(HERE, '..', 'connectors', 'build.py')); cb = importlib.util.module_from_spec(s); s.loader.exec_module(cb)

# accent (HO GAYA / NEW), ring (progress ring), hl ("COMPLETE" word, streak), hd (dark hero / buttons)
LOOK = {
 'mann-sports':             ('#d51213', '#ffffff', '#FFD3CC', 'var(--cd)'),
 'gradsmart-international': ('#FD7500', '#FD7500', '#FFB46B', '#010269'),
 'ace-telecom':             ('#6FA51A', '#B9EE5A', '#B9EE5A', '#1f3306'),
 'ace-electronics':         ('#E5007E', '#E5007E', '#FF8CC8', '#061466'),
 'sanx-graphikians':        ('#9a6df5', '#ffffff', '#D9C9FF', 'var(--cd)'),
 'inner-space-interio':     ('#55606F', '#ffffff', '#C9D1DC', '#15181d'),
 'tru-water-solutions':     ('#1F9A50', '#ffffff', '#B6F0CB', '#0b3d20'),
 'classic-curves':          ('#C2185B', '#ffffff', '#FFC1D6', '#4A0A1C'),
 'himsagar-travels':        ('#E31E22', '#E31E22', '#FFB3B4', '#251d63'),
 'credit-aims':             ('#004AAD', '#ffffff', '#BFD6FF', '#00347d'),
}
PAGE = {'classic-curves': 'power10/index.html'}
STORE = {'classic-curves': 'vibhuti'}            # localStorage key — keep, or clients lose their DONE marks / streak
TITLE = {'classic-curves': 'SANX Power 10 · The Classic Curves'}
INK = {'classic-curves': '#3A0A18'}
NOBELL = {'sanx-graphikians'}                 # morning-reminder bell (OneSignal) switched off

tpl = open(os.path.join(HERE, 'template.html'), encoding='utf-8').read()
for app, cfg in cb.APPS.items():
    page = PAGE.get(app, 'tools/power10.html')
    out = os.path.join(ROOT, app, page)
    if not (os.path.exists(os.path.join(ROOT, app, 'power10.json')) or os.path.exists(out)):
        continue
    helper = cfg['helper'].replace("tool:'connectors'", "tool:'power10'")
    if not helper:
        helper = '<script src="../../p10/core/core.js?v=8"></script>'
    a, rg, hl, hd = LOOK.get(app, (cfg['color'], '#ffffff', 'color-mix(in srgb,%s 35%%,#fff)' % cfg['color'], 'var(--cd)'))
    html = (tpl.replace('%%TITLE%%', TITLE.get(app, 'SANX Power 10')).replace('%%THEME%%', cfg['theme'])
               .replace('%%COLOR%%', cfg['color']).replace('%%INK%%', INK.get(app, '#141414'))
               .replace('%%A%%', a).replace('%%RG%%', rg).replace('%%HL%%', hl).replace('%%HD%%', hd)
               .replace('%%HELPER%%', helper).replace('%%STORE%%', STORE.get(app, app)).replace('%%UP%%', '../'))
    if app in NOBELL:
        html = html.replace('load();initOS();', 'load(); /* bell (OneSignal) skipped on app.sanx.club for now */')
    assert '%%' not in html, app
    os.makedirs(os.path.dirname(out), exist_ok=True)
    open(out, 'w', encoding='utf-8').write(html)
    print(app, '->', page)
