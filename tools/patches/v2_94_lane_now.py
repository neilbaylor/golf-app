#!/usr/bin/env python3
"""v2.94 LANE_AWARE, sooner (Neil's v2.93 iPhone report, 25 Dec 20:06): the first painter, asked at 428 ms, was silent till 3042, but the timer that calls it silent hadn't run by 971 (the page was busy with its own
hole), so Clover 1's green still went to it and held the loading screen from ~1.7 to 3.2 s. A green now looks at the clock itself: asked over ms ago and no answer = silent. The same painting code either way.
?nolaneaware = as v2.92."""
import os, re
R = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
def edit(f, a, b):
    p = os.path.join(R, f); s = open(p, encoding='utf-8').read()
    if b in s: return
    assert s.count(a) == 1, (f, s.count(a), a[:80]); open(p, 'w', encoding='utf-8').write(s.replace(a, b))
edit('src/js/gm-course.js', "mu = MAPW.mute; try", "mu = MAPW.mute || (sm && MAPW.la.out > 0 && performance.now() - MAPW.la.out > LANE_AWARE.ms); /* (v2.94: a green goes by the clock: the timer may not have had its turn yet) */ try")
p = os.path.join(R, 'src/index.html'); t = open(p, encoding='utf-8').read(); m = re.search(r"BUILD = 'v([0-9.]+)'", t)
if float(m[1]) < 2.94: open(p, 'w', encoding='utf-8').write(t.replace(m[0], "BUILD = 'v2.94'"))
print('LANE_NOW applied')
