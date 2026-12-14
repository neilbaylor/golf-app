# v0.15 (Neil 14 Dec 18:10): "Hit the Course should be the bottom button at end of tutorial": the end card's
# Do it again sits first and Hit the Course last (TUT_GO_LAST). Margins: 12px under the list, 9px between the buttons.
import re, pathlib
R = pathlib.Path(__file__).resolve().parents[2]
def edit(p, a, b):
    f = R / p; s = f.read_text()
    if b in s: return
    assert s.count(a) == 1, (p, a[:70], s.count(a)); f.write_text(s.replace(a, b))
edit('src/js/tut.js',
 """<div><i></i>Putt: aim for the break</div></div><button class=\\"btnT w\\" data-a=\\"go\\">Hit the Course</button>${TUT_AGAIN ? '<button class=\\"btnT w p again\\" data-a=\\"again\\">Do it again</button>' : ''}`""",
 """<div><i></i>Putt: aim for the break</div></div>${TUT_AGAIN ? '<button class=\\"btnT w p again\\" data-a=\\"again\\">Do it again</button>' : ''}<button class=\\"btnT w\\" data-a=\\"go\\">Hit the Course</button>` /* TUT_GO_LAST (v0.15, Neil 14 Dec): Hit the Course is the bottom button */""")
edit('src/js/tut.js',
 "#tutO .btnT.again{margin-top:9px;font-size:16px;padding:9px 16px 6px}",
 "#tutO .btnT.again{margin-top:9px;font-size:16px;padding:9px 16px 6px}#tutO .lrn+.btnT.again{margin-top:12px}#tutO .again+.btnT{margin-top:9px}")
f = R / 'src/index.html'; s = f.read_text(); s2 = re.sub(r"BUILD = 'v[0-9.]+'", "BUILD = 'v0.15'", s, count=1)
if s2 != s: f.write_text(s2)
