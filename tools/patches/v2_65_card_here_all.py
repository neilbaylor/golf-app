#!/usr/bin/env python3
"""CARD_HERE for everyone (Neil 24 Dec 19:48, the Mali tablet on ?cardhere: 'Cardhere seems to have fixed it. Much better now'): CARD_WORKER off. Clover Links' mountain and farmland cards are painted
on the page in slices again, as v2.50; the map worker painting them (v2.51) stalled the graphics chip 1.3-1.7 s once per back-nine hole and on the way home, on both tablets (5-6 s on the Adreno).
?cardworker = on for this tab, to compare. Don't turn it back on without a tablet report."""
import os, re
R = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
p = os.path.join(R, 'src/js/gm-flags.js'); s = open(p, encoding='utf-8').read()
a = "const CARD_WORKER = !/[?&]cardhere\\b/.test(location.search); /* (?cardhere, v2.63: off for this tab, to compare on a device: the Clover Links chip stalls) */"
b = "const CARD_WORKER = /[?&]cardworker\\b/.test(location.search); /* CARD_HERE (v2.65, Neil's Mali tablet: 'Cardhere seems to have fixed it'): OFF: the map worker painting these cards stalled the chip 1.3-1.7 s a Clover Links back-nine hole (5-6 s on the Adreno tablet). ?cardworker = on for this tab. Not back on without a tablet report */"
if b not in s: assert s.count(a) == 1; s = s.replace(a, b); open(p, 'w', encoding='utf-8').write(s)
p = os.path.join(R, 'src/index.html'); t = open(p, encoding='utf-8').read(); m = re.search(r"BUILD = 'v([0-9.]+)'", t)
if float(m[1]) < 2.65: open(p, 'w', encoding='utf-8').write(t.replace(m[0], "BUILD = 'v2.65'"))
print('CARD_HERE_ALL applied')
