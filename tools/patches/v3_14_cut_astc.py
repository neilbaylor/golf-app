#!/usr/bin/env python3
"""v3.14 (no change for players): the on-device map compressor (MAP_ASTC, ?astc: off for everyone since v2.54, its link dead since
v2.91) cut out: its two shader programs and pattern table (ASTC_FS / ASTC_VS / ASTC_CHK / astcPat / astcReady), the encoder
(astcG), its save (akSave), its frame hook (astcTick) and its ?prof line. Kept, because the ready-made maps use them: astcSave /
astcBack (GL state), akExt, akUp, akPic, AKP. ASTC_KEEP (the kept-copy reads) is now plainly false; its dormant code stays.
Idempotent."""
import re, os
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'src')
def rd(p): return open(os.path.join(R, p), encoding='utf-8').read()
def wr(p, s): open(os.path.join(R, p), 'w', encoding='utf-8').write(s)
def cut(s, a, b='', n=1):
    if a not in s: return s
    assert s.count(a) == n, (a[:70], s.count(a))
    return s.replace(a, b)
def cut_lines(s, first, last_next):
    """drop whole lines from the one starting with `first` up to (not including) the one starting with `last_next`"""
    L = s.split('\n'); i = [k for k, l in enumerate(L) if l.startswith(first)]
    if not i: return s
    assert len(i) == 1, first; j = [k for k, l in enumerate(L) if l.startswith(last_next) and k > i[0]]; assert j, last_next
    return '\n'.join(L[:i[0]] + L[j[0]:])
s = rd('js/gm-scenery.js')
s = cut_lines(s, "const MAP_ASTC_ALL = false;", "const MAP_ASTC = ")
L = s.split('\n'); k = [i for i, l in enumerate(L) if l.startswith("const MAP_ASTC = !MAPS_OFF && !ASTC_OFF")]
if k: assert len(re.findall(r'(?:^|; |\*/ )(?:const|let|function) ', L[k[0]])) == 1, 'more on the line'; s = '\n'.join(L[:k[0]] + L[k[0] + 1:])
s = cut(s, "const ASTC_KEEP = !!MAP_ASTC; /* ASTC_KEEP", "const ASTC_KEEP = false; /* (v3.14: the compressor that made these copies is gone; the reads stay dormant) */ /* ASTC_KEEP")
s = cut(s, "return ASTC_KEEP && MAP_DIRECT && !!MAP_STRIPS && !ASTCM.off && !AKP.bad", "return ASTC_KEEP && MAP_DIRECT && !!MAP_STRIPS && !AKP.bad")
s = cut_lines(s, "function akSave(v, px, w, h, lv) {", "function astcSave(gl) {")
s = cut_lines(s, "function* astcG(t, w, h, sv) {", "const PROG_PIN = true;")
s = cut(s, "function astcSave(gl) { /* MAP_ASTC: every piece", "function astcSave(gl) { /* (the ready-made maps' sends and checks) every piece")
wr('js/gm-scenery.js', s)
p = rd('js/gm-loop.js')
p = cut_lines(p, "  function astcTick(now) {", "  function mrSwapTick(now) {")
p = cut(p, "    if (MAP_ASTC) { if (W || HD) ASTCM.q[2]++; else if (astcTick(now)) { ASTCM.q[0]++; return; } else ASTCM.q[1]++; } /* MAP_ASTC: nothing left to build (ASTC_QUIET: frames it worked / waited / had a hole to build first) */\n")
wr('js/gm-loop.js', p)
q = rd('js/gm-prof.js')
m = re.search(r" try \{ if \(MAP_ASTC\) L\.push\(''.*?\} catch \(e\) \{\} /\* MAP_ASTC \*/", q)
if m: assert '\n' not in m.group(0) and m.group(0).count('try {') == 1; q = q.replace(m.group(0), '')
wr('js/gm-prof.js', q)
f = rd('js/gm-flags.js'); f = cut(f, " const ASTC_OFF = true; /* the compressor (?astc) stays off */"); wr('js/gm-flags.js', f)
h = rd('index.html'); m = re.search(r"BUILD = 'v([0-9.]+)'", h)
if float(m.group(1)) < 3.14: wr('index.html', re.sub(r"BUILD = 'v[0-9.]+'", "BUILD = 'v3.14'", h, count=1))
for fn in ('js/gm-loop.js', 'js/gm-course.js', 'js/gm-flags.js', 'js/gm-scenery.js', 'js/gm-prof.js', 'js/gm-shot.js', 'js/gm-home.js', 'js/game.js', 'index.html'):
    t = rd(fn)
    for nm in ('MAP_ASTC', 'MAP_ASTC_ALL', 'ASTC_OFF', 'ASTCM', 'astcG', 'astcReady', 'astcTick', 'astcPat', 'ASTC_FS', 'ASTC_VS', 'ASTC_CHK', 'akSave'):
        n = len(re.findall(r'\b' + nm + r'\b', t))
        if n: print('left', fn, nm, n)
print('ok')
