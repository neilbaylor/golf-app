# v924 (Neil 12 Dec 18:46, "Still feels slower in low power mode. Maybe that's our perf change from earlier that you mentioned might even make slow
# devices worse?"): INST_SPARSE off - v913's upload-only-the-changed-slots (many small buffer uploads a frame, which can cost more than one big one on
# some mobile GPU drivers) is rolled back to one range per buffer, as v912. GROW_GPU (v912) and the rest stay.
import re
from pathlib import Path
R = Path(__file__).resolve().parents[2] / 'src'
f = R / 'js/gm-course.js'; s = f.read_text(); old = "const INST_SPARSE = { gap: 32 };"; assert s.count(old) == 1
f.write_text(s.replace(old, "const INST_SPARSE = null; /* v924 (Neil 12 Dec 18:46, Low Power Mode still slower): rolled back; was { gap: 32 } */"))
f = R / 'index.html'; s = f.read_text(); B = re.search(r"BUILD = 'v(\d+)'", s).group(1); s = s.replace(f"BUILD = 'v{B}'", f"BUILD = 'v{int(B) + 1}'"); f.write_text(s); print('v' + str(int(B) + 1))
