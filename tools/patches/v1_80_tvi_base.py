#!/usr/bin/env python3
"""v1.80 TVI_BASE (Neil 21 Dec 15:43: "Make sure live and tournament name are baseline aligned"): on the TPTV intro before the booth, the Live badge's word and the
tournament name now sit on one baseline (the row was centred, box on box, so the name sat a few px high). The badge's own row lines up on its word, its dot stays
centred. CSS only, that row only. Idempotent."""
import os, re
R = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))); P = lambda *a: os.path.join(R, *a)
def edit(p, a, b):
    s = open(p, encoding='utf-8').read()
    if b in s: return
    assert s.count(a) == 1, (p, a[:70]); open(p, 'w', encoding='utf-8').write(s.replace(a, b))
SE = P('src', 'js', 'season.js')
edit(SE, "#season .sea-tvi .tvs{position:relative;display:flex;align-items:center;gap:10px;", "#season .sea-tvi .tvs{position:relative;display:flex;align-items:baseline;gap:10px;")
edit(SE, "#season .sea-tvi .tvd{color:#fffaf0;", "#season .sea-tvi .sea-live{align-items:baseline}#season .sea-tvi .sea-live i{align-self:center} /* v1.80 TVI_BASE: Live and the tournament name on one baseline */#season .sea-tvi .tvd{color:#fffaf0;")
p = P('src', 'index.html'); s = open(p, encoding='utf-8').read(); s2 = re.sub(r"BUILD = 'v[0-9.]+'", "BUILD = 'v1.80'", s, count=1)
if s2 != s: open(p, 'w', encoding='utf-8').write(s2)
print('v1.80 TVI_BASE applied')
