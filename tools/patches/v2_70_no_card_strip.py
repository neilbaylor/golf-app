#!/usr/bin/env python3
"""CARD_STRIP removed (Neil's iPhone, 24 Dec 22:09: a plain ?prof run on Clover Links 10-17 with no switch had no frame over 50 ms in play; 'No cardstrip that time'): v2.65's CARD_WORKER off is what
ended the phone's 170-210 ms frames, so the ?cardstrip test switch of v2.69 is taken out again. Clover's mountain card goes up as it did in v2.68."""
import os, re
R = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
p = os.path.join(R, 'src/js/gm-flags.js'); s = open(p, encoding='utf-8').read()
s2 = re.sub(r"\nconst CARD_STRIP = [^\n]*", "", s)
if s2 != s: open(p, 'w', encoding='utf-8').write(s2)
p = os.path.join(R, 'src/js/gm-scenery.js'); s = open(p, encoding='utf-8').read()
a = " if (CARD_STRIP) tex.__upOnce = true; /* CARD_STRIP: its first upload with this hole's (upload()'s bands) */"
if a in s: assert s.count(a) == 1; open(p, 'w', encoding='utf-8').write(s.replace(a, ''))
p = os.path.join(R, 'src/index.html'); t = open(p, encoding='utf-8').read(); m = re.search(r"BUILD = 'v([0-9.]+)'", t)
if float(m[1]) < 2.70: open(p, 'w', encoding='utf-8').write(t.replace(m[0], "BUILD = 'v2.70'"))
print('CARD_STRIP removed')
