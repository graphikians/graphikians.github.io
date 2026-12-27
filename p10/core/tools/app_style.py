#!/usr/bin/env python3
"""Roll out unified SANX app style (Anton caps + Inter, core.js) to client apps."""
import re, os, sys
R = os.path.abspath(os.path.join(os.path.dirname(__file__), '../../..'))
os.chdir(R)
APPS = sys.argv[1:]  # e.g. python3 p10/core/tools/app_style.py new-client-folder
UFA = 'power10 connectors revenue offer darwaze bazaar fest sukoon games yaad shubh post showtime maidan'.split()
ACCENT = {
 # second brand colour for NEW badges / section ticks / Naya Offer (multi-colour brands)
 'ace-electronics': ('#E5007E', '#B00061', '#FFF0F7', '#FFD6EA', '#FF4FA8'),
 'himsagar-travels': ('#E31E22', '#B01418', '#FFF1F1', '#FFD9DA', '#FF5A5D'),
}
H = {'Anton','H'}; L = {'BC','L','Barlow Condensed'}; B = {'Bar','B','Barlow'}

def fix_fonts(s, up):
    def rep(m):
        rule = m.group(0)
        fam = re.search(r'font-family:\s*["\']?([^;"\']+)', rule)
        if not fam or 'unicode-range' in rule: return rule
        f = fam.group(1).strip()
        w = re.search(r'font-weight:\s*([0-9 ]+)', rule)
        wt = w.group(1).strip() if w else ''
        if f in H: src, wdecl = 'anton-caps.woff2', ''
        elif f in L: src, wdecl = 'inter-latin-700-normal.woff2', 'font-weight:%s;' % (wt or '600')
        elif f in B:
            hi = wt and int(wt.split()[0]) >= 600
            src, wdecl = ('inter-latin-700-normal.woff2' if hi else 'inter-latin-500-normal.woff2'), ('font-weight:%s;' % wt if wt else '')
        else: return rule
        q = '"' if ' ' in f else ''
        return '@font-face{font-family:%s%s%s;src:url(%sp10/core/%s) format("woff2");%sfont-display:block}' % (q, f, q, up, src, wdecl)
    return re.sub(r'@font-face\{[^}]*\}', rep, s)

def accent_css(a):
    c, d, l1, l2, c2 = ACCENT[a]
    return ('<style>/* 2nd brand colour */.p10:not(.soon):not(.fg) small i{background:%s!important;color:#fff!important}.ufh::before{background:%s!important}'
            '.p10[data-g=m]:not(.soon){background:linear-gradient(135deg,%s,%s)!important;box-shadow:inset 0 0 0 1.5px %s55!important;border-color:transparent!important}'
            '.p10[data-g=m]:not(.soon) .pz{background:linear-gradient(135deg,%s,%s 60%%,%s)!important}.p10[data-g=m]:not(.soon) small{color:%s!important}'
            '.p10[data-g=m]:not(.soon) .pa{background:%s!important;color:%s!important}</style>') % (c, c, l1, l2, c, c2, c, d, d, l2, d)

for a in APPS:
    p = f'{a}/index.html'; s = open(p).read()
    s = fix_fonts(s, '../')
    if '<!--CORE-->' not in s:
        blk = '<!--CORE-->' + (accent_css(a) if a in ACCENT else '') + '<script src="../p10/core/core.js?v=7"></script><!--/CORE-->'
        i = s.rfind('</body>'); s = s[:i] + blk + '\n' + s[i:]
    open(p, 'w').write(s)
    for js in os.listdir(f'{a}/app'):
        if js.endswith('.js'):
            jp = f'{a}/app/{js}'; t = open(jp).read()
            if 'p10/core/core.js' not in t:
                t += '\n/* SANX core footer on every screen */\n(function(){var s=document.createElement("script");s.src="../../p10/core/core.js?v=7";(document.head||document.documentElement).appendChild(s)})();\n'
                open(jp, 'w').write(t)
    for t in UFA:
        tp = f'{a}/tools/{t}.html'
        if os.path.exists(tp):
            s2 = fix_fonts(open(tp).read(), '../../'); open(tp, 'w').write(s2)
    sp = f'{a}/sw.js'; w = open(sp).read()
    w = re.sub(r"(SHELL=')([^']*)'", lambda m: m.group(1) + re.sub(r'(core)?$', '', m.group(2)) + "core'", w, count=1)
    open(sp, 'w').write(w)
    print('ok', a)

# builder fonts → core for these apps + classic-curves
bp = 'p10/connectors/build.py'; b = open(bp).read()
CORE = ("'fonts': '@font-face{font-family:H;src:url(../../p10/core/anton-caps.woff2) format(\"woff2\");font-display:block}'\n"
        "           '@font-face{font-family:L;src:url(../../p10/core/inter-latin-700-normal.woff2) format(\"woff2\");font-weight:600}'\n"
        "           '@font-face{font-family:B;src:url(../../p10/core/inter-latin-500-normal.woff2) format(\"woff2\");font-weight:400 500}'\n"
        "           '@font-face{font-family:B;src:url(../../p10/core/inter-latin-700-normal.woff2) format(\"woff2\");font-weight:600 800}',")
for a in APPS:
    if f" '{a}': {{" not in b:
        print('NOTE: add', a, 'to APPS in p10/connectors/build.py first, then run again'); continue
    i = b.index(f" '{a}': {{"); j = b.index('\n },', i)
    blk = b[i:j]
    blk = re.sub(r"'fonts': '.*?',\n(?=  'helper')", lambda m: CORE + '\n', blk, flags=re.S)
    blk = re.sub(r"'h1': '[^']*'", "'h1': '1'", blk)
    blk = re.sub(r"'tabs': '[^']*'", "'tabs': '1'", blk)
    blk = re.sub(r",? ?'h1hero': '[^']*'", "", blk)
    b = b[:i] + blk + b[j:]
open(bp, 'w').write(b)
print('builder ok')
