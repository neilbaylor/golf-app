"""home perf (13 Dec): CULL_VH. updateCull (every drawn frame: the home fly-over, and every frame in a round) read innerHeight for LOD_FADE's
pixel scale. In Chrome that read brings style and layout up to date, so when anything on the page had changed since (the golfer's face blinking,
the HUD's text in a round) it laid the page out in the middle of the frame and again at its end (traced at home: 'Layout <- updateCull' in a
third of the drawn frames). The height is now noted on 'resize' (fired before that frame's callbacks) and on first use: the same number, no
layout read. Nothing on screen changes.
Usage: python3 cull_vh.py [repo root]"""
import pathlib, sys
R = pathlib.Path(sys.argv[1]).resolve() if len(sys.argv) > 1 else pathlib.Path(__file__).resolve().parents[2]
P = R / 'src/js/gm-course.js'
def edit(f, a, b):
    s = f.read_text()
    if b in s: return
    assert s.count(a) == 1, (f.name, a[:80], s.count(a))
    f.write_text(s.replace(a, b))
edit(P, "function updateCull() {\n",
 "const CULL_VH = true; /* CULL_VH (home perf, 13 Dec): updateCull's innerHeight (LOD_FADE's pixel scale) noted on resize and first use instead of read every pass (each read could lay the page out mid-frame). Same value. false = as v985 */\n"
 "const CVH = { h: -1 }; function cullVH() { if (!CULL_VH) return innerHeight; if (CVH.h < 0) { CVH.h = innerHeight; addEventListener('resize', () => { CVH.h = innerHeight; }); } return CVH.h; } /* CULL_VH */\n"
 "function updateCull() {\n")
edit(P, "LFQ.pk = (innerHeight || 844) / 2 / Math.tan(camera.fov * Math.PI / 360);",
 "LFQ.pk = (cullVH() || 844) / 2 / Math.tan(camera.fov * Math.PI / 360); /* (CULL_VH) */")

# v992: the build label
import re as _re
_H = R / "src/index.html"; _t = _H.read_text(); _H.write_text(_re.sub(r"BUILD = 'v9\d\d'", "BUILD = 'v992'", _t))
