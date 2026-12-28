#!/usr/bin/env python3
"""v3.51 (Neil 28 Dec 11:23, of the six black-and-white styles: '3 looks great. Let's use it'): Turtle Bay's crest is a
sea turtle seen from above, long swept flippers, a black-and-white line drawing, no eyes (tools/art/turtle_bay_crest.svg
-> .webp.b64, 256x256; drawn to the same height and the same place in its square as the turtle before, so every fit
tuned for that one still holds). Its own drawing, not the real club's logo. Idempotent."""
import re, os
H = os.path.dirname(os.path.abspath(__file__)); R = os.path.join(H, '..', '..', 'src')
new = open(os.path.join(H, '..', 'art', 'turtle_bay_crest.webp.b64')).read().strip(); assert new.startswith('data:image/webp;base64,')
p = os.path.join(R, 'js', 'gm-cdat.js'); s = open(p, encoding='utf-8').read()
m = re.findall(r"const OSLER_LOGO = '(data:image/[a-z]+;base64,[A-Za-z0-9+/=]+)'", s); assert len(m) == 1
if m[0] != new: open(p, 'w', encoding='utf-8').write(s.replace(m[0], new))
p = os.path.join(R, 'index.html'); h = open(p, encoding='utf-8').read(); m = re.search(r"BUILD = 'v([0-9.]+)'", h)
if float(m.group(1)) < 3.51: open(p, 'w', encoding='utf-8').write(re.sub(r"BUILD = 'v[0-9.]+'", "BUILD = 'v3.51'", h, count=1))
print('ok')
