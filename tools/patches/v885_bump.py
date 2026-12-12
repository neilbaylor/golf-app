# v885: perf_boot_v1.py (READ_FAST: the green-reading grid's near-the-green test and contour ends, identical output) applied on v884, then this bump
from pathlib import Path
f = Path(__file__).resolve().parents[2] / 'src/index.html'; s = f.read_text()
if "BUILD = 'v884'" in s: f.write_text(s.replace("BUILD = 'v884'", "BUILD = 'v885'"))
