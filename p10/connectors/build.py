#!/usr/bin/env python3
"""SANX Connectors — builder.

Reads p10/connectors/profiles.json (SANX package clients only) and every client
app's power10.json (Specific Asks), then writes for each client app:
  <app>/connectors.json         daily connector cards + give cards + door openers
  <app>/<page>                  the Connectors page (from template.html)

Rules baked in:
  * group wall  — a client only sees people from its own group(s) (LVB/BNI/JITO…)
  * only SANX clients — profiles.json holds clients only
  * no competitors — any shared 'trade' tag between two clients = never matched
  * client fills nothing — everything comes from Command Center data + Power 10 asks
Run:  python3 p10/connectors/build.py      (GitHub Action runs it on every Power 10 update)
"""
import json, re, os, sys, datetime

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
HERE = os.path.dirname(os.path.abspath(__file__))
MAX_CARDS = 1200   # 120 days of 10 — rebuilt automatically whenever asks are added
MAX_GIVE = 1200
MAX_TEAMS = 360    # 3 a day for 120 days

# per-app page settings (fonts, colours, helper script) — matches each app's Power 10 page
APPS = {
 'mann-sports': {
  'page': 'tools/connectors.html', 'up': '../', 'home': '../index.html',
  'color': '#d51213', 'ink': '#141414', 'paper': '#fff', 'hero': 'linear-gradient(135deg,var(--cd),var(--c) 55%,var(--c2))', 'theme': '#ffffff',
  'fonts': '@font-face{font-family:H;src:url(../../p10/core/anton-caps.woff2) format("woff2");font-display:block}'
           '@font-face{font-family:L;src:url(../../p10/core/inter-latin-700-normal.woff2) format("woff2");font-weight:600}'
           '@font-face{font-family:B;src:url(../../p10/core/inter-latin-500-normal.woff2) format("woff2");font-weight:400 500}'
           '@font-face{font-family:B;src:url(../../p10/core/inter-latin-700-normal.woff2) format("woff2");font-weight:600 800}',
  'helper': "<script>window.MSX={tool:'connectors'};</script>\n<script src=\"../app/msx.js\"></script>",
  'homeBtn': False, 'h1': '1',
 },
 'ace-telecom': {
  'page': 'tools/connectors.html', 'up': '../', 'home': '../index.html',
  'color': '#5f9416', 'ink': '#141414', 'paper': '#fff', 'hero': 'linear-gradient(135deg,var(--cd),var(--c) 55%,var(--c2))', 'theme': '#0e100c',
  'fonts': '@font-face{font-family:H;src:url(../../p10/core/anton-caps.woff2) format("woff2");font-display:block}'
           '@font-face{font-family:L;src:url(../../p10/core/inter-latin-700-normal.woff2) format("woff2");font-weight:600}'
           '@font-face{font-family:B;src:url(../../p10/core/inter-latin-500-normal.woff2) format("woff2");font-weight:400 500}'
           '@font-face{font-family:B;src:url(../../p10/core/inter-latin-700-normal.woff2) format("woff2");font-weight:600 800}',
  'helper': "<script>window.ACX={tool:'connectors'};</script>\n<script src=\"../app/acx.js\"></script>",
  'homeBtn': False, 'h1': '1',
 },
 'classic-curves': {
  'page': 'connectors/index.html', 'up': '../', 'home': '../',
  'color': '#C2185B', 'ink': '#3A0A18', 'paper': '#FFF9F4', 'hero': 'linear-gradient(140deg,#2A0510,#4A0A1C 40%,#C2185B)', 'theme': '#4A0A1C',
  'fonts': '@font-face{font-family:H;src:url(../../p10/core/anton-caps.woff2) format("woff2");font-display:block}'
           '@font-face{font-family:L;src:url(../../p10/core/inter-latin-700-normal.woff2) format("woff2");font-weight:600}'
           '@font-face{font-family:B;src:url(../../p10/core/inter-latin-500-normal.woff2) format("woff2");font-weight:400 500}'
           '@font-face{font-family:B;src:url(../../p10/core/inter-latin-700-normal.woff2) format("woff2");font-weight:600 800}',
  'helper': '',
  'homeBtn': True, 'h1': '1', 'tabs': '1',
 },
 'gradsmart-international': {
  'page': 'tools/connectors.html', 'up': '../', 'home': '../index.html',
  'color': '#005BB4', 'ink': '#0B0C2A', 'paper': '#fff', 'hero': 'linear-gradient(135deg,#010269,#06308f 60%,#005BB4)', 'theme': '#ffffff',
  'fonts': '@font-face{font-family:H;src:url(../../p10/core/anton-caps.woff2) format("woff2");font-display:block}'
           '@font-face{font-family:L;src:url(../../p10/core/inter-latin-700-normal.woff2) format("woff2");font-weight:600}'
           '@font-face{font-family:B;src:url(../../p10/core/inter-latin-500-normal.woff2) format("woff2");font-weight:400 500}'
           '@font-face{font-family:B;src:url(../../p10/core/inter-latin-700-normal.woff2) format("woff2");font-weight:600 800}',
  'helper': "<script>window.SGX={tool:'connectors'};</script>\n<script src=\"../app/sgx.js\"></script>",
  'homeBtn': False, 'h1': '1', 'tabs': '1',
 },
 'himsagar-travels': {
  'page': 'tools/connectors.html', 'up': '../', 'home': '../index.html',
  'color': '#3A3085', 'ink': '#16133A', 'paper': '#fff', 'hero': 'linear-gradient(135deg,#251d63,#3A3085 60%,#5a4fb0)', 'theme': '#ffffff',
  'fonts': '@font-face{font-family:H;src:url(../../p10/core/anton-caps.woff2) format("woff2");font-display:block}'
           '@font-face{font-family:L;src:url(../../p10/core/inter-latin-700-normal.woff2) format("woff2");font-weight:600}'
           '@font-face{font-family:B;src:url(../../p10/core/inter-latin-500-normal.woff2) format("woff2");font-weight:400 500}'
           '@font-face{font-family:B;src:url(../../p10/core/inter-latin-700-normal.woff2) format("woff2");font-weight:600 800}',
  'helper': "<script>window.SGX={tool:'connectors'};</script>\n<script src=\"../app/sgx.js\"></script>",
  'homeBtn': False, 'h1': '1',
 },
 'credit-aims': {
  'page': 'tools/connectors.html', 'up': '../', 'home': '../index.html',
  'color': '#004AAD', 'ink': '#0A1830', 'paper': '#fff', 'hero': 'linear-gradient(135deg,#00347d,#004AAD 60%,#3D7DD8)', 'theme': '#ffffff',
  'fonts': '@font-face{font-family:H;src:url(../../p10/core/anton-caps.woff2) format("woff2");font-display:block}'
           '@font-face{font-family:L;src:url(../../p10/core/inter-latin-700-normal.woff2) format("woff2");font-weight:600}'
           '@font-face{font-family:B;src:url(../../p10/core/inter-latin-500-normal.woff2) format("woff2");font-weight:400 500}'
           '@font-face{font-family:B;src:url(../../p10/core/inter-latin-700-normal.woff2) format("woff2");font-weight:600 800}',
  'helper': "<script>window.SGX={tool:'connectors'};</script>\n<script src=\"../app/sgx.js\"></script>",
  'homeBtn': False, 'h1': '1', 'tabs': '1',
 },
 'sanx-graphikians': {
  'page': 'tools/connectors.html', 'up': '../', 'home': '../index.html',
  'color': '#743ae8', 'ink': '#1d1430', 'paper': '#fff', 'hero': 'linear-gradient(135deg,#743ae8,#9a6df5)', 'theme': '#ffffff',
  'fonts': '@font-face{font-family:H;src:url(../../p10/core/anton-caps.woff2) format("woff2");font-display:block}'
           '@font-face{font-family:L;src:url(../../p10/core/inter-latin-700-normal.woff2) format("woff2");font-weight:600}'
           '@font-face{font-family:B;src:url(../../p10/core/inter-latin-500-normal.woff2) format("woff2");font-weight:400 500}'
           '@font-face{font-family:B;src:url(../../p10/core/inter-latin-700-normal.woff2) format("woff2");font-weight:600 800}',
  'helper': "<script>window.SGX={tool:'connectors'};</script>\n<script src=\"../app/sgx.js\"></script>",
  'homeBtn': False, 'h1': '1',
 },
 'inner-space-interio': {
  'page': 'tools/connectors.html', 'up': '../', 'home': '../index.html',
  'color': '#282D36', 'ink': '#1E2229', 'paper': '#fff', 'hero': 'linear-gradient(135deg,#1E2229,#282D36 55%,#55606F)', 'theme': '#ffffff',
  'fonts': '@font-face{font-family:H;src:url(../../p10/core/anton-caps.woff2) format("woff2");font-display:block}'
           '@font-face{font-family:L;src:url(../../p10/core/inter-latin-700-normal.woff2) format("woff2");font-weight:600}'
           '@font-face{font-family:B;src:url(../../p10/core/inter-latin-500-normal.woff2) format("woff2");font-weight:400 500}'
           '@font-face{font-family:B;src:url(../../p10/core/inter-latin-700-normal.woff2) format("woff2");font-weight:600 800}',
  'helper': "<script>window.SGX={tool:'connectors'};</script>\n<script src=\"../app/sgx.js\"></script>",
  'homeBtn': False, 'h1': '1', 'tabs': '1',
 },
 'ace-electronics': {
  'page': 'tools/connectors.html', 'up': '../', 'home': '../index.html',
  'color': '#0A2090', 'ink': '#16161D', 'paper': '#fff', 'hero': 'linear-gradient(135deg,#0A2090,#2B2FA8 60%,#E5007E)', 'theme': '#ffffff',
  'fonts': '@font-face{font-family:H;src:url(../../p10/core/anton-caps.woff2) format("woff2");font-display:block}'
           '@font-face{font-family:L;src:url(../../p10/core/inter-latin-700-normal.woff2) format("woff2");font-weight:600}'
           '@font-face{font-family:B;src:url(../../p10/core/inter-latin-500-normal.woff2) format("woff2");font-weight:400 500}'
           '@font-face{font-family:B;src:url(../../p10/core/inter-latin-700-normal.woff2) format("woff2");font-weight:600 800}',
  'helper': "<script>window.SGX={tool:'connectors'};</script>\n<script src=\"../app/sgx.js\"></script>",
  'homeBtn': False, 'h1': '1', 'tabs': '1',
 },
 'tru-water-solutions': {
  'page': 'tools/connectors.html', 'up': '../', 'home': '../index.html',
  'color': '#118241', 'ink': '#0C0C0D', 'paper': '#fff', 'hero': 'linear-gradient(135deg,#0f4a28,#118241 60%,#1F9A50)', 'theme': '#ffffff',
  'fonts': '@font-face{font-family:H;src:url(../../p10/core/anton-caps.woff2) format("woff2");font-display:block}'
           '@font-face{font-family:L;src:url(../../p10/core/inter-latin-700-normal.woff2) format("woff2");font-weight:600}'
           '@font-face{font-family:B;src:url(../../p10/core/inter-latin-500-normal.woff2) format("woff2");font-weight:400 500}'
           '@font-face{font-family:B;src:url(../../p10/core/inter-latin-700-normal.woff2) format("woff2");font-weight:600 800}',
  'helper': "<script>window.SGX={tool:'connectors'};</script>\n<script src=\"../app/sgx.js\"></script>",
  'homeBtn': False, 'h1': '1', 'tabs': '1',
 },
}


def today_ist():
    return datetime.datetime.now(datetime.timezone(datetime.timedelta(hours=5, minutes=30))).date().isoformat()


def main():
    P = json.load(open(os.path.join(HERE, 'profiles.json'), encoding='utf-8'))
    SEC = P['sectors']
    SRE = [(k, re.compile(v['re'], re.I)) for k, v in SEC.items()]
    HID = __import__('json').load(open(__import__('os').path.join(os.path.join(HERE,'..'),'hidden.json'),encoding='utf-8'))
    people = [p for p in P['people'] if p.get('id') not in HID['ids'] and p.get('app') not in HID['apps']]
    byid = {p['id']: p for p in people}

    def sector(it):
        for txt in (it.get('c', ''), it.get('co', '') + ' ' + it.get('d', '')):
            for k, rx in SRE:
                if rx.search(txt or ''):
                    return k
        return None

    def rivals(a, b):
        return bool(set(a.get('trade', [])) & set(b.get('trade', [])))

    def asks_of(p):
        if not p.get('app'):
            return []
        f = os.path.join(os.environ['SANX_SRC'], 'power10', p['app'] + '.json') if os.environ.get('SANX_SRC') else os.path.join(ROOT, p['app'], 'power10.json')
        if not os.path.exists(f):
            return []
        return json.load(open(f, encoding='utf-8')).get('items', [])

    tpl = open(os.path.join(HERE, 'template.html'), encoding='utf-8').read()
    report = []
    score_url = P.get('scoreUrl', '')
    ST = {'asks': 0, 'cards': 0, 'give': 0, 'teamOrgs': set(), 'apps': 0}
    for X in people:
        ST['asks'] += len(asks_of(X))

    def make_view(A, groups):

        # ---- peers: same group, never a competitor, never yourself ----
        peers = {}
        for B in people:
            if B['id'] == A['id'] or rivals(A, B) or B.get('founder'):   # founders are never shown as connectors
                continue
            for m in B['members']:
                if m['group'] not in groups:
                    continue
                key = B['id'] + '.' + m['group']
                if key in peers:   # same company, 2 members in one group (e.g. GradSmart: Ankul + Priyanka, both LVB)
                    key += '.' + re.sub(r'[^a-z]', '', m['name'].lower())
                peers[key] = {
                    'id': B['id'], 'g': m['group'], 'ch': m.get('chapter', m['group']), 'n': m['name'], 'call': m['call'], 'co': B['company'],
                    'cat': B['cat'], 'ph': m['phone'], 'col': B['color'],
                    'f': ('/p10/faces/' + m['face'] + '.webp') if m.get('face') else '',
                    'op': [s for s in B['reach'] if s in SEC], 'why': B['reach'],
                }
        blocked = sorted({B['company'] for B in people if B['id'] != A['id'] and rivals(A, B)
                          and ({m['group'] for m in B['members']} & groups)})

        # ---- my asks -> connector cards (fair rotation: least-used connector first) ----
        used = {k: 0 for k in peers}
        cards = []
        for i, it in enumerate(asks_of(A)):
            s = sector(it)
            if not s:
                continue
            el = [k for k, v in peers.items() if s in v['why']]
            if not el:
                continue
            k = min(el, key=lambda x: (used[x], list(peers).index(x)))
            used[k] += 1
            cards.append({'i': i, 's': s, 'to': k, 'co': it.get('co', ''), 'p': it.get('p', ''),
                          'd': it.get('d', ''), 'l': it.get('l', ''), 'ar': it.get('ar', '')})
            if len(cards) >= MAX_CARDS:
                break

        # ---- give: other clients' asks that I can help with ----
        streams = []
        for k, v in peers.items():
            B = byid[v['id']]
            st = []
            for i, it in enumerate(asks_of(B)):
                s = sector(it)
                if s and s in A['reach']:
                    st.append({'i': i, 's': s, 'by': k, 'co': it.get('co', ''), 'p': it.get('p', ''),
                               'd': it.get('d', ''), 'l': it.get('l', ''), 'ar': it.get('ar', '')})
            if st:
                streams.append(st)
        give = []
        while streams and len(give) < MAX_GIVE:          # round-robin so every fellow client gets help
            for st in list(streams):
                if st:
                    give.append(st.pop(0))
                if not st:
                    streams.remove(st)

        # ---- team pitch: one organisation, 3 SANX clients together (always includes me) ----
        # lead = whoever owns the ask (me or a fellow client); partners never compete with each other
        tused = {k: 0 for k in peers}
        teams, seen_org = [], set()
        leads = [('me', A)] + [(k, byid[v['id']]) for k, v in peers.items()]
        streams = []
        for lk, L in leads:
            st = []
            for i, it in enumerate(asks_of(L)):
                s = sector(it)
                org = (it.get('co', '') or '').strip().lower()
                if not s or not org:
                    continue
                if lk != 'me' and s not in A['reach']:
                    continue                      # I must be able to add value in this team
                pool = [k for k, v in peers.items() if k != lk and s in v['why'] and not rivals(byid[v['id']], L)]
                st.append((lk, L, i, it, s, org, pool))
            if st:
                streams.append(st)
        order = []
        while streams:
            for st in list(streams):
                if st:
                    order.append(st.pop(0))
                if not st:
                    streams.remove(st)
        for lk, L, i, it, s, org, pool in order:
            if org in seen_org:
                continue
            pool = sorted(pool, key=lambda x: (tused[x], list(peers).index(x)))
            team = []
            for k in pool:
                B = byid[peers[k]['id']]
                if all(not rivals(B, byid[peers[t]['id']]) for t in team):
                    team.append(k)
                if (lk == 'me' and len(team) == 2) or (lk != 'me' and len(team) == 1):
                    break
            need = 2 if lk == 'me' else 1
            if len(team) < need:
                continue
            for k in team:
                tused[k] += 1
            seen_org.add(org)
            teams.append({'i': i, 's': s, 'lead': lk, 'with': team, 'co': it.get('co', ''), 'p': it.get('p', ''),
                          'd': it.get('d', ''), 'l': it.get('l', ''), 'ar': it.get('ar', '')})
            if len(teams) >= MAX_TEAMS:
                break

        return peers, blocked, cards, give, teams

    for A in people:
        app = A.get('app')
        if not app or app not in APPS:
            continue
        cfg = APPS[app]
        groups_all = {m['group'] for m in A['members']}
        # one view per PERSON: same person in 2 groups sees both; 2 different people see only their own group
        persons = []
        for m in A['members']:
            for pz in persons:
                if pz['name'] == m['name']:
                    pz['groups'].add(m['group']); break
            else:
                persons.append({'name': m['name'], 'm': m, 'groups': {m['group']}})
        views = []
        for pz in persons:
            peers, blocked, cards, give, teams = make_view(A, pz['groups'])
            me = pz['m']
            views.append({'peers': peers, 'blocked': blocked, 'cards': cards, 'give': give, 'teams': teams, 'groups': pz['groups'], 'me': me})
        out_f = os.path.join(ROOT, app, 'connectors.json')
        start = today_ist()
        if os.path.exists(out_f):
            try:
                start = json.load(open(out_f, encoding='utf-8')).get('start') or start
            except Exception:
                pass
        def me_of(V):
            me = V['me']
            return {'n': me['name'], 'call': me['call'], 'co': A['company'], 'cat': A['cat'], 'ph': me['phone'],
                    'g': sorted(V['groups']), 'op': [s for s in A['reach'] if s in SEC], 'why': A['reach'], 'col': A['color'],
                    'f': ('/p10/faces/' + me['face'] + '.webp') if me.get('face') else '',
                    'ch': me.get('chapter', '')}
        for V in views:
            for v in V['peers'].values():
                v.pop('id', None)
        V0 = views[0]
        data = {
            'v': 1, 'app': 'SANX Connectors', 'client': app, 'start': start, 'per': 10, 'built': today_ist(),
            'me': me_of(V0),
            'sec': {k: v['label'] for k, v in SEC.items()},
            'people': V0['peers'], 'cards': V0['cards'], 'give': V0['give'], 'teams': V0['teams'],
        }
        if len(views) > 1:   # e.g. Ace Electronics: Vipul (LVB) + Vrushant (BNI) — each sees only own group
            data['views'] = [{'me': me_of(V), 'people': V['peers'], 'cards': V['cards'], 'give': V['give'], 'teams': V['teams']} for V in views]
        json.dump(data, open(out_f, 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))

        html = (tpl.replace('%%FONTS%%', cfg['fonts']).replace('%%COLOR%%', cfg['color']).replace('%%INK%%', cfg['ink'])
                .replace('%%PAPER%%', cfg['paper']).replace('%%HERO%%', cfg['hero']).replace('%%THEME%%', cfg['theme'])
                .replace('%%HELPER%%', cfg['helper']).replace('%%UP%%', cfg['up']).replace('%%HOME%%', cfg['home'])
                .replace('%%HOMEBTN%%', '1' if cfg['homeBtn'] else '').replace('%%CLIENT%%', app).replace('%%H1%%', cfg.get('h1hero', cfg.get('h1', '1'))).replace('%%TABS%%', cfg.get('tabs', '1')).replace('%%SCORE%%', score_url))
        page = os.path.join(ROOT, app, cfg['page'])
        os.makedirs(os.path.dirname(page), exist_ok=True)
        open(page, 'w', encoding='utf-8').write(html)
        ST['apps'] += 1
        for V in views:
            ST['cards'] += len(V['cards']); ST['give'] += len(V['give'])
            ST['teamOrgs'] |= {t['co'].strip().lower() for t in V['teams']}
            report.append(f"{app} [{V['me']['name']} · {'+'.join(sorted(V['groups']))}]: {len(V['peers'])} connectors ({', '.join(v['n'] for v in V['peers'].values())}) · "
                          f"{len(V['cards'])} connector cards · {len(V['give'])} give cards · {len(V['teams'])} team pitches · blocked as competitor: {', '.join(V['blocked']) or '-'}")
    sec_used = sorted({s for p in people for s in p['reach'] if s in SEC})
    stats = {'built': today_ist(), 'clients': len(people), 'apps': ST['apps'], 'asks': ST['asks'],
             'connectorCards': ST['cards'], 'giveCards': ST['give'], 'teamPitches': len(ST['teamOrgs']),
             'sectors': len(sec_used), 'groups': sorted({m['group'] for p in people for m in p['members']}),
             'daily': 23, 'scoreUrl': score_url}
    json.dump(stats, open(os.path.join(ROOT, 'p10', 'stats.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    report.append('stats: ' + json.dumps(stats))
    print('\n'.join(report))


if __name__ == '__main__':
    main()
