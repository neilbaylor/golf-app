# v911 (Neil 12 Dec 15:22-15:23, "I like A divider" / "19 is too much. Make it 14": the gap under You're ready! 19 -> 14 px, margin 12 -> 7 px)
#   (Neil 15:22, "I like A divider"): option A from the v893 mockups - a dashed line between the shot types and the clubs in the Pick a club card (MODE_DIV).
from pathlib import Path
R = Path(__file__).resolve().parents[2] / 'src'
f = R / 'index.html'; s = f.read_text(); old = "#modeRow{display:flex;flex-wrap:wrap;gap:6px;margin:0 0 10px}"
assert s.count(old) == 1
s = s.replace(old, old + "\n#app #modeRow{padding-bottom:10px;margin-bottom:16px;border-bottom:2px dashed rgba(29,42,26,.35)} /* MODE_DIV (v911, Neil 12 Dec: option A): a dashed line between the shot types and the clubs */")
assert "BUILD = 'v910'" in s; f.write_text(s.replace("BUILD = 'v910'", "BUILD = 'v911'"))
f = R / 'js/tut.js'; t = f.read_text(); o = '#tutO .card .rdy{margin-bottom:12px}'; assert t.count(o) == 1; f.write_text(t.replace(o, '#tutO .card .rdy{margin-bottom:7px}'))
print('v911')
