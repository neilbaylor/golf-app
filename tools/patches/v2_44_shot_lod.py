#!/usr/bin/env python3
"""SHOT_LOD (Neil 23 Dec: 'the distant drawing pops in an out a lot ... coniferous 1 opening tee shot'): a tree past 120 yd is drawn with a simple mesh, and the camera following a drive runs some 110 yd up the hole in 1.5 s, so on Coniferous 1 hundreds
of tree parts changed mesh in view, up to 200 at once, each in a 0.3 s screen door: the distance flickered. Now a tree in view while the ball flies keeps the mesh it has till the camera cuts (or it leaves the view), and in play one with its full mesh keeps it while the camera glides on (while the hole's
triangle budget, LOD_CAP, has room). Full meshes from the tee on would have cost 80k triangles there (186k -> 266k); this costs none in flight. null = as v2.43. Idempotent."""
import os, re
R = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
def edit(f, a, b, n=1):
    p = os.path.join(R, f); s = open(p, encoding='utf-8').read()
    if b in s: return
    assert s.count(a) == n, (f, s.count(a), a[:100]); open(p, 'w', encoding='utf-8').write(s.replace(a, b))
C = 'src/js/gm-course.js'
edit(C, "function lfPick(C, L, i, F, S, cx, cy, cz, FD2) {", """const SHOT_LOD = { hold: true, stick: true }; /* SHOT_LOD (Neil 23 Dec, Coniferous 1's tee shot: 'the distant drawing pops in and out a lot'): hold: while the ball flies, a tree in view keeps the simple mesh it left the tee with till the camera cuts (it swapped to the full one as the camera came within FARLOD's 120 yd: up to 200 parts at once on Coniferous 1); stick: in play, one in view with its full mesh keeps it as the camera moves off, till a cut or till it's out of view (while LOD_CAP has room). null = as v2.43 */
function lfPick(C, L, i, F, S, cx, cy, cz, FD2) {""")
edit(C, "if (was && LD[tgt] < LD[L.s[i]]) tgt = d <= Math.sqrt(FD2) + h ? 1 : d <= fc + h ? 2 : 0; }",
 "if (was && LD[tgt] < LD[L.s[i]]) tgt = d <= Math.sqrt(FD2) + h ? 1 : d <= fc + h ? 2 : 0; if (LFQ.sl && was) { if (tgt === 1 && L.s[i] === 2 && LFQ.sl === 2) tgt = 2; else if (tgt === 2 && L.s[i] === 1 && SHOT_LOD.stick && LFQ.room) tgt = 1; } /* SHOT_LOD */ }")
edit(C, "LFQ.hy = FLY.on ? LOD_FADE.hy : 0;", "LFQ.hy = FLY.on ? LOD_FADE.hy : 0; LFQ.sl = !SHOT_LOD || MENU.on || FLY.on ? 0 : SHOT_LOD.hold && G.view === 'flight' ? 2 : 1; /* SHOT_LOD: 2 in the air, 1 the rest of play */")
edit(C, "room: true, bud: 1e9,", "room: true, sl: 0, bud: 1e9,")
p = os.path.join(R, 'src/index.html'); s = open(p, encoding='utf-8').read(); s2 = re.sub(r"BUILD = 'v[0-9.]+'", "BUILD = 'v2.44'", s, count=1)
if s2 != s: open(p, 'w', encoding='utf-8').write(s2)
print('SHOT_LOD applied')
