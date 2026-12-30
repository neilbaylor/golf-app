#!/usr/bin/env python3
r"""v4.03 (Neil 30 Dec 11:44, "Yes ship those changes", after the green audit and its steepness maps): four greens gentler, shapes and tiers kept.
Turtle Bay (osler) 3: OSL_GREEN_K .72 -> .324 (its back pins sat where a ball can't stop; 10-yd putts there broke ~5 yds, now ~1.5).
Peach 7, 16, 18: GREEN_K x .7 (.5 -> .35, .5 -> .35, .65 -> .455): slightly missed putts ran off into the bunkers. 16's swale to the pin (AUG16_FEED) is as it was. Idempotent."""
import os, re
H = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..')
def edit(f, tag, reps):
    P = os.path.join(H, f); s = open(P, encoding='utf-8').read()
    if tag in s: return
    for a, b, n in reps:
        assert s.count(a) == n, (f, s.count(a), a[:100]); s = s.replace(a, b)
    open(P, 'w', encoding='utf-8').write(s)
edit('src/js/gm-flags.js', '3: .324 /* v4.03', [("OSL_GREEN_K = { 1: .85, 2: .75, 3: .72,", "OSL_GREEN_K = { 1: .85, 2: .75, 3: .324 /* v4.03 (was .72) */,", 1)])
edit('src/js/gm-holes.js', '7: .35 /* v4.03', [("6: .45, 7: .5, 8: .65, 9: .5, 10: .8, 11: .85, 12: .6, 13: .6, 14: .5, 15: .7, 16: .5, 17: .9, 18: .65 }[AN]", "6: .45, 7: .35 /* v4.03: 7, 16, 18 x .7 (were .5, .5, .65) */, 8: .65, 9: .5, 10: .8, 11: .85, 12: .6, 13: .6, 14: .5, 15: .7, 16: .35, 17: .9, 18: .455 }[AN]", 1)])
P = os.path.join(H, 'src/index.html'); s = open(P, encoding='utf-8').read(); m = re.search(r"BUILD = 'v([0-9.]+)'", s)
if float(m.group(1)) < 4.03: open(P, 'w', encoding='utf-8').write(s.replace(m.group(0), "BUILD = 'v4.03'"))
