# v921 (Neil 12 Dec 18:16-18:18):
#  - FPS_CAP off ("We made some changes to make Low Power mode better (like 30/30 fps) but I think it's worse now. Can we roll those ones back?"):
#    v883's Low Power Mode test (the chip reading 30/30, the resolution kept up at an OS 30 Hz cap) is rolled back: null = the budget and resolution
#    steps as before v883. (SCALE_BACKOFF / SCALE_CEIL stay.)
#  - MP_CARD_NOHUD like single player ("the top hud is fine ... I want it to be like the end of hole modal in single player. The controls at the bottom
#    have slid out"): behind the shared Hole done card only the swing controls slide away; the top HUD and the caddie's bubble stay, as in a solo round.
import re
from pathlib import Path
R = Path(__file__).resolve().parents[2] / 'src'
f = R / 'js/gm-loop.js'; s = f.read_text()
old = "const FPS_CAP = { lo: 30, hi: 36, work: 12, n: 60, retry: 60000 };"; assert s.count(old) == 1
s = s.replace(old, "const FPS_CAP = null; /* v921 (Neil 12 Dec 18:16, Low Power Mode 'worse now'): rolled back; was { lo: 30, hi: 36, work: 12, n: 60, retry: 60000 } */"); f.write_text(s)
f = R / 'index.html'; s = f.read_text()
old = "#app.mpCardUp #bottom{transform:translateY(135%);pointer-events:none}#app.mpCardUp #top,#app.mpCardUp #tr{opacity:0!important;pointer-events:none}"; assert s.count(old) == 1
s = s.replace(old, "#app.mpCardUp #bottom{transform:translateY(135%);pointer-events:none}")
old = "#app.mpCardUp #say{opacity:0!important;pointer-events:none} /* (v919: the caddie's bubble steps aside too) */\n"; assert s.count(old) == 1
s = s.replace(old, "")
B = re.search(r"BUILD = 'v(\d+)'", s).group(1); s = s.replace(f"BUILD = 'v{B}'", f"BUILD = 'v{int(B) + 1}'"); f.write_text(s); print('v' + str(int(B) + 1))
