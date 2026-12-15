# v0.79 (Neil 15 Dec 17:24: "You're ready should be a touch bigger at end of tutorial modal and the two buttons on that
# modal have just a bit too much margin between them"): the end card's "You're ready!" 44px -> 48px; the gap between
# Do it again and Hit the Course 9px -> 4px of margin (plus the card's own gap).
import re, pathlib
R = pathlib.Path(__file__).resolve().parents[2]
def edit(p, a, b):
    s = p.read_text()
    if b in s: return
    assert s.count(a) == 1, (p.name, a[:70]); p.write_text(s.replace(a, b))
TJ = R / 'src/js/tut.js'
edit(TJ, '#tutO .rdy{margin:0;align-self:center;font:44px/.95 var(--font-display);', '#tutO .rdy{margin:0;align-self:center;font:48px/.95 var(--font-display);')
edit(TJ, '#tutO .again+.btnT{margin-top:9px}', '#tutO .again+.btnT{margin-top:4px}')
p = R / 'src/index.html'; h = p.read_text(); p.write_text(re.sub(r"BUILD = 'v[0-9.]+'", "BUILD = 'v0.79'", h))
print('v0_79_tut_end_sizes: ok')
