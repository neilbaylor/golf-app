"""v983 (Neil 13 Dec): the leaderboard panel's Full Leaderboard button centred again (v961 put it on the left)."""
import pathlib, re
R = pathlib.Path(__file__).resolve().parents[2]
P = R / 'src/js/season.js'
s = P.read_text()
a = "#seaPanel .sp-full{display:flex;align-items:center;justify-content:flex-start;padding-left:10px!important;width:100%;"
b = "#seaPanel .sp-full{display:flex;align-items:center;justify-content:center;width:100%;"
if b not in s:
    assert s.count(a) == 1; P.write_text(s.replace(a, b))
H = R / 'src/index.html'; h = H.read_text(); H.write_text(re.sub(r"BUILD = 'v9\d\d'", "BUILD = 'v983'", h))
