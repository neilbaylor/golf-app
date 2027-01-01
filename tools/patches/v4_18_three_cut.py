#!/usr/bin/env python3
"""v4.18 THREE_CUT (Neil 31 Dec 18:58, "If the 3js cut works it would be cool"): src/js/three.js is now made by tools/three/make_three.py: Three.js r128 from the release's own source with only the 81 parts
the game names (603 -> 412 KB), the shader text the release's character for character. tools/build.py stops if the game names a part that was left out. Back to the whole file: make_three.py --full. Idempotent."""
import os, re
H = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..')
def rd(f): return open(os.path.join(H, f), encoding='utf-8').read()
def wr(f, s): open(os.path.join(H, f), 'w', encoding='utf-8').write(s)
f = 'tools/build.py'; s = rd(f)
if 'THREE_CUT' not in s:
    a = "def build(check=False):\n"; assert s.count(a) == 1
    s = s.replace(a, '''def three_cut():
    """THREE_CUT (v4.18): every Three.js part the game names must be in the cut-down src/js/three.js"""
    p = os.path.join(ROOT, 'tools', 'three', 'parts.json')
    if not os.path.exists(p): return # (the whole release file)
    sys.path.insert(0, os.path.join(ROOT, 'tools', 'three')); sys.dont_write_bytecode = True
    from used import used
    j = json.load(open(p)); miss = sorted((used() & set(j['all'])) - set(j['parts']))
    if miss: sys.exit('build FAILED: the game now uses ' + ', '.join('THREE.' + x for x in miss) + ', not in src/js/three.js: run tools/three/make_three.py')

''' + a + "    three_cut()\n"); wr(f, s)
f = 'src/index.html'; s = rd(f); m = re.search(r"BUILD = 'v([0-9.]+)'", s)
if float(m.group(1)) < 4.18: wr(f, s.replace(m.group(0), "BUILD = 'v4.18'"))
