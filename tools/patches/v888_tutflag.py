# v888 (Neil 12 Dec 08:17, "tutorial hole flag make the 1 white"): on the tutorial's pink flag the hole number is white with the ink outline (no cream ring)
from pathlib import Path
R = Path(__file__).resolve().parents[2] / 'src'
f = R / 'js/gm-scenery.js'; s = f.read_text()
old = "x.lineWidth = 10; x.strokeStyle = I; x.strokeText(NUM, nx, ny); x.lineWidth = 5; x.strokeStyle = '#fffaf0'; x.strokeText(NUM, nx, ny); x.fillStyle = WF ? '#006649' : PK ? '#1d2a1a'"
assert s.count(old) == 1
s = s.replace(old, "x.lineWidth = 10; x.strokeStyle = I; x.strokeText(NUM, nx, ny); if (!(PK && TUT_FLAG_NUM_WHITE)) { x.lineWidth = 5; x.strokeStyle = '#fffaf0'; x.strokeText(NUM, nx, ny); } x.fillStyle = WF ? '#006649' : PK ? (TUT_FLAG_NUM_WHITE ? '#ffffff' : '#1d2a1a')")
f.write_text(s)
f = R / 'js/gm-holes.js'; s = f.read_text(); old = "const TUT_FLAG_PINK = true;"; assert s.count(old) == 1
f.write_text(s.replace(old, "const TUT_FLAG_NUM_WHITE = true; /* (v888, Neil 12 Dec: the tutorial flag's number white, ink-outlined; false = the ink number in a cream ring) */\nconst TUT_FLAG_PINK = true;"))
f = R / 'index.html'; s = f.read_text(); assert "BUILD = 'v887'" in s; f.write_text(s.replace("BUILD = 'v887'", "BUILD = 'v888'"))
print('tut flag white number in')
