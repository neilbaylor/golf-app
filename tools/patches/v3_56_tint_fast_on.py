#!/usr/bin/env python3
r"""v3.56: TINT_FAST on for everyone (?notintfast = the old shader). Neil's Adreno 619 tablet, v3.54,
?prof&probe=ground&tintfast (28 Dec 15:18): the ground shader with its grade test once a frame saved a median 0.5 ms of
an 11 ms frame, faster at 8 of 9 stands (0.4 0.5 0.5 0.1 1.4 0.0 -0.4 0.5 0.7); the same change measured 0.5 ms, 9 of
13, inside v3.48's ?groundfast run. Same pixels (tee views 0 differing pixels on Clover 11, Coniferous 2, Fox 5).
The ?tintfast test link is gone (25 Dec 20:41: every test switch is turned on or deleted).
Idempotent."""
import re, os
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'src')
p = os.path.join(R, 'js', 'gm-flags.js'); s = open(p, encoding='utf-8').read()
a = "const TINT_FAST = /[?&]tintfast\\b/.test(location.search); /* v3.50 test link (tools/patches/v3_50_tint_fast.py):"
b = "const TINT_FAST = !/[?&]notintfast\\b/.test(location.search); /* on since v3.56 (tablet: median 0.5 ms saved, 8 of 9 stands; ?notintfast = the old shader; tools/patches/v3_50_tint_fast.py, v3_56_tint_fast_on.py):"
if b not in s:
    assert s.count(a) == 1; open(p, 'w', encoding='utf-8').write(s.replace(a, b))
p = os.path.join(R, 'js', 'gm-prof.js'); s = open(p, encoding='utf-8').read()
a = "?probe=ground with ?tintfast: ms"; b = "?probe=ground (TINT_FAST on; ?notintfast = off): ms"
if b not in s:
    assert s.count(a) == 1; open(p, 'w', encoding='utf-8').write(s.replace(a, b))
p = os.path.join(R, 'index.html'); h = open(p, encoding='utf-8').read(); m = re.search(r"BUILD = 'v([0-9.]+)'", h)
if float(m.group(1)) < 3.56: open(p, 'w', encoding='utf-8').write(re.sub(r"BUILD = 'v[0-9.]+'", "BUILD = 'v3.56'", h, count=1))
print('ok')
