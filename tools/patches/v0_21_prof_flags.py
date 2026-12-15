# v0.21 (14 Dec): the ?prof header says when tree batching is on (?tb / ?tb=loop), so A/B logs can be told apart.
import re, pathlib
R = pathlib.Path(__file__).resolve().parents[2]
f = R / 'src/js/gm-prof.js'; s = f.read_text()
a = "display ~${hz} Hz (median frame ${f1(med)} ms)`);"
b = "display ~${hz} Hz (median frame ${f1(med)} ms)${typeof TREE_BATCH !== 'undefined' && TREE_BATCH ? ' · tree batch ' + (TREE_BATCH.multi ? 'on' : 'on (loop)') : ''}`); /* PROF_FLAGS (v0.21) */"
if b not in s:
    assert s.count(a) == 1, s.count(a); f.write_text(s.replace(a, b))
f = R / 'src/index.html'; s = f.read_text(); s2 = re.sub(r"BUILD = 'v[0-9.]+'", "BUILD = 'v0.21'", s, count=1)
if s2 != s: f.write_text(s2)
