#!/usr/bin/env python3
"""SANX Post Studio page for every client app + its Updates-for-All card on the app's home (theme from p10/connectors/build.py APPS)."""
import os, re, json, importlib.util
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.abspath(os.path.join(HERE, '..', '..'))
s = importlib.util.spec_from_file_location('cb', os.path.join(HERE, '..', 'connectors', 'build.py')); cb = importlib.util.module_from_spec(s); s.loader.exec_module(cb)
tpl = open(os.path.join(HERE, 'template.html'), encoding='utf-8').read()
data = json.load(open(os.path.join(HERE, 'clients.json'), encoding='utf-8'))
CARD = ('<a class="p10 cx" href="%s" data-sx="post"><span class="pz"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">'
        '<rect x="3" y="3" width="18" height="18" rx="4"/><circle cx="8.5" cy="8.5" r="1.8"/><path d="M21 15l-5-5L5 21"/></svg></span><span class="pt"><small>SANX POST STUDIO <i>NEW</i></small>'
        '<b>APNI MARKETING POST BANAO</b><span class="fgs">logo + footer · post + status · ready caption</span></span><span class="pa">›</span></a>')
for app, cfg in cb.APPS.items():
    if app not in data: continue
    page = 'post/index.html' if app == 'classic-curves' else 'tools/post.html'
    html = (tpl.replace('%%FONTS%%', cfg['fonts']).replace('%%COLOR%%', cfg['color']).replace('%%PAPER%%', cfg['paper'])
            .replace('%%THEME%%', cfg['theme']).replace('%%HELPER%%', cfg['helper'].replace("tool:'connectors'", "tool:'post'")).replace('%%UP%%', cfg['up']).replace('%%HOME%%', cfg['home']))
    if float(cfg.get('h1', '1')) < 1: html = html.replace('</style>', '.hero h1{font-size:clamp(28px,8vw,40px)}.sc h2{font-size:18px}.big{font-size:16px}</style>', 1)
    out = os.path.join(ROOT, app, page); os.makedirs(os.path.dirname(out), exist_ok=True); open(out, 'w', encoding='utf-8').write(html)
    # home card, right after the Festive Gold card (added once; new apps get it on the next release)
    idx = os.path.join(ROOT, app, 'index.html')
    if os.path.exists(idx):
        h = open(idx, encoding='utf-8').read()
        if 'data-sx="post"' not in h:
            m = re.search(r'<a class="p10 cx" href="(?:tools/fest\.html|fest/)"[^>]*>.*?</a>', h, re.S)
            if m: h = h[:m.end()] + CARD % ('post/' if app == 'classic-curves' else 'tools/post.html') + h[m.end():]; open(idx, 'w', encoding='utf-8').write(h)
    print(app, '->', page)
