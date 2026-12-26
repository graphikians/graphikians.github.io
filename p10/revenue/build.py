#!/usr/bin/env python3
"""SANX Revenue Partners — builds <app>/revenue.json + the page for every client app.
Content comes from partners.py (made with Sanx's Collaboration Revenue Generator).
The master prompt itself is never copied into any app.  Run: python3 p10/revenue/build.py"""
import json, os, sys, importlib.util
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.abspath(os.path.join(HERE, '..', '..'))
SRC = os.path.join(os.environ['SANX_SRC'], 'revenue') if os.environ.get('SANX_SRC') else HERE  # private content lives in the encrypted vault
def load(name, path):
    s = importlib.util.spec_from_file_location(name, path); m = importlib.util.module_from_spec(s); s.loader.exec_module(m); return m
APPS = load('cx', os.path.join(ROOT, 'p10', 'connectors', 'build.py')).APPS
P = load('pt', os.path.join(SRC, 'partners.py')).CLIENTS
DEEP = load('dp', os.path.join(SRC, 'deep.py')).DEEP
MQ = load('mq', os.path.join(SRC, 'mq.py')).MQ
PROF = json.load(open(os.path.join(ROOT, 'p10', 'connectors', 'profiles.json'), encoding='utf-8'))
HID = json.load(open(os.path.join(ROOT, 'p10', 'hidden.json'), encoding='utf-8'))
import re
MISSION_START = '2026-12-21'  # first Monday of SANX Partner Mission
KIT = {
 'mann-sports': ['Sample uniform', 'Fabric swatch book', '3 clients ki photos', 'Delivery date likha paper', 'Visiting card + brochure'],
 'ace-telecom': ['Demo camera + mobile live view', 'Police / Blue Dart project photos', 'Partner rate card', 'Free audit form', 'Visiting card + brochure'],
 'classic-curves': ['Bridal lookbook', 'Fabric swatches', 'Re-Design before/after photos', 'Course teaser brochure', 'Visiting card'],
 'sanx-graphikians': ['Networth King demo (phone par)', 'Client app live demo', 'Mann Sports / ACE case study', 'Early bird offer card', 'Visiting card + brochure'],
 'inner-space-interio': ['3D designs ki photos (tablet par)', '5 completed projects ka album', 'Material sample board', 'Free 3D offer card', 'Visiting card + brochure'],
 'ace-electronics': ['Print Kharcha Report ka sample', 'KYOCERA / FUJIFILM brochure', 'Rental rate card', 'Free print audit form', 'Visiting card'],
 'tru-water-solutions': ['TDS meter (live test)', 'Plant installation photos', 'Free water test card', 'AMC plan sheet', 'Visiting card + brochure'],
 'gradsmart-international': ['Patang Profile Card ka sample', 'Visa success photos (permission ke saath)', 'Country-wise kharcha sheet', 'Free profile check card', 'Visiting card + leaflet'],
 'himsagar-travels': ['Package brochure (desh-videsh)', 'Group tour photos', 'Price lock card', 'Kids travel diary sample', 'Visiting card'],
 'credit-aims': ['4-Bureau Report Card ka sample (naam chhupa kar)', 'Score sudhaar ke 3 case (naam chhupa kar)', 'Free score check card', 'Privacy promise sheet', 'Visiting card'],
}
GIFT = {'mann-sports': 'Unke counter ke liye free standee', 'ace-telecom': 'Unke office ka free security audit', 'classic-curves': 'Unke clients ke liye free style consultation', 'sanx-graphikians': 'Unke clients ke liye free AI awareness session', 'inner-space-interio': 'Unke ek client ke liye free 3D design', 'ace-electronics': 'Unke office ka free print audit', 'tru-water-solutions': 'Unke ek client ka free water test', 'gradsmart-international': 'Unke clients ke bachchon ke liye free profile check', 'himsagar-travels': 'Unke parivaar ke liye free trip plan', 'credit-aims': 'Unke ek client ka free score check'}
def connectors(app, r):
    me = next((p for p in PROF['people'] if p.get('app') == app), None)
    if not me: return []
    groups = {m['group'] for m in me['members']}; trade = set(me['trade'])
    text = (r['n'] + ' ' + r['who'] + ' ' + r['tr']).lower()
    secs = [k for k, v in PROF['sectors'].items() if re.search(v['re'], text)]
    out = []
    for p in PROF['people']:
        if p is me or p.get('founder') or trade & set(p['trade']) or p.get('id') in HID['ids'] or p.get('app') in HID['apps']: continue
        why = next((p['reach'][k] for k in secs if k in p.get('reach', {})), '')
        for m in p['members']:
            if m['group'] not in groups: continue
            out.append(dict(name=m['name'], call=m['call'], ph=m['phone'], face=('/p10/faces/' + m['face'] + '.webp') if m.get('face') else '',
                            co=p['company'], cat=p['cat'], ch=m.get('chapter', m['group']), col=p.get('color', ''), why=why, hit=1 if why else 0))
    out.sort(key=lambda x: -x['hit'])
    return out
tpl = open(os.path.join(HERE, 'template.html'), encoding='utf-8').read()
for app, C in P.items():
    cfg = APPS[app]
    rows = [dict(n=a, l=b, cps=c, who=d, tr=f, wy=g, gv=h, of=i, pc=j, nd=k, ps=l, t=m) for (a, b, c, d, f, g, h, i, j, k, l, m) in C['rows']]
    dp = DEEP.get(app, {})
    for r in rows:
        if r['n'] in dp: r['d'] = dp[r['n']]
        mq = MQ.get(app, {}).get(r['n'])
        if mq: r.setdefault('d', {}).update(mq)
        r['cx'] = connectors(app, r)
    order = sorted(range(len(rows)), key=lambda x: -rows[x]['cps'])
    rank = {i: n + 1 for n, i in enumerate(order)}
    data = {k: C[k] for k in ('me', 'call', 'co', 'ph', 'proof', 'ticket', 'conv', 'repeat', 'note')}
    out_json = os.path.join(ROOT, app, 'revenue.json'); start = None
    if os.path.exists(out_json):
        try: start = json.load(open(out_json, encoding='utf-8')).get('start')
        except Exception: start = None
    import datetime
    start = start or datetime.datetime.now(datetime.timezone(datetime.timedelta(hours=5, minutes=30))).date().isoformat()
    data.update(rows=rows, rank=rank, start=start, first=1, perDay=1, mission=MISSION_START, kit=KIT[app], gift=GIFT[app])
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
        if 'd' in rows[i] and 'm' in rows[i]['d']: ready += 1
        else: break
    print(app, len(rows), 'categories →', page, '| full mission content ready for first', ready, 'weeks')
