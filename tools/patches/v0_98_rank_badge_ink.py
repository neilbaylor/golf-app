# v0.98 (Neil 15 Dec: "Let's try diff colors than yellow for t1 here"; picked C from the mock): the in-round leaderboard
# badge on the golfer's face (.seaMed, T1 etc.) is ink with cream text and a cream caret instead of yellow.
import re, pathlib
R = pathlib.Path(__file__).resolve().parents[2]
def edit(p, a, b):
    s = p.read_text()
    if b in s: return
    assert s.count(a) == 1, (p.name, a[:70]); p.write_text(s.replace(a, b))
SJ = R / 'src/js/season.js'
edit(SJ, "html:not(.seaRound) .seaMed{display:none}",
         "html:not(.seaRound) .seaMed{display:none}\n.seaMed{background:#1d2a1a;color:#fffaf0}.seaMed::after{border-top-color:#fffaf0} /* v0.98: ink, was yellow */")
H = R / 'src/index.html'; H.write_text(re.sub(r"BUILD = 'v[0-9.]+'", "BUILD = 'v0.98'", H.read_text()))
print('v0_98_rank_badge_ink: ok')
