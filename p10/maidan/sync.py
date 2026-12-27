#!/usr/bin/env python3
"""Khaali Maidan sync: Special Ask Studio DB kmdrop/* (status 'live') -> vault khaali/<app>.json.
Usage: python3 sync.py <kmdrop dump> <vault dir> [km plans dump]  (plans dump gives each client's total district count)"""
import sys, json, os
MAP = {'mann-sports': 'mann-sports', 'ace-telecom': 'ace-telecom', 'vibhuti': 'classic-curves', 'classic-curves': 'classic-curves',
       'gradsmart-international': 'gradsmart-international', 'ace-electronics-lvb': 'ace-electronics', 'ace-electronics': 'ace-electronics',
       'tru-water-lvb': 'tru-water-solutions', 'tru-water-bni': 'tru-water-solutions', 'ace-electronics-bni': 'ace-electronics', 'tru-water-solutions': 'tru-water-solutions', 'inner-space-interio': 'inner-space-interio',
       'himsagar-travels': 'himsagar-travels', 'himsagar-tours': 'himsagar-travels', 'sanx-graphikians': 'sanx-graphikians'}
SKIP = {'credit-aims'}
KEEP = ['dist','st','score','km','comp','pop','pop26','est','one','why','who','demand','pos','msg','angle','offers','steps','sprint','scripts','obj','mkt','season','kpi','budget','avoid','risk','lines']
src, vault = sys.argv[1], sys.argv[2]
TOT = {}
if len(sys.argv) > 3:
    for l in open(sys.argv[3], encoding='utf-8'):
        i = l.find('{')
        if i < 0: continue
        o = json.loads(l[i:]); d = o.get('data') or {}
        cid = o.get('id', '').split('/')[-1]
        if cid in MAP and d.get('order'): TOT[MAP[cid]] = len(d['order'])
drops = {}
for l in open(src, encoding='utf-8'):
    i = l.find('{')
    if i < 0: continue
    o = json.loads(l[i:]); d = o.get('data') or {}
    if d.get('status') != 'live': continue
    cid = d.get('client') or o['id'].split('--')[0]
    if cid in SKIP or cid not in MAP: print('skip', cid); continue
    x = {k: d[k] for k in KEEP if k in d}
    x['i'] = int(d.get('n', o['id'].split('--')[-1]))
    strip = lambda t: {k: v for k, v in t.items() if k not in ('source', 'sourceUrl', 'personName')}
    x['targets'] = [strip(t) for t in d.get('targets', [])]
    x['more'] = [strip(t) for t in d.get('more', [])]
    drops.setdefault(MAP[cid], []).append(x)
os.makedirs(os.path.join(vault, 'khaali'), exist_ok=True)
for app, xs in drops.items():
    f = os.path.join(vault, 'khaali', app + '.json')
    old = json.load(open(f, encoding='utf-8')) if os.path.exists(f) else {}
    have = {x['i']: x for x in old.get('items', [])}
    for x in xs: have[x['i']] = x
    old.update({'total': TOT.get(app, old.get('total', 0)), 'start': old.get('start', '2027-02-14'), 'step': old.get('step', 15), 'items': sorted(have.values(), key=lambda x: x['i'])})
    json.dump(old, open(f, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    print(app, len(old['items']), 'live drops')
