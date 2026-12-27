#!/usr/bin/env python3
"""v3.28 (Neil 27 Dec: 'Could the turtle also be a touch bigger in its circle?'): Turtle Bay's crest is drawn at 92% of
its selector circle (was 82%; crestBg). Idempotent."""
import re, os
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'src')
p = os.path.join(R, 'js', 'gm-holes.js'); s = open(p, encoding='utf-8').read()
a = "c.id === 'hunt' ? 96 : /* (v3.26"
b = "c.id === 'osler' ? 92 : /* (v3.28, Neil 27 Dec: the turtle a touch bigger) */ c.id === 'hunt' ? 96 : /* (v3.26"
if b not in s:
    assert s.count(a) == 1; open(p, 'w', encoding='utf-8').write(s.replace(a, b))
p = os.path.join(R, 'index.html'); h = open(p, encoding='utf-8').read(); m = re.search(r"BUILD = 'v([0-9.]+)'", h)
if float(m.group(1)) < 3.28: open(p, 'w', encoding='utf-8').write(re.sub(r"BUILD = 'v[0-9.]+'", "BUILD = 'v3.28'", h, count=1))
print('ok')
