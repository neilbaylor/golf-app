#!/usr/bin/env python3
"""v1.82: the TPTV intro's Live badge back to its height before v1.81 (v1.81's line-height made it 5 px taller by mistake): the row's line-height 18px -> 14px on
both the badge and the tournament name, still one size on one baseline. That row only. Idempotent."""
import os, re
R = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))); P = lambda *a: os.path.join(R, *a)
def edit(p, a, b):
    s = open(p, encoding='utf-8').read()
    if b in s: return
    assert s.count(a) == 1, (p, a[:70]); open(p, 'w', encoding='utf-8').write(s.replace(a, b))
SE = P('src', 'js', 'season.js')
edit(SE, "#season .sea-tvi .sea-live{align-items:baseline;font-size:14px;line-height:18px}", "#season .sea-tvi .sea-live{align-items:baseline;font-size:14px;line-height:14px}")
edit(SE, "#season .sea-tvi .tvd{color:#fffaf0;font-size:14px;line-height:18px;", "#season .sea-tvi .tvd{color:#fffaf0;font-size:14px;line-height:14px;")
p = P('src', 'index.html'); s = open(p, encoding='utf-8').read(); s2 = re.sub(r"BUILD = 'v[0-9.]+'", "BUILD = 'v1.82'", s, count=1)
if s2 != s: open(p, 'w', encoding='utf-8').write(s2)
print('v1.82 applied')
