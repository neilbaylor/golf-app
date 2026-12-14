"""swing draws (perf agent, 14 Dec; Neil: "Try it. Small, almost invisible changes are OK"): SWING_DRAWS. Neil's v950 tablet ?prof had the swing
view (address / backswing, behind the golfer) at 73 fps against the aim view's 90, with the same JS but 55 draw calls against 40 and three's
render call at 2.2 ms against 1.5. Three parts, each its own switch:
- sky: the sky picture (scene.background, a full-screen quad) was drawn FIRST in every frame, under everything, with no depth test, so every
  pixel of the ground, the trees and the golfer was painted twice (sky, then whatever covers it). In a round's frame it is now drawn right
  after the opaque pass, as the last opaque draw, depth-tested at the far plane (three's own background quad and shader, which already sit at
  depth 1.0): it lands exactly on the pixels nothing opaque covered, and every see-through thing (tracer, clouds, rings, sprites) still blends
  over it as before. Measured (stencil count of fragments that pass the depth test, headless, 390x844): the swing view shades 25-37% fewer
  fragments (Coniferous 1 tee 2.12 -> 1.35 per pixel, Peach 10 2.07 -> 1.31, the Hunt 1 2.56 -> 1.85); pixel-identical, except where a
  surface sits at the very far plane (a few pixels of the far horizon on the Hunt 1: 4 of 330k, there the sky now wins). The aim view hides
  the sky already (skyHidden) and is unchanged. Only frames of a round; the home screen, warm-ups and snapshots draw as before.
- merge: a hole's culled instanced groups that draw the same mesh with an equivalent material (every setting, colour and shader the same; the
  crowns of the broadleaf trees and the loblollies, their ink hulls, Coniferous's look-alike trunk kinds, near or far mesh) are drawn as ONE
  instanced draw. updateCull runs exactly as before (each group culls, picks its slots and fades as it did); then their drawn instances are
  copied into one instanced mesh of the hole (the biggest group first, so a count change re-sends only the small group after it; a group that
  stays in place sends only the slots updateCull rewrote) and the groups themselves are hidden. Measured: GPU uploads within a few % of
  v0.09 over fly-over, aim, flight, card and glide (the other orders re-sent up to 60% more). The same instances, matrices and colours through
  the same material and shader; the order between the two groups' instances flips, which shows only where two crowns meet at exactly the same
  depth (in-page A/B of all three parts: 0 pixels changed in the swing view on Peach 10, Coniferous 1, Osler 4 and Palisade 1, 2 far-plane
  sky pixels on the Hunt 1; 0-1 isolated pixels in Coniferous 1's aim view and 5 in the Hunt 1's, max 33/255). Only plain opaque instanced meshes (not the tufts, GROW_GPU's, the fade copies or the
  see-through crowns, which keep their own draws). The Hunt's coast strip (a mesh per 48 stations, each culled on its own, identical
  vertex-coloured toon materials) joins PARTS_ONE (which learns to carry vertex colours): the chunks three draws back to back are one draw.
  Swing view draws: Coniferous 1 tee -8, the Hunt 1 -6, Peach 10 and Palisade 1 -2, Osler 4 none; aim views -2 to -4.
- trCull: the tracer tube, its ink and its ground shadow were never frustum-culled (frustumCulled false: their vertices are rewritten every
  aim), so after a shot they were drawn off screen (3 draws, 2 x 3,072 indices, e.g. on Peach National's result card and the glide to the next
  shot). Their bounding spheres are now worked out each time the tube is rebuilt (three's computeBoundingSphere, ~600 vertices) and three
  culls them like any mesh. On screen nothing changes.
false = all three as v0.10; a part false = that part as v0.10.
Usage: python3 v0_11_swing_draws.py [repo root]"""
import pathlib, re, sys
R = pathlib.Path(sys.argv[1]).resolve() if len(sys.argv) > 1 else pathlib.Path(__file__).resolve().parents[2]
COURSE = R / 'src/js/gm-course.js'
LOOP = R / 'src/js/gm-loop.js'
SCEN = R / 'src/js/gm-scenery.js'
PAGE = R / 'src/index.html'
def edit(f, a, b):
    s = f.read_text()
    if b in s: return
    assert s.count(a) == 1, (f.name, a[:80], s.count(a))
    f.write_text(s.replace(a, b))

# 1. the merge pass at the end of updateCull's full pass, and the parts' code (gm-course.js)
A1 = "  if (LOD_FADE) lfFlush(); /* LOD_FADE */\n}\n"
edit(COURSE, A1,
 "  if (LOD_FADE) lfFlush(); /* LOD_FADE */\n"
 "  if (SWING_DRAWS && SWING_DRAWS.merge) mgPass(); /* SWING_DRAWS.merge: look-alike groups drawn as one */\n"
 "}\n"
 "const SWING_DRAWS = { merge: true, sky: true, trCull: true }; /* swing draws (perf agent, Neil 14 Dec: \"Try it. Small, almost invisible changes are OK\"; v950 tablet ?prof: swing view 73 fps, 55 draws, render 2.2 ms vs the aim view's 90 fps, 40 draws, 1.5 ms). merge: a hole's culled instanced groups that draw the same mesh with an equivalent material (broadleaf and loblolly crowns, their inks, look-alike trunk kinds; near or far mesh) are drawn as one instanced draw: updateCull culls each group as before, then their drawn instances are copied (only what changed, the biggest group first) into one mesh and the groups are hidden; the Hunt's coast chunks join PARTS_ONE (Coniferous 1 tee 67 -> 59 draws, the Hunt 1 -6, most holes -2). sky: in a round's frame the sky picture is drawn after the opaque pass, depth-tested at the far plane, instead of first under everything (25-37% fewer fragments shaded in the swing view; the same pixels but a few at the very far plane). trCull: the tracer, its ink and its ground shadow get a bounding sphere when rebuilt and are frustum-culled (they were drawn off screen after a shot). false = all as v0.10; a part false = that part as v0.10 */\n"
 "const MG_KEYS = ['opacity', 'transparent', 'side', 'vertexColors', 'alphaTest', 'depthTest', 'depthWrite', 'depthFunc', 'blending', 'blendSrc', 'blendDst', 'blendEquation', 'fog', 'toneMapped', 'colorWrite', 'stencilWrite', 'polygonOffset', 'polygonOffsetFactor', 'polygonOffsetUnits', 'wireframe', 'flatShading', 'dithering', 'premultipliedAlpha', 'visible', 'emissiveIntensity', 'map', 'gradientMap', 'alphaMap', 'lightMap', 'aoMap', 'emissiveMap', 'envMap', 'specularMap', 'normalMap', 'bumpMap', 'displacementMap', 'onBeforeCompile', 'clippingPlanes', 'clipIntersection', 'combine', 'reflectivity', 'refractionRatio', 'skinning', 'morphTargets', 'morphNormals']; /* SWING_DRAWS.merge: what has to match between two groups' materials (with the type, colour, emissive colour, defines and program key) */\n"
 "const MGF = new WeakMap(); let MGN = 0; const mgId = x => { if (x === null || x === undefined) return '-'; if (typeof x !== 'object' && typeof x !== 'function') return String(x); let v = MGF.get(x); if (v === undefined) { v = ++MGN; MGF.set(x, v); } return '#' + v; }; /* SWING_DRAWS.merge: an object's identity as a short key */\n"
 "function mgKey(o) { /* SWING_DRAWS.merge: the key two instanced meshes share when one draw can stand for both (same mesh, an equivalent opaque material, same place and draw settings); null: never merged */\n"
 "  const m = o.material, g = o.geometry; if (!o.isInstancedMesh || !m || Array.isArray(m) || m.transparent || m.isShaderMaterial || o.userData.tuft || o.userData.lodFade || o.frustumCulled || o.onBeforeRender !== THREE.Object3D.prototype.onBeforeRender || o.onAfterRender !== THREE.Object3D.prototype.onAfterRender || o.customDepthMaterial || o.customDistanceMaterial || !g || g.groups.length || Object.keys(g.morphAttributes).length) return null;\n"
 "  for (const k in g.attributes) { const a = g.attributes[k]; if (a.isInstancedBufferAttribute || a.isInterleavedBufferAttribute) return null; } /* (GROW_GPU's slot attributes and the like: plain instanced meshes only) */\n"
 "  const s = g.__src || g, p = o.position, q = o.quaternion, c = o.scale, K = [m.type, mgId(s), g.drawRange.start, g.drawRange.count, m.color ? m.color.getHex() : '-', m.emissive ? m.emissive.getHex() : '-', m.customProgramCacheKey(), JSON.stringify(m.defines || null), o.renderOrder, mgId(o.parent), p.x, p.y, p.z, q.x, q.y, q.z, q.w, c.x, c.y, c.z, o.layers.mask, !!o.instanceColor, o.castShadow, o.receiveShadow];\n"
 "  for (const k of MG_KEYS) K.push(mgId(m[k])); return K.join('|'); }\n"
 "function mgBuild(L) { /* SWING_DRAWS.merge: the hole's sets (2+ look-alike meshes: groups' near and far meshes alike), each with one instanced mesh of its own (a VAO_OWN wrapper of the same mesh, the first member's material) */\n"
 "  const by = new Map(); for (const C of L) for (const o of [C.m, C.fm]) { if (!o || C.gpuG) continue; const k = mgKey(o); if (!k) continue; let a = by.get(k); if (!a) by.set(k, a = []); a.push(o); }\n"
 "  const S = []; for (const a of by.values()) { if (a.length < 2) continue; a.sort((x, y) => y.instanceMatrix.count - x.instanceMatrix.count || x.material.id - y.material.id || x.id - y.id); /* (the biggest group first: a group's count changing re-sends only the groups after it, so those are the small ones) */\n"
 "    const o0 = a[0], cap = a.reduce((t, o) => t + o.instanceMatrix.count, 0), mm = new THREE.InstancedMesh(vaoGeo(o0.geometry.__src || o0.geometry), o0.material, cap); mm.instanceMatrix.setUsage(THREE.DynamicDrawUsage);\n"
 "    if (o0.instanceColor) { mm.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(cap * 3), 3); mm.instanceColor.setUsage(THREE.DynamicDrawUsage); }\n"
 "    mm.count = 0; mm.visible = false; mm.frustumCulled = false; mm.renderOrder = o0.renderOrder; mm.position.copy(o0.position); mm.quaternion.copy(o0.quaternion); mm.scale.copy(o0.scale); mm.layers.mask = o0.layers.mask; mm.userData.swdMerge = true; o0.parent.add(mm);\n"
 "    S.push({ mm, mem: a.map(o => ({ o, n: -1, off: -1, va: -1, vc: -1 })) }); }\n"
 "  return S; }\n"
 "function mgDrop(S) { for (const s of S) { const M = s.mm; if (M.parent) M.parent.remove(M); M.dispose(); for (const e of s.mem) for (const t of [e.o.instanceMatrix, e.o.instanceColor]) if (t) { t.updateRange.count = -1; t.needsUpdate = true; } } } /* SWING_DRAWS.merge: a set given up (the hole's groups changed): its members draw themselves again, sent whole (their own uploads were skipped while merged); the wrapper's mesh data stays (shared) */\n"
 "function mgPass() { /* SWING_DRAWS.merge: after updateCull's full pass, each set's drawn instances into its one mesh (sets made on the hole's first pass, again if it gets more groups) */\n"
 "  const L = CULL; if (!L || !L.length) return; let S = L.mg; if (!S || L.mgN !== L.length) { if (S) mgDrop(S); S = L.mg = mgBuild(L); L.mgN = L.length; }\n"
 "  for (let i = 0; i < S.length; i++) mgSet(S[i]); }\n"
 "function mgSet(s) { const M = s.mm, im = M.instanceMatrix.array, ic = M.instanceColor ? M.instanceColor.array : null; let off = 0, lo = Infinity, hi = -1;\n"
 "  for (const e of s.mem) { const o = e.o, a = o.instanceMatrix, c = o.instanceColor, n = o.visible ? o.count : 0; let s0 = 0, s1 = 0;\n"
 "    if (e.n < 0 || off !== e.off) s1 = n; /* new or moved along: all of it */\n"
 "    else { s0 = n; if (a.version !== e.va || (c && c.version !== e.vc)) for (const t of c ? [a, c] : [a]) { const u = t.updateRange, w = t.itemSize; if (u.count === -1) { s0 = 0; s1 = n; break; } s0 = Math.min(s0, Math.floor(u.offset / w)); s1 = Math.max(s1, Math.ceil((u.offset + u.count) / w)); } if (n > e.n) { s0 = Math.min(s0, e.n); s1 = n; } s1 = Math.min(s1, n); } /* in place: only the slots updateCull rewrote (INST_RANGE's stretch) and any it grew by */\n"
 "    if (s1 > s0) { im.set(a.array.subarray(s0 * 16, s1 * 16), (off + s0) * 16); if (ic && c) ic.set(c.array.subarray(s0 * 3, s1 * 3), (off + s0) * 3); if (off + s0 < lo) lo = off + s0; if (off + s1 - 1 > hi) hi = off + s1 - 1; }\n"
 "    a.updateRange.count = -1; if (c) c.updateRange.count = -1; e.va = a.version; e.vc = c ? c.version : -1; e.n = n; e.off = off; off += n; o.visible = false; } /* (its stretch taken, as three's upload would) */\n"
 "  M.count = off; M.visible = off > 0; if (hi >= lo) { instR(M.instanceMatrix, lo, hi, 16); if (ic) instR(M.instanceColor, lo, hi, 3); } }\n"
 "const SKYL = { on: false, R: null }; /* SWING_DRAWS.sky: on while a round's frame draws the scene */\n"
 "function skyLast() { /* SWING_DRAWS.sky: three puts the sky quad (its BackgroundMaterial, depth 1.0) at the front of the opaque list; in a round's frame it goes to the end of it, depth-tested (LessEqual: only where nothing opaque was drawn) */\n"
 "  const R = renderer.renderLists.get(scene, 0); if (R !== SKYL.R) { SKYL.R = R; if (!R.__skyl) { R.__skyl = true; const u0 = R.unshift; R.unshift = function (o, g, m, go, z, gr) { u0(o, g, m, go, z, gr); if (m && m.name === 'BackgroundMaterial' && !m.transparent) { const L = R.opaque; if (SKYL.on && L.length > 1 && L[0].material === m) { L.push(L.shift()); m.depthTest = true; } else m.depthTest = false; } }; } }\n"
 "  SKYL.on = true; }\n")

# 2. the sky: a round's frame (gm-loop.js frame(); the home branch is left as it was)
A2 = "  const _bg = scene.background; if (_bg && _bg.isTexture && skyHidden()) scene.background = null; /* sky fully hidden by the ground: skip its pass */\n  try { renderer.clear(); renderer.render(scene, camera); renderer.render(grain.sc, grain.cam); } finally { scene.background = _bg; }"
edit(LOOP, A2,
 "  const _bg = scene.background; if (_bg && _bg.isTexture && skyHidden()) scene.background = null; /* sky fully hidden by the ground: skip its pass */\n"
 "  if (SWING_DRAWS && SWING_DRAWS.sky && scene.background) skyLast(); /* SWING_DRAWS.sky: the sky after the opaque pass */\n"
 "  try { renderer.clear(); renderer.render(scene, camera); SKYL.on = false; renderer.render(grain.sc, grain.cam); } finally { scene.background = _bg; SKYL.on = false; }")

# 3. trCull: bounding spheres when the tube and the shadow are rebuilt (gm-scenery.js)
A3 = "  A.position.needsUpdate = true; A.uv.needsUpdate = true; B.position.needsUpdate = true; B.uv.needsUpdate = true;\n}\n"
edit(SCEN, A3, "  A.position.needsUpdate = true; A.uv.needsUpdate = true; B.position.needsUpdate = true; B.uv.needsUpdate = true;\n  if (SWING_DRAWS && SWING_DRAWS.trCull) trSphere(); /* SWING_DRAWS.trCull */\n}\n"
 "function trSphere() { tracer.geometry.computeBoundingSphere(); tracerInk.geometry.computeBoundingSphere(); tracer.frustumCulled = tracerInk.frustumCulled = true; } /* SWING_DRAWS.trCull: the rebuilt tube's bounds (all its vertices), so three culls it off screen */\n")
A4 = "    mesh.geometry.attributes.position.needsUpdate = true; mesh.geometry.attributes.uv.needsUpdate = true;\n  }\n}\n"
edit(SCEN, A4, "    mesh.geometry.attributes.position.needsUpdate = true; mesh.geometry.attributes.uv.needsUpdate = true;\n  }\n  if (SWING_DRAWS && SWING_DRAWS.trCull) trSphere(); /* SWING_DRAWS.trCull */\n}\n")
A5 = "  trShadow.geometry.attributes.position.needsUpdate = true;\n}\n"
edit(SCEN, A5, "  trShadow.geometry.attributes.position.needsUpdate = true;\n  if (SWING_DRAWS && SWING_DRAWS.trCull) { trShadow.geometry.computeBoundingSphere(); trShadow.frustumCulled = true; } /* SWING_DRAWS.trCull */\n}\n")

# 3b. merge, static part: the Hunt's coast strip (bluff face, beach, shallows: a mesh per 48 stations, each culled on its own, each with its own
# identical vertex-coloured toon material) joins PARTS_ONE: the chunks three draws next to each other are one draw (the same triangles in the same
# order, each chunk through its own matrices). PARTS_ONE learns to carry the vertex colours (only with this switch on).
A6 = "(T === 'MeshToonMaterial' && !g.attributes.normal) || (m0.map && !g.attributes.uv)) return null; }"
edit(SCEN, A6, "(T === 'MeshToonMaterial' && !g.attributes.normal) || (m0.map && !g.attributes.uv) || (SWING_DRAWS && SWING_DRAWS.merge && m0.vertexColors && !(g.attributes.color && K[0].geometry.attributes.color && g.attributes.color.itemSize === K[0].geometry.attributes.color.itemSize))) return null; } /* (SWING_DRAWS.merge: vertex colours carried, so every piece needs them) */")
A7 = "  const A = ['position', T === 'MeshToonMaterial' ? 'normal' : null, m0.map ? 'uv' : null].filter(Boolean)"
edit(SCEN, A7, "  const A = ['position', T === 'MeshToonMaterial' ? 'normal' : null, m0.map ? 'uv' : null, SWING_DRAWS && SWING_DRAWS.merge && m0.vertexColors ? 'color' : null].filter(Boolean)")
A8 = "  const NR = rowsOf(0).length, CH = 48;\n"
edit(SCEN, A8, "  const NR = rowsOf(0).length, CH = 48, CK = []; /* (CK: the chunks, SWING_DRAWS.merge) */\n")
A9 = "    const m = new THREE.Mesh(g, toon(0xffffff, { vertexColors: true })); m.userData.ink = false; m.name = 'coast'; m.userData.coast = 'strip'; HS.add(m); }\n"
edit(SCEN, A9, "    const m = new THREE.Mesh(g, toon(0xffffff, { vertexColors: true })); m.userData.ink = false; m.name = 'coast'; m.userData.coast = 'strip'; HS.add(m); CK.push(m); }\n"
 "  if (SWING_DRAWS && SWING_DRAWS.merge && PARTS_ONE && CK.length > 1) partsOne(CK); /* SWING_DRAWS.merge: the chunks three draws back to back are one draw (PARTS_ONE) */\n")

# 4. the build label
h = PAGE.read_text(); PAGE.write_text(re.sub(r"BUILD = 'v[0-9.]+'", "BUILD = 'v0.11'", h))
