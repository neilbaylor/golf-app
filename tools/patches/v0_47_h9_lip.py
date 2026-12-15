# v0.47 H9_LIP (Neil 15 Dec, Hunt 9: the last brown, a thin line across the ravine's near lip in front of the tee):
# it is the hole's pine-straw ground (its PINE outline, lie 'pine') where the top of the ravine is still nearly flat,
# 0.2-0.4 yd below the playable ground beside it: above H9_SLOPE's band (from .5 yd down), so v0.44 / v0.46 left it
# straw. With H9_LIP that straw, wherever it is within r yd of the ravine's sides (H9_SLOPE's depth: the lip all round
# the ravine, never straw further off, e.g. under the trees left of the tee), is painted rough green and plays as
# rough, as H9_SLOPE does. Nothing else changes (tees, fairway, the hazard line). H9_LIP = null: as v0.46.
import re, pathlib
R = pathlib.Path(__file__).resolve().parents[2]
def edit(p, a, b):
    f = R / p; s = f.read_text()
    if b in s: return
    assert s.count(a) == 1, (p, a[:70], s.count(a)); f.write_text(s.replace(a, b))
HO, CO = 'src/js/gm-holes.js', 'src/js/gm-course.js'
edit(HO, "const H9_HAZ = { d: 4 };",
 "const H9_LIP = { r: [2, 4] }; /* v0.47 (Neil 15 Dec, Hunt 9: the thin brown line across the ravine's near lip in front of the tee): pine straw on the nearly flat top of the ravine (above H9_SLOPE.top) within r yd of its sides plays and paints as rough, as H9_SLOPE's band does. null = as v0.46 */\n"
 "const h9Lip = (A, u, v) => { const at = A.rav; if (!H9_LIP || !H9_SLOPE || !at || !at.ref || v < 3 || v >= H9_BUSH.v1 + 3) return false; const r0 = at.ref(v), z = at(u, v); if (z >= r0 || r0 - z >= H9_SLOPE.top || !A.pine.some(q => inPB(u, v, q))) return false; for (const d of H9_LIP.r) for (let k = 0; k < 8; k++) { const x = u + Math.cos(k * .785398) * d, y = v + Math.sin(k * .785398) * d; if (at.ref(y) - at(x, y) >= H9_SLOPE.top) return true; } return false; }; /* H9_LIP: straw on the ravine's lip (below the playable ground, above H9_SLOPE's band, within r yd of it) */\n"
 "const H9_HAZ = { d: 4 };")
edit(HO, "  if (A.pine.some(q => inPB(u, v, q))) return 'pine';",
 "  if (H9_LIP && A.rav && A.haz && h9Lip(A, u, v)) return 'rough'; /* H9_LIP (v0.47): the straw on the ravine's lip plays as rough */\n"
 "  if (A.pine.some(q => inPB(u, v, q))) return 'pine';")
edit(CO, "if (h9p < 0) { if (z <= zl || !h9Slope(AUGD, u, v) || AUGD.fwy.some(q => inPB(u, v, q))) continue;",
 "if (h9p < 0) { if (z <= zl || !(h9Slope(AUGD, u, v) || h9Lip(AUGD, u, v)) || AUGD.fwy.some(q => inPB(u, v, q))) continue; /* (H9_LIP: and the straw on the lip) */")
f = R / 'src/index.html'; s = f.read_text(); s2 = re.sub(r"BUILD = 'v[0-9.]+'", "BUILD = 'v0.47'", s, count=1)
if s2 != s: f.write_text(s2)
