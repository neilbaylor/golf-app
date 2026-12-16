# v1.05 (Neil 15 Dec, the fly-over leaderboard card: "There's a bit too much margin after the header here. Move the first
# row up by 1.5px"): the card's column-header row (Pos / Golfer / Tot / Thru) is 1.5px shorter (20 -> 18.5px).
import re, pathlib
R = pathlib.Path(__file__).resolve().parents[2]
def edit(p, a, b):
    s = p.read_text()
    if b in s: return
    assert s.count(a) == 1, (p.name, a[:70]); p.write_text(s.replace(a, b))
SJ = R / 'src/js/season.js'
edit(SJ, ".sea-fr.hd{height:20px;font-size:10px;opacity:.6;border-bottom:0;padding-top:3px}",
         ".sea-fr.hd{height:20px;font-size:10px;opacity:.6;border-bottom:0;padding-top:3px}#flyUI .seaFly .sea-fr.hd{height:18.5px} /* v1.05: the first row 1.5px higher */")
H = R / 'src/index.html'; H.write_text(re.sub(r"BUILD = 'v[0-9.]+'", "BUILD = 'v1.05'", H.read_text()))
print('v1_05_fly_lb_head: ok')
