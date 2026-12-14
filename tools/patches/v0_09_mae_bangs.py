# v0.09 (Neil 14 Dec): Mae's bangs get volume like the video (own puffy layer, dome shading, rounded locks,
# under-curl and forehead shadow); slimmer at the cheeks, wider end flick. Art: avatars/mae/*, source tools/avatar/mae.py,
# embedded by tools/crew_integrate.py. This patch bumps the label.
import re, pathlib
R = pathlib.Path(__file__).resolve().parents[2]
f = R / 'src/index.html'; s = f.read_text(); s2 = re.sub(r"BUILD = 'v[0-9.]+'", "BUILD = 'v0.09'", s, count=1)
if s2 != s: f.write_text(s2)
