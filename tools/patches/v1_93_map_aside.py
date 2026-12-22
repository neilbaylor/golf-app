"""MAP_ASIDE (perf, 21 Dec; Neil's v1.86 slow-tablet ?prof log: five next holes not ready, 0.07-1.45 s waits, the map worker's longest painting 12.6 s).
A sliced hole build stopped at its painted map until the worker sent the picture back, though only one texture needs it. Now, once the painting is written down and sent,
the build goes on (ground, trees, scenery, putting grid) and takes the picture in when it comes: at the latest before the mini map, which is made from it. The same
painting, the same meshes, the same upload; AHEAD, budgets and the calm rules unchanged. MAP_ASIDE = false: as before. Run from the repo root, then tools/build.py."""
import sys
F = {}
def rd(p):
    if p not in F: F[p] = open(p, encoding='utf-8').read()
    return F[p]
def sub(p, a, b):
    s = rd(p); assert s.count(a) == 1, (p, s.count(a), a[:90]); F[p] = s.replace(a, b)
C, L = 'src/js/gm-course.js', 'src/js/gm-loop.js'
if 'MAP_ASIDE' in rd(C): sys.exit('already in')
# the worker's two waits say that the page's part is done
sub(C, "const t0 = performance.now(), f0 = fgNow(); while (j.state === 0) { yield HATCH_WAIT;", "const t0 = performance.now(), f0 = fgNow(); while (j.state === 0) { ST.out = true; /* (MAP_ASIDE) */ yield HATCH_WAIT;")
sub(C, "let ok = false; try { const f0 = fgNow(); while (j.state === 0) { yield HATCH_WAIT;", "let ok = false; try { const f0 = fgNow(); while (j.state === 0) { ST.out = true; /* (MAP_ASIDE) */ yield HATCH_WAIT;")
sub(C, "function* courseSteps() { /* the hole's painted map, then the ground it's draped on */\ncourseTex = new THREE.CanvasTexture(LAB_POST_SLICE ? yield* mapPostG(BUILD_CHUNK2)",
"""const MAP_ASIDE = true; /* MAP_ASIDE (Neil's v1.86 slow-tablet ?prof log, 21 Dec: five next holes not ready, waits of 0.07-1.45 s; the map worker's longest painting 12.6 s): a background build stopped at its painted map until the worker sent the picture back, though only the map's texture needs it. Now, once the painting is written down and sent, the build goes on with the ground, trees and scenery and the picture is taken in when it comes (HOLESYS.step asks first thing in each step), at the latest before the mini map. The same painting and the same meshes. false = as v1.86 */
function* mapAsideG() { /* MAP_ASIDE: mapPostG, driven up to its first wait on the worker's picture: the finished picture, or a stand-in of its size with the rest left in HS.ud.mapAside */
  if (!MAP_ASIDE || !mapwOn() || !HS || !HS.ud) return yield* mapPostG(BUILD_CHUNK2); const it = mapPostG(BUILD_CHUNK2); let done = false;
  try { for (;;) { MAPW.st.out = false; const r = it.next(); if (r.done) { done = true; return r.value; } if (MAPW.st.out) { done = true; HS.ud.mapAside = { it, tex: null }; return { width: Math.floor(MAP.W), height: Math.floor(MAP.H) }; } yield r.value; } } finally { if (!done) try { it.return(); } catch (e) {} } } /* (dropped on the way: the worker is told) */
function mapAsideStep() { /* MAP_ASIDE: one step of the painting left aside (with its hole's variables): what the build step yields if it did any work here, null if it's only waiting or has just come in */
  const A = HS && HS.ud && HS.ud.mapAside; if (!A) return null; const r = A.it.next(); if (r.done) { HS.ud.mapAside = null; A.tex.image = r.value; return null; } return r.value === HATCH_WAIT ? null : r; }
function mapAsideDrop(ud) { const A = ud && ud.mapAside; if (!A) return; ud.mapAside = null; try { A.it.return(); } catch (e) {} } /* MAP_ASIDE: its hole is dropped: the worker is told */
function* courseSteps() { /* the hole's painted map, then the ground it's draped on */
courseTex = new THREE.CanvasTexture(LAB_POST_SLICE ? yield* mapAsideG() /* MAP_ASIDE: mapPostG(BUILD_CHUNK2) */""")
sub(C, "if (TEX_FREE) courseTex.onUpdate = texFree;\nconst course = new THREE.Mesh(", "if (TEX_FREE) courseTex.onUpdate = texFree; if (HS.ud.mapAside) HS.ud.mapAside.tex = courseTex; /* MAP_ASIDE */\nconst course = new THREE.Mesh(")
sub(L, "try { r = HD.it.next(); } catch (e) { console.error(e); HD.err = e; HD.ready = true; return; }", "try { r = (MAP_ASIDE && mapAsideStep()) || HD.it.next(); } catch (e) { console.error(e); HD.err = e; HD.ready = true; return; }")
sub(L, "HS.read = yield* READ.make(); yield; HS.mini = ", "HS.read = yield* READ.make(); yield; while (HS.ud.mapAside) yield HATCH_WAIT; /* MAP_ASIDE: the map's picture in (step asks for it) */ HS.mini = ")
sub(L, "const hs = HD.v && HD.v.HS; if (hs) { if (hs.group.parent)", "const hs = HD.v && HD.v.HS; if (hs) { mapAsideDrop(hs.ud); /* MAP_ASIDE */ if (hs.group.parent)")
for p, s in F.items(): open(p, 'w', encoding='utf-8').write(s)
print('MAP_ASIDE in')
import re  # (the label, for the ship)
q = 'src/index.html'; t = open(q, encoding='utf-8').read(); u = re.sub(r"BUILD = 'v[0-9.]+'", "BUILD = 'v1.93'", t, count=1)
if u != t: open(q, 'w', encoding='utf-8').write(u)
