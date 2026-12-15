# v0.63 DAY1_HUB (Neil 15 Dec 15:08: "After you finish day 1 let's go back to tour hub after showing the leaderboard and
# then the player can choose if they wanna do day 2"): the Day 1 leaderboard's button is "Tour Hub ›" (to the hub, whose
# own button already reads "Tee Off · Day 2" between the days) instead of "Day 2 ›" (straight to the booth).
# false = as v0.62.
import re, pathlib
R = pathlib.Path(__file__).resolve().parents[2]
def edit(p, a, b):
    s = p.read_text()
    if b in s: return
    assert s.count(a) == 1, (p.name, a[:70]); p.write_text(s.replace(a, b))
SJ = R / 'src/js/season.js'
edit(SJ, "${fin ? goBtn('Interview ›', 'interview') : goBtn('Day 2 ›', 'booth', 2)}",
     "${fin ? goBtn('Interview ›', 'interview') : DAY1_HUB ? goBtn('Tour Hub ›', 'hub') : goBtn('Day 2 ›', 'booth', 2)}")
edit(SJ, "function scrHub() {",
     "const DAY1_HUB = true; /* v0.63 (Neil 15 Dec: \"After you finish day 1 let's go back to tour hub ... then the player can choose if they wanna do day 2\"): the Day 1 board goes to the hub (Tee Off · Day 2 there); false = straight to the Day 2 booth (v0.62) */\nfunction scrHub() {")
p = R / 'src/index.html'; h = p.read_text(); p.write_text(re.sub(r"BUILD = 'v[0-9.]+'", "BUILD = 'v0.63'", h))
print('v0_63_day1_hub: ok')
