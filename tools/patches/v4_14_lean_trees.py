#!/usr/bin/env python3
"""v4.14 (perf agent, Neil 31 Dec 11:19): applies v4_14_lean_trees.diff (TB_LEAN + FADE_GROW: about 10 MB of tree buffers that were never drawn no longer sent; ?notblean ?nofadegrow undo it)
and v4_14_warm_cull.diff (WARM_CULL: preparing the other courses drew one wrong frame each on the home screen, the trees of the hole on screen picked by the other course's camera; ?nowarmcull undoes it), and bumps the label. Idempotent."""
import os, re, subprocess
P = os.path.dirname(os.path.abspath(__file__)); H = os.path.abspath(os.path.join(P, '..', '..'))
def rd(f): return open(os.path.join(H, f), encoding='utf-8').read()
for f, mark, d in (('src/js/gm-course.js', 'TB_LEAN', 'v4_14_lean_trees.diff'), ('src/js/gm-loop.js', 'WARM_CULL', 'v4_14_warm_cull.diff')):
    if mark not in rd(f): subprocess.run(['git', 'apply', '--whitespace=nowarn', os.path.join(P, d)], cwd=H, check=True)
s = rd('src/index.html'); m = re.search(r"BUILD = 'v([0-9.]+)'", s)
if float(m.group(1)) < 4.14: open(os.path.join(H, 'src/index.html'), 'w', encoding='utf-8').write(s.replace(m.group(0), "BUILD = 'v4.14'"))
