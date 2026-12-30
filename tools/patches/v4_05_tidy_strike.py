#!/usr/bin/env python3
r"""v4.05 (Neil 30 Dec 14:14, his three slow-tablet v4.04 ?prof reports: plain, ?grainunit, ?nomatskip):
1. GRAIN_UNIT (v4.01's test link) out: 8-12 fewer texture attachments a frame, no gain on the tablet.
2. MATRIX_SKIP (14 Dec) out: three.js's own updateMatrixWorld again. Without it the tablet's drawing took ~0.2 ms less a frame in nearly every view (2.8 -> 2.6 fly-over, 2.6 -> 2.4 swing, 2.1 -> 1.9 flight, 2.2 -> 2.0 putt).
3. SIZZLE's PERFECT sticker (a perfect long strike) no longer forces the page's styles in the middle of the strike to restart an animation that isn't running, as LAY_LEAN did for the other stamp (the 82 ms frame, 76 of it forced, in the third report). Idempotent."""
import os, re
H = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..')
def rd(f): return open(os.path.join(H, f), encoding='utf-8').read()
def wr(f, s): open(os.path.join(H, f), 'w', encoding='utf-8').write(s)
def cut(s, a, b):
    i = s.index(a); j = s.index(b, i); return s[:i] + s[j:]
f = 'src/js/gm-flags.js'; s = rd(f)
if 'const GRAIN_UNIT = ' in s: s = cut(s, 'const GRAIN_UNIT = ', 'const PROBE_OFF = ')
if 'const MATRIX_SKIP = ' in s:
    s = cut(s, 'const MATRIX_SKIP = ', 'const MSK_IN = MATRIX_SKIP && mskIn();'); i = s.index('const MSK_IN = MATRIX_SKIP && mskIn();'); s = s[:i] + s[s.index('\n', i) + 1:]
wr(f, s)
f = 'src/js/gm-scenery.js'; s = rd(f); s = s.replace(' if (GRAIN_UNIT) grainUnit();', ''); wr(f, s)
f = 'src/js/gm-prof.js'; s = rd(f)
if 'GRAIN_UNIT' in s: i = s.index('    try { if (GRAIN_UNIT)'); s = s[:i] + s[s.index('\n', i) + 1:]
wr(f, s)
f = 'src/js/gm-shot.js'; s = rd(f)
if 'el._off' not in s:
    a = "    el.classList.remove('go'); restyle(el); el.classList.add('go'); clearTimeout(stTO); stTO = setTimeout(() => el.classList.remove('go'), 950);"; assert s.count(a) == 1
    s = s.replace(a, "    const on = el.classList.contains('go') || performance.now() - (el._off || 0) < 50; el.classList.remove('go'); if (on || !LAY_LEAN) restyle(el); /* (v4.05, as showStamp's: not up: nothing to restart) */ el.classList.add('go'); clearTimeout(stTO); stTO = setTimeout(() => { el.classList.remove('go'); el._off = performance.now(); }, 950);")
wr(f, s)
for f in ('src/js/gm-flags.js', 'src/js/gm-scenery.js', 'src/js/gm-prof.js'): assert not re.search(r'GRAIN_UNIT|grainUnit\(|MATRIX_SKIP &&|\bmsk[A-Z]\w*\(|!MATRIX_SKIP', rd(f)), f
f = 'src/index.html'; s = rd(f); m = re.search(r"BUILD = 'v([0-9.]+)'", s)
if float(m.group(1)) < 4.05: wr(f, s.replace(m.group(0), "BUILD = 'v4.05'"))
