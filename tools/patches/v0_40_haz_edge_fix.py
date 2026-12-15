# v0.40 HAZ_EDGE back on, fixed (Neil 15 Dec: v0.37 painted Hunt 1's tee and fairway as sand and water on his iPhone;
# v0.38 turned HAZ_EDGE off). The cause: the lidar's lip line on Hunt 1 doubles back on itself just behind the tee
# (v -61 to -55: the line runs up the hole, turns back ~4 yd, then on again: a little loop in the cliff top). There the
# lip's normals point inland, not at the lake. With the lip as it was (offset 0) that loop paints only a sliver, but
# HAZ_EDGE pushed every lip point ~3.3 yd along its normal, so the loop's points went inland and crossed: the bluff's
# painted bands (face, beach, the lake 90 yd out) are drawn along those normals, so at the fold they swept back over the
# tee and the fairway in front of it: pale sand round the tee boxes and a blue band across the hole. (The lie was not
# affected: past() takes the nearest segment.) Hunt 2 and 5's lips don't fold.
# The fix, inside hzEdgeBluff only: (1) the lip is made one-way first: a point that doesn't move on along the lip's
# chord (by .5 yd) is dropped, before and after the shift, with its face and beach widths; (2) the result is checked:
# every segment of the new line runs forward along the chord, and every spot 2.5 yd inland of the lidar lip is still
# inland of the new line; if either fails the hole keeps the lidar lip (as v0.36), never a broken one.
# Stakes (Neil: "A few red stakes is fine but that's way too many"): every HAZ_EDGE.stakes yd, 45 (was 14).
import re, pathlib
R = pathlib.Path(__file__).resolve().parents[2]
def edit(p, a, b):
    f = R / p; s = f.read_text()
    if b in s: return
    assert s.count(a) == 1, (p, a[:70], s.count(a)); f.write_text(s.replace(a, b))
HO, SC = 'src/js/gm-holes.js', 'src/js/gm-scenery.js'
edit(HO, "const HAZ_EDGE = null; /* v0.38 hotfix (Neil 15 Dec: Hunt 1 tee painted as sand and water under v0.37) - was { deg: 30, max: 4, stakes: 14 } */",
 "const HAZ_EDGE = { deg: 30, max: 4, stakes: 45 }; /* v0.40: on again, fixed (hzLipMono / hzEdgeOk: Hunt 1's lidar lip doubles back behind the tee, and the shifted fold painted the tee as beach and lake); stakes 45 yd apart (Neil: \"a few red stakes is fine but that's way too many\"; was 14). (v0.38 hotfix had it null) */")
edit(HO, "function hzEdgeBluff(B, hAt, H) { /* HAZ_EDGE: mkBluff with its lip moved out onto the break of the face; .edge: how far, per lip point (yd) */",
 "function hzLipMono(B) { /* HAZ_EDGE (v0.40): the lip made one-way: a point that doesn't move on along the line's chord by .5 yd is dropped (and its face / beach widths with it). The lidar lip can double back (Hunt 1, behind the tee) */\n"
 "  const P = B.lip, n = P ? P.length : 0; if (n < 3) return B; const cu = P[n - 1][0] - P[0][0], cv = P[n - 1][1] - P[0][1], cl = Math.hypot(cu, cv) || 1, keep = []; let last = -1e9;\n"
 "  for (let i = 0; i < n; i++) { const x = (P[i][0] * cu + P[i][1] * cv) / cl; if (x > last + .5) { keep.push(i); last = x; } } if (keep.length === n) return B;\n"
 "  const f = w => Array.isArray(w) && w.length === n ? keep.map(i => w[i]) : w; return { ...B, lip: keep.map(i => P[i]), tw: f(B.tw), sw: f(B.sw) }; }\n"
 "function hzEdgeOk(M, M0) { /* HAZ_EDGE (v0.40): the moved line is sound: every segment runs forward along the chord, and every spot 2.5 yd inland of the lidar lip is still inland of it */\n"
 "  const P = M.P, n = P.length; if (n < 2) return false; const cu = P[n - 1][0] - P[0][0], cv = P[n - 1][1] - P[0][1]; for (let i = 1; i < n; i++) if ((P[i][0] - P[i - 1][0]) * cu + (P[i][1] - P[i - 1][1]) * cv <= 0) return false;\n"
 "  for (let s = 0; s <= M0.L; s += 3) { const p = M0.at(s, -2.5); if (M0.past(p[0], p[1]) < -1 && M.past(p[0], p[1]) > 0) return false; } return true; }\n"
 "function hzEdgeBluff(B, hAt, H) { /* HAZ_EDGE: mkBluff with its lip moved out onto the break of the face; .edge: how far, per lip point (yd) */\n"
 "  const B0 = B; B = hzLipMono(B); /* (v0.40) */")
edit(HO, "  const M2 = mkBluff({ ...B, lip, tw: sh(B.tw), sw: sh(B.sw) }, hAt, H); M2.edge = m; return M2; }",
 "  const M2 = mkBluff(hzLipMono({ ...B, lip, tw: sh(B.tw), sw: sh(B.sw) }), hAt, H); M2.edge = m; /* (v0.40: one-way after the shift too) */\n"
 "  const M0 = mkBluff(B0, hAt, H); if (hzEdgeOk(M2, M0)) return M2; M0.edgeFail = true; return M0; } /* (v0.40: a line that fails the check: the lidar lip, as v0.36) */")
f = R / 'src/index.html'; s = f.read_text(); s2 = re.sub(r"BUILD = 'v[0-9.]+'", "BUILD = 'v0.40'", s, count=1)
if s2 != s: f.write_text(s2)
