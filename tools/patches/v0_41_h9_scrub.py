# v0.41 H9_SCRUB (Neil 15 Dec, Hunt 9's ravine: "bushes start as hazard"; both options built for him to pick):
# Hunt 9's ravine hazard (H9_HAZARD) began where the lidar ground is 4 yd below the playable ground beside it
# (H9_HAZ.d), but the ravine's scrub is painted on the map from 1.9 yd below (gm-course's H9_RAVINE paint) and its 3D
# bushes grow from 1 yd below (H9_BUSH.lip). All round the ravine, and widest down the right-side valley (100-210 yd),
# a strip of ~1,700 sq yd looked like the ravine but played as pine straw, deep rough (in a bush) or rough.
#   'haz'   (A): the hazard starts at the scrub: in the scrub's reach (v 3 to H9_BUSH.v1 + 3) the ground 1.9 yd or more
#                below (the paint's own lip line) and every ravine bush play as the ravine. All the scrub stays.
#   'paint' (B): the scrub starts at the hazard: the map's scrub and the 3D bushes only where the ground is H9_HAZ.d
#                (4 yd) below; the hazard line stays. Fewer bushes; the strip is straw / rough.
#   null: as v0.40.
import re, pathlib
R = pathlib.Path(__file__).resolve().parents[2]
def edit(p, a, b):
    f = R / p; s = f.read_text()
    if b in s: return
    assert s.count(a) == 1, (p, a[:70], s.count(a)); f.write_text(s.replace(a, b))
HO, CO = 'src/js/gm-holes.js', 'src/js/gm-course.js'
edit(HO, "const H9_HAZ = { d: 4 };",
 "const H9_SCRUB = 'paint'; /* v0.41 (Neil 15 Dec, Hunt 9: picked B, the scrub starts at the hazard): the ravine's hazard and its scrub made to agree (the scrub was painted from 1.9 yd below the playable ground, its bushes from 1 yd, the hazard from H9_HAZ.d = 4: a strip that looked like the ravine played as straw or deep rough). 'haz' (A): the hazard starts at the scrub (in its reach, v 3 to H9_BUSH.v1 + 3: the ground 1.9 yd or more below, the paint's own lip, and every ravine bush), all the scrub stays; 'paint' (B): the scrub (map paint and 3D bushes) starts at the hazard line (H9_HAZ.d), which stays; null = as v0.40 */\n"
 "const h9Leaf = (u, v) => { if (!BUSHES.length) return false; const L = BUSH_GRID.get(Math.floor(u / 8) * 4096 + Math.floor(v / 8)); return !!L && L.some(b => b.c === 'leaf' && (u - b.u) ** 2 + (v - b.v) ** 2 < b.r * b.r); }; /* H9_SCRUB 'haz': in one of the ravine's bushes (inBush's own grid, the ravine's leafy bushes only) */\n"
 "const H9_HAZ = { d: 4 };")
edit(HO, "const haz = H9_HAZARD && hAt0 ? (u, v) => hAt0(u, v) < hAt0.ref(v) - H9_HAZ.d : null;",
 "const haz = H9_HAZARD && hAt0 ? (u, v) => { const z = hAt0(u, v), r = hAt0.ref(v); return z < r - H9_HAZ.d || (H9_SCRUB === 'haz' && v >= 3 && v < H9_BUSH.v1 + 3 && (z < r - 1.9 || h9Leaf(u, v))); } : null; /* (H9_SCRUB 'haz': from the scrub's painted lip, and in its bushes) */")
edit(HO, "dd = H9_BUSH.lip + hAt0.ref(y) - g0 /* yards below the lip line */",
 "dd = (H9_SCRUB === 'paint' ? -H9_HAZ.d : H9_BUSH.lip) + hAt0.ref(y) - g0 /* yards below the lip line (H9_SCRUB 'paint': the hazard's line) */")
edit(CO, "zl = at.ref(v) - 1.9 /* the lip line: the playable ground beside it, less 1.9 yd */",
 "zl = at.ref(v) - (H9_SCRUB === 'paint' ? H9_HAZ.d : 1.9) /* the lip line: the playable ground beside it, less 1.9 yd (H9_SCRUB 'paint': the hazard's line) */")
f = R / 'src/index.html'; s = f.read_text(); s2 = re.sub(r"BUILD = 'v[0-9.]+'", "BUILD = 'v0.41'", s, count=1)
if s2 != s: f.write_text(s2)
