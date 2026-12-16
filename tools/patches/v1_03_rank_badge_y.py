# v1.03 (Neil 15 Dec: "Reduce y padding on t6 by 1.5px on each side"): the in-round leaderboard badge (.seaMed) is 3px
# shorter (30 -> 27px; its text stays centred, the corners stay round).
import re, pathlib
R = pathlib.Path(__file__).resolve().parents[2]
def edit(p, a, b):
    s = p.read_text()
    if b in s: return
    assert s.count(a) == 1, (p.name, a[:70]); p.write_text(s.replace(a, b))
SJ = R / 'src/js/season.js'
edit(SJ, ".seaMed::after{border-top-color:#fff} /* v1.00:",
         ".seaMed::after{border-top-color:#fff}.seaMed{height:27px;border-radius:13.5px} /* v1.03: 1.5px less above and below */ /* v1.00:")
H = R / 'src/index.html'; H.write_text(re.sub(r"BUILD = 'v[0-9.]+'", "BUILD = 'v1.03'", H.read_text()))
print('v1_03_rank_badge_y: ok')
