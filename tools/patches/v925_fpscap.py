# v925 (Neil 12 Dec 18:51, "Should we try 30/30fps again?" / "Sure try it"): FPS_CAP back on, alone (v924's INST_SPARSE rollback was the Low Power Mode
# fix). Low Power Mode's OS 30 Hz cap is recognised: the chip reads 30/30 and the resolution isn't stepped down for nothing. null = off, as v924.
import re
from pathlib import Path
R = Path(__file__).resolve().parents[2] / 'src'
f = R / 'js/gm-loop.js'; s = f.read_text()
old = "const FPS_CAP = null; /* v921 (Neil 12 Dec 18:16, Low Power Mode 'worse now'): rolled back; was { lo: 30, hi: 36, work: 12, n: 60, retry: 60000 } */"; assert s.count(old) == 1
f.write_text(s.replace(old, "const FPS_CAP = { lo: 30, hi: 36, work: 12, n: 60, retry: 60000 }; /* v925 (Neil 12 Dec 18:51, 'Sure try it'): back on alone (v921 rolled it back; v924's INST_SPARSE rollback turned out to be the Low Power fix) */"))
f = R / 'index.html'; s = f.read_text(); B = re.search(r"BUILD = 'v(\d+)'", s).group(1); s = s.replace(f"BUILD = 'v{B}'", f"BUILD = 'v{int(B) + 1}'"); f.write_text(s); print('v' + str(int(B) + 1))
