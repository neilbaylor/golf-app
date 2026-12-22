#!/usr/bin/env python3
"""v1.92 FINE_GREENS: Palisade (Neil 21 Dec 09:45: 'just the fine bumps, or where we had the break wrong, but keep the overall softening'). Needs v1_92_fine_greens_core.py and the data:
python3 -I tools/finegreens/build_fg.py riviera (USGS OPR CA_2025LosAngelesPostWildfire_C25 DEM 0.5 m, the DEM its 2-yd grid came from). Every green but 6: the lidar's sub-2-yd shape only (zero at the
2-yd grid's nodes: today's shapes kept). 6: its break was wrong (55% of the putting surface more than 45 deg off the lidar's), so it takes the lidar's shape (fine minus grid, faded out by 5.5 yd).
k: each green's relief scale while its fine green is on, so its median and steepest tenth stay about where they were (RIV_GREEN_K x SOFT_SLOPES gk x k)."""
import os, re, json
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
FL = os.path.join(ROOT, 'src', 'js', 'gm-flags.js'); C = 'riviera'; DATA = 'riviera.js'
K = {6: 0.85}
assert '/* FG_END */' in open(FL, encoding='utf-8').read(), 'run v1_92_fine_greens_core.py first'
assert '[' + json.dumps(C) + '] = ' in open(os.path.join(ROOT, 'src', 'js', DATA), encoding='utf-8').read(), f'build the data: python3 -I tools/finegreens/build_fg.py {C}'
ks = ', '.join(f'{n}: {str(v).lstrip("0")}' for n, v in sorted(K.items())); ent = f"{C}: {{ on: true, near: 60, band: 15, edge: 2.5, step: .5, drop: .6, k: {{{' ' + ks + ' ' if ks else ''}}}, light: null }}, "
s = open(FL, encoding='utf-8').read(); s2 = re.sub(r'\b' + C + r': \{ on: [^\n]*?light: null \}, ', '', s, count=1); s2 = s2.replace('/* FG_END */', ent + '/* FG_END */', 1)
if s2 != s: open(FL, 'w', encoding='utf-8').write(s2)
print('v1.92', C, 'fine greens', K)
