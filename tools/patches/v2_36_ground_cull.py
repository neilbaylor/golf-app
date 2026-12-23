#!/usr/bin/env python3
"""GROUND_CULL (Neil 23 Dec 13:05, 'Yes. All the heavy holes from all courses'): the ground is 100-125k triangles on every hole, drawn a whole tile at a time though a phone's tall narrow view shows only part of each. Each tile's triangles
now go in strips of 8 columns with a box round each 8 x 8 block (as FINE_CULL on the greens), and a strip is drawn from its first to its last block in view, all in the same one multi-draw. The same picture: only blocks wholly outside the view are left out.
Needs WEBGL_multi_draw; without it the tiles are drawn whole, as before. LOD_FADE's and FLY_LOD's budgets still count the skipped ground, so they decide as before. false = as v2.35. Idempotent."""
import os, re
R = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
def edit(f, a, b):
    p = os.path.join(R, f); s = open(p, encoding='utf-8').read()
    if b in s: return
    assert s.count(a) == 1, (f, s.count(a), a[:90]); open(p, 'w', encoding='utf-8').write(s.replace(a, b))
C, G = 'src/js/gm-course.js', 'src/js/gm-loop.js'
edit(C, "o: null, fr: null, ps: null, v: null, live: new Set(), pass: 0 };", "o: null, fr: null, ps: null, v: null, live: new Set(), pass: 0, sk: 0 /* GROUND_CULL: triangles left out this frame */ };")
edit(C, "function gbMat(src) {", """const GROUND_CULL = true; /* GROUND_CULL (Neil 23 Dec): the ground's 8 x 8 blocks outside the view aren't drawn (the same picture). false = whole tiles, as v2.35 */
function gbBlocks(u, X) { /* GROUND_CULL: one tile's triangles in the batch in strips of Q columns (each its rows top to bottom), and each block's lowest and highest ground (its own heights and its twin's, which it eases between) */
  const g = u.m.geometry, A = g.attributes, P0 = g.parameters, nx = P0 && P0.widthSegments, ny = P0 && P0.heightSegments, Q = 8; if (!nx || !ny || u.ic !== nx * ny * 6) return; const n1 = nx + 1, P = A.position.array, H = A.hc ? A.hc.array : null, bx = Math.ceil(nx / Q), by = Math.ceil(ny / Q), B = new Float32Array(bx * by * 2), at = new Int32Array(bx), I = X.slice(u.i0, u.i0 + u.ic); let w = u.i0;
  for (let i = 0; i < bx; i++) { at[i] = w; const a = i * Q, b = Math.min(nx, a + Q); for (let t = 0; t < ny; t++) { const r = (t * nx + a) * 6, e = (t * nx + b) * 6; for (let q = r; q < e; q++) X[w++] = I[q]; } }
  for (let j = 0; j < by; j++) for (let i = 0; i < bx; i++) { let lo = Infinity, hi = -Infinity; for (let t = j * Q, te = Math.min(ny, t + Q); t <= te; t++) for (let c = i * Q, ce = Math.min(nx, c + Q); c <= ce; c++) { const k = t * n1 + c, h = P[k * 3 + 2]; if (h < lo) lo = h; if (h > hi) hi = h; if (H) { const y = H[k]; if (y < lo) lo = y; if (y > hi) hi = y; } } B[(j * bx + i) * 2] = lo - .1; B[(j * bx + i) * 2 + 1] = hi + .1; }
  u.bl = { Q, nx, ny, bx, by, B, at, sx: P0.width / nx, sy: P0.height / ny, x0: u.m.position.x - P0.width / 2, z0: u.m.position.z - P0.height / 2 }; }
function gbStrips(u, F, L, k) { /* GROUND_CULL: a tile in view: its strips, each from its first to its last block in the frustum, onto the draw list; how many ranges it has now */
  const b = u.bl, Q = b.Q, PL = F.planes, B = b.B; let sum = 0;
  for (let i = 0; i < b.bx; i++) { const xa = b.x0 + i * Q * b.sx, wd = Math.min(Q, b.nx - i * Q), xb = xa + wd * b.sx; let a = -1, z = -1;
    for (let j = 0; j < b.by; j++) { const za = b.z0 + j * Q * b.sy, zb = b.z0 + Math.min(b.ny, j * Q + Q) * b.sy, q = (j * b.bx + i) * 2, lo = B[q], hi = B[q + 1]; let inn = true;
      for (let p = 0; p < 6; p++) { const n = PL[p].normal; if (n.x * (n.x > 0 ? xb : xa) + n.y * (n.y > 0 ? hi : lo) + n.z * (n.z > 0 ? zb : za) + PL[p].constant < 0) { inn = false; break; } }
      if (inn) { if (a < 0) a = j; z = j; } }
    if (a >= 0) { const f = a * Q, n = (Math.min(b.ny, z * Q + Q) - f) * wd * 6; L.c[k] = n; L.o[k++] = (b.at[i] + f * wd * 6) * 2; sum += n; } }
  L.idx += sum; L.sk += u.ic - sum; return k; }
function gbMat(src) {""")
edit(C, "gbIdx(u, X, IX); u.m.layers.mask = 0;", "gbIdx(u, X, IX); if (GROUND_CULL && GBQ.md && GROUND_BATCH.multi) { gbBlocks(u, X); yield; } /* GROUND_CULL */ u.m.layers.mask = 0;")
edit(C, "    bm.gbL = { U: b.U, n, c: new Int32Array(n), o: new Int32Array(n), z: new Float64Array(n), k: 0, idx: 0, all: b.ni,", "    let nR = 0; for (const u of b.U) nR += u.bl ? u.bl.bx : 1; /* GROUND_CULL: the most ranges it can have */ bm.gbL = { U: b.U, n, ui: new Int32Array(n), cut: b.U.every(u => u.bl), sk: 0, c: new Int32Array(nR), o: new Int32Array(nR), z: new Float64Array(n), k: 0, idx: 0, all: b.ni,")
edit(C, "  for (let i = 0; i < nU; i++) { const u = L.U[i], m = u.m; let z = 0; if (!warm)", """  L.sk = 0; if (L.cut && !warm) { /* GROUND_CULL: the tiles near to far, then each one's strips */ let t = 0; const UI = L.ui; for (let i = 0; i < L.n; i++) { const m = L.U[i].m; if (!m.visible || !F.intersectsObject(m)) continue; const z = V.setFromMatrixPosition(m.matrixWorld).applyMatrix4(PS).z; let j = t++; while (j > 0 && L.z[j - 1] > z) { L.z[j] = L.z[j - 1]; UI[j] = UI[j - 1]; j--; } L.z[j] = z; UI[j] = i; }
    L.idx = 0; for (let i = 0; i < t; i++) k = gbStrips(L.U[UI[i]], F, L, k); L.k = k; L.pass = GBQ.pass; L.cam = cam; return warm; }
  for (let i = 0; i < nU; i++) { const u = L.U[i], m = u.m; let z = 0; if (!warm)""")
edit(C, "if (L.drawn) renderer.info.render.triangles += (L.idx - L.all) / 3; }", "if (L.drawn) { renderer.info.render.triangles += (L.idx - L.all) / 3; GBQ.sk += L.sk / 3; } }")
edit(G, "renderer.info.reset(); applyPendingPR();", "renderer.info.reset(); GBQ.sk = 0; /* GROUND_CULL */ applyPendingPR();")
edit(G, "lodTick(renderer.info.render.triangles);", "lodTick(renderer.info.render.triangles + GBQ.sk); /* (GROUND_CULL: the budgets as before) */")
p = os.path.join(R, 'src/index.html'); t = open(p, encoding='utf-8').read(); u = re.sub(r"BUILD = 'v[0-9.]+'", "BUILD = 'v2.36'", t, count=1)
if u != t: open(p, 'w', encoding='utf-8').write(u)
print('GROUND_CULL applied')
