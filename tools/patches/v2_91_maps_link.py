#!/usr/bin/env python3
"""v2.91 MAPS by link (Neil 25 Dec 18:36, "Yes sure" to a link-only ?maps for the tablet comparison): MAPS_OFF = false, so teeparty.fun/?maps uses the ready-made maps in that tab (?nomaps ends it); nobody else
gets them (MAP_READY_ALL stays false). The on-device compressor (?astc) stays off: ASTC_OFF. The maps are the set made from v2.89 (branch maps-regen)."""
import os, re, subprocess
R = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
def edit(f, a, b):
    p = os.path.join(R, f); s = open(p, encoding='utf-8').read()
    if b in s: return
    assert s.count(a) == 1, (f, s.count(a), a[:70]); open(p, 'w', encoding='utf-8').write(s.replace(a, b))
edit('src/js/gm-flags.js', "const MAPS_OFF = true; /* MAPS_OFF (Neil 24 Dec)", "const MAPS_OFF = false; /* (v2.91, Neil 25 Dec: ?maps works again, by link only, for the tablet comparison; MAP_READY_ALL stays false) */ const ASTC_OFF = true; /* the compressor (?astc) stays off */ /* MAPS_OFF (Neil 24 Dec)")
edit('src/js/gm-scenery.js', "const MAP_ASTC = !MAPS_OFF && (", "const MAP_ASTC = !MAPS_OFF && !ASTC_OFF && (")
p = os.path.join(R, 'src/index.html'); s = open(p, encoding='utf-8').read(); L = s.split('\n'); n = 0
for i, l in enumerate(L):
    if l.startswith('(function () { /* MR_EARLY') and 'if (true /* MAPS_OFF: docs/MAPS.md */ || !L' in l: L[i] = l.replace('if (true /* MAPS_OFF: docs/MAPS.md */ || !L', 'if (/* MAPS_OFF: docs/MAPS.md */ !L'); n += 1
s = '\n'.join(L); assert n == 1 or 'if (/* MAPS_OFF: docs/MAPS.md */ !L' in s
m = re.search(r"BUILD = 'v([0-9.]+)'", s)
if float(m[1]) < 2.91: s = s.replace(m[0], "BUILD = 'v2.91'")
open(p, 'w', encoding='utf-8').write(s)
print('v2.91 applied')
