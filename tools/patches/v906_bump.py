# v906: perf2_ceil.py (SCALE_CEIL) applied on v905, then this bump
from pathlib import Path
f = Path(__file__).resolve().parents[2] / 'src/index.html'; s = f.read_text()
if "BUILD = 'v905'" in s: f.write_text(s.replace("BUILD = 'v905'", "BUILD = 'v906'"))
