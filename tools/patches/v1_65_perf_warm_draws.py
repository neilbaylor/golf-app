#!/usr/bin/env python3
"""v1.65 perf (Neil 20 Dec 18:52, items 1 and 3 of the per-hole triangle table):
WARM1_ALL: every course's hidden per-hole warm-up (the hole drawn once into a 1-px scissor before it's shown, gm-loop warm / warmG) draws one
instance of each InstancedMesh, as v1.61's CD_WARM1 did for Course 6 only. three r128 uploads an InstancedMesh's whole instanceMatrix /
instanceColor buffer whatever its count, its program and VAO don't depend on the count, and the index buffer is still drawn whole (one
instance of all its indices), so the same programs link, the same buffers and textures go up, in the same calls; only the vertex work of
the other instances is skipped. false = only Course 6 (CD_WARM1), as v1.61.
TS_ONE: the tee sign's grey back disc and its pole (two plain MeshBasic pieces of one look in the sign's group, next to each other in three's
sorted list) join PARTS_ONE: drawn as one draw where both are drawn, each through three's own model-view matrix in its own colour, as the tee
markers already are. One draw fewer wherever the sign shows (fly-over starts, many tees). false = two draws, as v1.61.
Idempotent."""
import os, re
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
P = lambda *a: os.path.join(ROOT, *a)
def edit(p, a, b, n=1, mark=None):
    s = open(p, encoding='utf-8').read()
    if b in s or (mark and mark in s): return False
    c = s.count(a); assert c == n, f'{p}: expected {n} of {a[:80]!r}, found {c}'
    open(p, 'w', encoding='utf-8').write(s.replace(a, b)); return True
IDX = P('src', 'index.html'); LO = P('src', 'js', 'gm-loop.js'); SC = P('src', 'js', 'gm-scenery.js')

edit(IDX, "const CD_WARM1 = true;",
     "const WARM1_ALL = true; /* v1.65 (Neil 20 Dec 18:52, the per-hole triangle table: every course's hidden warm-up drew every instance, 0.13-1.57M triangles of vertex work a hole that nobody sees (Coniferous 7 the most); measured with it: 32-70% fewer warm-up triangles per course): the per-hole warm-up draw (the hole drawn once into a 1-px scissor before it's shown) draws one instance of each instanced group on every course, as CD_WARM1 does on Course 6: the same programs, VAOs, buffer and texture uploads. false = Course 6 only (CD_WARM1), as v1.61 */\n"
     "const CD_WARM1 = true;", mark="const WARM1_ALL = ")
lo = open(LO, encoding='utf-8').read()
if 'WARM1_ALL' not in lo:
    A = "const W1 = CD_WARM1 && grp.userData.cdW1 ? [] : null"
    assert lo.count(A) == 2, 'gm-loop: the two warm-up W1 lines'
    lo = lo.replace(A, "const W1 = WARM1_ALL || (CD_WARM1 && grp.userData.cdW1) ? [] : null")
    A2 = "WB = CD_WARM_BIG && W1 ? [] : null;"  # v1.62's CD_WARM_BIG stays Course 6's own
    if A2 in lo:
        assert lo.count(A2) == 2; lo = lo.replace(A2, "WB = CD_WARM_BIG && W1 && grp.userData.cdW1 ? [] : null; /* (WARM1_ALL: CD_WARM_BIG stays Course 6's) */")
    else:
        lo = lo.replace("[] : null; grp.traverse(o => { saved.push", "[] : null; /* (WARM1_ALL) */ grp.traverse(o => { saved.push")
    open(LO, 'w', encoding='utf-8').write(lo)

edit(IDX, "const CD_WARM1 = true;",
     "const TS_ONE = true; /* v1.65 (Neil 20 Dec 18:52, fewer draws per hole with no visual change): the tee sign's back disc and pole join PARTS_ONE (one draw of the two, each piece through three's own model-view matrix and in its own colour, as the tee markers). false = two draws, as v1.61 */\n"
     "const CD_WARM1 = true;", mark="const TS_ONE = ")
edit(SC, "  grp.name = 'teeSign'; HS.add(grp); }",
     "  if (TS_ONE && PARTS_ONE) partsOne([back, pole]); /* TS_ONE: the back disc and the pole (one look: plain colour, front faces, same parent and order) one draw where both draw */\n  grp.name = 'teeSign'; HS.add(grp); }")

s = open(IDX, encoding='utf-8').read(); s2 = re.sub(r"BUILD = 'v[0-9.]+'", "BUILD = 'v1.65'", s, count=1)
if s2 != s: open(IDX, 'w', encoding='utf-8').write(s2)
print('v1.65 applied')
