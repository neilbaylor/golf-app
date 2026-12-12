# v910 (Neil 12 Dec 15:14, "A little more margin under you're ready in end of tutorial modal"): the tutorial end card's "You're ready!" gets 6 px more room under it (TUT_END2: v904 meant 6 px but its rule lost to a later margin:0, so it never applied; now 12 px, more specific).
from pathlib import Path
R = Path(__file__).resolve().parents[2] / 'src'
f = R / 'js/tut.js'; s = f.read_text(); old = "#tutO .rdy{margin-bottom:6px}"  # (that rule lost to the later #tutO .rdy{margin:0}: v904 never moved it)
assert s.count(old) == 1; f.write_text(s.replace(old, "#tutO .card .rdy{margin-bottom:12px}"))
f = R / 'index.html'; s = f.read_text(); assert "BUILD = 'v909'" in s; f.write_text(s.replace("BUILD = 'v909'", "BUILD = 'v910'"))
print('v910')
