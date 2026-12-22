"""FINE_CULL (perf, 22 Dec; goes on top of FINE_FAR): the green's fine mesh was always drawn whole; close up, most of it is off screen. Its triangles (the same ones) are now stored in strips 8 cells wide, and each draw
lists only the 8 x 8-cell blocks that can be in that camera's view, as one multi-draw (GROUND_BATCH's own path). No picture change, no extra data. Rollback: FINE_CULL = false."""
import sys
P = 'src/js/gm-course.js'; s = open(P, encoding='utf-8').read()
if 'FINE_CULL' in s: sys.exit('already in')
if 'FINE_FAR' not in s: sys.exit('fine_far.py goes first')
def sub(a, b):
    global s; assert s.count(a) == 1, (s.count(a), a[:90]); s = s.replace(a, b)
sub("function* cdFineMeshG(cm) {", """const FINE_CULL = true; /* FINE_CULL: the green's fine mesh draws only the blocks that can be on screen (same triangles, same picture). false = always whole, as v1.98 */
function fineCullL(geo, H, nx, ny, s) { /* FINE_CULL: the grid's index in strips of Q columns (each its rows top to bottom), and each Q x Q block's box in the mesh's own frame; the draw list GROUND_BATCH's drawElements reads (c counts, o byte offsets, k draws) */
  const Q = 8, I = geo.index.array, n = nx * ny * 6, X = new I.constructor(n), bx = Math.ceil(nx / Q), by = Math.ceil(ny / Q), B = new Float32Array(bx * by * 2), at = new Int32Array(bx), n1 = nx + 1; let w = 0;
  for (let i = 0; i < bx; i++) { at[i] = w; const a = i * Q, b = Math.min(nx, a + Q); for (let t = 0; t < ny; t++) { const r = (t * nx + a) * 6, e = (t * nx + b) * 6; for (let q = r; q < e; q++) X[w++] = I[q]; } }
  for (let j = 0; j < by; j++) for (let i = 0; i < bx; i++) { let lo = Infinity, hi = -Infinity; for (let t = j * Q, te = Math.min(ny, t + Q); t <= te; t++) for (let c = i * Q, ce = Math.min(nx, c + Q); c <= ce; c++) { const h = H[t * n1 + c]; if (h < lo) lo = h; if (h > hi) hi = h; } B[(j * bx + i) * 2] = lo - .05; B[(j * bx + i) * 2 + 1] = hi + .05; }
  I.set(X); return { Q, nx, ny, s, bx, by, B, at, all: n, sz: I.BYTES_PER_ELEMENT, M: new THREE.Matrix4(), c: new Int32Array(bx), o: new Int32Array(bx), k: 0, idx: 0, drawn: false, F: null }; }
function fineBefore(r, sc, cam) { /* FINE_CULL: (the mesh's onBeforeRender) near the green, on its full list: this camera's blocks, each strip from its first to its last; anything else (FINE_FAR's list, a warm-up) is drawn as it is */
  const L = this.gbL, F = L.F; L.drawn = false; if (!F || !F.near || F.far && F.far.on === 1 || this.geometry.drawRange.count < L.all) return;
  const m = L.M.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse).multiply(this.matrixWorld).elements, Q = L.Q, s = L.s, x0 = -L.nx * s / 2, y0 = L.ny * s / 2; let k = 0, idx = 0;
  for (let i = 0; i < L.bx; i++) { const xa = x0 + i * Q * s, wd = Math.min(Q, L.nx - i * Q), xb = xa + wd * s; let a = -1, b = -1;
    for (let j = 0; j < L.by; j++) { const ya = y0 - j * Q * s, yb = y0 - Math.min(L.ny, j * Q + Q) * s, q = (j * L.bx + i) * 2; let out = 31;
      for (let v = 0; v < 8 && out; v++) { const x = v & 1 ? xb : xa, y = v & 2 ? yb : ya, z = L.B[q + (v >> 2)], W = m[3] * x + m[7] * y + m[11] * z + m[15], cx = m[0] * x + m[4] * y + m[8] * z + m[12], cy = m[1] * x + m[5] * y + m[9] * z + m[13], cz = m[2] * x + m[6] * y + m[10] * z + m[14]; out &= (cx < -W ? 1 : 0) | (cx > W ? 2 : 0) | (cy < -W ? 4 : 0) | (cy > W ? 8 : 0) | (cz < -W ? 16 : 0); }
      if (!out) { if (a < 0) a = j; b = j; } }
    if (a >= 0) { const f = a * Q, e = Math.min(L.ny, b * Q + Q), n = (e - f) * wd * 6; L.c[k] = n; L.o[k++] = (L.at[i] + f * wd * 6) * L.sz; idx += n; } }
  L.k = k; L.idx = idx; GBQ.cur = L; } /* (three's next drawElements is this mesh's: gbHook; gbAfter puts the triangle count right) */
function* cdFineMeshG(cm) {""")
sub("  geo.setAttribute('hc', new THREE.BufferAttribute(HC, 1)); if (fgLight()) geo.setAttribute('gsh'", "  const cull = FINE_CULL && GROUND_BATCH ? fineCullL(geo, HC, nx, ny, s) : null; yield; /* FINE_CULL */\n  geo.setAttribute('hc', new THREE.BufferAttribute(HC, 1)); if (fgLight()) geo.setAttribute('gsh'")
sub("m.userData.cdFine = true; m.visible = false; HS.add(m);", "m.userData.cdFine = true; m.visible = false; HS.add(m); if (cull) { m.gbL = cull; m.onBeforeRender = fineBefore; m.onAfterRender = gbAfter; } /* FINE_CULL */")
a = "(g.u1 - g.u0) / 2, (g.v1 - g.v0) / 2], near: false }; }"; sub(a, a[:-2] + " if (cull) cull.F = HS.ud.cdFine; }")
open(P, 'w', encoding='utf-8').write(s); print('FINE_CULL in')

import re  # (the label, for the ship)
q = 'src/index.html'; t = open(q, encoding='utf-8').read(); u = re.sub(r"BUILD = 'v[0-9.]+'", "BUILD = 'v2.00'", t, count=1)
if u != t: open(q, 'w', encoding='utf-8').write(u)
