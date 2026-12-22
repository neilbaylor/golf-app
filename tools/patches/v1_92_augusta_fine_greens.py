#!/usr/bin/env python3
"""v1.92 FINE_GREENS: Peach National, around the greens only (Neil 20-21 Dec: 'Peach's breaks are already good; finer data only around the greens': collars, aprons, run-offs). Needs v1_92_fine_greens_core.py
and the data: python3 -I tools/finegreens/build_fg.py aug (USGS 3DEP GA_Statewide_2018 B8 lidar, the survey Peach's 2-yd grid matches; 'collar' mode: the lidar's sub-2-yd shape with weight 0 on each
putting surface and the half-yard cells touching it, full 2-6 yd off the green, none from 9 yd: the greens' heights, and so their putting, are exactly as before; 7 is the long hole's own grid,
'7L'). k stays empty: the greens' relief is untouched."""
import os, re, json
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
FL = os.path.join(ROOT, 'src', 'js', 'gm-flags.js'); C = 'augusta'; DATA = 'aug.js'
K = {}
assert '/* FG_END */' in open(FL, encoding='utf-8').read(), 'run v1_92_fine_greens_core.py first'
assert '[' + json.dumps(C) + '] = ' in open(os.path.join(ROOT, 'src', 'js', DATA), encoding='utf-8').read(), f'build the data: python3 -I tools/finegreens/build_fg.py {C}'
ks = ', '.join(f'{n}: {str(v).lstrip("0")}' for n, v in sorted(K.items())); ent = f"{C}: {{ on: true, near: 60, band: 15, edge: 2.5, step: .5, drop: .6, k: {{{' ' + ks + ' ' if ks else ''}}}, light: null }}, "
s = open(FL, encoding='utf-8').read(); s2 = re.sub(r'\b' + C + r': \{ on: [^\n]*?light: null \}, ', '', s, count=1); s2 = s2.replace('/* FG_END */', ent + '/* FG_END */', 1)
if s2 != s: open(FL, 'w', encoding='utf-8').write(s2)
print('v1.92', C, 'fine greens', K)
