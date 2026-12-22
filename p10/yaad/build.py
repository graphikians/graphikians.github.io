#!/usr/bin/env python3
"""SANX Yaad — builds the reminder page for every client app (theme from p10/connectors/build.py APPS).
The alarm engine p10/yaad/alarm.js is shared and also loaded on each app's home page."""
import os, importlib.util
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.abspath(os.path.join(HERE, '..', '..'))
s = importlib.util.spec_from_file_location('cb', os.path.join(HERE, '..', 'connectors', 'build.py')); cb = importlib.util.module_from_spec(s); s.loader.exec_module(cb)
PAGE = {'classic-curves': 'yaad/index.html'}
tpl = open(os.path.join(HERE, 'template.html'), encoding='utf-8').read()
for app, cfg in cb.APPS.items():
    page = PAGE.get(app, 'tools/yaad.html')
    helper = cfg['helper'].replace("tool:'connectors'", "tool:'yaad'")
    html = (tpl.replace('%%FONTS%%', cfg['fonts']).replace('%%COLOR%%', cfg['color']).replace('%%PAPER%%', cfg['paper'])
            .replace('%%THEME%%', cfg['theme']).replace('%%HELPER%%', helper).replace('%%UP%%', cfg['up']).replace('%%HOME%%', cfg['home']))
    if float(cfg.get('h1', '1')) < 1:
        html = html.replace('</style>', '.yh h1{font-size:clamp(30px,8.5vw,44px)}.top .t b{font-size:16px}.it .tm b{font-size:17px}.save{font-size:16px}</style>', 1)
    out = os.path.join(ROOT, app, page); os.makedirs(os.path.dirname(out), exist_ok=True)
    open(out, 'w', encoding='utf-8').write(html)
    print(app, '->', page)
