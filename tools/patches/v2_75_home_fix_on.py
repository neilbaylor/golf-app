#!/usr/bin/env python3
"""HOME_FIX on for everyone (Neil 25 Dec 07:01: "We can ship homefix for everyone"). The home title's pin allows for #boot's drawn scale on tablets (it flipped the title half a pixel every refresh),
and the titles' backdrop has its own layer from the start. ?nohomefix = as v2.72 for this tab, to compare."""
import os, re
R = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
p = os.path.join(R, 'src/index.html'); s = open(p, encoding='utf-8').read()
a = "const HOME_FIX = /[?&]homefix\\b/.test(location.search); /* HOME_FIX (v2.73, a test switch, OFF without ?homefix):"
b = "const HOME_FIX = !/[?&]nohomefix\\b/.test(location.search); /* HOME_FIX (v2.73; ON for everyone since v2.75, Neil 25 Dec; ?nohomefix = as v2.72 for this tab):"
if b not in s: assert s.count(a) == 1; s = s.replace(a, b)
m = re.search(r"BUILD = 'v([0-9.]+)'", s)
if float(m[1]) < 2.75: s = s.replace(m[0], "BUILD = 'v2.75'")
open(p, 'w', encoding='utf-8').write(s)
p = os.path.join(R, 'src/js/gm-prof.js'); t = open(p, encoding='utf-8').read(); n = t.count('?homefix on'), t.count('?homefix ${'); print('prof wording', n)
print('HOME_FIX on')
