# v887 (Neil 12 Dec 08:09, "yes to plunger"): the Plunger knob's four spring coils are drawn (PLUNGER_SPRING on: their path data started "MM", which browsers reject)
from pathlib import Path
R = Path(__file__).resolve().parents[2] / 'src'
f = R / 'js/gm-swing.js'; s = f.read_text(); assert s.count('PLUNGER_SPRING = false;') == 1
f.write_text(s.replace('PLUNGER_SPRING = false;', 'PLUNGER_SPRING = true; /* (v887, Neil 12 Dec: yes) */'))
f = R / 'index.html'; s = f.read_text(); assert "BUILD = 'v886'" in s; f.write_text(s.replace("BUILD = 'v886'", "BUILD = 'v887'"))
