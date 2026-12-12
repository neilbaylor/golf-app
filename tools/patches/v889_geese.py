# v889 (Neil 12 Dec 08:17, "did we used to have geese on the tutorial hole?"): the practice hole's flock was still built, but since the cape (v882)
# bent the fairway out right, the landing area is much wider and drives come down well right of the flock. TUT_GEESE_FW: the flock is centred
# across the fairway's width at its distance. false = as v888
from pathlib import Path
R = Path(__file__).resolve().parents[2] / 'src'
f = R / 'js/gm-scenery.js'; s = f.read_text()
old = "  if (S.geese) GEESE.build(grp, [[-3, 182], [1.5, 185], [4, 179], [-1, 189], [6.5, 186], [2.5, 192], [-6, 186], [9, 181]].map(([u, v]) => TUT_SCENE.geeseAt ? tutSceneXY(u, v + TUT_SCENE.geeseAt) : [u, v + D + 10])); /* (geeseAt: TUT_SCENE) */"
assert s.count(old) == 1
new = ("  if (S.geese) { let gs = [[-3, 182], [1.5, 185], [4, 179], [-1, 189], [6.5, 186], [2.5, 192], [-6, 186], [9, 181]].map(([u, v]) => TUT_SCENE.geeseAt ? tutSceneXY(u, v + TUT_SCENE.geeseAt) : [u, v + D + 10]); /* (geeseAt: TUT_SCENE) */\n"
       "    const TUT_GEESE_FW = true; /* TUT_GEESE_FW (v889): the flock centred across the fairway's width at its distance */ if (TUT_GEESE_FW) { const cu = gs.reduce((a, p) => a + p[0], 0) / gs.length, cv = gs.reduce((a, p) => a + p[1], 0) / gs.length; let a = null, b = null; try { for (let u = -70; u <= 90; u += 1) if (lieAt(u, cv) === 'fairway') { if (a === null) a = u; b = u; } } catch (e) {} if (a !== null && b - a > 12) { const dx = (a + b) / 2 - cu; gs = gs.map(([u, v]) => [u + dx, v]); } }\n"
       "    GEESE.build(grp, gs); }")
f.write_text(s.replace(old, new))
f = R / 'index.html'; s = f.read_text(); assert "BUILD = 'v888'" in s; f.write_text(s.replace("BUILD = 'v888'", "BUILD = 'v889'"))
print('geese on the fairway')
