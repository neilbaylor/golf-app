#!/usr/bin/env python3
"""READ_APP (Neil 22 Dec 12:01: "Can green arrows be on for approach shots too?"): the green's slope arrows also show for a longer shot with the pin within READ_APP yards (standing over it and in the air, till the
ball is down), par-3 tee shots included. Chips stay as they were. READ_APP = 0: as v2.10. Idempotent; needs v2_10_own_worker.py first."""
import os, re
R = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
def edit(f, a, b):
    p = os.path.join(R, f); s = open(p, encoding='utf-8').read()
    if b in s: return
    assert s.count(a) == 1, (f, s.count(a), a[:90]); open(p, 'w', encoding='utf-8').write(s.replace(a, b))
edit('src/js/gm-flags.js', "const READ_AIR = true;", "const READ_APP = 230; /* READ_APP (Neil 22 Dec 12:01): the slope arrows also on for approach shots: the pin within this many yards, over the ball and in the air. 0 = short game only, as v2.10 */\nconst READ_AIR = true;")
L = 'src/js/gm-loop.js'
edit(L, "['putt', 'pitch', 'flop', 'sand']).includes(G.mode); }\n", "['putt', 'pitch', 'flop', 'sand']).includes(G.mode) || !!(READ_APP && G.mode !== 'chip' && Math.hypot(PIN.u - G.ball.u, PIN.v - G.ball.v) <= READ_APP); } /* READ_APP */\n")
edit(L, "(G.aimT > .4 || (GC_SCRATCH && GC_SCRATCH.frame ? GCF_RD : ['putt', 'pitch', 'flop', 'sand']).includes(G.mode))));", "(G.aimT > .4 || G._rdK)));")
p = os.path.join(R, 'src/index.html'); t = open(p, encoding='utf-8').read(); u = re.sub(r"BUILD = 'v[0-9.]+'", "BUILD = 'v2.11'", t, count=1)
if u != t: open(p, 'w', encoding='utf-8').write(u)
print('READ_APP applied')
