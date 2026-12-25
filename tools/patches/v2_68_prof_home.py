#!/usr/bin/env python3
"""PROF_HOME (Neil 24 Dec 20:23, the home screen next: 'let's make sure the fixes work. That one from last night cost us a lot of wasted time'): with ?prof, the home screen's own twelve slowest frames
are kept apart (the general list is the top ten of everything and loading fills it), with what happened in each, so a tablet report names the home screen's late frames BEFORE anything is changed for
them. Nothing changes without ?prof."""
import os, re
R = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
P = os.path.join(R, 'src/js/gm-prof.js'); s = open(P, encoding='utf-8').read()
def edit(a, b):
    global s
    if b in s: return
    assert s.count(a) == 1, (s.count(a), a[:90]); s = s.replace(a, b)
edit("if (P.recent.length > 400) P.recent.splice(0, 100); } } }", "if (P.recent.length > 400) P.recent.splice(0, 100); if (k === 'home') { const H = P.hs || (P.hs = []); H.push(P.recent[P.recent.length - 1]); H.sort((a, b) => b[0] - a[0]); if (H.length > 12) H.length = 12; P.hsN = (P.hsN || 0) + 1; } /* PROF_HOME (v2.68) */ } } }")
edit("if (SJ.length && r[4] != null) { const t = top(r[4], r[5], 3); if (t) L.push(`         js: ${t}`); } });", "if (SJ.length && r[4] != null) { const t = top(r[4], r[5], 3); if (t) L.push(`         js: ${t}`); } });\n    if (P.hs && P.hs.length) { L.push('', `home screen, its own slowest frames (PROF_HOME: ${P.hsN} frames over 20 ms on the home screen in all): gap-ms @s js-ms-of-the-frame-before [what happened the frame before | the next]`); P.hs.forEach(r => { L.push(`  ${pad(Math.round(r[0]), 4)} @${pad((r[5] / 1000).toFixed(1), 5)}s ${pad(f1(r[2]), 5)}  ${r[3] || '-'}`); if (SJ.length && r[4] != null) { const t = top(r[4], r[5], 3); if (t) L.push(`         js: ${t}`); } }); }")
open(P, 'w', encoding='utf-8').write(s)
p = os.path.join(R, 'src/index.html'); t = open(p, encoding='utf-8').read(); m = re.search(r"BUILD = 'v([0-9.]+)'", t)
if float(m[1]) < 2.68: open(p, 'w', encoding='utf-8').write(t.replace(m[0], "BUILD = 'v2.68'"))
print('PROF_HOME applied')
