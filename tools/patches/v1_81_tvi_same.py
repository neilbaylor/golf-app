#!/usr/bin/env python3
"""v1.81 TVI_SAME (Neil 21 Dec 16:01, on v1.80: the tournament name is "still 0.5px high atleast" on his iPhone): on the TPTV intro, Live and the tournament name are
now both 14px (were 13 and 15). Two sizes round their font heights differently (13 x .703 = 9.14, 15 x .703 = 10.55), which can leave about half a px between them on
iOS even on one baseline; one size rounds the same for both, and the letters' tops line up too. Still baseline aligned (v1.80). That row only. Idempotent."""
import os, re
R = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))); P = lambda *a: os.path.join(R, *a)
def edit(p, a, b):
    s = open(p, encoding='utf-8').read()
    if b in s: return
    assert s.count(a) == 1, (p, a[:70]); open(p, 'w', encoding='utf-8').write(s.replace(a, b))
SE = P('src', 'js', 'season.js')
edit(SE, "#season .sea-tvi .sea-live{align-items:baseline}", "#season .sea-tvi .sea-live{align-items:baseline;font-size:14px;line-height:18px}")
edit(SE, "#season .sea-tvi .tvd{color:#fffaf0;font-size:15px;", "#season .sea-tvi .tvd{color:#fffaf0;font-size:14px;line-height:18px;white-space:nowrap;/* v1.81 TVI_SAME: the same size as Live */")
p = P('src', 'index.html'); s = open(p, encoding='utf-8').read(); s2 = re.sub(r"BUILD = 'v[0-9.]+'", "BUILD = 'v1.81'", s, count=1)
if s2 != s: open(p, 'w', encoding='utf-8').write(s2)
print('v1.81 TVI_SAME applied')
