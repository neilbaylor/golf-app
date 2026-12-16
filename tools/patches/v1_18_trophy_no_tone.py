# v1.18 (Neil 16 Dec: "I think we show like cocky or modest in the trophy room. Let's not do that"): the Trophy Room's
# subtitle is "Season 1 · 2 Wins" without your interview tone (Humble / Steady / Cocky). The interview's answer badges
# are unchanged.
import re, pathlib
R = pathlib.Path(__file__).resolve().parents[2]
def edit(p, a, b):
    s = p.read_text()
    if b in s: return
    assert s.count(a) == 1, (p.name, a[:70]); p.write_text(s.replace(a, b))
SJ = R / 'src/js/season.js'
edit(SJ, "Season ${S.season} · ${nWins} Win${nWins === 1 ? '' : 's'}${tone ? ' · ' + tone : ''}</div>", "Season ${S.season} · ${nWins} Win${nWins === 1 ? '' : 's'}</div><!-- v1.18: no interview tone here -->")
H = R / 'src/index.html'; H.write_text(re.sub(r"BUILD = 'v[0-9.]+'", "BUILD = 'v1.18'", H.read_text()))
print('v1_18_trophy_no_tone: ok')
