#!/usr/bin/env python3
"""v3.16 (Neil 26 Dec, 'Actually C!'): the player's speech bubble in a round (#say): its triangle a bit smaller (14 px -> 8 px square,
same centre, so it still points at the name tag). The bubble, its text and place are unchanged. Other bubbles' triangles (home
screen, coach tip, room chat) are not touched. Idempotent."""
import re, os
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'src')
p = os.path.join(R, 'index.html'); h = open(p, encoding='utf-8').read()
a = '#say::before{content:"";position:absolute;left:22px;top:-11px;width:14px;height:14px;'
b = '#say::before{content:"";position:absolute;left:25px;top:-8px;width:8px;height:8px;'
if b not in h: assert h.count(a) == 1; h = h.replace(a, b)
m = re.search(r"BUILD = 'v([0-9.]+)'", h)
if float(m.group(1)) < 3.16: h = re.sub(r"BUILD = 'v[0-9.]+'", "BUILD = 'v3.16'", h, count=1)
open(p, 'w', encoding='utf-8').write(h); print('ok')
