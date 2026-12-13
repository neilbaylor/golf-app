"""v984 (Neil 13 Dec): the panel's Full Leaderboard label centred top to bottom in the dark band (
measured on Neil's screenshot it sat ~2 px low)."""
import pathlib, re
R = pathlib.Path(__file__).resolve().parents[2]
P = R / 'src/js/season.js'
s = P.read_text()
a = "font-size:12px;height:30px;padding-top:3px;cursor:pointer;pointer-events:auto}"
b = "font-size:12px;height:30px;padding-top:0;padding-bottom:1px;cursor:pointer;pointer-events:auto} /* (v984: padding 3 px top -> 1 px bottom: the label sat ~2 px low in the band, on Neil's phone) */"
if b not in s:
    assert s.count(a) == 1, s.count(a); P.write_text(s.replace(a, b))
H = R / 'src/index.html'; h = H.read_text(); H.write_text(re.sub(r"BUILD = 'v9\d\d'", "BUILD = 'v984'", h))
