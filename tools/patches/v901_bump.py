# v901: perf2_profmem.py (PROF_MEM_LITE) applied on v900, then this bump
from pathlib import Path
f = Path(__file__).resolve().parents[2] / 'src/index.html'; s = f.read_text()
if "BUILD = 'v900'" in s: f.write_text(s.replace("BUILD = 'v900'", "BUILD = 'v901'"))
