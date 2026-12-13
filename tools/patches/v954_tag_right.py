"""v954 (Neil 13 Dec): the hub's UP NEXT / MAJOR tag after the course name, not before."""
import pathlib, re
R = pathlib.Path(__file__).resolve().parents[2]
P = R / 'src/js/season.js'
def edit(f, a, b):
    s = f.read_text()
    if b in s: return
    assert s.count(a) == 1, (f.name, a[:80], s.count(a))
    f.write_text(s.replace(a, b))
edit(P, """<div class="sea-sub">${next ? '<span class="sea-tag">Up Next</span>' : e.major && !r ? '<span class="sea-tag maj">Major</span>' : ''}${sub}</div>""",
 """<div class="sea-sub">${sub}${next ? '<span class="sea-tag">Up Next</span>' : e.major && !r ? '<span class="sea-tag maj">Major</span>' : ''}</div>""")
edit(P, "vertical-align:middle;margin-right:7px;font-size:11px;", "vertical-align:middle;margin-left:7px;font-size:11px;")
H = R / 'src/index.html'; h = H.read_text(); H.write_text(re.sub(r"BUILD = 'v95[0-3]'", "BUILD = 'v954'", h))
