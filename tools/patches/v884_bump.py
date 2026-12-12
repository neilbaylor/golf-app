# v884: mp_rejoin_v1.py (DEV_ID, LEAVE_ACK, DEV_SEAT / DEV_SEAT_LIVE) applied on v883, then this bump
from pathlib import Path
f = Path(__file__).resolve().parents[2] / 'src/index.html'; s = f.read_text()
if "BUILD = 'v883'" in s: f.write_text(s.replace("BUILD = 'v883'", "BUILD = 'v884'"))
