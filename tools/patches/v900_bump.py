# v900: perf2_camz.py (CAM_Z_SNAP) applied on v899, then this bump
from pathlib import Path
f = Path(__file__).resolve().parents[2] / 'src/index.html'; s = f.read_text()
if "BUILD = 'v899'" in s: f.write_text(s.replace("BUILD = 'v899'", "BUILD = 'v900'"))
