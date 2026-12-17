# v1.21 (Neil 16 Dec: "Reduce vertical padding by 1px on each side of T6"): the in-round leaderboard badge 27 -> 25px
# tall (text stays centred, corners round).
import re, pathlib
R = pathlib.Path(__file__).resolve().parents[2]
def edit(p, a, b):
    s = p.read_text()
    if b in s: return
    assert s.count(a) == 1, (p.name, a[:70]); p.write_text(s.replace(a, b))
SJ = R / 'src/js/season.js'
edit(SJ, ".seaMed{height:27px;border-radius:13.5px} /* v1.03: 1.5px less above and below */", ".seaMed{height:25px;border-radius:12.5px} /* v1.03: 1.5px less above and below (v1.21: another 1px each: 27 -> 25) */")
H = R / 'src/index.html'; H.write_text(re.sub(r"BUILD = 'v[0-9.]+'", "BUILD = 'v1.21'", H.read_text()))
print('v1_21_rank_badge_y2: ok')
