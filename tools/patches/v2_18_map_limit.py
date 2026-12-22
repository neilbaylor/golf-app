#!/usr/bin/env python3
"""MAP_READY.mb 160 -> 300 (Neil 22 Dec 16:49, yes): room for every hole of all six courses (about 250 MB; only for someone who has played them all). Idempotent; needs v2_17_map_keep.py first."""
import os, re
R = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
p = os.path.join(R, 'src/js/gm-flags.js'); s = open(p, encoding='utf-8').read(); a, b = "boot: 2000, mb: 160 }", "boot: 2000, mb: 300 }"
if b not in s: assert s.count(a) == 1; open(p, 'w', encoding='utf-8').write(s.replace(a, b))
p = os.path.join(R, 'src/index.html'); t = open(p, encoding='utf-8').read(); u = re.sub(r"BUILD = 'v[0-9.]+'", "BUILD = 'v2.18'", t, count=1)
if u != t: open(p, 'w', encoding='utf-8').write(u)
print('MAP_READY.mb 300')
