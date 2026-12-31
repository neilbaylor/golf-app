#!/usr/bin/env python3
r"""v4.08 (Neil 31 Dec 00:04, option A of the wordings shown): the tutorial's bubble at the club card says "Now tap Pitch." (was "Pick Pitch: high and soft."). Idempotent."""
import os, re
H = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..')
def rd(f): return open(os.path.join(H, f), encoding='utf-8').read()
def wr(f, s): open(os.path.join(H, f), 'w', encoding='utf-8').write(s)
f = 'src/js/tut.js'; s = rd(f); a = "'Pick Pitch: high and soft.'"
if "'Now tap Pitch.'" not in s: assert s.count(a) == 1; wr(f, s.replace(a, "'Now tap Pitch.'"))
f = 'src/index.html'; s = rd(f); m = re.search(r"BUILD = 'v([0-9.]+)'", s)
if float(m.group(1)) < 4.08: wr(f, s.replace(m.group(0), "BUILD = 'v4.08'"))
