#!/usr/bin/env python3
"""SANX Khaali Maidan — page — Coming Soon countdown until 14 Feb 2027, then one district drop every 15 days for every client app.
Uses the same per-app theme config as SANX Connectors (p10/connectors/build.py APPS)."""
import os, importlib.util
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.abspath(os.path.join(HERE, '..', '..'))
s = importlib.util.spec_from_file_location('cb', os.path.join(HERE, '..', 'connectors', 'build.py')); cb = importlib.util.module_from_spec(s); s.loader.exec_module(cb)
PAGE = {'mann-sports': 'tools/maidan.html', 'ace-telecom': 'tools/maidan.html', 'classic-curves': 'maidan/index.html', 'inner-space-interio': 'tools/maidan.html', 'ace-electronics': 'tools/maidan.html', 'tru-water-solutions': 'tools/maidan.html', 'gradsmart-international': 'tools/maidan.html', 'himsagar-travels': 'tools/maidan.html', 'credit-aims': 'tools/maidan.html', 'sanx-graphikians': 'tools/maidan.html'}
tpl = open(os.path.join(HERE, 'template.html'), encoding='utf-8').read()
for app, cfg in cb.APPS.items():
    page = PAGE.get(app) or os.path.join(os.path.dirname(cfg['page']), 'maidan.html')
    html = (tpl.replace('%%FONTS%%', cfg['fonts']).replace('%%COLOR%%', cfg['color']).replace('%%INK%%', cfg['ink'])
            .replace('%%PAPER%%', cfg['paper']).replace('%%HERO%%', cfg['hero']).replace('%%THEME%%', cfg['theme'])
            .replace('%%HELPER%%', cfg['helper'].replace("tool:'connectors'", "tool:'maidan'")).replace('%%UP%%', cfg['up'])
            .replace('%%HOME%%', cfg['home']).replace('%%HOMEBTN%%', '1' if cfg['homeBtn'] else '').replace('%%H1%%', cfg.get('h1', '1')).replace('%%JSON%%', '../maidan.json'))
    out = os.path.join(ROOT, app, page); os.makedirs(os.path.dirname(out), exist_ok=True)
    open(out, 'w', encoding='utf-8').write(html); print(app, '->', page)
