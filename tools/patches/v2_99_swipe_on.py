#!/usr/bin/env python3
"""v2.99 (Neil 25 Dec 22:53: "It looks good on iPhone. Let's turn it on for all and I'll let you know if it's bad on tablet"). SWIPE (v2.76: the sky dip's layer kept, the caddie's set-up held 0.3 s after a course
switch on the home screen) is on for everyone; ?noswipekeep = off, as v2.98 (?noswipe still turns it off together with SWIPE_PIN)."""
import os, re
R = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
def edit(f, a, b):
    p = os.path.join(R, f); s = open(p, encoding='utf-8').read()
    if b in s: return
    assert s.count(a) == 1, (f, s.count(a), a[:80]); open(p, 'w', encoding='utf-8').write(s.replace(a, b))
edit('src/index.html', "const SWIPE = /[?&]swipe\\b/.test(location.search) && !/[?&]noswipe\\b/.test(location.search) ? { cad: 300 } : null;", "const SWIPE = !/[?&]noswipekeep\\b/.test(location.search) && !/[?&]noswipe\\b/.test(location.search) ? { cad: 300 } : null; /* v2.99 (Neil 25 Dec 22:53): on for everyone; ?noswipekeep = off */")
edit('src/js/gm-prof.js', "· ?swipe ${so ? 'on' : 'off'}: the dip's layer", "· SWIPE ${so ? 'on (?noswipekeep = off)' : 'off'}: the dip's layer")
p = os.path.join(R, 'src/index.html'); t = open(p, encoding='utf-8').read(); m = re.search(r"BUILD = 'v([0-9.]+)'", t)
if float(m[1]) < 2.99: open(p, 'w', encoding='utf-8').write(t.replace(m[0], "BUILD = 'v2.99'"))
print('SWIPE on')
