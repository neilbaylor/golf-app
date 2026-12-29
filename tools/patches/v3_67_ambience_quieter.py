#!/usr/bin/env python3
r"""v3.67 (Neil 28 Dec 22:05 "lower bird sounds by 30% volume"; 22:07 "Lower its volume a bit too. 25%" (the wind and
the other nature sounds); 22:08 "Maybe all non club sounds (birds wind etc) goes down 25% (ignore my original 30%").
AMB_VOL = .75: the course's ambience channel (the one gain every bird, the nature layers - leaves, woodpecker,
insects, far-off crow, wind - the gusts, the gulls, the squirrel and the geese play through, SND_SEA_QUIET's `amb`)
opens to 75% where it opened to 100%. The club's sounds (strike, zip, flame) and the ball's (landing, bounces, cup),
the picker's tick, the stings and the music do not go through it and are unchanged. 1 / null = as v3.66.
Idempotent."""
import re, os
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'src')
def rd(p): return open(os.path.join(R, p), encoding='utf-8').read()
def wr(p, s): open(os.path.join(R, p), 'w', encoding='utf-8').write(s)
s = rd('js/gm-shot.js')
A = "const BIRD_BAL = { chick: .85, trill: 1.6, sparrow: 1.25, towhee: 1.15 };"
if 'const AMB_VOL' not in s:
    assert s.count(A) == 1; wr('js/gm-shot.js', s.replace(A, "const AMB_VOL = .75; /* v3.67 (Neil 28 Dec 22:08, \"all non club sounds (birds wind etc) goes down 25%\"; tools/patches/v3_67_ambience_quieter.py): the ambience channel's level when open (birds, nature layers, wind and gusts, gulls, squirrel, geese). The club's and the ball's sounds, the tick, stings and music are not on it. 1 / null = as v3.66 */\n" + A))
s = rd('js/gm-scenery.js')
A = "A.setTargetAtTime(w, t, w ? .03 : .08);"
if 'w * (AMB_VOL || 1)' not in s:
    assert s.count(A) == 1; wr('js/gm-scenery.js', s.replace(A, "A.setTargetAtTime(w * (AMB_VOL || 1), t, w ? .03 : .08); /* AMB_VOL (v3.67): the ambience 25% quieter */"))
h = rd('index.html'); m = re.search(r"BUILD = 'v([0-9.]+)'", h)
if float(m.group(1)) < 3.67: wr('index.html', re.sub(r"BUILD = 'v[0-9.]+'", "BUILD = 'v3.67'", h, count=1))
print('ok')
