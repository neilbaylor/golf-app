"""play_tt_occ (perf agent 'play', 13 Dec; general gameplay smoothness): the aim line's canopy check (which samples of the
tracer a crown hides from the camera, for its no-depth overlay copy) runs on every frame the camera moves with the line up
(the glide to the next shot after the card, into and out of the aim view, the tee settling). It sat inside updateTracer, a
big function V8 mostly runs unoptimised (it returns early on most frames), so its loops over every tree near the line x 65
samples boxed each intermediate number. Measured on v992 (Peach 10, Coniferous 1, Osler 4; mean per moving-camera call):
garbage 379 -> 16 KB on the card, 220 -> 71 KB into the aim view, 552 -> 318 KB as the tee settles, 36 -> 6 KB in the glide;
time 1.35 -> 0.77 ms (tee settle) and 0.33 -> 0.23 ms (card) on a desktop CPU. TT_OCC_FN: the same check in its own small function (ttOcc), which V8 optimises on its own, with the
canopy spheres in a reused Float64Array instead of a JS array regrown from empty every call. The same spheres, the same
arithmetic in the same order, the same TT.occ marks. false = as v992."""
import pathlib
R = pathlib.Path(__file__).resolve().parents[2]
SH = R / 'src/js/gm-shot.js'
def edit(f, a, b):
    s = f.read_text()
    if b in s: return
    assert s.count(a) == 1, (f.name, a[:80], s.count(a))
    f.write_text(s.replace(a, b))
edit(SH, "const TT_FLAT = true;\nconst TTF = [];\n",
 "const TT_FLAT = true;\nconst TTF = [];\n"
 "const TT_OCC_FN = true; /* play_tt_occ (perf agent, 13 Dec): updateTracer's canopy check (TT_FLAT's branch: which samples a crown hides from the camera) in its own small function, which V8 optimises on its own (inside updateTracer it ran unoptimised: up to ~380 KB of boxed-number garbage per moving-camera frame on Peach, Coniferous and Osler), and its spheres in a reused Float64Array (TTB) rather than TTF regrown from empty each call. The same spheres, arithmetic and order: the same TT.occ marks. false = as v992 */\n"
 "const TTB = { a: new Float64Array(1024) }; /* TT_OCC_FN: the canopy spheres (x, y, z, r), reused */\n"
 "function ttOcc() { /* TT_OCC_FN: TT_FLAT's canopy check, unchanged in what it computes (camera position read once into locals: the same numbers) */\n"
 "  const c = camera.position, cx = c.x, cy = c.y, cz = c.z; let x0 = cx, x1 = cx, z0 = cz, z1 = cz; for (let s = 0; s < trPts.length; s++) { const q = trPts[s]; x0 = Math.min(x0, q.x); x1 = Math.max(x1, q.x); z0 = Math.min(z0, q.z); z1 = Math.max(z1, q.z); }\n"
 "  let S = TTB.a, n = 0;\n"
 "  for (let i = 0; i < TREES.length; i++) { const t = TREES[i]; if (t.u < x0 - 9 || t.u > x1 + 9 || -t.v < z0 - 9 || -t.v > z1 + 9) continue; const gy = t.gy ?? (t.gy = groundHeight(t.u, t.v));\n"
 "    const nb = t.blobs ? t.blobs.length : t.pine ? 1 : 0; if (n + nb * 4 > S.length) { const N = new Float64Array(Math.max(S.length * 2, n + nb * 4)); N.set(S.subarray(0, n)); S = TTB.a = N; } /* (room for this tree's spheres) */\n"
 "    if (t.blobs) { const B = t.blobs; for (let j = 0; j < B.length; j++) { const b = B[j]; S[n] = t.u + b[0]; S[n + 1] = gy + b[1]; S[n + 2] = -(t.v + b[2]); S[n + 3] = b[3]; n += 4; } } else if (t.pine) { S[n] = t.u; S[n + 1] = gy + t.h * .45; S[n + 2] = -t.v; S[n + 3] = t.r * .6; n += 4; } }\n"
 "  if (!n) return; const O = TT.occ; for (let s = 0; s <= TR.segs; s++) { const q = trPts[s], dx = q.x - cx, dy = q.y - cy, dz = q.z - cz, L2 = dx * dx + dy * dy + dz * dz;\n"
 "    for (let m = 0; m < n; m += 4) { const sx = S[m], sy = S[m + 1], sz = S[m + 2], r = S[m + 3], k = ((sx - cx) * dx + (sy - cy) * dy + (sz - cz) * dz) / L2; if (k <= 0 || k >= 1) continue;\n"
 "      const ex = cx + dx * k - sx, ey = cy + dy * k - sy, ez = cz + dz * k - sz; if (ex * ex + ey * ey + ez * ez < r * r) { O[s] = 1; break; } } } }\n")
edit(SH, "    TT.occ.fill(0); if (!TT.red) { const c = camera.position; let x0 = c.x,",
 "    TT.occ.fill(0); if (TT_OCC_FN && TT_FLAT && !TT.red) ttOcc(); /* TT_OCC_FN */ else if (!TT.red) { const c = camera.position; let x0 = c.x,")

import re as _re
_H = R / "src/index.html"; _t = _H.read_text(); _H.write_text(_re.sub(r"BUILD = 'v9\d\d'", "BUILD = 'v994'", _t))
