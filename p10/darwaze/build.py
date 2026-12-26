#!/usr/bin/env python3
"""SANX 100 Darwaze — page for every client app: Coming Soon countdown until 26 Jan 2027, then the unlocked doors (2 a week, Tue + Fri).
Content lives in the private vault (darwaze/<app>.json); p10/release.py writes the public <app>/darwaze.json for today.
Uses the same per-app theme config as SANX Connectors (p10/connectors/build.py APPS)."""
import os, importlib.util
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.abspath(os.path.join(HERE, '..', '..'))
s = importlib.util.spec_from_file_location('cb', os.path.join(HERE, '..', 'connectors', 'build.py')); cb = importlib.util.module_from_spec(s); s.loader.exec_module(cb)
PAGE = {'mann-sports': 'tools/darwaze.html', 'ace-telecom': 'tools/darwaze.html', 'classic-curves': 'darwaze/index.html', 'inner-space-interio': 'tools/darwaze.html', 'ace-electronics': 'tools/darwaze.html', 'tru-water-solutions': 'tools/darwaze.html', 'gradsmart-international': 'tools/darwaze.html', 'himsagar-travels': 'tools/darwaze.html', 'credit-aims': 'tools/darwaze.html', 'sanx-graphikians': 'tools/darwaze.html'}
tpl = open(os.path.join(HERE, 'template.html'), encoding='utf-8').read()
for app, cfg in cb.APPS.items():
    page = PAGE.get(app) or os.path.join(os.path.dirname(cfg['page']), 'darwaze.html')
    html = (tpl.replace('%%FONTS%%', cfg['fonts']).replace('%%COLOR%%', cfg['color']).replace('%%INK%%', cfg['ink'])
            .replace('%%PAPER%%', cfg['paper']).replace('%%HERO%%', cfg['hero']).replace('%%THEME%%', cfg['theme'])
            .replace('%%HELPER%%', cfg['helper'].replace("tool:'connectors'", "tool:'darwaze'")).replace('%%UP%%', cfg['up'])
            .replace('%%HOME%%', cfg['home']).replace('%%HOMEBTN%%', '1' if cfg['homeBtn'] else '').replace('%%H1%%', cfg.get('h1', '1')))
    out = os.path.join(ROOT, app, page); os.makedirs(os.path.dirname(out), exist_ok=True)
    open(out, 'w', encoding='utf-8').write(html); print(app, '->', page)
