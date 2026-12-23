#!/usr/bin/env python3
"""QUICK_WARM (Neil 22 Dec 21:06, 'Yes'): the hidden practice swing and the pause after it under the loading screen took a set 420 + 300 ms however quick the phone (his three iPhone logs that day: 421-422 and 303-324 ms). They
are there to have the dial, meter, vignette and camera push-in drawn once, which takes frames, not time: now 10 frames from rest to full, and 4 to settle. A page that opens straight on a hole (a round in progress) keeps
the 300 ms: its camera is seen next. null = as v2.24. Idempotent."""
import os, re
R = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
def edit(f, a, b):
    p = os.path.join(R, f); s = open(p, encoding='utf-8').read()
    if b in s: return
    assert s.count(a) == 1, (f, s.count(a), a[:90]); open(p, 'w', encoding='utf-8').write(s.replace(a, b))
L = 'src/js/gm-loop.js'
edit('src/js/gm-flags.js', "const DIAL_ZONE = true;", "const QUICK_WARM = { n: 10 }; /* QUICK_WARM (Neil's iPhone logs, 22 Dec: a set 0.72 s in every load): the hidden practice swing goes by frames drawn (n), not by the clock. null = as v2.24 */\nconst DIAL_ZONE = true;")
edit(L, "let n = 0; while (n < 8 || performance.now() - t0 < 420) { n++; SW.fp = Math.min(1, (performance.now() - t0) / 300); await frames(1);", "let n = 0; while (n < (QUICK_WARM ? QUICK_WARM.n : 8) || (!QUICK_WARM && performance.now() - t0 < 420)) { n++; if (QUICK_WARM) SW.fp = SW.vis = Math.min(1, n / (QUICK_WARM.n - 3)); else SW.fp = Math.min(1, (performance.now() - t0) / 300); await frames(1);")
edit(L, "while (n < 4 || performance.now() - t0 < 300) { n++; await frames(1);", "while (n < 4 || ((!QUICK_WARM || ROUND.auto) && performance.now() - t0 < 300)) { n++; await frames(1);")
p = os.path.join(R, 'src/index.html'); t = open(p, encoding='utf-8').read(); u = re.sub(r"BUILD = 'v[0-9.]+'", "BUILD = 'v2.25'", t, count=1)
if u != t: open(p, 'w', encoding='utf-8').write(u)
print('QUICK_WARM applied')
