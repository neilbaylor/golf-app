# v883: perf_v1.py (FPS_CAP, SCALE_BACKOFF, CULL_LIST_GHOST, HOME_CULL_DRAWN, SND_WARM) and perf_hud_v1.py (KG_FAST, TT_CLIP, GLINT_GPU; PLUNGER_SPRING off) applied on v882, then this bump
from pathlib import Path
f = Path(__file__).resolve().parents[2] / 'src/index.html'; s = f.read_text()
if "BUILD = 'v882'" in s: f.write_text(s.replace("BUILD = 'v882'", "BUILD = 'v883'"))
