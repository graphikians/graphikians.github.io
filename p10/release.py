#!/usr/bin/env python3
"""SANX daily release — the public site only ever holds what is unlocked today.

Private content (Partner Mission partners/ideas/moments, full Power 10 ask lists) lives
encrypted in p10/vault.enc. Every night the 'SANX daily release' GitHub Action decrypts it
(key = repo secret SANX_VAULT_KEY) into a temp folder, rebuilds everything from it, then trims:
  * Power 10   -> asks up to today only (10 a day), plus the total count
  * Connectors -> today's cards / give / team pitches only (daily set)
  * Partner Mission -> past weeks in full; this week only the tabs open today; future weeks
                       as locked stubs (no name, no text — just the amount shown on the lock)
Run locally  (key = repo secret SANX_VAULT_KEY):  SANX_SRC=/path/to/unpacked/vault python3 p10/release.py
"""
import json, os, sys, math, subprocess, datetime
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(HERE)
SRC = os.environ.get('SANX_SRC')
if not SRC or not os.path.isdir(SRC):
    sys.exit('SANX_SRC (unpacked vault folder) is required')
IST = datetime.timezone(datetime.timedelta(hours=5, minutes=30))
TODAY = datetime.datetime.now(IST).date()
if os.environ.get('SANX_TODAY'): TODAY = datetime.date.fromisoformat(os.environ['SANX_TODAY'])
APPS = ['mann-sports', 'ace-telecom', 'classic-curves', 'sanx-graphikians']
d0 = lambda s: datetime.date.fromisoformat(s)
dump = lambda o, f: json.dump(o, open(f, 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))

env = dict(os.environ, SANX_SRC=SRC)
subprocess.run([sys.executable, os.path.join(HERE, 'connectors', 'build.py')], check=True, env=env)
subprocess.run([sys.executable, os.path.join(HERE, 'revenue', 'build.py')], check=True, env=env)


import random
def fresh_rounds(seq, need, seed, key=None, per=1):
    """UPDATES-FOR-ALL RULE: when content runs out, start again with a FRESH RANDOM MIX.
    Returns seq + shuffled rounds until len >= need. key(x) avoids the same thing twice in one day/slot."""
    full, r = list(seq), 0
    while seq and len(full) < need:
        r += 1
        mix = list(seq); random.Random(f"{seed}-round-{r}").shuffle(mix)
        if key:
            tail = {key(x) for x in full[-per:]}
            mix = [x for x in mix if key(x) not in tail] + [x for x in mix if key(x) in tail]
        full += mix
    return full

for app in APPS:
    # --- Power 10: everything up to today, nothing after -------------------------
    src = os.path.join(SRC, 'power10', app + '.json')
    if os.path.exists(src):
        P = json.load(open(src, encoding='utf-8'))
        items, per = P.get('items', []), P.get('per', 10) or 10
        if items and P.get('start'):
            d = max(0, (TODAY - d0(P['start'])).days)
            # RULE: when all asks are used up, start again with a fresh random mix
            # (every round = all asks in a new shuffled order, same for every run of that round)
            if (d + 1) * per > len(items):
                n0 = len(items)
                items = fresh_rounds(items, (d + 1) * per, app, key=lambda x: x.get('co'), per=per)
                items = items[:n0] + [dict(x, rr=1 + i // n0) for i, x in enumerate(items[n0:])]
            P['total'] = len(items)
            P['items'] = items[:(d + 1) * per]
        dump(P, os.path.join(ROOT, app, 'power10.json'))
    # --- Connectors: only today's set -------------------------------------------
    cf = os.path.join(ROOT, app, 'connectors.json')
    if os.path.exists(cf):
        C = json.load(open(cf, encoding='utf-8')); per = C.get('per', 10) or 10
        d = max(0, (TODAY - d0(C['start'])).days)
        def today_of(arr, n, name):
            if not arr: return []
            full = fresh_rounds(arr, (d + 1) * n, f"{app}-{name}", key=lambda x: json.dumps(x, sort_keys=True)[:200], per=n)
            return full[d * n:(d + 1) * n]
        C['cards'] = today_of(C.get('cards', []), per, 'cards')
        C['give'] = today_of(C.get('give', []), per, 'give')
        C['teams'] = today_of(C.get('teams', []), 3, 'teams')
        C['rel'] = 1; C['day'] = d
        dump(C, cf)
    # --- Partner Mission: past weeks full, this week by day, future locked --------
    rf = os.path.join(ROOT, app, 'revenue.json')
    if os.path.exists(rf):
        R = json.load(open(rf, encoding='utf-8'))
        d = (TODAY - d0(R['mission'])).days
        order = sorted(range(len(R['rows'])), key=lambda i: -R['rows'][i]['cps'])
        W, dow = (d // 7, d % 7) if d >= 0 else (-1, -1)
        n0 = len(order)
        # all partners done -> fresh random mix of partners, week after week
        order = fresh_rounds(order, W + 5, f"{app}-partners", key=lambda i: i, per=1) if W + 5 > n0 else order
        R['order'] = order
        seen_full = set()
        DAYKEYS = [(1, ('b', 'f', 'c')), (3, ('i', 'q')), (5, ('s',)), (6, ('m',))]
        stub = {}
        for k, i in enumerate(order):
            r = R['rows'][i]
            if k < W or (k == W and k >= n0):                      # past week / repeat round: full
                seen_full.add(i); continue
            if k == W:                                             # this week (first round): only open tabs
                dd = r.get('d', {}); keep = {}
                for day, keys in DAYKEYS:
                    if dow >= day:
                        keep.update({x: dd[x] for x in keys if x in dd})
                r['d'] = keep
                if dow < 1: r['cx'] = []
                seen_full.add(i); continue
            if i not in seen_full: stub[i] = True
        for i in stub:
            if i not in seen_full:
                r = R['rows'][i]; R['rows'][i] = {'cps': r['cps'], 't': r.get('t', 0), 'l': r.get('l', '')}   # locked stub
        R['released'] = TODAY.isoformat()
        dump(R, rf)
print('released for', TODAY.isoformat())
