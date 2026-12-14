# v0.03 (Neil 13 Dec): the New Career card's line under the name is just the shot shape and hand,
# never the golfer's own name first ("Sean · Fades It" -> "Fades It · Righty").
import re, pathlib
R = pathlib.Path(__file__).resolve().parents[2]
def edit(p, a, b):
    f = R / p; s = f.read_text()
    if b in s: return
    assert s.count(a) == 1, (p, a[:60]); f.write_text(s.replace(a, b))
edit('src/js/season.js',
     "own = cleanName(nm || '') || cname(w), diff = own !== cname(w), bars",
     "own = cleanName(nm || '') || cname(w), bars")
edit('src/js/season.js',
     "<span class=\"sea-dsp sh\">${diff ? esc(cname(w)) + ' · ' : ''}${c.shape",
     "<span class=\"sea-dsp sh\">${c.shape")
f = R / 'src/index.html'; s = f.read_text()
s2 = re.sub(r"BUILD = 'v[0-9.]+'", "BUILD = 'v0.03'", s, count=1)
if s2 != s: f.write_text(s2)
