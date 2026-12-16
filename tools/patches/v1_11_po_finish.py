# v1.11 (Neil 16 Dec: "Finish Round on the button after a playoff. No chevron"): the playoff's last card (a win, or
# you're out) says "Finish Round" like a round's last hole, not "Final Board ›".
import re, pathlib
R = pathlib.Path(__file__).resolve().parents[2]
def edit(p, a, b):
    s = p.read_text()
    if b in s: return
    assert s.count(a) == 1, (p.name, a[:70]); p.write_text(s.replace(a, b))
SJ = R / 'src/js/season.js'
edit(SJ, 'data-a="finish" data-po="1">Final Board ›</button>', 'data-a="finish" data-po="1">Finish Round</button>')
H = R / 'src/index.html'; H.write_text(re.sub(r"BUILD = 'v[0-9.]+'", "BUILD = 'v1.11'", H.read_text()))
print('v1_11_po_finish: ok')
