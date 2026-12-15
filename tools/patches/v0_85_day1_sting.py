# v0.85 DAY1_STING (Neil 15 Dec 18:42: "Yes short sting on day 1 leaderboard"): the Day 1 leaderboard plays the board
# sting (the shortest, ~4.7 s, the same one the final board plays) over the home song, as the final board does.
# false = as v0.83 (no sting after Day 1).
import re, pathlib
R = pathlib.Path(__file__).resolve().parents[2]
def edit(p, a, b):
    s = p.read_text()
    if b in s: return
    assert s.count(a) == 1, (p.name, a[:70]); p.write_text(s.replace(a, b))
SJ = R / 'src/js/season.js'
edit(SJ, "function scrBoard(fin) { if (fin) musSt = 'board';",
     "const DAY1_STING = true; /* v0.85 (Neil 15 Dec: \"Yes short sting on day 1 leaderboard\"): the Day 1 board plays the board sting too; false = only the final board (v0.83) */\nfunction scrBoard(fin) { if (fin || DAY1_STING) musSt = 'board';")
p = R / 'src/index.html'; h = p.read_text(); p.write_text(re.sub(r"BUILD = 'v[0-9.]+'", "BUILD = 'v0.85'", h))
print('v0_85_day1_sting: ok')
