#!/usr/bin/env python3
r"""v3.91 (Neil 29 Dec 21:56, "Maybe 200ms instead"): the tutorial's blue cards stay up at least 1.5 s before they fade (was 1.7). Idempotent."""
import re, os
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'src')
def rd(p): return open(os.path.join(R, p), encoding='utf-8').read()
def wr(p, s): open(os.path.join(R, p), 'w', encoding='utf-8').write(s)
s = rd('js/gm-flags.js'); a = "hold: 180, min: 1700, txt: 220 }; /* min (Neil 11-29:"
if a in s: assert s.count(a) == 1; wr('js/gm-flags.js', s.replace(a, "hold: 180, min: 1500, txt: 220 }; /* (v3.91, Neil 29 Dec: 1700 -> 1500) */ /* min (Neil 11-29:"))
assert 'min: 1500, txt: 220' in rd('js/gm-flags.js')
h = rd('index.html'); m = re.search(r"BUILD = 'v([0-9.]+)'", h)
if float(m.group(1)) < 3.91: wr('index.html', re.sub(r"BUILD = 'v[0-9.]+'", "BUILD = 'v3.91'", h, count=1))
