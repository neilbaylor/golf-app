# v0.99b (Neil 15 Dec, the hub card before Day 1: "I thought we moved this badge?"): Up Next sits half off the card's
# top-left edge too, like In Progress (v0.97), instead of in the course line.
import pathlib
R = pathlib.Path(__file__).resolve().parents[2]
def edit(p, a, b):
    s = p.read_text()
    if b in s: return
    assert s.count(a) == 1, (p.name, a[:70]); p.write_text(s.replace(a, b))
SJ = R / 'src/js/season.js'
edit(SJ, """'<span class="sea-tag live">In Progress</span>' : '<span class="sea-tag">Up Next</span>'""",
         """'<span class="sea-tag live">In Progress</span>' : '<span class="sea-tag live">Up Next</span>'""")
print('v0_99b_up_next_corner: ok')
