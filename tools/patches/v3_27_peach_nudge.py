#!/usr/bin/env python3
"""v3.27 (Neil 27 Dec: 'peach national logo could shift like a pixel left in the course selector'): Peach National's crest
sits 1 px further left in its selector circle (crestBg: background-position calc(50% - 1px) 50%). Idempotent."""
import re, os
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'src')
p = os.path.join(R, 'js', 'gm-holes.js'); s = open(p, encoding='utf-8').read()
a = "+ (PV_CREST && c.id === 'pinevalley' ? ';background-position:50% 74%' : '');"
b = "+ (PV_CREST && c.id === 'pinevalley' ? ';background-position:50% 74%' : c.id === 'augusta' ? ';background-position:calc(50% - 1px) 50%' /* v3.27 (Neil 27 Dec): a pixel left */ : '');"
if b not in s:
    assert s.count(a) == 1; open(p, 'w', encoding='utf-8').write(s.replace(a, b))
p = os.path.join(R, 'index.html'); h = open(p, encoding='utf-8').read(); m = re.search(r"BUILD = 'v([0-9.]+)'", h)
if float(m.group(1)) < 3.27: open(p, 'w', encoding='utf-8').write(re.sub(r"BUILD = 'v[0-9.]+'", "BUILD = 'v3.27'", h, count=1))
print('ok')
