#!/usr/bin/env python3
"""v1.92 FINE_GREENS: Osler Brook (Neil 20-21 Dec: 'finer ground on the greens of all courses'). Needs v1_92_fine_greens_core.py and the data: python3 -I tools/finegreens/build_fg.py osler
(Ontario DTM 2022 Huron-Georgian Bay lidar 0.5 m, the DTM OSL_GROUND05's grid came from: each green + fringe + collar on a 0.5-yd grid of the lidar's sub-2-yd shape, zero at the 2-yd grid's nodes). Not hole 3: with the bumps 14% of its back pins broke the 6.5% pin rule (0.8% today).
k: each green's relief scale while its fine green is on, so its median and steepest tenth stay about where Neil tuned them (in-game sampler: a 2-yd lattice over the green, +-1 yd differences)."""
import os, re, json
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
FL = os.path.join(ROOT, 'src', 'js', 'gm-flags.js'); C = 'osler'; DATA = 'osler.js'
K = {1: 0.97, 11: 0.97, 15: 0.95}
assert '/* FG_END */' in open(FL, encoding='utf-8').read(), 'run v1_92_fine_greens_core.py first'
assert '[' + json.dumps(C) + '] = ' in open(os.path.join(ROOT, 'src', 'js', DATA), encoding='utf-8').read(), f'build the data: python3 -I tools/finegreens/build_fg.py {C}'
ks = ', '.join(f'{n}: {str(v).lstrip("0")}' for n, v in sorted(K.items())); ent = f"{C}: {{ on: true, near: 60, band: 15, edge: 2.5, step: .5, drop: .6, k: {{{' ' + ks + ' ' if ks else ''}}}, light: null }}, "
s = open(FL, encoding='utf-8').read(); s2 = re.sub(r'\b' + C + r': \{ on: [^\n]*?light: null \}, ', '', s, count=1); s2 = s2.replace('/* FG_END */', ent + '/* FG_END */', 1)
if s2 != s: open(FL, 'w', encoding='utf-8').write(s2)
print('v1.92', C, 'fine greens', K)
