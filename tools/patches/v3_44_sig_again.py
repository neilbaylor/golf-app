#!/usr/bin/env python3
"""v3.44: label bump only. v3.43 was built once more after a last source change WITHOUT tools/hk_sig.js run again, so it
shipped with no per-hole fingerprints (HOLE_SIG null: devices signed by the build and worked their kept hole numbers,
tufts and putt grids out again: Neil's tablet report 27 Dec 23:12, cover up at 10.5 s for 8.5). Always: build, hk_sig,
build, and read build.py's whole output for the HOLE_SIG warning. Idempotent."""
import re, os
p = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'src', 'index.html'); h = open(p, encoding='utf-8').read(); m = re.search(r"BUILD = 'v([0-9.]+)'", h)
if float(m.group(1)) < 3.44: open(p, 'w', encoding='utf-8').write(re.sub(r"BUILD = 'v[0-9.]+'", "BUILD = 'v3.44'", h, count=1))
print('ok')
