# v0.46 (Neil 15 Dec 09:39: "yup" to greening the thin brown rim left along the top of Hunt 9's ravine sides): H9_SLOPE's
# band now starts 0.5 yd below the playable ground (was 1.9), so that rim is painted green and plays as rough too.
import re, pathlib
R = pathlib.Path(__file__).resolve().parents[2]
f = R / 'src/js/gm-holes.js'; s = f.read_text()
a = "const H9_SLOPE = { top: 1.9,"; b = "const H9_SLOPE = { top: .5,"
if b not in s:
    assert s.count(a) == 1; f.write_text(s.replace(a, b))
p = R / 'src/index.html'; h = p.read_text(); p.write_text(re.sub(r"BUILD = 'v[0-9.]+'", "BUILD = 'v0.46'", h))
print('v0_46_h9_slope_top: ok')
