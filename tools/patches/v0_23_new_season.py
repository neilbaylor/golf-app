# v0.23 (Neil 14 Dec 19:06-19:13): the career start screen says "New Season" (was New Career) and wears the tour hub's
# club-green mown stripes (his pick A of the mocks), not the old sky blue.
import re, pathlib
R = pathlib.Path(__file__).resolve().parents[2]
def edit(p, a, b):
    f = R / p; s = f.read_text()
    if b in s: return
    assert s.count(a) == 1, (p, a[:70], s.count(a)); f.write_text(s.replace(a, b))
edit('src/js/season.js', '<div class="sea-tc"><div class="sea-ttl">New Career</div></div>', '<div class="sea-tc"><div class="sea-ttl">New Season</div></div>')
edit('src/js/season.js', "#season .sea-scr{position:absolute;inset:0;overflow:hidden;background:#bfe6ff}",
     "#season .sea-scr{position:absolute;inset:0;overflow:hidden;background:#bfe6ff}#season .sea-scr.sea-start{background:repeating-linear-gradient(135deg,#246f3e 0 26px,#20663a 26px 52px)} /* NS_GREEN (v0.23, Neil 14 Dec): the hub's stripes */")
f = R / 'src/index.html'; s = f.read_text(); s2 = re.sub(r"BUILD = 'v[0-9.]+'", "BUILD = 'v0.23'", s, count=1)
if s2 != s: f.write_text(s2)
