# v907 (Neil 12 Dec 15:03, "A little less margin between hit the course and do it again buttons. And slightly more margin above hit the course"):
# the tutorial's end card (TUT_END2) - Do it again 6 px closer to Hit the Course (margin 9 -> 3 px), Hit the Course 6 px further from the list (12 -> 18 px).
from pathlib import Path
R = Path(__file__).resolve().parents[2] / 'src'
f = R / 'js/tut.js'; s = f.read_text(); old = "#tutO .card.endT{touch-action:none}' : ''}"
assert s.count(old) == 1; s = s.replace(old, "#tutO .card.endT{touch-action:none} #tutO .rdy~.btnT.again{margin-top:3px} #tutO .rdy~.lrn+.btnT{margin-top:18px}' : ''}"); f.write_text(s)
f = R / 'index.html'; s = f.read_text(); assert "BUILD = 'v906'" in s; f.write_text(s.replace("BUILD = 'v906'", "BUILD = 'v907'"))
print('v907')
