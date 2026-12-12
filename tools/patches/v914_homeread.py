# v914 (Neil 12 Dec 17:06, "dont show the green contour arrows on the homescreen background flyover"): HOME_NO_READ - the home screen's frame
# hides the green-reading arrows and grid (READ.update(dt, false)). The home branch never updated them, so they kept whatever state the last
# in-game frame left (e.g. quitting from the green left them up on the home fly-over). false = as v913.
from pathlib import Path
R = Path(__file__).resolve().parents[2] / 'src'
f = R / 'js/gm-loop.js'; s = f.read_text()
old = "    homeCam(dt); HCL.update(true, t); CRITTERS.update(dt, t); HOMEAV.update(dt);\n"
assert s.count(old) == 1
s = s.replace(old, "    homeCam(dt); HCL.update(true, t); CRITTERS.update(dt, t); HOMEAV.update(dt); if (HOME_NO_READ) READ.update(dt, false); /* HOME_NO_READ (v914): no green-reading arrows on the home fly-over */\n")
f.write_text(s)
f = R / 'js/gm-flags.js'; s = f.read_text(); old = "const SREF_FLY = true;"; assert s.count(old) == 1
f.write_text(s.replace(old, "const HOME_NO_READ = true; /* v914 (Neil 12 Dec 17:06): the home screen's fly-over never shows the green's contour arrows. false = as v913 */\n" + old))
f = R / 'index.html'; s = f.read_text(); assert "BUILD = 'v913'" in s; f.write_text(s.replace("BUILD = 'v913'", "BUILD = 'v914'"))
print('v914')
