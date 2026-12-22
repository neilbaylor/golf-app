#!/usr/bin/env python3
"""READ_APP off (Neil 22 Dec 13:44: "Let's go back to no arrows on approach shots at all, the way it used to be. But they're good on pitches"): approach shots as in v2.10; pitches, flops, sand shots and putts keep
their arrows, in the air too (READ_AIR). Idempotent; needs v2_11_read_app.py first."""
import os, re
R = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
p = os.path.join(R, 'src/js/gm-flags.js'); s = open(p, encoding='utf-8').read(); b = "const READ_APP = 0; /* (off: Neil 22 Dec 13:44, \"back to no arrows on approach shots\") READ_APP"
if b not in s:
    a = "const READ_APP = 260; /* READ_APP"; assert s.count(a) == 1; open(p, 'w', encoding='utf-8').write(s.replace(a, b))
p = os.path.join(R, 'src/index.html'); t = open(p, encoding='utf-8').read(); u = re.sub(r"BUILD = 'v[0-9.]+'", "BUILD = 'v2.12'", t, count=1)
if u != t: open(p, 'w', encoding='utf-8').write(u)
print('READ_APP off')
