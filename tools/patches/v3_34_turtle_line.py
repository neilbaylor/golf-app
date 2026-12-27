#!/usr/bin/env python3
"""v3.34 (Neil 27 Dec: 'maybe it should be black and white' ... 'Let's do turtle 3'): Turtle Bay's crest is the turtle as
a black-and-white line drawing (tools/art/turtle_bay_crest.svg -> .webp.b64, 256x256 as before). Idempotent."""
import re, os
H = os.path.dirname(os.path.abspath(__file__)); R = os.path.join(H, '..', '..', 'src')
new = open(os.path.join(H, '..', 'art', 'turtle_bay_crest.webp.b64')).read().strip(); assert new.startswith('data:image/webp;base64,')
p = os.path.join(R, 'js', 'gm-cdat.js'); s = open(p, encoding='utf-8').read()
m = re.findall(r"const OSLER_LOGO = '(data:image/[a-z]+;base64,[A-Za-z0-9+/=]+)'", s); assert len(m) == 1
if m[0] != new: open(p, 'w', encoding='utf-8').write(s.replace(m[0], new))
p = os.path.join(R, 'index.html'); h = open(p, encoding='utf-8').read(); m = re.search(r"BUILD = 'v([0-9.]+)'", h)
if float(m.group(1)) < 3.34: open(p, 'w', encoding='utf-8').write(re.sub(r"BUILD = 'v[0-9.]+'", "BUILD = 'v3.34'", h, count=1))
print('ok')
