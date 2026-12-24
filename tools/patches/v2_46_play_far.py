#!/usr/bin/env python3
"""PLAY_FAR (Neil 23 Dec: 'the first huge bunker on coniferous. You see the plants pop in as your drive goes by'): in play the ground cover (the bunkers' mops and heather, tufts, fescue, reeds) is drawn within 70-120 yd of the camera only, so while the camera follows a drive some 1,100 plants grew in along Coniferous 1's
waste bunker, up to 43 px tall. Now it's drawn to 2.2x that distance in play (the fly-over: 2.5x, FLY_FAR), so what comes in is small and far off (at most 21 px there), and the trip home eases to that, not to 1x. Cost: Coniferous 1's tee +17k triangles, approach views 0-15k, greens none; the home screen as before. 1 = as v2.45. Idempotent."""
import os, re
R = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
def edit(f, a, b, n=1):
    p = os.path.join(R, f); s = open(p, encoding='utf-8').read()
    if b in s: return
    assert s.count(a) == n, (f, s.count(a), a[:100]); open(p, 'w', encoding='utf-8').write(s.replace(a, b))
C = 'src/js/gm-course.js'
edit(C, "function flyFarK() { return FLY_FAR > 1 && FLY.on ? (FLY_FAR_EASE ? 1 + (FLY_FAR - 1) * (1 - FLY.homeK) : FLY_FAR) : 1; }",
 "const PLAY_FAR = 2.2; /* PLAY_FAR (Neil 23 Dec, Coniferous 1's first bunker: 'you see the plants pop in as your drive goes by'): in play too the ground cover is drawn to this many times its usual distance (70-120 yd), so what comes in as the camera follows a drive is small and far off. Not on the home screen. 1 = as v2.45 */\nfunction flyFarK() { const P = MENU.on ? 1 : PLAY_FAR; return FLY_FAR > 1 && FLY.on ? (FLY_FAR_EASE ? P + (FLY_FAR - P) * (1 - FLY.homeK) : FLY_FAR) : P; }")
p = os.path.join(R, 'src/index.html'); s = open(p, encoding='utf-8').read(); s2 = re.sub(r"BUILD = 'v[0-9.]+'", "BUILD = 'v2.46'", s, count=1)
if s2 != s: open(p, 'w', encoding='utf-8').write(s2)
print('PLAY_FAR applied')
