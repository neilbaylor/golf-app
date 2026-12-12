# v886: mpperf_v1.py (MP_REACT_BATCH, MP_STRIP_DIFF) and mpperf_server_v1.py (MP_FRAME_ONCE, REACT_BATCH) applied on v885, then this bump
from pathlib import Path
f = Path(__file__).resolve().parents[2] / 'src/index.html'; s = f.read_text()
if "BUILD = 'v885'" in s: f.write_text(s.replace("BUILD = 'v885'", "BUILD = 'v886'"))
