#!/usr/bin/env python3
"""Neil 23 Dec 13:05 ('Yes. All the heavy holes from all courses'), shown first. Idempotent.
AZ_TRIM on every hole of every course (was Peach National 12 and 13): flowering bushes in the simple dome past 45 yd (was 120), their green underlayer not drawn past 100 yd.
TREE_INK_FAR: tree crowns past `d` yd are drawn without their ink outline (a hair-thin line by then), cross-faded by LOD_FADE: Coniferous has done this at 260 yd since it opened (PV_TRI_CAP). 0 = outlined at every distance, as v2.36."""
import os, re
R = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))); p = os.path.join(R, 'src/js/gm-scenery.js'); s = open(p, encoding='utf-8').read()
def edit(a, b):
    global s
    if b in s: return
    assert s.count(a) == 1, (s.count(a), a[:100]); s = s.replace(a, b)
edit("const AZ_TRIM = { holes: { augusta: [12, 13] }, near: 45, mound: 100 }; /* AZ_TRIM (Neil 23 Dec): 12's and 13's azaleas in", "const TREE_INK_FAR = 260; /* TREE_INK_FAR (Neil 23 Dec): tree crowns past this many yd without their ink outline (as Coniferous's since it opened). 0 = as v2.36 */\nconst AZ_TRIM = { holes: null /* every hole (v2.35: { augusta: [12, 13] }) */, near: 45, mound: 100 }; /* AZ_TRIM (Neil 23 Dec): flowering bushes in")
edit("const azT = AZ_TRIM && (AZ_TRIM.holes[CID] || []).includes(HOLE.n) ? AZ_TRIM : null,", "const azT = AZ_TRIM && (!AZ_TRIM.holes || (AZ_TRIM.holes[CID] || []).includes(HOLE.n)) ? AZ_TRIM : null,")
edit("yield* IG(blobGeo, inkMat, blobs, (o, s) => s.setScalar(o.s + .3), null, null, crownFar); }", "yield* IG(blobGeo, inkMat, blobs, (o, s) => s.setScalar(o.s + .3), null, null, crownFar, TREE_INK_FAR); }")
edit(": s.set(o.s[0] + .28, o.s[1] + .26, o.s[2] + .28), null, null, crownFar); } else {", ": s.set(o.s[0] + .28, o.s[1] + .26, o.s[2] + .28), null, null, crownFar, TREE_INK_FAR); } else {")
edit("null, null, crownFar, TCAP && TCAP.inkCut || 0); }", "null, null, crownFar, TCAP && TCAP.inkCut || TREE_INK_FAR); }")
edit("yield* IG(pG, inkMat, plates, (o, s) => s.set(o.s[0] + .28, o.s[1] + .22, o.s[2] + .28), null, null, pF); }", "yield* IG(pG, inkMat, plates, (o, s) => s.set(o.s[0] + .28, o.s[1] + .22, o.s[2] + .28), null, null, pF, TREE_INK_FAR); }")
open(p, 'w', encoding='utf-8').write(s)
q = os.path.join(R, 'src/index.html'); t = open(q, encoding='utf-8').read(); u = re.sub(r"BUILD = 'v[0-9.]+'", "BUILD = 'v2.37'", t, count=1)
if u != t: open(q, 'w', encoding='utf-8').write(u)
print('AZ_TRIM everywhere, TREE_INK_FAR applied')
