# v913: perf2_sparse.py (INST_SPARSE) applied on v912, then this bump
from pathlib import Path
f = Path(__file__).resolve().parents[2] / 'src/index.html'; s = f.read_text()
if "BUILD = 'v912'" in s: f.write_text(s.replace("BUILD = 'v912'", "BUILD = 'v913'"))
