# v881 (Neil 12 Dec 00:14: the tutorial's welcome card showed his golfer without a head): the card's portrait is cloned from the HUD golfer
# (#player's svgs), but since HEAD_WRAP (hudperf) the head svg sits inside #player's .avHeadW wrapper, so it was never copied. It is now (in the
# same order liveHost's live copy expects: the bare svgs, then the head).
from pathlib import Path
R = Path(__file__).resolve().parents[2] / 'src'
f = R / 'js/tut.js'; s = f.read_text()
old = "P.querySelectorAll(':scope > svg').forEach(v => av.appendChild(v.cloneNode(true)))"
assert s.count(old) == 1
f.write_text(s.replace(old, "P.querySelectorAll(typeof HEAD_WRAP !== 'undefined' && HEAD_WRAP ? ':scope > svg, :scope > .avHeadW > svg' : ':scope > svg').forEach(v => av.appendChild(v.cloneNode(true)))"))
f = R / 'index.html'; s = f.read_text(); assert "BUILD = 'v880'" in s; f.write_text(s.replace("BUILD = 'v880'", "BUILD = 'v881'"))
print('tut head in')
