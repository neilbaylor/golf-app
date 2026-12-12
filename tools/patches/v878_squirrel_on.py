# v878 (Neil 11 Dec 23:59): squirrel sound B (the scamper) on: it plays when a squirrel near the ball or camera (and on screen) starts a run, at most once a hole
from pathlib import Path
R = Path(__file__).resolve().parents[2] / 'src'
f = R / 'js/gm-shot.js'; s = f.read_text(); assert s.count('SND_SQUIRREL = null;') == 1
f.write_text(s.replace('SND_SQUIRREL = null;', "SND_SQUIRREL = 'b'; /* (v878, Neil 11 Dec 23:59: B, the scamper) */"))
print('squirrel b on')
