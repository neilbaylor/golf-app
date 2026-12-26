#!/usr/bin/env python3
"""v3.19 (Neil 26 Dec: v3.18's snap 'slightly better but I prefer the old look very slightly'): the tutorial spotlight's HUD fade
is back (TUT_DIM_SNAP and ?tutfade deleted), made cheaper without changing what is seen (TUT_DIM_LEAN):
 - of the 49 pieces dim() darkened at the first spotlight, 35 are not drawn at all (display none / hidden / no size): they still
   get the dark filter (so they are dim if they appear during the step) but no fade: nothing to see fading;
 - three empty full-screen effect layers (#pcBars and #pcFade while the pin cam is off, #mpFx with nothing in it) are left out:
   a filter on them made the phone keep three full-screen filtered layers through the fade, showing nothing.
The 11 pieces that are drawn fade exactly as before. ?tutdimall = as v3.17. Idempotent."""
import re, os
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'src')
def rd(p): return open(os.path.join(R, p), encoding='utf-8').read()
def wr(p, s): open(os.path.join(R, p), 'w', encoding='utf-8').write(s)
def sub(s, a, b):
    if b in s: return s
    assert s.count(a) == 1, (a[:70], s.count(a))
    return s.replace(a, b)
t = rd('js/tut.js')
t = sub(t, "if (TUT_SPOT_EASE && !TUT_DIM_SNAP) { el.dataset.tdT = el.style.transition; const ct = getComputedStyle(el).transition; el.style.transition =", "if (TUT_SPOT_EASE) { el.dataset.tdT = el.style.transition; const ct = getComputedStyle(el).transition; el.style.transition =")
t = sub(t, "{ const cts = TUT_SPOT_EASE && !TUT_DIM_SNAP ? todo.map(el => getComputedStyle(el).transition) : null; /* (TUT_DIM_SNAP: no fade, nothing to read) */",
           "{ const cts = TUT_SPOT_EASE ? todo.map(el => { const c = getComputedStyle(el); return TUT_DIM_LEAN && (c.display === 'none' || c.visibility === 'hidden') ? null : c.transition; }) : null; if (cts && TUT_DIM_LEAN) todo.forEach((el, i) => { if (cts[i] !== null && el.offsetWidth === 0 && el.offsetHeight === 0) cts[i] = null; }); /* TUT_DIM_LEAN: null = not drawn: dark at once, no fade (all the reads first, then the writes) */")
t = sub(t, "todo.forEach((el, i) => { if (TUT_SPOT_EASE && !TUT_DIM_SNAP) { el.dataset.tdT = el.style.transition; const ct = cts[i];", "todo.forEach((el, i) => { if (TUT_SPOT_EASE && cts[i] !== null) { el.dataset.tdT = el.style.transition; const ct = cts[i];")
t = sub(t, "for (const c of el.children) rec(c); return; } el.classList.add('tutDim');", "for (const c of el.children) rec(c); return; } if (TUT_DIM_LEAN && ((el.id === 'pcBars' || el.id === 'pcFade') ? !el.classList.contains('on') : el.id === 'mpFx' && !el.firstElementChild)) return; /* TUT_DIM_LEAN: an empty full-screen effect layer */ el.classList.add('tutDim');")
wr('js/tut.js', t)
f = rd('js/gm-flags.js')
f = sub(f, "const TUT_DIM_SNAP = !/[?&]tutfade\\b/.test(location.search); /* v3.18: see tools/patches/v3_18_tut_dim_snap.py */", "const TUT_DIM_LEAN = !/[?&]tutdimall\\b/.test(location.search); /* v3.19: see tools/patches/v3_19_tut_dim_lean.py */")
wr('js/gm-flags.js', f)
c = rd('js/gm-course.js'); c = sub(c, "!/^(prof|black|noflickfix|tutfade|maps|nomaps|", "!/^(prof|black|noflickfix|tutdimall|maps|nomaps|"); wr('js/gm-course.js', c)
h = rd('index.html'); m = re.search(r"BUILD = 'v([0-9.]+)'", h)
if float(m.group(1)) < 3.19: wr('index.html', re.sub(r"BUILD = 'v[0-9.]+'", "BUILD = 'v3.19'", h, count=1))
for fn in ('js/tut.js', 'js/gm-flags.js', 'js/gm-course.js'):
    if 'TUT_DIM_SNAP' in rd(fn) or 'tutfade' in rd(fn): print('left', fn)
print('ok')
