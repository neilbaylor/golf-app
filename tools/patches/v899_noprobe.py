# v899 (Neil 12 Dec 14:20, "good now" - the splash title holds still): the layout probe / title watch is off (LAYOUT_PROBE false).
# It read the title's position and the splash's styles on every frame for the first 8 s of each launch (a forced layout per frame while the game boots)
# and kept the log in localStorage tp_lp. Turn it back on (true) to collect a log again: tap the version label 3 times.
from pathlib import Path
R = Path(__file__).resolve().parents[2] / 'src'
f = R / 'index.html'; s = f.read_text()
old = "(function () { const LAYOUT_PROBE = true; if (!LAYOUT_PROBE) return;"
assert s.count(old) == 1, old
s = s.replace(old, "(function () { const LAYOUT_PROBE = false; /* (v899, Neil 12 Dec: the title is steady now) */ if (!LAYOUT_PROBE) { try { localStorage.removeItem('tp_lp'); } catch (e) {} return; }")
assert "BUILD = 'v898'" in s
s = s.replace("BUILD = 'v898'", "BUILD = 'v899'")
f.write_text(s)
print('layout probe off')
