#!/usr/bin/env python3
"""v1.92 FINE_GREENS: Coniferous (Neil 21 Dec 09:45: 'just the fine bumps ... keep the overall softening'). Needs v1_92_fine_greens_core.py and the data: python3 -I tools/finegreens/build_fg.py pinevalley
(the DVRPC 2015 lidar its 2-yd grid came from: ground points via the USGS 3DEP EPT copy, TIN at 0.5 m). Every green's breaks match the lidar (0-8% of each putting surface off by more than 45 deg),
so every green gets only the lidar's sub-2-yd shape (zero at the grid's nodes: today's shapes, and the greens' raised edge, kept). k keeps each green's median / steepest tenth where they were."""
import os, re, json
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
FL = os.path.join(ROOT, 'src', 'js', 'gm-flags.js'); C = 'pinevalley'; DATA = 'pinevalley.js'
K = {1: 0.95, 16: 0.97}
assert '/* FG_END */' in open(FL, encoding='utf-8').read(), 'run v1_92_fine_greens_core.py first'
assert '[' + json.dumps(C) + '] = ' in open(os.path.join(ROOT, 'src', 'js', DATA), encoding='utf-8').read(), f'build the data: python3 -I tools/finegreens/build_fg.py {C}'
ks = ', '.join(f'{n}: {str(v).lstrip("0")}' for n, v in sorted(K.items())); ent = f"{C}: {{ on: true, near: 60, band: 15, edge: 2.5, step: .5, drop: .6, k: {{{' ' + ks + ' ' if ks else ''}}}, light: null }}, "
s = open(FL, encoding='utf-8').read(); s2 = re.sub(r'\b' + C + r': \{ on: [^\n]*?light: null \}, ', '', s, count=1); s2 = s2.replace('/* FG_END */', ent + '/* FG_END */', 1)
if s2 != s: open(FL, 'w', encoding='utf-8').write(s2)
print('v1.92', C, 'fine greens', K)
