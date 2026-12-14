# v0.16 (Neil 14 Dec 18:18): "a touch more margin below You're ready": the end card's title gets 13px under it (was 7px).
import re, pathlib
R = pathlib.Path(__file__).resolve().parents[2]
f = R / 'src/js/tut.js'; s = f.read_text()
a, b = "#tutO .card .rdy{margin-bottom:7px}", "#tutO .card .rdy{margin-bottom:13px} /* (v0.16, Neil 14 Dec: was 7px) */"
if b not in s:
    assert s.count(a) == 1; f.write_text(s.replace(a, b))
f = R / 'src/index.html'; s = f.read_text(); s2 = re.sub(r"BUILD = 'v[0-9.]+'", "BUILD = 'v0.16'", s, count=1)
if s2 != s: f.write_text(s2)
