# v0.07 (Neil 13 Dec): Mae redrawn from Neil's video (short blunt bangs, honey blonde shoulder-length hair, rounder face,
# blue-grey eyes; source tools/avatar/mae.py + tools/art/mae_*.svgfrag) and Henry's fringe drawn over his right brow
# (avBrowOv after #avBrows). Art lives in avatars/*, embedded by tools/crew_integrate.py. This patch bumps the label.
import re, pathlib
R = pathlib.Path(__file__).resolve().parents[2]
f = R / 'src/index.html'; s = f.read_text(); s2 = re.sub(r"BUILD = 'v[0-9.]+'", "BUILD = 'v0.07'", s, count=1)
if s2 != s: f.write_text(s2)
