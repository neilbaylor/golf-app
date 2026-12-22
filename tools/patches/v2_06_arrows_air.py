#!/usr/bin/env python3
"""READ_AIR (Neil 22 Dec 10:20, "When your ball is in the air. The putting arrows stop. Do they need to?"): the green's slope arrows were hidden while a pitch, flop or bunker shot flew and came back
when it was down on the green. Now arrows that were showing when the ball was struck keep going until the shot is over. A full shot's flight is as before. READ_AIR = false: as v2.05. Idempotent."""
import os, re
R = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
def edit(f, a, b):
    p = os.path.join(R, f); s = open(p, encoding='utf-8').read()
    if b in s: return
    assert s.count(a) == 1, (f, s.count(a), a[:90]); open(p, 'w', encoding='utf-8').write(s.replace(a, b))
L = 'src/js/gm-loop.js'
edit(L, "onG = !!S && (S.putt || !!G._rdG); } // lie check only every 6th frame", "onG = !!S && (S.putt || !!G._rdG || !!(READ_AIR && G._rdK)); } // lie check only every 6th frame (READ_AIR: arrows up at the strike stay up)")
edit(L, "    else G._rdG = false;\n    READ.update(dt, onG", "    else { G._rdG = false; G._rdK = (GC_SCRATCH && GC_SCRATCH.frame ? GCF_RD : ['putt', 'pitch', 'flop', 'sand']).includes(G.mode); }\n    READ.update(dt, onG")
p = os.path.join(R, 'src/js/gm-flags.js'); s = open(p, encoding='utf-8').read()
if 'const READ_AIR' not in s: open(p, 'w', encoding='utf-8').write(s.rstrip('\n') + "\nconst READ_AIR = true; /* READ_AIR (Neil 22 Dec 10:20): the green's slope arrows keep moving while a short-game shot is in the air. false = hidden till it lands on the green, as v2.05 */\n")
q = os.path.join(R, 'src/index.html'); t = open(q, encoding='utf-8').read(); u = re.sub(r"BUILD = 'v[0-9.]+'", "BUILD = 'v2.06'", t, count=1)
if u != t: open(q, 'w', encoding='utf-8').write(u)
print('READ_AIR applied')
