#!/usr/bin/env python3
"""v1.84 TVI_MID (Neil 21 Dec 16:47, v1.82: the tournament name is "still 0.5px high"): on the TPTV intro, Live and the tournament name sat .5 px above the middle of
the pink badge and its dot (measured in WebKit with a font rounding that reproduces his 15:43 screenshot to the pixel). The badge is 1 px
shorter (bottom padding 3 -> 2: 22 px inside, as before v1.81), so its middle falls on the text's, all in whole px (half-px padding is rounded differently for the two
words and pulled them apart again); its dot 9 -> 10 px so it centres on a whole px too. That row only. Idempotent."""
import os, re
R = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))); P = lambda *a: os.path.join(R, *a)
def edit(p, a, b):
    s = open(p, encoding='utf-8').read()
    if b in s: return
    assert s.count(a) == 1, (p, a[:70]); open(p, 'w', encoding='utf-8').write(s.replace(a, b))
SE = P('src', 'js', 'season.js')
edit(SE, "#season .sea-tvi .sea-live{align-items:baseline;font-size:14px;line-height:14px}#season .sea-tvi .sea-live i{align-self:center}", "#season .sea-tvi .sea-live{align-items:baseline;font-size:14px;line-height:14px;padding:6px 11px 2px}#season .sea-tvi .sea-live i{align-self:center;width:10px;height:10px;margin-top:-4px}")
p = P('src', 'index.html'); s = open(p, encoding='utf-8').read(); s2 = re.sub(r"BUILD = 'v[0-9.]+'", "BUILD = 'v1.84'", s, count=1)
if s2 != s: open(p, 'w', encoding='utf-8').write(s2)
print('v1.84 TVI_MID applied')
