"""ground batch (groundb agent, 14 Dec; Neil approved "batch the ground tiles, the way TREE_BATCH batches trees"; ship on if it wins): GROUND_BATCH.
The hole's ground is 8-14 tiles (2 x TV), each a full-detail grid and its half-detail twin (GROUND_LOD), one material (the course map, the green
art, the detail texture: an unlit shader). updateCull picks fine or coarse per tile (GROUND_MORPH eases a fine tile out of its twin's shape between
140 and 120 yd: a shared uniform changed before and after that tile's draw). three drew every visible tile on its own: 4-8 draws a frame, each
three's per-object work plus ~3 GL calls (its modelMatrix, its vertex array, the draw), 2 uniform calls and the material's textures again for a
morphing tile: ~31 GL calls of the frame's 100-280.
Now, per hole (built at the end of terrainSteps, a slice per tile, before the hole's trip to the GPU):
- one merged mesh (a batch): every tile's twin, then every full tile, in tile order, their positions (tile-local, the same numbers), uvs and hc
  one after another, each vertex tagged with its tile's slot (gbI), one 16-bit index (a hole over 65535 vertices gets a second batch: 20 of 81
  holes; never index 65535). No normals: the ground shader never read them (they were uploaded for every tile anyway).
- the tiles stay in the hole group with their visible flags as the LOD state (updateCull, OCC's crack check, the cup's drape and occGridG read them
  as before) but never draw (layers 0); their position / uv / hc arrays become views into the batch's (no second copy), tiles of one grid share
  one index array, and their normals are dropped (never read: the ground is unlit).
- the batch's material: the ground's own uniform objects (map, green art, tint, fog follow it) and the same shader text (one program for all
  ground materials, so no new compile), its morph uniform -1 = read the tile's table entry gbT[slot] (its offset, its morph): the same offset
  and morph arithmetic the tile's own draw did. Other ground materials (morph 0..1) skip it.
- the draw: first thing in each draw of the scene (three's scene.onBeforeRender), each batch culls the tiles that render's camera can see
  (three's own sphere test, the tile's own sphere) and sorts them near to far (three's own key); a batch with none in view sits that draw out. Three's one drawElements for a batch becomes one multiDrawElementsWEBGL
  (WEBGL_multi_draw: Chrome 86+, Safari / iOS 15+), a plain draw for one tile, a loop of draws without the extension. In a warm-up (the hole drawn with culling off) every
  tile and twin is drawn once, so their buffers are primed as before.
- uploads: none per frame (the batch is static; the table is a uniform, 3 floats a tile, sent with the material's uniforms); the whole batch
  goes up with the hole (before: the twins went up the first time each came into view, mid-play).
Pixels: the same vertices, uvs, offsets, morph and shader maths. Three's order for the ground (one draw sorted by its material) changes only
against other surfaces at exactly the same depth.
?gb=0 off for a visit, ?gb=loop the per-tile loop in place of the multi-draw. ?prof's header says which. GROUND_BATCH false = as before.
Usage: python3 v0_35_ground_batch.py [repo root]"""
import pathlib, re, sys
R = pathlib.Path(sys.argv[1]).resolve() if len(sys.argv) > 1 else pathlib.Path(__file__).resolve().parents[2]
COURSE = R / 'src/js/gm-course.js'
LOOP = R / 'src/js/gm-loop.js'
PROF = R / 'src/js/gm-prof.js'
PAGE = R / 'src/index.html'
LABEL = 'v0.35'
def edit(f, a, b):
    s = f.read_text()
    if b in s: return
    assert s.count(a) == 1, (f.name, a[:80], s.count(a))
    f.write_text(s.replace(a, b))

# 1. the switch and the parts (gm-course.js, before groundMat)
A1 = "const GMATS = [];\n"
edit(COURSE, A1,
 "const GB_DEFAULT = true; /* GROUND_BATCH on for everyone (Neil 14 Dec: ship it on if it wins here); ?gb=0 turns it off for a visit */\n"
 "const GROUND_BATCH = /[?&]gb=0\\b/.test(location.search) ? false : (GB_DEFAULT || /[?&]gb\\b/.test(location.search)) ? { multi: !/[?&]gb=loop\\b/.test(location.search), slots: 32, maxV: 65535 } : false; /* ground batch (groundb agent, Neil 14 Dec): the hole's ground tiles (each a full-detail grid and its half-detail twin, GROUND_LOD / GROUND_MORPH) drawn as one: one merged mesh per hole (two over 65535 vertices: 16-bit indices), each vertex tagged with its tile's slot in a uniform table (its offset, its morph), one three draw that becomes one WEBGL_multi_draw call over the tiles in view (a loop of draws without the extension). The tiles stay in the group as the LOD state (updateCull, OCC, the cup's drape read them) but never draw. Same shader text, same program. ?gb=0 off, ?gb=loop the loop in place of the multi-draw. false = as before */\n"
 "const GB_VS = ['uniform vec3 gbT[32]; attribute float gbI; ', 'float mo=morph; if(mo<0.0){ vec3 gq=gbT[int(gbI)]; p0.xy+=gq.xy; mo=gq.z; } if(mo<0.9999) p0.z=mix(hc,position.z,mo);']; /* GROUND_BATCH: the ground shader's batch path (morph -1: the tile's offset and morph from its slot; 32 = GROUND_BATCH.slots) */\n"
 "const GBQ = { cur: null, gl: null, md: null, o: null, fr: null, ps: null, v: null, live: new Set(), pass: 0 }; /* GROUND_BATCH: the batch being drawn (its onBeforeRender), the context, WEBGL_multi_draw, three's drawElements, scratch, the batches alive, the scene draw count */\n"
 "function gbMat(src) { /* GROUND_BATCH: the batches' material: the hole ground's own uniform objects (map, green art, tint, fog follow it), its own morph (-1: the batch path) and the tile table; the same shader text, so the same program */\n"
 "  const U = Object.assign({}, src.uniforms, { morph: { value: -1 }, gbT: { value: new Float32Array(GROUND_BATCH.slots * 3) } }), m = new THREE.ShaderMaterial({ uniforms: U, vertexShader: src.vertexShader, fragmentShader: src.fragmentShader });\n"
 "  THREE.Material.prototype.copy.call(m, src); m.defines = Object.assign({}, src.defines); m.extensions = Object.assign({}, src.extensions); return m; } /* (made with the ground's material, so three sorts it where the tiles were) */\n"
 "function* gbBuildG(mat) { /* GROUND_BATCH: the hole's tiles into batches (twins first, then full tiles, in tile order; at most maxV vertices each), a slice per tile */\n"
 "  const GT = HS.ud.gtiles, N = GT ? GT.length : 0; if (!N || 2 * N > GROUND_BATCH.slots) return; const U = [], S = mat.uniforms.gbT.value;\n"
 "  GT.forEach((T, k) => U.push({ m: T.coarse, s: N + k })); GT.forEach((T, k) => U.push({ m: T.fine, s: k }));\n"
 "  for (const u of U) { const g = u.m.geometry; if (!g.index || !g.attributes.uv || u.m.children.length || g.attributes.position.count > GROUND_BATCH.maxV) return; const p = u.m.position; S[u.s * 3] = p.x; S[u.s * 3 + 1] = -p.z; S[u.s * 3 + 2] = 1; } /* (a tile's slot: its offset in the ground's frame, its morph) */\n"
 "  const B = []; let b = null; for (const u of U) { const g = u.m.geometry, n = g.attributes.position.count; if (!b || b.nv + n > GROUND_BATCH.maxV) B.push(b = { U: [], nv: 0, ni: 0 }); u.v0 = b.nv; u.i0 = b.ni; u.ic = g.index.count; u.ob = u.i0 * 2; b.nv += n; b.ni += u.ic; b.U.push(u); }\n"
 "  gbHook(); const IX = new Map();\n"
 "  for (const b of B) { const P = new Float32Array(b.nv * 3), V = new Float32Array(b.nv * 2), Hc = new Float32Array(b.nv), I = new Float32Array(b.nv), X = new Uint16Array(b.ni); yield;\n"
 "    for (const u of b.U) { gbCopy(u, P, V, Hc, I, X); yield; gbIdx(u, X, IX); u.m.layers.mask = 0; u.m.userData.gbHide = true; yield; } /* (never drawn; still the LOD state) */\n"
 "    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(P, 3)); geo.setAttribute('uv', new THREE.BufferAttribute(V, 2)); geo.setAttribute('hc', new THREE.BufferAttribute(Hc, 1)); geo.setAttribute('gbI', new THREE.BufferAttribute(I, 1)); geo.setIndex(new THREE.BufferAttribute(X, 1)); geo.boundingSphere = new THREE.Sphere(new THREE.Vector3(), Infinity);\n"
 "    const bm = new THREE.Mesh(geo, mat), n = b.U.length; bm.rotation.x = -Math.PI / 2; bm.renderOrder = b.U[0].m.renderOrder; bm.userData.groundBatch = true; /* (culled per tile in gbPre / gbList; its own sphere always in view, so a warm-up's culling-off shows) */\n"
 "    bm.gbL = { U: b.U, n, c: new Int32Array(n), o: new Int32Array(n), z: new Float64Array(n), k: 0, idx: 0, all: b.ni, drawn: false, GT, S, pass: -1, cam: null }; bm.onBeforeRender = gbBefore; bm.onAfterRender = gbAfter; HS.add(bm); GBQ.live.add(bm); geo.addEventListener('dispose', () => GBQ.live.delete(bm)); } }\n"
 "function gbCopy(u, P, V, Hc, I, X) { /* GROUND_BATCH: one tile into its batch (a plain function, so the browser optimises its loops; not in the generator): its positions, uvs and hc copied, its arrays then views into the batch's (the same numbers), its slot on every vertex, its triangles renumbered; its normals dropped (the ground shader never read them; nothing else does) */\n"
 "  const g = u.m.geometry, A = g.attributes, n = A.position.count, v0 = u.v0, ix = g.index.array, i0 = u.i0, ic = u.ic;\n"
 "  P.set(A.position.array, v0 * 3); A.position.array = P.subarray(v0 * 3, (v0 + n) * 3); V.set(A.uv.array, v0 * 2); A.uv.array = V.subarray(v0 * 2, (v0 + n) * 2);\n"
 "  if (A.hc) { Hc.set(A.hc.array, v0); A.hc.array = Hc.subarray(v0, v0 + n); } I.fill(u.s, v0, v0 + n); for (let i = 0; i < ic; i++) X[i0 + i] = ix[i] + v0; if (A.normal) g.deleteAttribute('normal'); }\n"
 "function gbIdx(u, X, IX) { /* GROUND_BATCH: tiles of one grid share one index array (the same numbers: checked against the batch's renumbered copy) */\n"
 "  const g = u.m.geometry, P0 = g.parameters, ix = g.index.array; if (!P0) return; const key = P0.widthSegments + 'x' + P0.heightSegments, sh = IX.get(key); if (!sh) { IX.set(key, ix); return; } if (sh === ix || sh.length !== ix.length || sh.constructor !== ix.constructor) return;\n"
 "  const v0 = u.v0, i0 = u.i0; for (let i = 0; i < sh.length; i++) if (sh[i] + v0 !== X[i0 + i]) return; g.index.array = sh; }\n"
 "function gbList(bm, cam, setF) { /* GROUND_BATCH: the hole's morphs into the table (its batches share it), then this batch's tiles in this camera's view, near to far, as three culled and sorted them (a warm-up, culling off: every tile and twin once) */\n"
 "  const L = bm.gbL, S = L.S, GT = L.GT, warm = !bm.frustumCulled, F = GBQ.fr, PS = GBQ.ps, V = GBQ.v; for (let k = 0; k < GT.length; k++) { const m = GT[k].m; S[k * 3 + 2] = m < 1 ? m : 1; }\n"
 "  if (setF && !warm) { PS.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse); F.setFromProjectionMatrix(PS); } let k = 0, idx = 0;\n"
 "  for (let i = 0; i < L.n; i++) { const u = L.U[i], m = u.m; let z = 0; if (!warm) { if (!m.visible || !F.intersectsObject(m)) continue; z = V.setFromMatrixPosition(m.matrixWorld).applyMatrix4(PS).z; }\n"
 "    let j = k++; while (j > 0 && L.z[j - 1] > z) { L.z[j] = L.z[j - 1]; L.c[j] = L.c[j - 1]; L.o[j] = L.o[j - 1]; j--; } L.z[j] = z; L.c[j] = u.ic; L.o[j] = u.ob; idx += u.ic; }\n"
 "  L.k = k; L.idx = idx; L.pass = GBQ.pass; L.cam = cam; return warm; }\n"
 "function gbPre(sc, cam) { /* GROUND_BATCH: first thing in each draw of the scene (three's scene.onBeforeRender: matrices updated, nothing listed yet): each batch in it gets its tile list for this camera, and one with no tile in view is left out of this draw (three never handles it) */\n"
 "  GBQ.pass++; if (!GBQ.live.size) return; let f = true; for (const bm of GBQ.live) { let p = bm.parent; while (p && p !== sc) p = p.parent; if (!p) continue; if (!gbList(bm, cam, f)) { bm.visible = bm.gbL.k > 0; f = false; } } } /* (the frustum made once, by the first batch not in a warm-up; a warm-up's visibility is its own) */\n"
 "function gbBefore(r, sc, cam) { const L = this.gbL; if (L.pass !== GBQ.pass || L.cam !== cam) gbList(this, cam, true); L.drawn = false; GBQ.cur = L; } /* GROUND_BATCH: three's next drawElements is this batch's (its list from gbPre; made here if this draw skipped it) */\n"
 "function gbAfter() { const L = this.gbL; GBQ.cur = null; if (L.drawn) renderer.info.render.triangles += (L.idx - L.all) / 3; } /* GROUND_BATCH: (three counted the whole batch: the real count) */\n"
 "function gbHook() { /* GROUND_BATCH: the context's drawElements, once: a batch's call becomes its multi-draw (one tile: a plain draw; no extension: a loop); every other call as before */\n"
 "  if (GBQ.gl) return; GBQ.fr = new THREE.Frustum(); GBQ.ps = new THREE.Matrix4(); GBQ.v = new THREE.Vector3(); const gl = GBQ.gl = renderer.getContext(), o = GBQ.o = gl.drawElements; GBQ.md = gl.getExtension('WEBGL_multi_draw');\n"
 "  const sb = scene.onBeforeRender; scene.onBeforeRender = function (r, sc, cam, rt) { gbPre(sc, cam); return sb.call(this, r, sc, cam, rt); };\n"
 "  gl.drawElements = function (m, c, t, off) { const L = GBQ.cur; if (L === null) return o.call(this, m, c, t, off); GBQ.cur = null; L.drawn = true; if (!L.k) return; if (L.k === 1) return o.call(this, m, L.c[0], t, L.o[0]); if (GBQ.md && GROUND_BATCH.multi) GBQ.md.multiDrawElementsWEBGL(m, L.c, 0, t, L.o, 0, L.k); else for (let i = 0; i < L.k; i++) o.call(this, m, L.c[i], t, L.o[i]); }; }\n"
 + A1)

# 2. the ground shader's batch path (only with GROUND_BATCH: the text is otherwise unchanged)
A2 = "uniform float morph; attribute float hc; varying vec2 vUv;"
edit(COURSE, A2, "uniform float morph; attribute float hc; ${GROUND_BATCH ? GB_VS[0] : ''}varying vec2 vUv;")
A3 = "vec3 p0=position; if(morph<0.9999) p0.z=mix(hc,position.z,morph); vec4 wp=modelMatrix*vec4(p0,1.0);"
edit(COURSE, A3, "vec3 p0=position; ${GROUND_BATCH ? GB_VS[1] : 'if(morph<0.9999) p0.z=mix(hc,position.z,morph);'} vec4 wp=modelMatrix*vec4(p0,1.0);")

# 3. the batches' material, made with the ground's (three sorts by material: it stays where the tiles were)
A4 = "const course = new THREE.Mesh(new THREE.PlaneGeometry(MAP.U1 - MAP.U0, MAP.V1 - MAP.V0), groundMat(courseTex, 1));\n"
edit(COURSE, A4, A4 + "if (GROUND_BATCH) course.userData.gbMat = gbMat(course.material); /* GROUND_BATCH */\n")

# 4. the batches, after the last tile
A5 = "        fine.onAfterRender = (r, sc, ca, g, mat) => { if (GT.set) { mat.uniforms.morph.value = 1; mat.uniformsNeedUpdate = true; GT.set = false; } }; } } }\n  }\n}\n"
edit(COURSE, A5, A5[:-2] + "  if (GROUND_BATCH && !GROUND_SKIRT && course.userData.gbMat) yield* gbBuildG(course.userData.gbMat); /* GROUND_BATCH: the tiles drawn as one */\n}\n")

# 5. the hole's warm-up pieces are sized by what draws (the hidden tiles' arrays are the batch's)
A6 = "    const R = []; grp.traverse(o => { if (o.isMesh || o.isLine || o.isPoints || o.isSprite) {"
edit(LOOP, A6, "    const R = []; grp.traverse(o => { if ((o.isMesh || o.isLine || o.isPoints || o.isSprite) && !(GROUND_BATCH && o.userData.gbHide)) {")

# 6. ?prof's header says whether the ground is batched
A7 = "${typeof TREE_BATCH !== 'undefined' && TREE_BATCH ? ' · tree batch ' + (TREE_BATCH.multi ? 'on' : 'on (loop)') : ''}`); /* PROF_FLAGS (v0.21) */"
edit(PROF, A7, "${typeof TREE_BATCH !== 'undefined' && TREE_BATCH ? ' · tree batch ' + (TREE_BATCH.multi ? 'on' : 'on (loop)') : ''}${typeof GROUND_BATCH !== 'undefined' ? ' · ground batch ' + (GROUND_BATCH ? (GROUND_BATCH.multi && (!GBQ.gl || GBQ.md) ? 'on' : 'on (loop)') : 'off') : ''}`); /* PROF_FLAGS (v0.21; ground batch v0.35) */")

# 7. the build label
h = PAGE.read_text(); h2 = re.sub(r"BUILD = 'v[0-9.]+'", "BUILD = '" + LABEL + "'", h, count=1)
if h2 != h: PAGE.write_text(h2)
