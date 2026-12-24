#!/usr/bin/env python3
"""WARM_WHOLE (Neil's v2.56 tablet log, 24 Dec: the graphics chip 5-6 s behind on each Clover Links green, never on Peach National; 'Seems pretty obvious that's the issue'): CD_WARM_BIG off. Clover Links' hidden
warm-up draws its big meshes (the fine green among them) and its ground whole, as every other course's does, so their first full draw is no longer the live frame you arrive to putt in. ?warmlite = as v2.57, to compare."""
import os, re
R = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
p = os.path.join(R, 'src/index.html'); s = open(p, encoding='utf-8').read()
a = "const CD_WARM_BIG = !/[?&]warmwhole\\b/.test(location.search); /* (?warmwhole: off, to compare on a device: PROF_LAG) */"
b = "const CD_WARM_BIG = /[?&]warmlite\\b/.test(location.search); /* WARM_WHOLE (v2.58, Neil's tablet: the chip 5-6 s behind on each Clover Links green): off; ?warmlite = on, as v2.57, to compare */"
if b not in s: assert s.count(a) == 1; s = s.replace(a, b)
m = re.search(r"BUILD = 'v([0-9.]+)'", s)
if float(m[1]) < 2.58: s = s.replace(m[0], "BUILD = 'v2.58'")
open(p, 'w', encoding='utf-8').write(s); print('WARM_WHOLE applied')
