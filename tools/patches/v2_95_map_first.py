#!/usr/bin/env python3
"""v2.95 MR_FIRST (Neil 25 Dec 20:25, "Yes"; ?maps only). Every iPhone ?maps report: the page's own opening hole gave its kept map 0.5 s, the read took 0.67-1.4 s, so it was painted (ready at 2.1 s, waiting on the
pine needle texture) and the map that had come meanwhile was thrown away (MR_SWAP put it in later). Now the read isn't given up: the painting starts as before, and whichever is in first is used; the other is dropped.
?nomapfirst = as v2.94."""
import os, re
R = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
def edit(f, a, b):
    p = os.path.join(R, f); s = open(p, encoding='utf-8').read()
    if b in s: return
    assert s.count(a) == 1, (f, s.count(a), a[:80]); open(p, 'w', encoding='utf-8').write(s.replace(a, b))
S, C = 'src/js/gm-scenery.js', 'src/js/gm-course.js'
a = "function* mrMap() { /* this hole's ready-made map"
edit(S, a, "const MR_FIRST = !!MAP_READY && !/[?&]nomapfirst\\b/.test(location.search); /* MR_FIRST (v2.95, ?maps only): the page's own opening hole: its map's read goes on while the hole is painted, and the first one in is used (ownMapStep). ?nomapfirst = as v2.94 */\n" + a)
edit(S, "if (!P.t1) { MRD.late++; P.gone = true; MRD.log.push(", "if (!P.t1 && MR_FIRST && BOOT_HOLD && HS && HS.ud && HS.ud.mapLate && HS.ud.mapLate.own && !HS.ud.mapLate.mr) { HS.ud.mapLate.mr = P; MRD.log.push(cid + '-' + n + ' painting begun, its map still being read'); return null; } /* MR_FIRST */ if (!P.t1) { MRD.late++; P.gone = true; MRD.log.push(")
edit(C, "function ownMapStep(A) {", """function ownFirst(A) { /* MR_FIRST: the map came before the painting was done: the painting is dropped (its painter told) and the build's picture step begun again, which finds the map in memory */
  const P = A.mr, k = CID + '-' + HOLE.n; if (!P || !P.t1) return; A.mr = null; const r = P.v; if (!r || A.up || r.w !== Math.floor(MAP.W) || r.h !== Math.floor(MAP.H) || MRD.P.get(k) !== P) return; const it = A.it; A.it = null; try { if (it) it.return(); } catch (e) { console.error(e); } A.kept = null; MRD.log.push(k + ' its map was in first'); }
function ownPainted(A) { /* MR_FIRST: the painting was done first: the map isn't kept in memory when it comes */ const P = A.mr; if (!P) return; A.mr = null; P.gone = true; MRD.late++; if (P.t1) { P.v = null; for (const [k, o] of MRD.P) if (o === P) MRD.P.delete(k); } MRD.log.push(CID + '-' + HOLE.n + ' painted instead'); }
function ownMapStep(A) {""")
edit(C, "if (!A.it) A.it = mapPostG(BUILD_CHUNK2); let r; do {", "if (A.mr) ownFirst(A); /* MR_FIRST */ if (!A.it) A.it = mapPostG(BUILD_CHUNK2); let r; do {")
edit(C, "if (!r.done) return false;\n    HS.ud.mapLate = null; courseTex.image = r.value;", "if (!r.done) return false; if (A.mr) ownPainted(A); /* MR_FIRST */\n    HS.ud.mapLate = null; courseTex.image = r.value;")
edit(C, "if (!force) return false; try { if (A.it) A.it.return(); } catch (e) {}", "if (!force) return false; if (A.mr) ownPainted(A); /* MR_FIRST */ try { if (A.it) A.it.return(); } catch (e) {}")
p = os.path.join(R, 'src/index.html'); t = open(p, encoding='utf-8').read(); m = re.search(r"BUILD = 'v([0-9.]+)'", t)
if float(m[1]) < 2.95: open(p, 'w', encoding='utf-8').write(t.replace(m[0], "BUILD = 'v2.95'"))
print('MR_FIRST applied')
