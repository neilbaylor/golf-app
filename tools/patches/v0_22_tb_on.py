# v0.22 (Neil 14 Dec 19:05, "turn it on"): TREE_BATCH on for everyone (TB_DEFAULT true). His iPhone A/B (prof_v019_iphone_1214
# with ?tb vs 1214b without): draw calls -25..36%, render CPU about halved in aim/swing, p95 frame 15/16 -> 10/9 ms there.
# ?tb=0 turns it off for a visit (for the tablet A/B); ?tb=loop uses the per-mesh fallback.
import re, pathlib
R = pathlib.Path(__file__).resolve().parents[2]
f = R / 'src/js/gm-course.js'; s = f.read_text()
a, b = "const TB_DEFAULT = false;", "const TB_DEFAULT = true; /* v0.22 (Neil 14 Dec): on for everyone after his iPhone A/B; ?tb=0 = off */"
if b not in s:
    assert s.count(a) == 1; f.write_text(s.replace(a, b))
f = R / 'src/index.html'; s = f.read_text(); s2 = re.sub(r"BUILD = 'v[0-9.]+'", "BUILD = 'v0.22'", s, count=1)
if s2 != s: f.write_text(s2)
