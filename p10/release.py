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
APPS = ['mann-sports', 'ace-telecom', 'classic-curves', 'sanx-graphikians', 'inner-space-interio', 'ace-electronics', 'tru-water-solutions', 'gradsmart-international', 'himsagar-travels', 'credit-aims']
d0 = lambda s: datetime.date.fromisoformat(s)
dump = lambda o, f: json.dump(o, open(f, 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))

env = dict(os.environ, SANX_SRC=SRC)
subprocess.run([sys.executable, os.path.join(HERE, 'connectors', 'build.py')], check=True, env=env)
subprocess.run([sys.executable, os.path.join(HERE, 'revenue', 'build.py')], check=True, env=env)
subprocess.run([sys.executable, os.path.join(HERE, 'offer', 'build.py')], check=True, env=env)
subprocess.run([sys.executable, os.path.join(HERE, 'fest', 'build.py')], check=True, env=env)
subprocess.run([sys.executable, os.path.join(HERE, 'sukoon', 'build.py')], check=True, env=env)
subprocess.run([sys.executable, os.path.join(HERE, 'khel', 'build.py')], check=True, env=env)
subprocess.run([sys.executable, os.path.join(HERE, 'yaad', 'build.py')], check=True, env=env)
subprocess.run([sys.executable, os.path.join(HERE, 'shubh', 'build.py')], check=True, env=env)
subprocess.run([sys.executable, os.path.join(HERE, 'poststudio', 'build.py')], check=True, env=env)
subprocess.run([sys.executable, os.path.join(HERE, 'darwaze', 'build.py')], check=True, env=env)
subprocess.run([sys.executable, os.path.join(HERE, 'bazaar', 'build.py')], check=True, env=env)
subprocess.run([sys.executable, os.path.join(HERE, 'maidan', 'build.py')], check=True, env=env)
subprocess.run([sys.executable, os.path.join(HERE, 'showtime', 'build.py')], check=True, env=env)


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
        for vi, V in enumerate(C.get('views') or []):          # one view per person (e.g. Vipul LVB / Vrushant BNI)
            V['cards'] = today_of(V.get('cards', []), per, f'cards-v{vi}') if vi else C['cards']
            V['give'] = today_of(V.get('give', []), per, f'give-v{vi}') if vi else C['give']
            V['teams'] = today_of(V.get('teams', []), 3, f'teams-v{vi}') if vi else C['teams']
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
# --- SANX Naya Offer: 1 offer every 14 days, only the current one is public ---------
import base64
PROF = json.load(open(os.path.join(HERE, 'connectors', 'profiles.json'), encoding='utf-8'))
HID = json.load(open(os.path.join(HERE, 'hidden.json'), encoding='utf-8'))
BYID = {p['id']: p for p in PROF['people'] if p['id'] not in HID['ids'] and p.get('app') not in HID['apps']}
def face(pid):
    f = os.path.join(HERE, 'faces', pid + '.webp')
    return 'data:image/webp;base64,' + base64.b64encode(open(f, 'rb').read()).decode() if os.path.exists(f) else ''
for app in APPS:
    src = os.path.join(SRC, 'offers', app + '.json')
    if not os.path.exists(src): continue
    F = json.load(open(src, encoding='utf-8')); offers = F.get('offers', [])
    if not offers or not F.get('start'): continue
    every = F.get('every', 14); d = (TODAY - d0(F['start'])).days
    if d < 0: continue
    n = d // every
    seq = offers if n < len(offers) else fresh_rounds(offers, n + 1, f"{app}-offers", key=lambda o: o.get('name'), per=1)
    O = dict(seq[n]); O['no'] = n + 1
    grp = F.get('group', 'LVB'); people = {}
    for pid in O.get('cx', {}):
        pr = BYID.get(pid)
        if not pr or pr.get('founder') or pr.get('app') == app: continue          # founders never connectors, never yourself
        m = next((x for x in pr.get('members', []) if x.get('group') == grp), None)
        if not m: continue                                                         # group wall
        people[pid] = {'name': m['name'], 'call': m.get('call', m['name'].split()[0]), 'co': pr.get('company', ''), 'cat': pr.get('cat', ''), 'ph': m.get('phone', ''), 'face': face(pid)}
    O['cx'] = {k: v for k, v in O.get('cx', {}).items() if k in people}
    out = {'client': F['client'], 'owner': F['owner'], 'phone': F['phone'], 'logo': 'offer-logo.webp', 'people': people, 'offer': O,
           'left': every - d % every, 'released': TODAY.isoformat()}
    dump(out, os.path.join(ROOT, app, 'offer.json'))
# --- SANX Festive Gold: each festival opens ~30 days before and closes a few days after ---
for app in APPS:
    src = os.path.join(SRC, 'fests', app + '.json')
    if not os.path.exists(src): continue
    F = json.load(open(src, encoding='utf-8')); fests = sorted(F.get('fests', []), key=lambda f: f['opens'])
    live = [f for f in fests if d0(f['opens']) <= TODAY <= d0(f['ends'])]
    if not live: live = []
    if live:   # overlapping festivals: show the nearest one still ahead (or today); after it, the latest one that is still open
        ahead = [f for f in live if d0(f['at'][:10]) >= TODAY]
        O = dict(min(ahead, key=lambda f: f['at']) if ahead else max(live, key=lambda f: f['at']))
    else:
        past = [f for f in fests if d0(f['ends']) < TODAY]
        if not past: continue                                   # nothing opened yet
        O = dict(past[-1]); O['when'] = O.get('when', '') + ' · AGLA TYOHAAR JALD'   # never empty: keep last campaign until the next is written
    grp = F.get('group', 'LVB'); people = {}
    for pid in O.get('cx', {}):
        pr = BYID.get(pid)
        if not pr or pr.get('founder') or pr.get('app') == app: continue
        m = next((x for x in pr.get('members', []) if x.get('group') == grp), None)
        if not m: continue
        people[pid] = {'name': m['name'], 'call': m.get('call', m['name'].split()[0]), 'co': pr.get('company', ''), 'cat': pr.get('cat', ''), 'ph': m.get('phone', ''), 'face': face(pid)}
    O['cx'] = {k: v for k, v in O.get('cx', {}).items() if k in people}
    def withcx(f):
        f = dict(f); f['cx'] = {k: v for k, v in f.get('cx', {}).items() if k in people}; return f
    for f in live + [O]:
        for pid in f.get('cx', {}):
            pr = BYID.get(pid)
            if pid in people or not pr or pr.get('founder') or pr.get('app') == app: continue
            m = next((x for x in pr.get('members', []) if x.get('group') == grp), None)
            if m: people[pid] = {'name': m['name'], 'call': m.get('call', m['name'].split()[0]), 'co': pr.get('company', ''), 'cat': pr.get('cat', ''), 'ph': m.get('phone', ''), 'face': face(pid)}
    allc = [withcx(f) for f in sorted(live, key=lambda f: f['at'])] or [withcx(O)]
    nxt = [{'fest': f['fest'], 'date': f['date'], 'gold': f.get('gold', False)} for f in fests if d0(f['opens']) > TODAY][:6]
    dump({'client': F['client'], 'owner': F['owner'], 'phone': F['phone'], 'logo': 'offer-logo.webp', 'people': people, 'offer': withcx(O),
          'all': allc, 'next': nxt, 'released': TODAY.isoformat()}, os.path.join(ROOT, app, 'fest.json'))
# --- SANX 100 Darwaze: 2 doors a week (Tue + Fri) from 26 Jan 2027; after 100, a fresh mix ---
for app in APPS:
    src = os.path.join(SRC, 'darwaze', app + '.json')
    out_f = os.path.join(ROOT, app, 'darwaze.json')
    if not os.path.exists(src):
        if os.path.exists(out_f): os.remove(out_f)
        continue
    F = json.load(open(src, encoding='utf-8')); items = F.get('items', []); days = F.get('days', [1, 4]); start = d0(F['start'])
    slots, d = [], start
    while d <= TODAY:
        if d.weekday() in days: slots.append(d)
        d += datetime.timedelta(days=1)
    nxt = TODAY + datetime.timedelta(days=1)
    while nxt.weekday() not in days or nxt < start: nxt += datetime.timedelta(days=1)
    k = len(slots)
    seq = items if k <= len(items) else fresh_rounds(items, k, f"{app}-darwaze", key=lambda x: x.get('n'), per=1)
    opened = []
    for i in range(k):
        x = dict(seq[i]); x['no'] = i + 1; x['date'] = slots[i].isoformat()
        if i >= len(items): x['rr_round'] = 1 + i // len(items)
        opened.append(x)
    opened = opened[-100:]                                   # a year's worth on the page, newest last
    grp = F.get('group', 'LVB'); people = {}
    for x in opened:
        keep = {}
        for pid, why in x.get('cx', {}).items():
            pr = BYID.get(pid)
            if not pr or pr.get('founder') or pr.get('app') == app: continue
            m = next((mm for mm in pr.get('members', []) if mm.get('group') == grp), None)
            if not m: continue
            if pid not in people:
                people[pid] = {'name': m['name'], 'call': m.get('call', m['name'].split()[0]), 'co': pr.get('company', ''), 'cat': pr.get('cat', ''), 'ph': m.get('phone', ''), 'face': face(pid)}
            keep[pid] = why
        x['cx'] = keep
    dump({'client': F['client'], 'owner': F['owner'], 'phone': F.get('phone', ''), 'cats': F.get('cats', []), 'launch': F['start'],
          'opened': k, 'total': len(items), 'next': nxt.isoformat(), 'people': people, 'items': opened, 'released': TODAY.isoformat()}, out_f)
# --- SANX Naye Bazaar: 1 market a week (Sunday) from 7 Mar 2027; after the set, a fresh mix ---
for app in APPS:
    src = os.path.join(SRC, 'bazaar', app + '.json')
    out_f = os.path.join(ROOT, app, 'bazaar.json')
    if not os.path.exists(src):
        if os.path.exists(out_f): os.remove(out_f)
        continue
    F = json.load(open(src, encoding='utf-8')); items = F.get('items', []); days = F.get('days', [6]); start = d0(F['start'])
    slots, d = [], start
    while d <= TODAY:
        if d.weekday() in days: slots.append(d)
        d += datetime.timedelta(days=1)
    nxt = max(start, TODAY + datetime.timedelta(days=1))
    while nxt.weekday() not in days: nxt += datetime.timedelta(days=1)
    k = len(slots)
    if not items: continue
    seq = items if k <= len(items) else fresh_rounds(items, k, f"{app}-bazaar", key=lambda x: x.get('n'), per=1)
    opened = []
    for i in range(k):
        x = dict(seq[i]); x['no'] = i + 1; x['date'] = slots[i].isoformat()
        if i >= len(items): x['rr_round'] = 1 + i // len(items)
        opened.append(x)
    opened = opened[-len(items):]
    grp = F.get('group', 'LVB'); people = {}
    for x in opened:
        keep = {}
        for pid, why in x.get('cx', {}).items():
            pr = BYID.get(pid)
            if not pr or pr.get('founder') or pr.get('app') == app: continue
            m = next((mm for mm in pr.get('members', []) if mm.get('group') == grp), None)
            if not m: continue
            if pid not in people:
                people[pid] = {'name': m['name'], 'call': m.get('call', m['name'].split()[0]), 'co': pr.get('company', ''), 'cat': pr.get('cat', ''), 'ph': m.get('phone', ''), 'face': face(pid)}
            keep[pid] = why
        x['cx'] = keep
    dump({'client': F['client'], 'owner': F['owner'], 'phone': F.get('phone', ''), 'launch': F['start'],
          'opened': k, 'total': len(items), 'next': nxt.isoformat(), 'people': people, 'items': opened, 'released': TODAY.isoformat()}, out_f)
# --- SANX Showtime: 1 promotion event a month, opens on the 1st (from 1 Feb 2027); co-host = same group, never a competitor ---
def addm(d, n):
    m = d.month - 1 + n; return datetime.date(d.year + m // 12, m % 12 + 1, 1)
for app in APPS:
    src = os.path.join(SRC, 'showtime', app + '.json')
    out_f = os.path.join(ROOT, app, 'showtime.json')
    if app == 'credit-aims' or not os.path.exists(src):
        if os.path.exists(out_f): os.remove(out_f)
        continue
    F = json.load(open(src, encoding='utf-8')); start = d0(F.get('start', '2027-02-01')); grp = F.get('group', 'LVB')
    me = next((p for p in PROF['people'] if p.get('app') == app), {}); mytrade = set(me.get('trade', []))
    opened, people = [], {}
    for x in sorted(F.get('items', []), key=lambda x: x['i']):
        op = addm(start, x['i'])
        if op > TODAY: continue
        x = dict(x); x['no'] = x['i'] + 1; x['opens'] = op.isoformat()
        c = x.get('cohost') or {}; pr = BYID.get(c.get('pid', ''))
        m = pr and next((y for y in pr.get('members', []) if y.get('group') == grp), None)
        if not pr or pr.get('founder') or pr.get('app') == app or not m or (set(pr.get('trade', [])) & mytrade):
            x['cohost'] = None
        else:
            people[pr['id']] = {'name': m['name'], 'call': m.get('call', m['name'].split()[0]), 'co': pr.get('company', ''), 'cat': pr.get('cat', ''), 'ph': m.get('phone', ''), 'face': face(pr['id'])}
        opened.append(x)
    k = 0
    while addm(start, k) <= TODAY: k += 1
    dump({'client': F.get('client', ''), 'owner': F.get('owner', ''), 'phone': F.get('phone', ''), 'logo': 'offer-logo.webp', 'launch': start.isoformat(),
          'next': addm(start, k).isoformat(), 'people': people, 'items': opened, 'released': TODAY.isoformat()}, out_f)
# --- SANX Khaali Maidan: 1 district drop every 15 days from 14 Feb 2027 (live drops synced from the Factory) ---
for app in APPS:
    src = os.path.join(SRC, 'khaali', app + '.json')
    out_f = os.path.join(ROOT, app, 'maidan.json')
    if app == 'credit-aims' or not os.path.exists(src):
        if os.path.exists(out_f): os.remove(out_f)
        continue
    F = json.load(open(src, encoding='utf-8')); start = d0(F.get('start', '2027-02-14')); step = int(F.get('step', 15))
    pf = os.path.join(SRC, 'power10', app + '.json'); M = {}
    if os.path.exists(pf): M = json.load(open(pf, encoding='utf-8')).get('member', {})
    opened = []
    for x in F.get('items', []):
        dt = start + datetime.timedelta(days=step * x['i'])
        if dt > TODAY: continue
        x = dict(x); x['no'] = x['i'] + 1; x['date'] = dt.isoformat(); opened.append(x)
    k = (TODAY - start).days // step + 1 if TODAY >= start else 0
    nxt = start + datetime.timedelta(days=step * k)
    dump({'client': M.get('company', ''), 'owner': M.get('name', ''), 'launch': start.isoformat(), 'total': F.get('total') or len(F.get('items', [])),
          'next': nxt.isoformat(), 'items': opened, 'released': TODAY.isoformat()}, out_f)
# SANX Live Lab — top card in every client app. Sessions come from the vault (scheduled in Command Center);
# the Zoom link is published only on the session day, sessions that are over are dropped.
_ll = os.path.join(SRC, 'livelab')
if os.path.isdir(_ll):
    _S = json.load(open(os.path.join(_ll, 'sessions.json'), encoding='utf-8')) if os.path.exists(os.path.join(_ll, 'sessions.json')) else {}
    _T = json.load(open(os.path.join(_ll, 'topics.json'), encoding='utf-8')) if os.path.exists(os.path.join(_ll, 'topics.json')) else []
    _P = json.load(open(os.path.join(HERE, 'promo', 'promo.json'), encoding='utf-8')) if os.path.exists(os.path.join(HERE, 'promo', 'promo.json')) else {}
    _out = []
    for s in sorted(_S.get('sessions', []), key=lambda s: (s.get('date', ''), s.get('time', ''))):
        if not s.get('date') or d0(s['date']) < TODAY: continue
        s = dict(s)
        if d0(s['date']) != TODAY: s.pop('zoom', None)
        _out.append(s)
    dump({'on': _S.get('on', True), 'wa': '919824503600', 'upi': 'graphikians@okicici', 'payee': 'Graphikians', 'hide': ['credit-aims'],
          'who': {'classic-curves': 'Vibhuti (The Classic Curves)', **_P.get('who', {})}, 'topics': [{'n': t['n'], 't': t['t'], 'g': t.get('g', '')} for t in _T], 'sessions': _out,
          'released': TODAY.isoformat()}, os.path.join(HERE, 'livelab', 'live.json'))
# Power 10 pages from the one design file (after power10.json is written, so new apps get their page the same day)
subprocess.run([sys.executable, os.path.join(HERE, 'power10', 'build.py')], check=True, env=env)
print('released for', TODAY.isoformat())
