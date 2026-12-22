#!/usr/bin/env python3
"""ASTC_QUIET (Neil 22 Dec 08:11, his iPhone's ?prof&astc log said "compressed maps: 0 done"; 08:50 "compression didn't seem to kick in?"): it only works in quiet moments with nothing left to build, and his 62 s had none long enough.
The home screen's wait after a touch goes from 1.5 s to .6 s, and the ?prof report now says how many frames it worked, waited for a quiet moment, or waited for a hole being built, and how many maps are left. Still off for players (MAP_ASTC_ALL). Idempotent."""
import os
R = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
def edit(f, a, b):
    p = os.path.join(R, f); s = open(p, encoding='utf-8').read()
    if b in s: return
    assert s.count(a) == 1, (f, s.count(a), a[:90]); open(p, 'w', encoding='utf-8').write(s.replace(a, b))
L = 'src/js/gm-loop.js'
edit(L, "if (MAP_ASTC && !W && !HD && astcTick(now)) return; /* MAP_ASTC: nothing left to build */", "if (MAP_ASTC) { if (W || HD) ASTCM.q[2]++; else if (astcTick(now)) { ASTCM.q[0]++; return; } else ASTCM.q[1]++; } /* MAP_ASTC: nothing left to build (ASTC_QUIET: frames it worked / waited / had a hole to build first) */")
edit(L, "if (ASTCM.off || !((MENU.on && !INTRO.on && !down && now - lastPtr > 1500 &&", "if (ASTCM.off || !((MENU.on && !INTRO.on && !down && now - lastPtr > 600 /* (ASTC_QUIET: was 1500) */ &&")
edit('src/js/gm-scenery.js', "const ASTCM = { ext: undefined,", "const ASTCM = { q: [0, 0, 0] /* ASTC_QUIET */, ext: undefined,")
edit('src/js/gm-prof.js', "`compressed maps: ${ASTCM.done} done${", "`compressed maps: ${ASTCM.done} done; frames: ${ASTCM.q[0]} working, ${ASTCM.q[1]} no quiet moment or nothing to do, ${ASTCM.q[2]} a hole still being built${")
print('ASTC_QUIET applied')
