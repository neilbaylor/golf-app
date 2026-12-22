"""FINE_FAR (perf, 22 Dec; Neil 21 Dec 23:37: lighter greens from a distance): the green's fine mesh gets a second, shorter list of triangles over the same points, drawn while the camera is far enough
that the difference is under px of a screen pixel. Flat parts take bigger triangles, bumpy ones keep the small ones; heights differ from today's triangles by about eps yd (measured: up to 1.6 x). Close up: today's mesh, untouched.
Played heights aren't touched. Rollback: FINE_FAR = null."""
import sys
P = 'src/js/gm-course.js'; s = open(P, encoding='utf-8').read()
if 'FINE_FAR' in s: sys.exit('already in')
def sub(a, b):
    global s; assert s.count(a) == 1, (s.count(a), a[:90]); s = s.replace(a, b)
sub("function* cdFineMeshG(cm) {", """const FINE_FAR = { eps: .003, px: .25, hy: .92 }; /* FINE_FAR (Neil 21 Dec, lighter greens from a distance): eps: how far (yd) the shorter triangle list may be from today's surface; px: it's drawn only while that is under px of a screen pixel. hy: back to the full mesh at hy x that distance (a camera resting at the edge can't flip it back and forth). null = always the full mesh, as v1.98 */
function* fineFarG(H, nx, ny, eps) { /* FINE_FAR: a right-triangle split of the same grid points (a split is shared by both its triangles, so no cracks), as few triangles as keep within eps; its index list */
  let S = 1; while (S < Math.max(nx, ny)) S *= 2; const G = S + 1, n1 = nx + 1, E = new Float32Array(G * G), NT = S * S * 2 - 2, NP = NT - S * S, C = new Uint16Array(NT * 4), one = new Uint32Array(nx * ny), out = [];
  for (let i = 0; i < NT; i++) { let id = i + 2, ax = 0, ay = 0, bx = 0, by = 0, cx = 0, cy = 0; if (id & 1) bx = by = cx = S; else ax = ay = cy = S;
    while ((id >>= 1) > 1) { const mx = (ax + bx) >> 1, my = (ay + by) >> 1; if (id & 1) { bx = ax; by = ay; ax = cx; ay = cy; } else { ax = bx; ay = by; bx = cx; by = cy; } cx = mx; cy = my; }
    C[i * 4] = ax; C[i * 4 + 1] = ay; C[i * 4 + 2] = bx; C[i * 4 + 3] = by; if ((i & 8191) === 8191) yield; }
  for (let i = NT - 1; i >= 0; i--) { const ax = C[i * 4], ay = C[i * 4 + 1], bx = C[i * 4 + 2], by = C[i * 4 + 3], mx = (ax + bx) >> 1, my = (ay + by) >> 1, cx = mx + my - ay, cy = my + ax - mx, k = my * G + mx;
    let e = ax <= nx && bx <= nx && cx <= nx && ay <= ny && by <= ny && cy <= ny ? Math.abs(H[my * n1 + mx] - (H[ay * n1 + ax] + H[by * n1 + bx]) / 2) : 1e9; /* (over the grid's edge: always split) */
    if (e < 1e9 && Math.abs(ax - bx) + Math.abs(ay - by) === 2 && (ax === bx || ay === by)) { const c = H[cy * n1 + cx]; e = Math.max(e, Math.abs(H[ay * n1 + ax] + c - H[cy * n1 + ax] - H[ay * n1 + cx]) / 2, Math.abs(H[by * n1 + bx] + c - H[cy * n1 + bx] - H[by * n1 + cx]) / 2); } /* (its two short sides cut a cell the other way: how far that is from today's cut) */
    if (i < NP) e = Math.max(e, E[((ay + cy) >> 1) * G + ((ax + cx) >> 1)], E[((by + cy) >> 1) * G + ((bx + cx) >> 1)]); if (e > E[k]) E[k] = e; if ((i & 8191) === 0) yield; }
  const go = (ax, ay, bx, by, cx, cy) => { const mx = (ax + bx) >> 1, my = (ay + by) >> 1; if (Math.abs(ax - cx) + Math.abs(ay - cy) > 1 && E[my * G + mx] > eps) { go(cx, cy, ax, ay, mx, my); go(bx, by, cx, cy, mx, my); } else if (ax <= nx && bx <= nx && cx <= nx && ay <= ny && by <= ny && cy <= ny) {
    if (Math.abs(ax - bx) === 1 && Math.abs(ay - by) === 1) { const x = Math.min(ax, bx), y = Math.min(ay, by), q = y * nx + x, r = one[q] - 1, p = y * n1 + x; if (r >= 0) { out[r] = p; out[r + 1] = p + n1; out[r + 2] = p + 1; out.push(p + n1, p + n1 + 1, p + 1); return; } one[q] = out.length + 1; } /* (a whole cell left: cut as today's mesh cuts it) */
    out.push(ay * n1 + ax, by * n1 + bx, cy * n1 + cx); } };
  go(0, 0, S, S, S, 0); yield; go(S, S, 0, 0, 0, S); yield; return out; }
function* cdFineMeshG(cm) {""")
sub("geo.setAttribute('hc', new THREE.BufferAttribute(HC, 1)); if (fgLight()) geo.setAttribute('gsh'", """let far = null; if (FINE_FAR && !fgLight()) { const I = geo.index.array, L = yield* fineFarG(HC, nx, ny, FINE_FAR.eps); if (L.length < I.length * .8) { const J = new I.constructor(I.length + L.length); J.set(I); J.set(L, I.length); geo.setIndex(new THREE.BufferAttribute(J, 1)); far = { n: I.length, m: L.length, on: -1 }; } } /* FINE_FAR: both lists in one index; which one is drawn: cdFineCull (hidden: the default range, for the warm-up draws) */
  geo.setAttribute('hc', new THREE.BufferAttribute(HC, 1)); if (fgLight()) geo.setAttribute('gsh'""")
sub("HS.ud.cdFine = { m, mat, cm,", "HS.ud.cdFine = { m, mat, cm, far,")
sub("  if (near && fgLight()) F.mat.uniforms.gshK.value", """  if (F.far) { const q = !near ? -1 : d > FINE_FAR.eps * camera.projectionMatrix.elements[5] * renderer.domElement.height * .5 / FINE_FAR.px * (F.far.on > 0 ? FINE_FAR.hy : 1) ? 1 : 0; if (q !== F.far.on) { F.far.on = q; const g = F.m.geometry; if (q < 0) g.setDrawRange(0, Infinity); else if (q) g.setDrawRange(F.far.n, F.far.m); else g.setDrawRange(0, F.far.n); } } /* FINE_FAR */
  if (near && fgLight()) F.mat.uniforms.gshK.value""")
open(P, 'w', encoding='utf-8').write(s); print('FINE_FAR in')

import re  # (the label, for the ship)
q = 'src/index.html'; t = open(q, encoding='utf-8').read(); u = re.sub(r"BUILD = 'v[0-9.]+'", "BUILD = 'v1.99'", t, count=1)
if u != t: open(q, 'w', encoding='utf-8').write(u)
