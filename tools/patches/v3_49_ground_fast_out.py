#!/usr/bin/env python3
"""v3.49: the ?groundfast test link (v3.48) is deleted (Neil 25 Dec: every test switch gets tested and turned on, or
deleted). His slow tablet (Adreno 619, 0.75x, Clover 10-16, v3.48, ?prof&probe=ground&groundfast, 13 stands, old and
new measured back to back): both changes together saved a median 0.1 ms (7 stands faster, 6 slower, -3.0 to +2.3);
A alone (the grade test once a frame) +0.5 ms (9 of 13 faster); B alone (the detail read out of its branch) -0.3 ms
(8 of 13 slower). Nothing outside the noise, so the ground's shader stays as it was. What the three ?probe=ground runs
say about the ground on that chip: about 3.5 ms a frame, 2.5 of it the colouring; the 4x sharpening costs nothing;
the grass detail and the tint about 1 ms each and both are seen. Do not re-run v3_48_ground_fast.py.
This runs v3.48's own edits backwards (each new text put back to the old). ?prof&probe=ground stays. Idempotent."""
import re, os
H = os.path.dirname(os.path.abspath(__file__)); src = open(os.path.join(H, 'v3_48_ground_fast.py'), encoding='utf-8').read()
a = "        if b in s: continue\n        assert s.count(a) == 1, (path, a[:80], s.count(a)); s = s.replace(a, b)\n"; assert src.count(a) == 1
src = src.replace(a, "        if b not in s: continue\n        assert s.count(b) == 1, (path, b[:80], s.count(b)); s = s.replace(b, a)\n") # (each edit backwards: where the new text stands, the old goes back)
cut = src.index("p = os.path.join(R, 'index.html')"); src = src[:cut]
exec(compile(src, 'v3_48_backwards', 'exec'), {'__file__': os.path.join(H, 'v3_48_ground_fast.py'), '__name__': 'back'})
p = os.path.join(H, '..', '..', 'src', 'index.html'); h = open(p, encoding='utf-8').read(); m = re.search(r"BUILD = 'v([0-9.]+)'", h)
if float(m.group(1)) < 3.49: open(p, 'w', encoding='utf-8').write(re.sub(r"BUILD = 'v[0-9.]+'", "BUILD = 'v3.49'", h, count=1))
print('ok')
