#!/usr/bin/env python3
"""READ_APP (Neil 22 Dec 13:22: "I don't like the arrows appearing. Can they just be on for approach shots the whole time?"; 12:24: "arrows without grid for approach", no bolder): with the pin within READ_APP yards
the green's slope arrows are on from standing over the ball till it has stopped, par-3 tee shots included, without the grid (the overhead aim view keeps its grid). Decided over the ball and held through the flight,
so nothing appears on the way. Short-game shots, chips and putts as they were. READ_APP = 0: as v2.10. Idempotent; needs v2_10_own_worker.py first."""
import os, re
R = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
def edit(f, a, b):
    p = os.path.join(R, f); s = open(p, encoding='utf-8').read()
    if b in s: return
    assert s.count(a) == 1, (f, s.count(a), a[:90]); open(p, 'w', encoding='utf-8').write(s.replace(a, b))
edit('src/js/gm-flags.js', "const READ_AIR = true;", "const READ_APP = 260; /* READ_APP (Neil 22 Dec 13:22): approach shots (the pin within this many yards): the slope arrows on the whole time, over the ball, in the air and as it rolls, without the grid. 0 = as v2.10 */\nconst READ_AIR = true;")
L, S = 'src/js/gm-loop.js', 'src/js/gm-shot.js'
edit(L, "    READ.update(dt, onG || FLY.green ||", """    if (G.view !== 'flight') G._rdP = !!(READ_APP && !G._rdK && G.mode !== 'chip' && !FLY.on && Math.hypot(PIN.u - G.ball.u, PIN.v - G.ball.v) <= READ_APP); /* READ_APP: held through the flight */
    READ.update(dt, onG || G._rdP || FLY.green ||""")
edit(L, "['putt', 'pitch', 'flop', 'sand']).includes(G.mode)))); }", "['putt', 'pitch', 'flop', 'sand']).includes(G.mode))), G._rdP && !(G.view !== 'flight' && G.aimT > .4)); }")
edit(S, "  function update(dt, show) {\n    if (show !== on)", "  function update(dt, show, bare) { /* (bare: READ_APP: the arrows without the grid) */\n    if (show !== on)")
edit(S, "grid.visible = show && !only; gridG.visible", "grid.visible = show && !only && !bare; gridG.visible")
p = os.path.join(R, 'src/index.html'); t = open(p, encoding='utf-8').read(); u = re.sub(r"BUILD = 'v[0-9.]+'", "BUILD = 'v2.11'", t, count=1)
if u != t: open(p, 'w', encoding='utf-8').write(u)
print('READ_APP applied')
