# v0.44 H9_SLOPE (Neil 15 Dec, Hunt 9: yes to greening the ravine's sides): since v0.41 (H9_SCRUB = 'paint') the scrub
# starts at the hazard line (4 yd below the playable ground), so the band of the ravine's sides between the old scrub
# line (1.9 yd below, where the scrub used to start) and the hazard line was left bare: brown pine straw on the map,
# played as pine straw. With H9_SLOPE that band (in the scrub's reach, v 3 to H9_BUSH.v1 + 3; never the fairway,
# green, tees, bunkers, the hazard or a bush) is painted the map's rough green and plays as rough. The hazard line
# stays where it is. top: yd below the playable ground where the band starts (the old scrub line); col: its two greens
# (the map's own rough, '#5c9c3a', and a shade darker, by the scrub's clump pattern). H9_SLOPE = null: as v0.43.
import re, pathlib
R = pathlib.Path(__file__).resolve().parents[2]
def edit(p, a, b):
    f = R / p; s = f.read_text()
    if b in s: return
    assert s.count(a) == 1, (p, a[:70], s.count(a)); f.write_text(s.replace(a, b))
HO, CO = 'src/js/gm-holes.js', 'src/js/gm-course.js'
edit(HO, "const H9_HAZ = { d: 4 };",
 "const H9_SLOPE = { top: 1.9, col: ['#5c9c3a', '#57953a'] }; /* v0.44 (Neil 15 Dec, Hunt 9: \"paint the brown pine-straw slope band on the ravine sides green, and have it play as rough\"): the band v0.41 left bare (between the old scrub line, top yd below the playable ground, and the hazard line, H9_HAZ.d) is painted rough green and plays as rough. null = as v0.43 */\n"
 "const h9Slope = (A, u, v) => { const at = A.rav; if (!H9_SLOPE || !at || !at.ref || v < 3 || v >= H9_BUSH.v1 + 3) return false; const z = at(u, v), r = at.ref(v); return z < r - H9_SLOPE.top && z >= r - H9_HAZ.d; }; /* H9_SLOPE: in Hunt 9's bare slope band (the lidar ground, as the hazard and the scrub paint read it) */\n"
 "const H9_HAZ = { d: 4 };")
edit(HO, "  if (A.pine.some(q => inPB(u, v, q))) return 'pine';",
 "  if (H9_SLOPE && A.rav && A.haz && h9Slope(A, u, v)) return 'rough'; /* H9_SLOPE (v0.44): Hunt 9's ravine sides, painted green, play as rough (the hazard, bushes and fairway are already decided above) */\n"
 "  if (A.pine.some(q => inPB(u, v, q))) return 'pine';")
edit(CO, "for (const h9p of (H9_GREEN && H9_GREEN.base ? [0, 1] : [1]))",
 "for (const h9p of (H9_SLOPE ? [-1] : []).concat(H9_GREEN && H9_GREEN.base ? [0, 1] : [1]))")
edit(CO, "if (z > zl || AUGD.fwy.some(q => inPB(u, v, q))) continue;",
 "if (h9p < 0) { if (z <= zl || !h9Slope(AUGD, u, v) || AUGD.fwy.some(q => inPB(u, v, q))) continue; g.fillStyle = H9_SLOPE.col[(cl(u, v) > .3) | 0]; g.beginPath(); g.ellipse(X(u), Y(v), st * ppy * .85, st * ppy * .85, 0, 0, 7); g.fill(); continue; } /* H9_SLOPE: pass -1 paints the bare slope band rough green, under the ravine's own base and scrub (no random draws) */ if (z > zl || AUGD.fwy.some(q => inPB(u, v, q))) continue;")
f = R / 'src/index.html'; s = f.read_text(); s2 = re.sub(r"BUILD = 'v[0-9.]+'", "BUILD = 'v0.44'", s, count=1)
if s2 != s: f.write_text(s2)
