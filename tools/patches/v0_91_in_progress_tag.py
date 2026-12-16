# v0.91 IN_PROGRESS_TAG (Neil 15 Dec, on the hub after Day 1: "Up next is the wrong badge here, make it in progress when
# you're after round 1"): the current event's hub card says In Progress once its Day 1 is in (Up Next before that).
import re, pathlib
R = pathlib.Path(__file__).resolve().parents[2]
def edit(p, a, b):
    s = p.read_text()
    if b in s: return
    assert s.count(a) == 1, (p.name, a[:70]); p.write_text(s.replace(a, b))
SJ = R / 'src/js/season.js'
edit(SJ, """${next ? '<span class="sea-tag">Up Next</span>'""",
         """${next ? `<span class="sea-tag">${S.f && S.f.ev === i && S.f.me[0] != null ? 'In Progress' : 'Up Next'}</span>` /* v0.91: In Progress after Day 1 */""")
H = R / 'src/index.html'; H.write_text(re.sub(r"BUILD = 'v[0-9.]+'", "BUILD = 'v0.91'", H.read_text()))
print('v0_91_in_progress_tag: ok')
