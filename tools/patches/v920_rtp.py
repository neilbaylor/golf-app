# v920 (Neil 12 Dec 18:00, "On the course record modal from the Home Screen move the pink score a couple px left"): the board's to-par (.rtp) 2 px left.
import re
from pathlib import Path
R = Path(__file__).resolve().parents[2] / 'src'
f = R / 'index.html'; s = f.read_text()
old = ".recRow .rtp{font:19px/1 var(--font-display);color:#c41f62;padding-top:2px;text-align:right}"; assert s.count(old) == 1
s = s.replace(old, old + "\n.recRow .rtp{position:relative;left:-2px} /* REC_RTP_LEFT (v920, Neil 12 Dec: 'a couple px left') */")
B = re.search(r"BUILD = 'v(\d+)'", s).group(1); s = s.replace(f"BUILD = 'v{B}'", f"BUILD = 'v{int(B) + 1}'"); f.write_text(s); print('v' + str(int(B) + 1))
