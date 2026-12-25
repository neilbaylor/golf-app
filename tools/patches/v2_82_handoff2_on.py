#!/usr/bin/env python3
"""HAND_OFF2 on for everyone (Neil 25 Dec 11:19, "Default", after trying ?handoff2 on his phone: "Handoff2 works well on my phone"). ?nohandoff2 = as v2.81."""
import os, re, glob
R = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
a = "const HAND_OFF2 = /[?&]handoff2\\b/.test(location.search);"; b = "const HAND_OFF2 = !/[?&]nohandoff2\\b/.test(location.search); /* (on for everyone since v2.82, Neil 25 Dec; ?nohandoff2 = as v2.81) */"
n = 0
for p in [os.path.join(R, 'src/index.html')] + sorted(glob.glob(os.path.join(R, 'src/js/*.js'))):
    s = open(p, encoding='utf-8').read()
    if b in s: n += 1
    elif a in s: assert s.count(a) == 1; open(p, 'w', encoding='utf-8').write(s.replace(a, b)); n += 1
assert n == 1, n
p = os.path.join(R, 'src/index.html'); t = open(p, encoding='utf-8').read(); m = re.search(r"BUILD = 'v([0-9.]+)'", t)
if float(m[1]) < 2.82: open(p, 'w', encoding='utf-8').write(t.replace(m[0], "BUILD = 'v2.82'"))
print('HAND_OFF2 on')
