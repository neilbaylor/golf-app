#!/usr/bin/env python3
r"""v3.62 (Neil 28 Dec 19:20: "Let's make it 30px"): AIM_BACK's band above the control strip in which a touch does not
aim goes from 28 to 30 px. Idempotent."""
import re, os
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'src')
p = os.path.join(R, 'js', 'gm-shot.js'); s = open(p, encoding='utf-8').read()
a = "const AIM_BACK = { near: 28, pad: 22,"; b = "const AIM_BACK = { near: 30, pad: 22,"
if b not in s:
    assert s.count(a) == 1; open(p, 'w', encoding='utf-8').write(s.replace(a, b))
p = os.path.join(R, 'index.html'); h = open(p, encoding='utf-8').read(); m = re.search(r"BUILD = 'v([0-9.]+)'", h)
if float(m.group(1)) < 3.62: open(p, 'w', encoding='utf-8').write(re.sub(r"BUILD = 'v[0-9.]+'", "BUILD = 'v3.62'", h, count=1))
print('ok')
