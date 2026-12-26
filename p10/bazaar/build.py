#!/usr/bin/env python3
"""SANX Naye Bazaar — page — Coming Soon countdown until 7 Mar 2027, then one bazaar a week (Sunday) for every client app (launch 7 Mar 2027).
Uses the same per-app theme config as SANX Connectors (p10/connectors/build.py APPS)."""
import os, importlib.util
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.abspath(os.path.join(HERE, '..', '..'))
s = importlib.util.spec_from_file_location('cb', os.path.join(HERE, '..', 'connectors', 'build.py')); cb = importlib.util.module_from_spec(s); s.loader.exec_module(cb)
PAGE = {'mann-sports': 'tools/bazaar.html', 'ace-telecom': 'tools/bazaar.html', 'classic-curves': 'bazaar/index.html', 'inner-space-interio': 'tools/bazaar.html', 'ace-electronics': 'tools/bazaar.html', 'tru-water-solutions': 'tools/bazaar.html', 'gradsmart-international': 'tools/bazaar.html', 'himsagar-travels': 'tools/bazaar.html', 'credit-aims': 'tools/bazaar.html', 'sanx-graphikians': 'tools/bazaar.html'}
tpl = open(os.path.join(HERE, 'template.html'), encoding='utf-8').read()
for app, cfg in cb.APPS.items():
    page = PAGE.get(app) or os.path.join(os.path.dirname(cfg['page']), 'bazaar.html')
    html = (tpl.replace('%%FONTS%%', cfg['fonts']).replace('%%COLOR%%', cfg['color']).replace('%%INK%%', cfg['ink'])
            .replace('%%PAPER%%', cfg['paper']).replace('%%HERO%%', cfg['hero']).replace('%%THEME%%', cfg['theme'])
            .replace('%%HELPER%%', cfg['helper'].replace("tool:'connectors'", "tool:'bazaar'")).replace('%%UP%%', cfg['up'])
            .replace('%%HOME%%', cfg['home']).replace('%%HOMEBTN%%', '1' if cfg['homeBtn'] else '').replace('%%H1%%', cfg.get('h1', '1')))
    out = os.path.join(ROOT, app, page); os.makedirs(os.path.dirname(out), exist_ok=True)
    open(out, 'w', encoding='utf-8').write(html); print(app, '->', page)
