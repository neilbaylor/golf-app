# v0.05 (Neil 13 Dec): Henry's art refined from Neil's photos (smooth platinum side-swept hair with a side part,
# shorter sides with both ears showing, rosier cheeks; no tooth gap, Neil 23:08). The art itself is avatars/henry/*,
# embedded into src/js/crew.js by tools/crew_integrate.py (now reads avatars/ and writes crew.js, since the old
# single-file build was lost 11 Dec). This patch only bumps the label.
import re, pathlib
R = pathlib.Path(__file__).resolve().parents[2]
f = R / 'src/index.html'; s = f.read_text(); s2 = re.sub(r"BUILD = 'v[0-9.]+'", "BUILD = 'v0.05'", s, count=1)
if s2 != s: f.write_text(s2)
