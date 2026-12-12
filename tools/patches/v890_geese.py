# v890 (Neil 12 Dec, "the geese need to move back a bit on tutorial because of the elevated tee"): the practice hole's flock sits 12 yds
# further down the fairway (geeseAt 28 -> 40), still centred across it (TUT_GEESE_FW): about where a drive off the raised tee finishes
from pathlib import Path
R = Path(__file__).resolve().parents[2] / 'src'
f = R / 'js/gm-flags.js'; s = f.read_text()
old = "const TUT_SCENE = { push: 26, hill: 30, dogleg: 32, geeseAt: 28,"
assert s.count(old) == 1
f.write_text(s.replace(old, "const TUT_SCENE = { push: 26, hill: 30, dogleg: 32, geeseAt: 40 /* (v890: 28 -> 40, the raised tee) */,"))
print('geese moved back')
