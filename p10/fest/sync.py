#!/usr/bin/env python3
"""Festive Gold sync: python3 sync.py <fgdrop dump (db_list as_file)> <vault dir>
Takes LIVE fgdrop/<sasId>--<key> campaigns from Special Ask Studio and merges them into vault/fests/<app>.json
(replace by key, else add). opens = festival - 30 days, ends = festival + 3 days; release.py does the rest."""
import json, sys, os, datetime
MAP = {'mann-sports': 'mann-sports', 'ace-telecom': 'ace-telecom', 'vibhuti': 'classic-curves', 'classic-curves': 'classic-curves',
       'gradsmart-international': 'gradsmart-international', 'ace-electronics-lvb': 'ace-electronics', 'ace-electronics': 'ace-electronics',
       'ace-electronics-bni': 'ace-electronics', 'tru-water-lvb': 'tru-water-solutions', 'tru-water-bni': 'tru-water-solutions',
       'tru-water-solutions': 'tru-water-solutions', 'inner-space-interio': 'inner-space-interio', 'himsagar-travels': 'himsagar-travels',
       'himsagar-tours': 'himsagar-travels', 'sanx-graphikians': 'sanx-graphikians', 'sanx': 'sanx-graphikians'}
DROP = {'key', 'festDate', 'status', 'client', 'network', 'updatedAt', 'approvedAt', 'i'}
src, vault = sys.argv[1], sys.argv[2]
add = {}
for l in open(src, encoding='utf-8'):
    i = l.find('{')
    if i < 0: continue
    o = json.loads(l[i:]); d = o.get('data') or {}
    if d.get('status') != 'live': continue
    sid, key = o['id'].split('--', 1); app = MAP.get(sid)
    if not app: print('SKIP unknown client', sid); continue
    dt = d['festDate']; D = datetime.date.fromisoformat(dt)
    f = {k: v for k, v in d.items() if k not in DROP}
    f.update({'key': key, 'at': dt + 'T00:00:00+05:30', 'opens': (D - datetime.timedelta(days=30)).isoformat(), 'ends': (D + datetime.timedelta(days=3)).isoformat(), 'gold': bool(d.get('gold'))})
    add.setdefault(app, []).append(f)
for app, L in add.items():
    p = os.path.join(vault, 'fests', app + '.json'); F = json.load(open(p, encoding='utf-8'))
    have = {f.get('key') or (f['fest'] + '-' + f['at'][:4]): i for i, f in enumerate(F['fests'])}
    for f in L:
        if f['key'] in have: F['fests'][have[f['key']]] = f
        else: F['fests'].append(f)
    F['fests'].sort(key=lambda f: f['at'])
    for n, f in enumerate(F['fests'], 1): f['no'] = n
    json.dump(F, open(p, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    print(app, '+', len(L), '→', len(F['fests']), 'festivals:', ', '.join(f['fest'] for f in L))
