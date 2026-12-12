# v926 (Neil 12 Dec 18:58, "I think it was better low power mode v924"): FPS_CAP off again, for good (v925's retry felt worse). null = as v924.
import re
from pathlib import Path
R = Path(__file__).resolve().parents[2] / 'src'
f = R / 'js/gm-loop.js'; s = f.read_text()
old = "const FPS_CAP = { lo: 30, hi: 36, work: 12, n: 60, retry: 60000 }; /* v925"; assert s.count(old) == 1
f.write_text(s.replace(old, "const FPS_CAP = null; /* v926 (Neil 12 Dec 18:58: 'better ... v924'): off for good; was { lo: 30, hi: 36, work: 12, n: 60, retry: 60000 } */ /* v925"))
f = R / 'index.html'; s = f.read_text(); B = re.search(r"BUILD = 'v(\d+)'", s).group(1); s = s.replace(f"BUILD = 'v{B}'", f"BUILD = 'v{int(B) + 1}'"); f.write_text(s); print('v' + str(int(B) + 1))
