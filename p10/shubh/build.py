#!/usr/bin/env python3
"""SANX Shubh Post page for every client app (theme from p10/connectors/build.py APPS)."""
import os, importlib.util
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.abspath(os.path.join(HERE, '..', '..'))
s = importlib.util.spec_from_file_location('cb', os.path.join(HERE, '..', 'connectors', 'build.py')); cb = importlib.util.module_from_spec(s); s.loader.exec_module(cb)
tpl = open(os.path.join(HERE, 'template.html'), encoding='utf-8').read()
for app, cfg in cb.APPS.items():
    page = 'shubh/index.html' if app == 'classic-curves' else 'tools/shubh.html'
    html = (tpl.replace('%%FONTS%%', cfg['fonts']).replace('%%COLOR%%', cfg['color']).replace('%%PAPER%%', cfg['paper'])
            .replace('%%THEME%%', cfg['theme']).replace('%%HELPER%%', cfg['helper'].replace("tool:'connectors'", "tool:'shubh'")).replace('%%UP%%', cfg['up']).replace('%%HOME%%', cfg['home']))
    if float(cfg.get('h1', '1')) < 1: html = html.replace('</style>', '.hd h1{font-size:clamp(28px,8vw,40px)}.it .ft a,.it .ft button{font-size:14px}</style>', 1)
    out = os.path.join(ROOT, app, page); os.makedirs(os.path.dirname(out), exist_ok=True); open(out, 'w', encoding='utf-8').write(html); print(app, '->', page)

# apps.json: every built client app (the Upload & Live page reads it, so a new app gets LIVE KARO by itself)
import json, re, html
NICE = {'classic-curves': 'The Classic Curves', 'sanx-graphikians': 'SANX'}
apps = []
for app in cb.APPS:
    idx = os.path.join(ROOT, app, 'index.html')
    if not os.path.exists(idx): continue
    m = re.search(r'<title>([^<]*)', open(idx, encoding='utf-8').read())
    name = NICE.get(app) or (html.unescape(m.group(1)).split('·')[0].split('|')[0].strip() if m else app)
    logo = next((p for p in [f'{app}/app/img/logo.webp', f'{app}/assets/img/CC.png', f'{app}/app/img/logo.png'] if os.path.exists(os.path.join(ROOT, p))), None)
    apps.append({'app': app, 'name': name, 'logo': logo})
json.dump(apps, open(os.path.join(HERE, 'apps.json'), 'w'), ensure_ascii=False, indent=1)
print('apps.json', len(apps))
