#!/usr/bin/env python3
r"""v3.69 (Neil 28 Dec 23:33, a screenshot of the tutorial's "Pick Pitch" step with the club sheet open: "Is the
player speech bubble on top here? It should be").
It was not: the bubble (#say, z-index 8) sat under the club sheet's backdrop (#scrim, z-index 10, a 28% dark wash),
so the line telling the player what to pick was greyed while the sheet was open. In the tutorial the bubble is now
above the backdrop and the sheet (html #say, z-index 12: the tutorial style sheet sits before the page main one, so the rule needs the extra weight; only while the tutorial runs).
Idempotent."""
import re, os
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'src')
p = os.path.join(R, 'js', 'tut.js'); s = open(p, encoding='utf-8').read()
A = "#tutO .ok{background:var(--sun);font-size:14px;padding:7px 12px 5px}"
N = "html #say{z-index:12} /* v3.69 (Neil 28 Dec 23:33): the bubble above the club sheet's backdrop (z 10) and the sheet (11) in the tutorial */ " + A
if "html #say{z-index:12}" not in s:
    assert s.count(A) == 1; open(p, 'w', encoding='utf-8').write(s.replace(A, N))
p = os.path.join(R, 'index.html'); h = open(p, encoding='utf-8').read(); m = re.search(r"BUILD = 'v([0-9.]+)'", h)
if float(m.group(1)) < 3.69: open(p, 'w', encoding='utf-8').write(re.sub(r"BUILD = 'v[0-9.]+'", "BUILD = 'v3.69'", h, count=1))
print('ok')
