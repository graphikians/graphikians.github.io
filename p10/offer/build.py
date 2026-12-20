#!/usr/bin/env python3
"""SANX Naya Offer — builds the offer page for every client app (theme from p10/connectors/build.py APPS)
and copies each client's logo (p10/offer/logos/<app>.webp -> <app>/offer-logo.webp).
Content lives in the private vault (offers/<app>.json); p10/release.py writes the public <app>/offer.json for today."""
import os, shutil, importlib.util
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.abspath(os.path.join(HERE, '..', '..'))
s = importlib.util.spec_from_file_location('cb', os.path.join(HERE, '..', 'connectors', 'build.py')); cb = importlib.util.module_from_spec(s); s.loader.exec_module(cb)
PAGE = {'classic-curves': 'offer/index.html'}
tpl = open(os.path.join(HERE, 'template.html'), encoding='utf-8').read()
for app, cfg in cb.APPS.items():
    page = PAGE.get(app, 'tools/offer.html')
    helper = cfg['helper'].replace("tool:'connectors'", "tool:'offer'")
    html = (tpl.replace('%%FONTS%%', cfg['fonts']).replace('%%COLOR%%', cfg['color']).replace('%%PAPER%%', cfg['paper'])
            .replace('%%THEME%%', cfg['theme']).replace('%%HELPER%%', helper).replace('%%UP%%', cfg['up']).replace('%%HOME%%', cfg['home']))
    if float(cfg.get('h1', '1')) < 1:   # wide display fonts (e.g. Archivo Black) need smaller headings
        html = html.replace('</style>', '.hero h1{font-size:clamp(36px,10vw,58px)}.sth h2{font-size:clamp(19px,5.4vw,25px)}.an{letter-spacing:0}.tl b{font-size:clamp(17px,5vw,24px)}.hero .tag{font-size:9.5px}</style>', 1)
    out = os.path.join(ROOT, app, page); os.makedirs(os.path.dirname(out), exist_ok=True)
    open(out, 'w', encoding='utf-8').write(html)
    lg = os.path.join(HERE, 'logos', app + '.webp')
    if os.path.exists(lg): shutil.copy(lg, os.path.join(ROOT, app, 'offer-logo.webp'))
    print(app, '->', page)
