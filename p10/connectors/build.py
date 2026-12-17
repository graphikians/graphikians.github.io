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

# per-app page settings (fonts, colours, helper script) — matches each app's Power 10 page
APPS = {
 'mann-sports': {
  'page': 'tools/connectors.html', 'up': '../', 'home': '../index.html',
  'color': '#d51213', 'ink': '#141414', 'paper': '#fff', 'hero': 'linear-gradient(135deg,var(--cd),var(--c) 55%,var(--c2))', 'theme': '#ffffff',
  'fonts': '@font-face{font-family:H;src:url(../app/fonts/Anton-Regular.woff2) format("woff2");font-display:block}'
           '@font-face{font-family:L;src:url(../app/fonts/BarlowCondensed-SemiBold.woff2) format("woff2");font-weight:600}'
           '@font-face{font-family:B;src:url(../app/fonts/Barlow-Medium.woff2) format("woff2");font-weight:400 500}'
           '@font-face{font-family:B;src:url(../app/fonts/Barlow-SemiBold.woff2) format("woff2");font-weight:600 800}',
  'helper': "<script>window.MSX={tool:'connectors'};</script>\n<script src=\"../app/msx.js\"></script>",
  'homeBtn': False, 'h1': '1',
 },
 'ace-telecom': {
  'page': 'tools/connectors.html', 'up': '../', 'home': '../index.html',
  'color': '#5f9416', 'ink': '#141414', 'paper': '#fff', 'hero': 'linear-gradient(135deg,var(--cd),var(--c) 55%,var(--c2))', 'theme': '#0e100c',
  'fonts': '@font-face{font-family:H;src:url(../app/fonts/Anton-Regular.woff2) format("woff2");font-display:block}'
           '@font-face{font-family:L;src:url(../app/fonts/BarlowCondensed-SemiBold.woff2) format("woff2");font-weight:600}'
           '@font-face{font-family:B;src:url(../app/fonts/Barlow-Medium.woff2) format("woff2");font-weight:400 500}'
           '@font-face{font-family:B;src:url(../app/fonts/Barlow-SemiBold.woff2) format("woff2");font-weight:600 800}',
  'helper': "<script>window.ACX={tool:'connectors'};</script>\n<script src=\"../app/acx.js\"></script>",
  'homeBtn': False, 'h1': '1',
 },
 'classic-curves': {
  'page': 'connectors/index.html', 'up': '../', 'home': '../',
  'color': '#C2185B', 'ink': '#3A0A18', 'paper': '#FFF9F4', 'hero': 'linear-gradient(140deg,#2A0510,#4A0A1C 40%,#C2185B)', 'theme': '#4A0A1C',
  'fonts': '@font-face{font-family:H;src:url(../assets/fonts/archivo-black-latin-400-normal.woff2) format("woff2");font-display:block}'
           '@font-face{font-family:L;src:url(../assets/fonts/archivo-latin-700-normal.woff2) format("woff2");font-weight:600}'
           '@font-face{font-family:B;src:url(../assets/fonts/archivo-latin-500-normal.woff2) format("woff2");font-weight:400 500}'
           '@font-face{font-family:B;src:url(../assets/fonts/archivo-latin-700-normal.woff2) format("woff2");font-weight:600 800}',
  'helper': '',
  'homeBtn': True, 'h1': '.64',
 },
}


def today_ist():
    return datetime.datetime.now(datetime.timezone(datetime.timedelta(hours=5, minutes=30))).date().isoformat()


def main():
    P = json.load(open(os.path.join(HERE, 'profiles.json'), encoding='utf-8'))
    SEC = P['sectors']
    SRE = [(k, re.compile(v['re'], re.I)) for k, v in SEC.items()]
    people = P['people']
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
        f = os.path.join(ROOT, p['app'], 'power10.json')
        if not os.path.exists(f):
            return []
        return json.load(open(f, encoding='utf-8')).get('items', [])

    tpl = open(os.path.join(HERE, 'template.html'), encoding='utf-8').read()
    report = []

    for A in people:
        app = A.get('app')
        if not app or app not in APPS:
            continue
        cfg = APPS[app]
        groups = {m['group'] for m in A['members']}
        me = A['members'][0]

        # ---- peers: same group, never a competitor, never yourself ----
        peers = {}
        for B in people:
            if B['id'] == A['id'] or rivals(A, B) or B.get('founder'):   # founders are never shown as connectors
                continue
            for m in B['members']:
                if m['group'] not in groups:
                    continue
                key = B['id'] + '.' + m['group']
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

        out_f = os.path.join(ROOT, app, 'connectors.json')
        start = today_ist()
        if os.path.exists(out_f):
            try:
                start = json.load(open(out_f, encoding='utf-8')).get('start') or start
            except Exception:
                pass
        for v in peers.values():
            v.pop('id', None)
        data = {
            'v': 1, 'app': 'SANX Connectors', 'client': app, 'start': start, 'per': 10, 'built': today_ist(),
            'me': {'n': me['name'], 'call': me['call'], 'co': A['company'], 'cat': A['cat'], 'ph': me['phone'],
                   'g': sorted(groups), 'op': [s for s in A['reach'] if s in SEC]},
            'sec': {k: v['label'] for k, v in SEC.items()},
            'people': peers, 'cards': cards, 'give': give,
        }
        json.dump(data, open(out_f, 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))

        html = (tpl.replace('%%FONTS%%', cfg['fonts']).replace('%%COLOR%%', cfg['color']).replace('%%INK%%', cfg['ink'])
                .replace('%%PAPER%%', cfg['paper']).replace('%%HERO%%', cfg['hero']).replace('%%THEME%%', cfg['theme'])
                .replace('%%HELPER%%', cfg['helper']).replace('%%UP%%', cfg['up']).replace('%%HOME%%', cfg['home'])
                .replace('%%HOMEBTN%%', '1' if cfg['homeBtn'] else '').replace('%%CLIENT%%', app).replace('%%H1%%', cfg.get('h1', '1')))
        page = os.path.join(ROOT, app, cfg['page'])
        os.makedirs(os.path.dirname(page), exist_ok=True)
        open(page, 'w', encoding='utf-8').write(html)
        report.append(f"{app}: {len(peers)} connectors ({', '.join(v['n'] for v in peers.values())}) · "
                      f"{len(cards)} connector cards · {len(give)} give cards · blocked as competitor: {', '.join(blocked) or '-'}")
    print('\n'.join(report))


if __name__ == '__main__':
    main()
