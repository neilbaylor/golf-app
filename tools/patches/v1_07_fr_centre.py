# v1.07 (Neil 15 Dec, the in-round leaderboard panel: "Both numbers don't seem vertically centered in the row?"): measured
# at 2x, the score (display font) sat 1.25px above the row's middle and the thru number 1px below it. .sea-fr rows (the
# in-round panel, the fly-over card, and the playoff panel) now centre both: the score gets 2.5px more top padding, the
# thru 2px of bottom padding.
import re, pathlib
R = pathlib.Path(__file__).resolve().parents[2]
def edit(p, a, b):
    s = p.read_text()
    if b in s: return
    assert s.count(a) == 1, (p.name, a[:70]); p.write_text(s.replace(a, b))
SJ = R / 'src/js/season.js'
edit(SJ, ".sea-fr .h{font-size:13px;text-align:right;opacity:.65}",
         ".sea-fr .h{font-size:13px;text-align:right;opacity:.65}.sea-fr .t{padding-top:4.5px}.sea-fr .h{padding-bottom:2px} /* v1.07: both numbers on the row's middle */")
H = R / 'src/index.html'; H.write_text(re.sub(r"BUILD = 'v[0-9.]+'", "BUILD = 'v1.07'", H.read_text()))
print('v1_07_fr_centre: ok')
