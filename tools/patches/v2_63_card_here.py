#!/usr/bin/env python3
"""CARD_HERE test switch (Neil's v2.62 Mali tablet log, 24 Dec: all five 1.3-1.7 s chip stalls start within 0.1 s of buildOuterG ending in a background build of a Clover Links back-nine hole, the step
that makes Clover's mountain and farmland cards; CARD_WORKER has painted those in the map worker since v2.51 and the Clover-only stalls are in the logs from v2.52 on): ?cardhere turns CARD_WORKER off
for that tab (the cards painted on the page in slices, as v2.50), to compare on the tablet. Nothing changes without it."""
import os, re
R = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
p = os.path.join(R, 'src/js/gm-flags.js'); s = open(p, encoding='utf-8').read()
a = "const CARD_WORKER = true; /* CARD_WORKER"; b = "const CARD_WORKER = !/[?&]cardhere\\b/.test(location.search); /* (?cardhere, v2.63: off for this tab, to compare on a device: the Clover Links chip stalls) */ /* CARD_WORKER"
if b not in s: assert s.count(a) == 1; s = s.replace(a, b); open(p, 'w', encoding='utf-8').write(s)
p = os.path.join(R, 'src/index.html'); t = open(p, encoding='utf-8').read(); m = re.search(r"BUILD = 'v([0-9.]+)'", t)
if float(m[1]) < 2.63: open(p, 'w', encoding='utf-8').write(t.replace(m[0], "BUILD = 'v2.63'"))
print('CARD_HERE applied')
