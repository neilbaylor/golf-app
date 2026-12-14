"""tree batch (port agent, 14 Dec; Neil: stay on r128, bring r187's BatchedMesh idea over as our own code; "small, almost invisible changes" OK): TREE_BATCH.
SWING_DRAWS.merge (v0.11) draws a hole's culled instanced groups as one when they share the mesh and the material. Groups of the same look
(the same kind of material and settings) but a different mesh (crown blobs, cones, trunks, the far meshes, their ink hulls) were still a draw
each: Coniferous 1's tee 60 draws, 11 of them ink hulls of one material and 13 toon trees of one look. r187's BatchedMesh packs many meshes
into one buffer, keeps each instance's matrix in a float texture and draws them all with WEBGL_multi_draw. This does the same on r128 without
touching three.min.js:
- per hole, per look (material type and every setting but its colour; same parent, render order, layers), when 2+ different meshes share it:
  one merged mesh (the meshes' positions and normals one after another, each vertex tagged with its mesh's number, one index) and one float
  texture (RGBA32F, 64 instances a row, 4 texels each: the matrix, the colour in its spare bottom row = material colour x instance colour,
  the group's offset added in). Each mesh has a fixed stretch of the texture (room for all its groups' instances), so a group whose count
  changes moves only the groups after it within that mesh.
- updateCull culls every group exactly as before; after its pass, each group's drawn instances are copied into its mesh's stretch (only the
  slots updateCull rewrote, as SWING_DRAWS.merge does), the rows that changed are sent with texSubImage2D (byte for byte the slots that
  changed: 64 bytes an instance, colour included), and the groups are hidden. The batch is one three draw: an InstancedMesh whose shader
  (onBeforeCompile, one shared text, so one program per look for every hole) reads its instance from the texture (mesh base + gl_InstanceID)
  and feeds it to three's own instancing code (instanceMatrix / instanceColor), so the lighting, ink and fog maths are three's.
- the draw: three calls drawElementsInstanced once for it; a hook on the context turns that call into one multiDrawElementsInstancedWEBGL
  (WEBGL_multi_draw: Chrome 86+, Safari / iOS 15+): one sub-draw per mesh with that mesh's instance count (never one per instance). Without
  the extension, a loop of drawElementsInstanced per mesh (three's per-object work still done once). gl_DrawID is not used: r128 puts its own
  lines before the shader, so an #extension line can't go first; the vertex's mesh number does the same job.
- built with the hole (a build step before its trip to the GPU, so the warm-up draw sets up its program and texture); again if the hole
  gets more groups.
- not batched (drawn as before): see-through crowns (GHOST_LINE), LOD_FADE's fade copies, GROW_GPU's groups, tufts, anything transparent,
  textured, vertex-coloured, or rotated / scaled as a whole. A look's own shader edit (INK_MIN's screen-width ink) runs first, then ours. Tree-hit gameplay never looks at meshes (TREES, crownAt).
Pixels: the same instances, matrices and shader maths; the colour multiplied on the CPU instead of in the shader (a rounding step), the
group's offset folded into the matrix, and three's draw order changes (one draw for many, sorted by its own program): where two surfaces
sit at exactly the same depth the other one can win. Off by default (TB_DEFAULT): ?tb turns it on, ?tb=loop with the fallback loop, ?tb=0 off.
Usage: python3 v0_19_tree_batch.py [repo root]"""
import pathlib, re, sys
R = pathlib.Path(sys.argv[1]).resolve() if len(sys.argv) > 1 else pathlib.Path(__file__).resolve().parents[2]
COURSE = R / 'src/js/gm-course.js'
LOOP = R / 'src/js/gm-loop.js'
PAGE = R / 'src/index.html'
def edit(f, a, b):
    s = f.read_text()
    if b in s: return
    assert s.count(a) == 1, (f.name, a[:80], s.count(a))
    f.write_text(s.replace(a, b))

# 1. the parts (gm-course.js, before SWING_DRAWS.sky's)
A1 = "const SKYL = { on: false, R: null }; /* SWING_DRAWS.sky: on while a round's frame draws the scene */\n"
edit(COURSE, A1,
 "const TB_DEFAULT = false; /* TREE_BATCH off unless the address asks (?tb): on this box its draw-call cut is clear but its CPU gain is within the noise and its GPU cost (4 texture reads a vertex) can only be weighed on a phone; Neil A/Bs ?prof against ?prof&tb on his tablet, then sets this true */\n"
 "const TREE_BATCH = /[?&]tb=0\\b/.test(location.search) ? false : (TB_DEFAULT || /[?&]tb\\b/.test(location.search)) ? { multi: !/[?&]tb=loop\\b/.test(location.search) } : false; /* tree batch (port agent, Neil 14 Dec: stay on r128, bring r187's BatchedMesh over; \"small, almost invisible changes\" OK): a hole's culled instanced groups of one look (material kind and settings, any colour) but different meshes (crown blobs, cones, trunks, far meshes, their ink hulls) are drawn as one: one merged mesh per look (each vertex tagged with its mesh), every drawn instance's matrix and colour in a float texture, and one three draw that becomes one WEBGL_multi_draw call (a sub-draw per mesh, with its instance count; a loop of draws without the extension). updateCull culls each group as before; their drawn instances are copied (only what changed) and sent with texSubImage2D, and the groups hidden. Coniferous 1 tee 60 -> 38 draws. Not: see-through crowns, fade copies, GROW_GPU, tufts, see-through or textured looks. ?tb on, ?tb=loop on with the per-mesh loop in place of the multi-draw, ?tb=0 off. false = as before */\n"
 "const TBQ = { cur: null, gl: null, md: null, o: null, max: 64, up: 0, upN: 0 }; /* TREE_BATCH: the batch being drawn (set by its onBeforeRender), the context, WEBGL_multi_draw, three's drawElementsInstanced, meshes a batch at most; bytes / calls sent (?prof) */\n"
 "const TB_MAT = { MeshToonMaterial: 1, MeshLambertMaterial: 1, MeshBasicMaterial: 0 }; /* TREE_BATCH: the material kinds batched (1: with normals) */\n"
 "function tbObc(sh, r) { /* TREE_BATCH: the batch's shader edit, one text for every batch (one program per look): the instance's matrix and colour from the texture, handed to three's own instancing code */\n"
 "  if (this.tbObcBase) this.tbObcBase.call(this, sh, r); sh.uniforms.tbTex = { value: this.tbTex }; sh.uniforms.tbBase = { value: this.tbBase };\n"
 "  sh.vertexShader = '#define USE_INSTANCING_COLOR\\nattribute float tbShape;\\nuniform highp sampler2D tbTex;\\nuniform float tbBase[64];\\nmat4 tbM;\\nvec3 tbC;\\n#define instanceMatrix tbM\\n#define instanceColor tbC\\n' + sh.vertexShader.replace('void main() {', 'void main() {\\n\\t{ int i = int(tbBase[int(tbShape)]) + gl_InstanceID; ivec2 q = ivec2((i - (i / 64) * 64) * 4, i / 64); vec4 a = texelFetch(tbTex, q, 0), b = texelFetch(tbTex, q + ivec2(1, 0), 0), d = texelFetch(tbTex, q + ivec2(2, 0), 0), e = texelFetch(tbTex, q + ivec2(3, 0), 0); tbC = vec3(a.w, b.w, d.w); a.w = 0.0; b.w = 0.0; d.w = 0.0; tbM = mat4(a, b, d, e); }');\n"
 "  sh.fragmentShader = '#define USE_COLOR\\n' + sh.fragmentShader; }\n"
 "function tbCK() { return 'treeBatch|' + this.tbBaseKey; } /* TREE_BATCH: the program key: the look's own key under ours */\n"
 "function tbKey(o) { /* TREE_BATCH: the look two groups must share to be drawn together (not the mesh, not the colour); null: never batched */\n"
 "  const m = o.material, g = o.geometry, q = o.quaternion, c = o.scale; if (!o.isInstancedMesh || !m || Array.isArray(m) || !(m.type in TB_MAT) || m.transparent || m.vertexColors || o.userData.tuft || o.userData.lodFade || o.userData.swdMerge || o.userData.treeBatch || o.frustumCulled || o.onBeforeRender !== THREE.Object3D.prototype.onBeforeRender || o.onAfterRender !== THREE.Object3D.prototype.onAfterRender || o.customDepthMaterial || o.customDistanceMaterial || q.x || q.y || q.z || q.w !== 1 || c.x !== 1 || c.y !== 1 || c.z !== 1 || !g || Object.keys(g.morphAttributes).length) return null; /* (a mesh's groups don't matter: one material draws it whole) */\n"
 "  for (const k of ['map', 'alphaMap', 'lightMap', 'aoMap', 'emissiveMap', 'envMap', 'specularMap', 'normalMap', 'bumpMap', 'displacementMap']) if (m[k]) return null;\n"
 "  for (const k in g.attributes) { const a = g.attributes[k]; if (a.isInstancedBufferAttribute || a.isInterleavedBufferAttribute) return null; } const s = g.__src || g; if (!s.attributes.position || !s.attributes.normal || s.attributes.position.isInterleavedBufferAttribute || s.attributes.normal.isInterleavedBufferAttribute) return null; /* (normals always: toon shading, and INK_MIN's screen-width push on the ink hulls reads them; a mesh without them stays as it was) */\n"
 "  const K = [m.type, m.customProgramCacheKey(), JSON.stringify(m.defines || null), m.emissive ? m.emissive.getHex() : '-', o.renderOrder, mgId(o.parent), o.layers.mask, o.castShadow, o.receiveShadow]; for (const k of MG_KEYS) K.push(mgId(m[k])); return K.join('|'); }\n"
 "function tbBuild(L) { /* TREE_BATCH: the hole's batches (a look with 2+ different meshes) */\n"
 "  if (!renderer.capabilities.isWebGL2) return []; const by = new Map(); for (const C of L) for (const o of [C.m, C.fm]) { if (!o || C.gpuG) continue; const k = tbKey(o); if (!k) continue; let a = by.get(k); if (!a) by.set(k, a = []); a.push(o); }\n"
 "  const S = []; for (const a of by.values()) { const sh = new Map(); for (const o of a) { const g = o.geometry, s = g.__src || g, k = mgId(s) + ':' + g.drawRange.start + ':' + g.drawRange.count; let e = sh.get(k); if (!e) sh.set(k, e = { g: s, ds: g.drawRange.start, dc: g.drawRange.count, mem: [] }); e.mem.push(o); }\n"
 "    if (sh.size < 2) continue; const all = [...sh.values()]; for (let i = 0; i < all.length; i += TBQ.max) S.push(tbMake(all.slice(i, i + TBQ.max))); } /* (one mesh: SWING_DRAWS.merge's job) */\n"
 "  return S; }\n"
 "function tbMake(sh) { /* TREE_BATCH: one batch: the merged mesh, the texture, the material (a copy of the first group's, white: the colours are in the texture) and its mesh */\n"
 "  tbHook(); const o0 = sh[0].mem[0], m0 = o0.material, nrm = true; /* (every mesh has normals: tbKey) */ let nv = 0, ni = 0, cap = 0;\n"
 "  for (const s of sh) { const g = s.g, n = g.index ? g.index.count : g.attributes.position.count, a = Math.max(0, s.ds), b = Math.min(n, s.dc === Infinity ? n : a + s.dc); s.i0 = a; s.ic = Math.max(0, b - a); nv += g.attributes.position.count; ni += s.ic; }\n"
 "  const pos = new Float32Array(nv * 3), nor = nrm ? new Float32Array(nv * 3) : null, sid = new Float32Array(nv), idx = nv > 65535 ? new Uint32Array(ni) : new Uint16Array(ni), base = new Float32Array(64); let vo = 0, io = 0;\n"
 "  sh.forEach((s, si) => { const g = s.g, P = g.attributes.position, N = nrm ? g.attributes.normal : null, I = g.index; for (let i = 0; i < P.count; i++) { const k = (vo + i) * 3; pos[k] = P.getX(i); pos[k + 1] = P.getY(i); pos[k + 2] = P.getZ(i); if (N) { nor[k] = N.getX(i); nor[k + 1] = N.getY(i); nor[k + 2] = N.getZ(i); } sid[vo + i] = si; }\n"
 "    s.off = io; for (let j = 0; j < s.ic; j++) idx[io + j] = (I ? I.getX(s.i0 + j) : s.i0 + j) + vo; io += s.ic; vo += P.count;\n"
 "    s.mem.sort((x, y) => y.instanceMatrix.count - x.instanceMatrix.count || x.id - y.id); /* (the biggest group first: a count change moves only the small ones after it) */ s.base = cap; base[si] = cap; s.n = 0;\n"
 "    s.E = s.mem.map(o => { o.updateMatrix(); const e = o.matrix.elements, c = o.material.color; o.__tb = true; cap += o.instanceMatrix.count; return { o, n: -1, off: -1, va: -1, vc: -1, cr: c.r, cg: c.g, cb: c.b, tx: e[12], ty: e[13], tz: e[14] }; }); });\n"
 "  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); if (nor) geo.setAttribute('normal', new THREE.BufferAttribute(nor, 3)); geo.setAttribute('tbShape', new THREE.BufferAttribute(sid, 1)); geo.setIndex(new THREE.BufferAttribute(idx, 1)); geo.boundingSphere = new THREE.Sphere(new THREE.Vector3(), Infinity);\n"
 "  const rows = Math.max(1, Math.ceil(cap / 64)), D = new Float32Array(rows * 1024), tex = new THREE.DataTexture(D, 256, rows, THREE.RGBAFormat, THREE.FloatType); tex.minFilter = tex.magFilter = THREE.NearestFilter; tex.generateMipmaps = false; tex.flipY = false; tex.needsUpdate = true;\n"
 "  const mat = m0.clone(); mat.color.setRGB(1, 1, 1); mat.onBeforeCompile = tbObc; mat.customProgramCacheKey = tbCK; mat.tbObcBase = m0.onBeforeCompile; mat.tbBaseKey = m0.customProgramCacheKey(); mat.tbTex = tex; mat.tbBase = base; /* (the look's own shader edit first, INK_MIN's on the ink hulls; one program per look) */ /* (tbTex on the material: the hole's dispose finds and frees it) */\n"
 "  const bm = new THREE.InstancedMesh(geo, mat, 1); bm.frustumCulled = false; bm.renderOrder = o0.renderOrder; bm.layers.mask = o0.layers.mask; bm.castShadow = o0.castShadow; bm.receiveShadow = o0.receiveShadow; bm.visible = false; bm.userData.treeBatch = true;\n"
 "  const n = sh.length, L = { c: new Int32Array(n), o: new Int32Array(n), n: new Int32Array(n), k: 0, tri: 0, rep: ni / 3, drawn: false }; bm.tbL = L; bm.onBeforeRender = tbBefore; bm.onAfterRender = tbAfter; o0.parent.add(bm);\n"
 "  return { bm, sh, D, tex, rows, be: idx.BYTES_PER_ELEMENT, R: [] }; }\n"
 "function tbBefore() { TBQ.cur = this.tbL; this.tbL.drawn = false; } /* TREE_BATCH: three's next drawElementsInstanced is this batch's */\n"
 "function tbAfter() { const L = this.tbL; TBQ.cur = null; if (L.drawn) renderer.info.render.triangles += L.tri - L.rep; } /* (three counted the whole merged mesh once: the real count) */\n"
 "function tbHook() { /* TREE_BATCH: the context's drawElementsInstanced, once: a batch's call becomes its multi-draw (or its loop); every other call as before */\n"
 "  if (TBQ.gl) return; const gl = TBQ.gl = renderer.getContext(), o = TBQ.o = gl.drawElementsInstanced; TBQ.md = gl.getExtension('WEBGL_multi_draw');\n"
 "  gl.drawElementsInstanced = function (m, c, t, off, n) { const L = TBQ.cur; if (L === null) return o.call(this, m, c, t, off, n); TBQ.cur = null; L.drawn = true; if (!L.k) return; if (TBQ.md && TREE_BATCH.multi) TBQ.md.multiDrawElementsInstancedWEBGL(m, L.c, 0, t, L.o, 0, L.n, 0, L.k); else for (let i = 0; i < L.k; i++) o.call(this, m, L.c[i], t, L.o[i], L.n[i]); }; }\n"
 "function tbDrop(S) { for (const B of S) { const M = B.bm; if (M.parent) M.parent.remove(M); M.geometry.dispose(); M.material.dispose(); B.tex.dispose(); M.dispose(); for (const s of B.sh) for (const e of s.E) { e.o.__tb = false; for (const t of [e.o.instanceMatrix, e.o.instanceColor]) if (t) { t.updateRange.count = -1; t.needsUpdate = true; } } } } /* TREE_BATCH: batches given up (the hole's groups changed): the groups draw themselves again, sent whole */\n"
 "function tbPrep(L) { if (!L) return; if (L.tb && L.tbN === L.length) return; if (L.tb) tbDrop(L.tb); L.tb = tbBuild(L); L.tbN = L.length; L.mgN = -1; } /* TREE_BATCH: the hole's batches (built with the hole; again if it gets more groups; SWING_DRAWS.merge's sets made again after) */\n"
 "function tbPass() { const L = CULL; if (!L || !L.length) return; if (!L.tb || L.tbN !== L.length) tbPrep(L); for (let i = 0; i < L.tb.length; i++) tbSet(L.tb[i]); } /* TREE_BATCH: after updateCull's full pass */\n"
 "function tbSet(B) { /* TREE_BATCH: each group's drawn instances into its mesh's stretch of the texture (only what changed, as SWING_DRAWS.merge), the changed slots sent, the sub-draw list */\n"
 "  const D = B.D, R = B.R, L = B.bm.tbL; R.length = 0; let k = 0, tri = 0;\n"
 "  for (let si = 0; si < B.sh.length; si++) { const s = B.sh[si]; let off = 0;\n"
 "    for (const e of s.E) { const o = e.o, a = o.instanceMatrix, c = o.instanceColor, n = o.visible ? o.count : 0; let s0 = 0, s1 = 0;\n"
 "      if (e.n < 0 || off !== e.off) s1 = n; /* new or moved along: all of it */\n"
 "      else { s0 = n; if (a.version !== e.va || (c && c.version !== e.vc)) for (const t of c ? [a, c] : [a]) { const u = t.updateRange, w = t.itemSize; if (u.count === -1) { s0 = 0; s1 = n; break; } s0 = Math.min(s0, Math.floor(u.offset / w)); s1 = Math.max(s1, Math.ceil((u.offset + u.count) / w)); } if (n > e.n) { s0 = Math.min(s0, e.n); s1 = n; } s1 = Math.min(s1, n); } /* in place: only the slots updateCull rewrote and any it grew by */\n"
 "      if (s1 > s0) { const A = a.array, C = c ? c.array : null, d0 = s.base + off; for (let i = s0; i < s1; i++) { const d = (d0 + i) * 16, j = i * 16; for (let q = 0; q < 16; q++) D[d + q] = A[j + q]; D[d + 12] += e.tx; D[d + 13] += e.ty; D[d + 14] += e.tz; if (C) { D[d + 3] = e.cr * C[i * 3]; D[d + 7] = e.cg * C[i * 3 + 1]; D[d + 11] = e.cb * C[i * 3 + 2]; } else { D[d + 3] = e.cr; D[d + 7] = e.cg; D[d + 11] = e.cb; } }\n"
 "        const lo = d0 + s0, hi = d0 + s1 - 1; if (R.length && lo - R[R.length - 1] <= 16) R[R.length - 1] = hi; else R.push(lo, hi); }\n"
 "      a.updateRange.count = -1; if (c) c.updateRange.count = -1; e.va = a.version; e.vc = c ? c.version : -1; e.n = n; e.off = off; off += n; o.visible = false; } /* (its stretch taken, as three's upload would) */\n"
 "    s.n = off; if (off) { L.c[k] = s.ic; L.o[k] = s.off * B.be; L.n[k] = off; k++; tri += off * s.ic / 3; } }\n"
 "  L.k = k; L.tri = tri; B.bm.visible = k > 0; if (R.length) tbUp(B); }\n"
 "function tbUp(B) { /* TREE_BATCH: the changed slots to the GPU, as rectangles of the texture (a part row, whole rows, a part row); before the texture's first upload, nothing (that upload sends it all) */\n"
 "  const t = B.tex, P = renderer.properties.get(t); if (!P.__webglTexture || P.__version !== t.version) return; const gl = TBQ.gl, R = B.R, D = B.D; renderer.state.bindTexture(gl.TEXTURE_2D, P.__webglTexture); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); gl.pixelStorei(gl.UNPACK_ALIGNMENT, 4);\n"
 "  for (let r = 0; r < R.length; r += 2) { let s = R[r]; const hi = R[r + 1]; while (s <= hi) { const row = s >> 6, c0 = s & 63; if (!c0 && hi - s + 1 >= 64) { const nr = (hi - s + 1) >> 6; gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, row, 256, nr, gl.RGBA, gl.FLOAT, D, s * 16); TBQ.up += nr * 4096; s += nr * 64; } else { const e = Math.min(hi, (row << 6) + 63); gl.texSubImage2D(gl.TEXTURE_2D, 0, c0 * 4, row, (e - s + 1) * 4, 1, gl.RGBA, gl.FLOAT, D, s * 16); TBQ.up += (e - s + 1) * 64; s = e + 1; } TBQ.upN++; } } }\n"
 + A1)

# 2. the pass, after updateCull's (before SWING_DRAWS.merge's, which then leaves the batched groups alone)
A2 = "  if (SWING_DRAWS && SWING_DRAWS.merge) mgPass(); /* SWING_DRAWS.merge: look-alike groups drawn as one */\n"
edit(COURSE, A2, "  if (TREE_BATCH) tbPass(); /* TREE_BATCH: one look, many meshes: one draw */\n" + A2)
A3 = "if (!o.isInstancedMesh || !m || Array.isArray(m) || m.transparent || m.isShaderMaterial ||"
edit(COURSE, A3, "if (!o.isInstancedMesh || o.__tb || o.userData.treeBatch || !m || Array.isArray(m) || m.transparent || m.isShaderMaterial ||")

# 3. built with the hole, before its trip to the GPU (gm-loop.js steps())
A4 = "    if (fresh) { HD.gpu = true; /* (BUILD_BUSY_GPU) */"
edit(LOOP, A4, "    if (TREE_BATCH) { yield; tbPrep(HS.cull); } /* TREE_BATCH: the hole's batches, so the warm-up draw sets them up */\n" + A4)

# 4. the build label
h = PAGE.read_text(); PAGE.write_text(re.sub(r"BUILD = 'v[0-9.]+'", "BUILD = 'v0.19'", h))
