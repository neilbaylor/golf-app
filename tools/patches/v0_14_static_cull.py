"""STATIC_CULL (grass/cull agent, 14 Dec; from the three.js r129-r187 scan, r151's instance bounds, ported as our own code on r128).
three r128 never frustum-culls an InstancedMesh (its constructor sets frustumCulled = false: its geometry's bounds don't cover the
instances), so a hole's static instanced groups were drawn in every frame even when every instance was off screen. The groups that never
move (their instance matrices are written once, at the build, and never again; their parents never move) are now registered at the build
(scReg) and, in updateCull, each gets one bounding sphere (once: every instance's mesh sphere, through the instance and world matrices) that
is tested against the view whenever the camera, the projection or the hole changes; a group wholly off screen gets .visible = false, back on
as soon as any part can be in view. The groups: the out-of-bounds stakes (the Hunt, OslerBrook, the no-data Hunt's cart-path stakes),
labStakes (Palisade's barranca/OB stakes), Peach National's background domes and their ink, the lab's fence posts and rails, the practice
hole's range balls (balls, ink, stripes). The ink shells' INK_MIN push (home screen: up to uInkMin * uPxView * depth outward) is added to
their spheres, so nothing that could put a pixel on screen is hidden: the same pixels. A group whose material moves vertices in its shader
(anything but the plain materials and inkMat/inkMatI's push) is not registered. Trees, tufts, reeds and the rest already cull per instance
(cullInst, SWING_DRAWS.merge) and are not touched. No geometry wrappers (an r128 wrapper's dispose deletes the shared GPU buffers).
STATIC_CULL = false: as v0.13 (every static group drawn every frame).
Usage: python3 v0_14_static_cull.py [repo root]"""
import pathlib, re, sys
R = pathlib.Path(sys.argv[1]).resolve() if len(sys.argv) > 1 else pathlib.Path(__file__).resolve().parents[2]
CRS = R / 'src/js/gm-course.js'
SCEN = R / 'src/js/gm-scenery.js'
PAGE = R / 'src/index.html'
def edit(f, a, b):
    s = f.read_text()
    if b in s: return
    assert s.count(a) == 1, (f.name, a[:80], s.count(a))
    f.write_text(s.replace(a, b))

# 1. the switch, the registry and the pass (gm-course.js, before cullInst)
A1 = "function cullInst(geo, mat, items, opt = {}) { // items: { p: Vector3 (world), m: Matrix4, c?: Color, r: radius }\n"
edit(CRS, A1,
 "const STATIC_CULL = true; /* STATIC_CULL (Neil 14 Dec, r151's instance bounds on r128): a hole's static instanced groups (OB stakes, labStakes, Peach National's domes and their ink, the lab fence, the practice hole's range balls) are hidden while wholly off screen: one bounding sphere per group (every instance's), tested when the camera, projection or hole changes. The same pixels (an ink shell's INK_MIN push is in its sphere). false = as v0.13 (drawn every frame) */\n"
 "const SCL = { L: null, K: null, f: null, pm: null, m: null, v: null, s: null, b: null, kI: NaN }; /* STATIC_CULL: the hole list last tested, the camera / projection it was tested with, scratch */\n"
 "function scReg(...os) { /* STATIC_CULL: groups that never move, registered on the hole being built (HS.sc); a material that moves vertices (other than the ink push) is left drawn always */\n"
 "  if (!STATIC_CULL || !HS) return; for (const o of os) { if (!o || !o.isMesh || !o.geometry || !o.geometry.attributes.position) continue; const m = o.material, ink = m === inkMat || m === inkMatI; if (Array.isArray(m) || m.isShaderMaterial || (!ink && m.onBeforeCompile !== THREE.Material.prototype.onBeforeCompile)) continue;\n"
 "    (HS.sc || (HS.sc = [])).push({ o, ink, c: new Float64Array(4), mw: new Float64Array(16).fill(NaN), iv: -1, n: -1, gs: null }); } }\n"
 "function scSph(e) { /* STATIC_CULL: the group's sphere (world): every instance's mesh sphere, through its instance and world matrices */\n"
 "  const o = e.o, g = o.geometry, T = THREE; o.updateWorldMatrix(true, false); if (!e.gs) { const p = g.attributes.position, b = new T.Box3().setFromBufferAttribute(p), c = b.getCenter(new T.Vector3()), v = new T.Vector3(); let r = 0; for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); const d = v.distanceToSquared(c); if (d > r) r = d; } e.gs = new T.Sphere(c, Math.sqrt(r)); } /* (the mesh's own sphere, as three's computeBoundingSphere, made here: the geometry is left as it was) */\n"
 "  const W = o.matrixWorld, C = e.c; e.mw.set(W.elements); if (!o.isInstancedMesh) { SCL.s.copy(e.gs).applyMatrix4(W); C[0] = SCL.s.center.x; C[1] = SCL.s.center.y; C[2] = SCL.s.center.z; C[3] = SCL.s.radius; return; }\n"
 "  const a = o.instanceMatrix.array, n = o.count, P = new Float64Array(n * 4), M = SCL.m, v = SCL.v; e.iv = o.instanceMatrix.version; e.n = n; let x0 = Infinity, y0 = Infinity, z0 = Infinity, x1 = -Infinity, y1 = -Infinity, z1 = -Infinity;\n"
 "  for (let i = 0; i < n; i++) { M.fromArray(a, i * 16).premultiply(W); v.copy(e.gs.center).applyMatrix4(M); const r = e.gs.radius * M.getMaxScaleOnAxis(), j = i * 4; P[j] = v.x; P[j + 1] = v.y; P[j + 2] = v.z; P[j + 3] = r; if (v.x - r < x0) x0 = v.x - r; if (v.y - r < y0) y0 = v.y - r; if (v.z - r < z0) z0 = v.z - r; if (v.x + r > x1) x1 = v.x + r; if (v.y + r > y1) y1 = v.y + r; if (v.z + r > z1) z1 = v.z + r; }\n"
 "  const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, cz = (z0 + z1) / 2; let R = n ? 0 : -1; for (let j = 0; j < n * 4; j += 4) { const d = Math.sqrt((P[j] - cx) ** 2 + (P[j + 1] - cy) ** 2 + (P[j + 2] - cz) ** 2) + P[j + 3]; if (d > R) R = d; } C[0] = cx; C[1] = cy; C[2] = cz; C[3] = R; }\n"
 "function scPass() { /* STATIC_CULL: each registered group of the hole on screen shown only when its sphere can be in view (first thing in updateCull: the camera's matrices as this frame draws them) */\n"
 "  const L = HS && HS.sc; if (!L || !L.length) return; const T = THREE; if (!SCL.f) { SCL.f = new T.Frustum(); SCL.pm = new T.Matrix4(); SCL.m = new T.Matrix4(); SCL.v = new T.Vector3(); SCL.s = new T.Sphere(); SCL.K = new Float64Array(32).fill(NaN); }\n"
 "  const cw = camera.matrixWorld.elements, pj = camera.projectionMatrix.elements, K = SCL.K, kI = INK_MIN ? INKU.uInkMin.value * INKU.uPxView.value : 0; let same = SCL.L === L && SCL.kI === kI; SCL.L = L; SCL.kI = kI; /* (kI: the ink shells' push per yd of depth, INK_MIN) */\n"
 "  for (let i = 0; i < 16; i++) { if (K[i] !== cw[i]) { same = false; K[i] = cw[i]; } if (K[16 + i] !== pj[i]) { same = false; K[16 + i] = pj[i]; } }\n"
 "  if (!same) { SCL.pm.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse); SCL.f.setFromProjectionMatrix(SCL.pm); } const cp = camera.position, S = SCL.s;\n"
 "  for (const e of L) { const o = e.o; let ch = !!o.isInstancedMesh && (o.instanceMatrix.version !== e.iv || o.count !== e.n); if (!ch) { const w = o.matrixWorld.elements, mw = e.mw; for (let i = 0; i < 16; i++) if (w[i] !== mw[i]) { ch = true; break; } } /* (moved after all: its sphere again) */\n"
 "    if (ch) scSph(e); else if (same) continue; const C = e.c; if (!(C[3] >= 0)) continue; /* (no instances: left as it is) */\n"
 "    const d = Math.sqrt((C[0] - cp.x) ** 2 + (C[1] - cp.y) ** 2 + (C[2] - cp.z) ** 2); S.center.set(C[0], C[1], C[2]); S.radius = C[3] * 1.001 + .01 + (e.ink && kI > 0 ? kI * (d + C[3]) * 1.5 : 0); /* (an ink shell pushed out by INK_MIN: at most kI x its depth, with room to spare) */\n"
 "    const vis = SCL.f.intersectsSphere(S); if (o.visible !== vis) o.visible = vis; } }\n"
 + A1)

# 2. updateCull: the pass, before its own early return (the camera's world matrix is fresh here)
A2 = "  const zoomOnly = CULL_ZOOM && cullZoomOnly(same, false); /* CULL_ZOOM */\n"
edit(CRS, A2, "  if (STATIC_CULL) scPass(); /* STATIC_CULL */\n" + A2)

# 3. the registrations (gm-scenery.js): every one is built once with its matrices and never written again
edit(SCEN, "im.name = 'labStakes'; HS.add(im); }", "im.name = 'labStakes'; HS.add(im); scReg(im); /* STATIC_CULL */ }")
edit(SCEN, "-v))); HS.add(pm);\n", "-v))); HS.add(pm); scReg(pm); /* STATIC_CULL */\n")
edit(SCEN, "    HS.add(rm); D.labFenceTris", "    HS.add(rm); scReg(rm); /* STATIC_CULL */ D.labFenceTris")
edit(SCEN, "    grp.add(ballI, inkI, strI);\n", "    grp.add(ballI, inkI, strI); scReg(ballI, inkI, strI); /* STATIC_CULL */\n")
edit(SCEN, "  HS.add(hm, ho); }\n", "  HS.add(hm, ho); scReg(hm, ho); /* STATIC_CULL */ }\n")
edit(SCEN, "-v))); HS.add(im); } }\n  if (LAB_BARRANCA", "-v))); HS.add(im); scReg(im); /* STATIC_CULL */ } }\n  if (LAB_BARRANCA")
edit(SCEN, "-v))); HS.add(im); }\n  // tee markers", "-v))); HS.add(im); scReg(im); /* STATIC_CULL */ }\n  // tee markers")

# 4. the build label
h = PAGE.read_text(); PAGE.write_text(re.sub(r"BUILD = 'v[0-9.]+'", "BUILD = 'v0.14'", h))
