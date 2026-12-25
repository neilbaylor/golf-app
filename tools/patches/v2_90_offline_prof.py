#!/usr/bin/env python3
"""v2.90. (1) SW_WHOLE (Neil 25 Dec 18:11-18:13, tour offline; "What if you haven't downloaded everything?"): the service worker skipped OslerBrook, Palisade, the tour and the practice hole when it kept a page's
scripts, from when they were hidden or optional. Every page loads the first three now, but on the FIRST visit it loads them before the worker is in charge, so they weren't kept: with no signal after one visit the game
opened without the tour, OslerBrook and Palisade. All of a page's scripts are kept now, and the page only once they are. (2) ?prof only: BOOT_LINE's first-draw timer took its GL wrappers off with `delete gl[n]`, which
also took PROF_MEM's (v2.83 merged both): ground paintings, greens and most textures read as 0x0, 0 MB. What was there before is put back."""
import os, re
R = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
def edit(f, a, b):
    p = os.path.join(R, f); s = open(p, encoding='utf-8').read()
    if b in s: return
    assert s.count(a) == 1, (f, s.count(a), a[:60]); open(p, 'w', encoding='utf-8').write(s.replace(a, b))
edit('sw.js', "if (n.startsWith('osler.') || n.startsWith('tut.') || n.startsWith('riviera.') || n.startsWith('season.')) continue; /* (v928 season: only a phone that loads it keeps it) */ /* (only its own boot fetches it) */ const res",
     "/* SW_WHOLE (v2.90): every script the page names, the tour, OslerBrook, Palisade and the practice hole too (they were skipped: missing with no signal after a first visit) */ const res")
edit('src/js/gm-flags.js', "D.w[n] = g; gl[n] = g; }, tex = (d, a)", "D.w[n] = g; D.o[n] = Object.prototype.hasOwnProperty.call(gl, n) ? o : null; gl[n] = g; }, tex = (d, a)")
edit('src/js/gm-flags.js', "mm: 0, mmms: 0, w: {} };", "mm: 0, mmms: 0, w: {}, o: {} };")
edit('src/js/gm-flags.js', "if (gl[n] === D.w[n]) delete gl[n]; D.w = {};", "if (gl[n] === D.w[n]) { if (D.o[n]) gl[n] = D.o[n]; else delete gl[n]; } /* (v2.90: PROF_MEM's own wrapper is put back, not dropped with ours) */ D.w = {}; D.o = {};")
p = os.path.join(R, 'src/index.html'); t = open(p, encoding='utf-8').read(); m = re.search(r"BUILD = 'v([0-9.]+)'", t)
if float(m[1]) < 2.9: open(p, 'w', encoding='utf-8').write(t.replace(m[0], "BUILD = 'v2.90'"))
print('v2.90 applied')
