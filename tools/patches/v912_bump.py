# v912: perf2_growgpu.py (GROW_GPU) applied on v911, then this bump
from pathlib import Path
f = Path(__file__).resolve().parents[2] / 'src/index.html'; s = f.read_text()
if "BUILD = 'v911'" in s: f.write_text(s.replace("BUILD = 'v911'", "BUILD = 'v912'"))
