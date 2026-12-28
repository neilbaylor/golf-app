#!/usr/bin/env python3
"""v3.45: GRAIN_IN on for everyone (Neil 27 Dec 23:25, 'Yes it looks good'); ?nograinin = as before (the grain's own
full-screen pass). His slow tablet (Adreno 619, v3.43, ?prof&probe&grainin): the folded frame was faster than the old
way at 10 of 12 stands, median 0.9 ms of an 11.1 ms frame, 842 shaders, none refused. His iPhone: 4 of 5 stands equal
or faster (median 0.5 ms on a 1 ms clock), 1120 shaders, none refused. Idempotent."""
import re, os
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'src')
def sub(path, a, b):
    p = os.path.join(R, path); s = open(p, encoding='utf-8').read()
    if b in s: return
    assert s.count(a) == 1, a[:60]; open(p, 'w', encoding='utf-8').write(s.replace(a, b))
sub('js/gm-flags.js', r"const GRAIN_IN = /[?&]grainin\b/.test(location.search) ? (() => { /* v3.43 test link (tools/patches/v3_43_grain_in.py): the paper grain multiplied in every material's own shader, its full-screen pass not drawn */",
    r"const GRAIN_IN = !/[?&]nograinin\b/.test(location.search) ? (() => { /* GRAIN_IN (v3.43 as a test link, on since v3.45: Neil 27 Dec 'Yes it looks good'; his tablet 0.9 ms a frame faster; tools/patches/v3_43_grain_in.py): the paper grain multiplied in every material's own shader, its full-screen pass not drawn. ?nograinin = the pass, as before */")
sub('js/gm-prof.js', "L.push('', `grain in the main draw (?grainin): ", "L.push('', `grain in the main draw (GRAIN_IN; ?nograinin = off): ")
p = os.path.join(R, 'index.html'); h = open(p, encoding='utf-8').read(); m = re.search(r"BUILD = 'v([0-9.]+)'", h)
if float(m.group(1)) < 3.45: open(p, 'w', encoding='utf-8').write(re.sub(r"BUILD = 'v[0-9.]+'", "BUILD = 'v3.45'", h, count=1))
print('ok')
