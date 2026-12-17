#!/usr/bin/env python3
"""SANX Revenue Partners — builds <app>/revenue.json + the page for every client app.
Content comes from partners.py (made with Sanx's Collaboration Revenue Generator).
The master prompt itself is never copied into any app.  Run: python3 p10/revenue/build.py"""
import json, os, sys, importlib.util
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.abspath(os.path.join(HERE, '..', '..'))
def load(name, path):
    s = importlib.util.spec_from_file_location(name, path); m = importlib.util.module_from_spec(s); s.loader.exec_module(m); return m
APPS = load('cx', os.path.join(ROOT, 'p10', 'connectors', 'build.py')).APPS
P = load('pt', os.path.join(HERE, 'partners.py')).CLIENTS
DEEP = load('dp', os.path.join(HERE, 'deep.py')).DEEP
tpl = open(os.path.join(HERE, 'template.html'), encoding='utf-8').read()
for app, C in P.items():
    cfg = APPS[app]
    rows = [dict(n=a, l=b, cps=c, who=d, tr=f, wy=g, gv=h, of=i, pc=j, nd=k, ps=l, t=m) for (a, b, c, d, f, g, h, i, j, k, l, m) in C['rows']]
    dp = DEEP.get(app, {})
    for r in rows:
        if r['n'] in dp: r['d'] = dp[r['n']]
    order = sorted(range(len(rows)), key=lambda x: -rows[x]['cps'])
    rank = {i: n + 1 for n, i in enumerate(order)}
    data = {k: C[k] for k in ('me', 'call', 'co', 'ph', 'proof', 'ticket', 'conv', 'repeat', 'note')}
    out_json = os.path.join(ROOT, app, 'revenue.json'); start = None
    if os.path.exists(out_json):
        try: start = json.load(open(out_json, encoding='utf-8')).get('start')
        except Exception: start = None
    import datetime
    start = start or datetime.datetime.now(datetime.timezone(datetime.timedelta(hours=5, minutes=30))).date().isoformat()
    data.update(rows=rows, rank=rank, start=start, first=1, perDay=1)
    json.dump(data, open(os.path.join(ROOT, app, 'revenue.json'), 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
    page = cfg['page'].replace('connectors', 'revenue')
    html = (tpl.replace('%%FONTS%%', cfg['fonts']).replace('%%COLOR%%', cfg['color']).replace('%%INK%%', cfg['ink'])
            .replace('%%PAPER%%', cfg['paper']).replace('%%HERO%%', cfg['hero']).replace('%%THEME%%', cfg['theme'])
            .replace('%%HELPER%%', cfg['helper'].replace("tool:'connectors'", "tool:'revenue'")).replace('%%UP%%', cfg['up']).replace('%%HOME%%', cfg['home'])
            .replace('%%HOMEBTN%%', '1' if cfg['homeBtn'] else '').replace('%%CLIENT%%', app).replace('%%H1%%', cfg.get('h1', '1')))
    out = os.path.join(ROOT, app, page); os.makedirs(os.path.dirname(out), exist_ok=True); open(out, 'w', encoding='utf-8').write(html)
    U = sum(1 for _ in rows)  # report how many unlock days have deep content ready, in unlock order
    ready = 0
    for i in order:
        if 'd' in rows[i]: ready += 1
        else: break
    print(app, len(rows), 'categories →', page, '| deep content ready for first', ready, 'days')
