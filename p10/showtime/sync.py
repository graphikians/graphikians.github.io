#!/usr/bin/env python3
"""Showtime sync: Special Ask Studio DB stdrop/* (status 'live') -> vault showtime/<app>.json.
Usage: python3 sync.py <stdrop db_list dump> <vault dir>
Client/owner/phone/group come from vault offers/<app>.json; co-host company -> profiles.json id (release.py re-checks group wall + competitors)."""
import sys, json, os, re
HERE = os.path.dirname(os.path.abspath(__file__))
MAP = {'mann-sports': 'mann-sports', 'ace-telecom': 'ace-telecom', 'vibhuti': 'classic-curves', 'gradsmart-international': 'gradsmart-international',
       'ace-electronics-lvb': 'ace-electronics', 'ace-electronics-bni': 'ace-electronics', 'tru-water-lvb': 'tru-water-solutions', 'tru-water-bni': 'tru-water-solutions',
       'inner-space-interio': 'inner-space-interio', 'himsagar-tours': 'himsagar-travels', 'himsagar-travels': 'himsagar-travels', 'sanx': 'sanx-graphikians'}
norm = lambda s: re.sub(r'[^a-z0-9]', '', str(s or '').lower())
PROF = json.load(open(os.path.join(HERE, '..', 'connectors', 'profiles.json'), encoding='utf-8'))['people']
BYCO = {norm(p['company']): p['id'] for p in PROF}
src, vault = sys.argv[1], sys.argv[2]
drops = {}
for l in open(src, encoding='utf-8'):
    i = l.find('{')
    if i < 0: continue
    o = json.loads(l[i:]); d = o.get('data') or {}
    if d.get('status') != 'live': continue
    cid = d.get('client') or o['id'].split('--')[0]
    if 'credit' in cid or cid not in MAP: print('skip', cid); continue
    x = {k: v for k, v in d.items() if k not in ('status', 'client', 'network', 'updatedAt', 'approvedAt')}
    c = x.get('cohost') or {}
    if c.get('company'):
        n = norm(c['company']); pid = BYCO.get(n) or next((v for k, v in BYCO.items() if n and (n in k or k in n)), None)
        c['pid'] = pid or ''
        x['cohost'] = c if pid else None
    else: x['cohost'] = None
    drops.setdefault(MAP[cid], []).append(x)
os.makedirs(os.path.join(vault, 'showtime'), exist_ok=True)
for app, xs in drops.items():
    f = os.path.join(vault, 'showtime', app + '.json')
    old = json.load(open(f, encoding='utf-8')) if os.path.exists(f) else {}
    of = os.path.join(vault, 'offers', app + '.json')
    if os.path.exists(of):
        O = json.load(open(of, encoding='utf-8'))
        for k in ('client', 'owner', 'phone', 'group'): old.setdefault(k, O.get(k, ''))
    have = {x['i']: x for x in old.get('items', [])}
    for x in xs: have[x['i']] = x
    old.update({'start': old.get('start', '2027-02-01'), 'items': sorted(have.values(), key=lambda x: x['i'])})
    json.dump(old, open(f, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    print(app, len(old['items']), 'live events')
