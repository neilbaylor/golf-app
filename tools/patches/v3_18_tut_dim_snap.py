#!/usr/bin/env python3
"""v3.18 TUT_DIM_SNAP (Neil 26 Dec, 'Option 2 is fine if it won't stutter'; the small hitch 'when the first mask comes up to show
you how to swing'): a tutorial spotlight's dimmed HUD pieces (about 50 elements) go dark at once instead of each easing its
filter down over 0.6 s (0.35 s on later steps): that fade repainted every one of them on every frame of the ease. The dim over
the course still eases in as before (TUT_SPOT_EASE's times), and the lit pieces are unchanged. The per-element transition read
(a style pass) goes too. ?tutfade = the HUD fades as v3.17. Idempotent."""
import re, os
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'src')
def rd(p): return open(os.path.join(R, p), encoding='utf-8').read()
def wr(p, s): open(os.path.join(R, p), 'w', encoding='utf-8').write(s)
def sub(s, a, b):
    if b in s: return s
    assert s.count(a) == 1, (a[:70], s.count(a))
    return s.replace(a, b)
t = rd('js/tut.js')
t = sub(t, "if (TUT_SPOT_EASE) { el.dataset.tdT = el.style.transition; const ct = getComputedStyle(el).transition; el.style.transition =", "if (TUT_SPOT_EASE && !TUT_DIM_SNAP) { el.dataset.tdT = el.style.transition; const ct = getComputedStyle(el).transition; el.style.transition =")
t = sub(t, "{ const cts = TUT_SPOT_EASE ? todo.map(el => getComputedStyle(el).transition) : null;", "{ const cts = TUT_SPOT_EASE && !TUT_DIM_SNAP ? todo.map(el => getComputedStyle(el).transition) : null; /* (TUT_DIM_SNAP: no fade, nothing to read) */")
t = sub(t, "todo.forEach((el, i) => { if (TUT_SPOT_EASE) { el.dataset.tdT = el.style.transition; const ct = cts[i];", "todo.forEach((el, i) => { if (TUT_SPOT_EASE && !TUT_DIM_SNAP) { el.dataset.tdT = el.style.transition; const ct = cts[i];")
wr('js/tut.js', t)
f = rd('js/gm-flags.js')
a = "const TUT_SPOT_EASE = { first: .6, rest: .35 };"
b = "const TUT_DIM_SNAP = !/[?&]tutfade\\b/.test(location.search); /* v3.18: see tools/patches/v3_18_tut_dim_snap.py */\n" + a
if "const TUT_DIM_SNAP" not in f: assert f.count(a) == 1; f = f.replace(a, b)
wr('js/gm-flags.js', f)
c = rd('js/gm-course.js'); c = sub(c, "!/^(prof|black|noflickfix|maps|nomaps|", "!/^(prof|black|noflickfix|tutfade|maps|nomaps|"); wr('js/gm-course.js', c)
h = rd('index.html'); m = re.search(r"BUILD = 'v([0-9.]+)'", h)
if float(m.group(1)) < 3.18: wr('index.html', re.sub(r"BUILD = 'v[0-9.]+'", "BUILD = 'v3.18'", h, count=1))
print('ok')
