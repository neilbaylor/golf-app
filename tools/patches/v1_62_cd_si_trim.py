#!/usr/bin/env python3
"""v1.62: Course 6 (countydown, still hidden), Neil 20 Dec 17:18:
1. the real men's stroke index (Championship Links, holes 1-18: 13, 9, 3, 15, 7, 11, 17, 1, 5, 18, 8, 16, 2, 12, 4, 14, 10, 6; GolfPass's scorecard, the club's
   own pages confirm 3 = 3, 4 = 15, 6 = 11, 14 = 12) in the stored 18-hole card and every built hole's HOLE.hcp (the hole card's Handicap shows it, not a dash), and in
   CD_CARD (the card line before CD_HOLES has loaded);
2. 'cut a bit' on hole 1's busiest frames: CD_STONE_FAR (the revetment's 500-odd rocks and their ink hulls past the far-detail distance, 120 yd, drawn as 20-facet
   stones instead of 80, as the course's far bushes already are; near rocks unchanged) and CD_WARM_BIG (the next hole's hidden 1-px warm-up, drawn in the same frame
   as the hole in play, draws its ground batch, sky and mountains as one tile / one triangle: the same programs, VAOs and uploads, ~140k fewer triangles in that frame);
3. the White tee spot centred across its box (data: tools/countydown/build_cd.py, TEE_MID / TEE_ROOM), so the ball starts between the two tee markers (hole 4's sat
   on the box's left edge, left of the left marker; 1 and 2 were off-centre too).
Data: python3 tools/countydown/build_cd.py src/js/countydown.js (writes the stroke index, the tee spots and triCap.stoneFar). Idempotent."""
import os, re
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
P = lambda *a: os.path.join(ROOT, *a)
def edit(p, a, b, n=1):
    s = open(p, encoding='utf-8').read()
    if b in s: return False
    c = s.count(a); assert c == n, f'{p}: expected {n} of {a[:80]!r}, found {c}'
    open(p, 'w', encoding='utf-8').write(s.replace(a, b)); return True
IDX = P('src', 'index.html'); HO = P('src', 'js', 'gm-holes.js'); CO = P('src', 'js', 'gm-course.js'); SC = P('src', 'js', 'gm-scenery.js'); LO = P('src', 'js', 'gm-loop.js')
CDJ = open(P('src', 'js', 'countydown.js'), encoding='utf-8').read()
assert '"hcp":13' in CDJ and '"stoneFar":0' in CDJ and '"card18":{"1":[5,523,13]' in CDJ, 'rebuild src/js/countydown.js (python3 tools/countydown/build_cd.py src/js/countydown.js)'

edit(IDX, "const CD_BACK = true;", "const CD_STONE_FAR = true; /* v1.62 (Neil 20 Dec 17:18, 'cut a bit' on hole 1's busiest frame): a course whose data asks (LAB.triCap.stoneFar: Course 6's revetment, 500-odd rocks a hole) draws its rocks and their ink hulls past the far-detail distance (120 yd) as stones of fewer facets (icosahedron detail stoneFar: 20 faces, was 80), their ink hulls the same (kept at every distance); near rocks as before. false = every rock at 80 */\n"
     "const CD_WARM_BIG = true; /* v1.62: Course 6's hidden warm-up of the next hole (drawn into a 1-px scissor in the same frame as the hole in play; v1.61's 241k frames on hole 1) draws its big plain meshes (sky, mountains: over 2000 triangles) as one triangle and its ground batch as one tile: the same programs, VAOs and buffer uploads (three uploads a geometry whole whatever it draws), ~140k fewer triangles in that frame. false = drawn whole, as v1.61 */\n"
     "const CD_BACK = true;")
s = open(IDX, encoding='utf-8').read(); s2 = re.sub(r"BUILD = 'v[0-9.]+'", "BUILD = 'v1.62'", s, count=1)
if s2 != s: open(IDX, 'w', encoding='utf-8').write(s2)

# 1. the card line before the data has loaded
edit(HO, "const CD_CARD = [{ n: 1, par: 5, yds: 523, hcp: '–' }, { n: 2, par: 4, yds: 424, hcp: '–' }, { n: 3, par: 4, yds: 475, hcp: '–' }, { n: 4, par: 3, yds: 215, hcp: '–' }]; /* CD_ON: the White tees (Neil 20 Dec, the Championship Links card: 74.0 / 131), par and yards (no stroke index on the card: a dash) until CD_HOLES is here */",
         "const CD_CARD = [{ n: 1, par: 5, yds: 523, hcp: 13 }, { n: 2, par: 4, yds: 424, hcp: 9 }, { n: 3, par: 4, yds: 475, hcp: 3 }, { n: 4, par: 3, yds: 215, hcp: 15 }]; /* CD_ON: the White tees (Neil 20 Dec, the Championship Links card: 74.0 / 131), par and yards, and (v1.62) the men's stroke index (GolfPass's card; the club's pages confirm 3 and 4), until CD_HOLES is here */")

# 2a. CD_STONE_FAR: the rocks' far mesh
edit(SC, "if (BUILD_TSLICE && bsDue()) yield; if (stones.length) { yield* cullInstG(Gm.stone, mat, stones); yield* cullInstG(Gm.stone, inkMat, sinks); }",
         "if (BUILD_TSLICE && bsDue()) yield; if (stones.length) { const sF = CD_STONE_FAR && TCI && TCI.stoneFar != null ? { lod: Gm['stoneF' + TCI.stoneFar] || (Gm['stoneF' + TCI.stoneFar] = (() => { const g = new THREE.IcosahedronGeometry(1, TCI.stoneFar), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), n = 1 + .12 * Math.sin(x * 5.3 + z * 2.1) + .12 * .8 * Math.sin(z * 6.1 - x * 3.7); p.setXYZ(i, x * n, Math.max(0, y) * n, z * n); } g.computeVertexNormals(); SHARED.add(g); return g; })()) } : {}; /* CD_STONE_FAR: the same lumpy stone in fewer facets */ yield* cullInstG(Gm.stone, mat, stones, sF); yield* cullInstG(Gm.stone, inkMat, sinks, sF); }")

# 2b. CD_WARM_BIG: the warm-up's big plain meshes as one triangle, its ground batch as one tile
edit(CO, "let k = 0, idx = 0;\n  for (let i = 0; i < L.n; i++) { const u = L.U[i], m = u.m; let z = 0;",
         "let k = 0, idx = 0; const nU = warm && GBQ.w1 ? Math.min(1, L.n) : L.n; /* (CD_WARM_BIG: a Course 6 warm-up lists one tile) */\n  for (let i = 0; i < nU; i++) { const u = L.U[i], m = u.m; let z = 0;")
edit(LO, "if (W1 && o.isInstancedMesh && o.count > 1) { W1.push([o, o.count]); o.count = 1; } }); /* (CD_WARM1) */\n      try { renderer.setScissorTest(true); renderer.setScissor(0, 0, 1, 1); renderer.render(scene, camera); } catch (e) {}\n      finally { if (W1) for (const [o, c] of W1) o.count = c;",
         "if (W1 && o.isInstancedMesh && o.count > 1) { W1.push([o, o.count]); o.count = 1; } if (WB) cdWarmBig(o, WB); }); /* (CD_WARM1) */ /* (CD_WARM_BIG) */\n      try { if (WB) GBQ.w1 = true; renderer.setScissorTest(true); renderer.setScissor(0, 0, 1, 1); renderer.render(scene, camera); } catch (e) {}\n      finally { GBQ.w1 = false; if (WB) for (const [g, s0, c0] of WB) g.setDrawRange(s0, c0); if (W1) for (const [o, c] of W1) o.count = c;")
edit(LO, "const W1 = CD_WARM1 && grp.userData.cdW1 ? [] : null; grp.traverse(o => { saved.push([o, o.visible, o.frustumCulled]); const r = o.isMesh || o.isLine || o.isPoints || o.isSprite;",
         "const W1 = CD_WARM1 && grp.userData.cdW1 ? [] : null, WB = CD_WARM_BIG && W1 ? [] : null; grp.traverse(o => { saved.push([o, o.visible, o.frustumCulled]); const r = o.isMesh || o.isLine || o.isPoints || o.isSprite;")
edit(LO, "if (W1 && o.isInstancedMesh && o.count > 1) { W1.push([o, o.count]); o.count = 1; } }); /* (CD_WARM1) */\n    try { renderer.setScissorTest(true); renderer.setScissor(0, 0, 1, 1); renderer.render(scene, camera); } catch (e) {}\n    finally { if (W1) for (const [o, c] of W1) o.count = c;",
         "if (W1 && o.isInstancedMesh && o.count > 1) { W1.push([o, o.count]); o.count = 1; } if (WB) cdWarmBig(o, WB); }); /* (CD_WARM1) */ /* (CD_WARM_BIG) */\n    try { if (WB) GBQ.w1 = true; renderer.setScissorTest(true); renderer.setScissor(0, 0, 1, 1); renderer.render(scene, camera); } catch (e) {}\n    finally { GBQ.w1 = false; if (WB) for (const [g, s0, c0] of WB) g.setDrawRange(s0, c0); if (W1) for (const [o, c] of W1) o.count = c;")
edit(LO, "const W1 = CD_WARM1 && grp.userData.cdW1 ? [] : null; grp.traverse(o => { saved.push([o, o.visible, o.frustumCulled]); o.visible = true;",
         "const W1 = CD_WARM1 && grp.userData.cdW1 ? [] : null, WB = CD_WARM_BIG && W1 ? [] : null; grp.traverse(o => { saved.push([o, o.visible, o.frustumCulled]); o.visible = true;")
edit(CO, "function gbPre(sc, cam) {", "function cdWarmBig(o, WB) { /* CD_WARM_BIG: a plain mesh of over 2000 triangles drawn as its first triangle in a Course 6 warm-up (a geometry shared by two meshes: cut once, so put back as it was); the ground batch is cut to one tile in gbList instead (its own count fix needs the whole range) */\n  if (!o.isMesh || o.isInstancedMesh || o.userData.groundBatch || !o.geometry) return; const g = o.geometry, n = g.index ? g.index.count : g.attributes.position ? g.attributes.position.count : 0; if (n > 6000 && g.drawRange.start === 0 && g.drawRange.count >= n) { WB.push([g, 0, g.drawRange.count]); g.setDrawRange(0, 3); } }\nfunction gbPre(sc, cam) {")
print('v1.62 cd_si_trim: applied')
