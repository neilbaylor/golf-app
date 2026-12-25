#!/usr/bin/env python3
"""FACE_FADE off by default (v2.84): with the fade working, the faces show a ghost over their home tiles for ~150 ms (they are still flying when it starts); today's instant vanish hides that.
Shown to Neil 25 Dec; until he picks, as v2.81. ?facefade = the 0.2 s fade for this tab. CALM_PICK (the same patch) stays on."""
import os, glob
R = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
a = "const FACE_FADE = !/[?&]nofacefade\\b/.test(location.search);"; b = "const FACE_FADE = /[?&]facefade\\b/.test(location.search); /* (v2.84: OFF without ?facefade: a ghost image while the faces still fly; Neil to pick) */"
n = 0
for p in [os.path.join(R, 'src/index.html')] + sorted(glob.glob(os.path.join(R, 'src/js/*.js'))):
    s = open(p, encoding='utf-8').read()
    if b in s: n += 1
    elif a in s: assert s.count(a) == 1; open(p, 'w', encoding='utf-8').write(s.replace(a, b)); n += 1
assert n == 1, n
print('FACE_FADE off')
