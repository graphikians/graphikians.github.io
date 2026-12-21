#!/usr/bin/env python3
"""SANX Break Games — builds the 5 break games page (3 min per hour) for every client app (theme from p10/connectors/build.py APPS)
and copies each client's logo (p10/offer/logos/<app>.webp -> <app>/offer-logo.webp).
Content lives in the private vault (offers/<app>.json); p10/release.py writes the public <app>/offer.json for today."""
import os, shutil, importlib.util
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.abspath(os.path.join(HERE, '..', '..'))
s = importlib.util.spec_from_file_location('cb', os.path.join(HERE, '..', 'connectors', 'build.py')); cb = importlib.util.module_from_spec(s); s.loader.exec_module(cb)
PAGE = {'classic-curves': 'games/index.html'}
tpl = open(os.path.join(HERE, 'template.html'), encoding='utf-8').read()
for app, cfg in cb.APPS.items():
    page = PAGE.get(app, 'tools/games.html')
    helper = cfg['helper'].replace("tool:'connectors'", "tool:'games'")
    html = (tpl.replace('%%FONTS%%', cfg['fonts']).replace('%%COLOR%%', cfg['color']).replace('%%PAPER%%', cfg['paper'])
            .replace('%%THEME%%', cfg['theme']).replace('%%HELPER%%', helper).replace('%%UP%%', cfg['up']).replace('%%HOME%%', cfg['home']))
    if float(cfg.get('h1', '1')) < 1:
        html = html.replace('</style>', '.hero h1{font-size:clamp(32px,9vw,50px)}.ex b{font-size:17px}.top b{font-size:17px}.hst small,.facts small{letter-spacing:.4px}.hhero h1{font-size:clamp(38px,10vw,56px)}.xc b{font-size:18px}.gt b{font-size:17px}.top .t b{font-size:16px}</style>', 1)
    out = os.path.join(ROOT, app, page); os.makedirs(os.path.dirname(out), exist_ok=True)
    open(out, 'w', encoding='utf-8').write(html)
    print(app, '->', page)
