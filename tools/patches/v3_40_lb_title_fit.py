#!/usr/bin/env python3
"""v3.40 (Neil 27 Dec 20:04: 'From the leaderboard modals you sent make sure California invitational fits on one line'):
LB_TITLE_FIT. The event leaderboard pop-up's title never wraps: it is set on one line and, when it is wider than its
space (crest on the left, X on the right), its size steps down from 19px until it fits (floor 13px). Idempotent."""
import re, os
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'src')
p = os.path.join(R, 'js', 'season.js'); s = open(p, encoding='utf-8').read()
a = """id="seaLbT" style="font-size:19px;line-height:1;padding-top:2px">"""
b = """id="seaLbT" style="font-size:19px;line-height:1;padding-top:2px;white-space:nowrap">"""
if b not in s: assert s.count(a) == 1; s = s.replace(a, b)
a = "  root.appendChild(m); m.addEventListener('click', ev => { if (ev.target === m) lbClose(); });"
b = a + " { const t = m.querySelector('#seaLbT'); let f = 19; while (t && f > 13 && t.scrollWidth > t.clientWidth + .5) { f -= .5; t.style.fontSize = f + 'px'; } } /* LB_TITLE_FIT (v3.40, Neil: 'California Invitational fits on one line'): the title stays on one line, a size smaller when it has to */"
if 'LB_TITLE_FIT' not in s: assert s.count(a) == 1; s = s.replace(a, b)
open(p, 'w', encoding='utf-8').write(s)
p = os.path.join(R, 'index.html'); h = open(p, encoding='utf-8').read(); m = re.search(r"BUILD = 'v([0-9.]+)'", h)
if float(m.group(1)) < 3.40: open(p, 'w', encoding='utf-8').write(re.sub(r"BUILD = 'v[0-9.]+'", "BUILD = 'v3.40'", h, count=1))
print('ok')
