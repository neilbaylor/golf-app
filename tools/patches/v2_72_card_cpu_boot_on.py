#!/usr/bin/env python3
"""CARD_CPU_BOOT on for everyone (Neil's Adreno tablet, v2.71, 24 Dec 23:21, Clover Links 10 as the page's own hole with ?cardcpu: 'first set-up' to 'first draw' 0.72 s and the cover up at 8.3 s;
the same start without it: 6.0 s and 7.9 s there, covers at 13.5 s and 15.6 s). The page's own hole paints Clover's farmland and mountain cards in ordinary memory, as every later hole already does
(CARD_CPU), so the first draw no longer waits while Android Chrome rasterises a GPU-backed canvas. ?cardgpu = as v2.70 for this tab, to compare."""
import os, re
R = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
p = os.path.join(R, 'src/js/gm-flags.js'); s = open(p, encoding='utf-8').read()
a = "const CARD_CPU_BOOT = /[?&]cardcpu\\b/.test(location.search); /* (?cardcpu, v2.71, a test switch, OFF without it: the cards of the page's own hole in ordinary memory too: the Adreno tablet's 6 s first draw) */"
b = "const CARD_CPU_BOOT = !/[?&]cardgpu\\b/.test(location.search); /* CARD_CPU_BOOT (v2.72, Neil's Adreno tablet: the first draw of a Clover Links 10 start 6.0-7.9 s -> 0.72 s with it, the cover up at 8.3 s for 13.5-15.6 s): ON: the cards of the page's own hole in ordinary memory too. ?cardgpu = as v2.70 for this tab */"
if b not in s: assert s.count(a) == 1; s = s.replace(a, b); open(p, 'w', encoding='utf-8').write(s)
p = os.path.join(R, 'src/index.html'); t = open(p, encoding='utf-8').read(); m = re.search(r"BUILD = 'v([0-9.]+)'", t)
if float(m[1]) < 2.72: open(p, 'w', encoding='utf-8').write(t.replace(m[0], "BUILD = 'v2.72'"))
print('CARD_CPU_BOOT on')
