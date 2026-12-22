#!/usr/bin/env python3
"""v1.92 FINE_GREENS: Toronto Hunt (Neil 21 Dec 09:45 / 09:59). Needs v1_92_fine_greens_core.py and the data: python3 -I tools/finegreens/build_fg.py hunt (Ontario DTM GTA 2014-18 lidar 0.5 m;
the data has no frames: tools/finegreens/frames.json, fitted to the lidar). The Hunt's build had smoothed every green and its surrounds with a ~4 m Gaussian, so 7 greens broke the wrong way against
the lidar (26-52% of the putting surface more than 45 deg off): 1 2 4 6 7 8 9 take the lidar's shape with their whole complex (full to 6 yd off the green, none from 14 yd); 3 and 5 (5-12%)
keep today's shape plus the lidar's sub-2-yd bumps. k: each green's relief scale with its fine green, so it plays about as soft as today (median / steepest tenth on the in-game sampler)."""
import os, re, json
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
FL = os.path.join(ROOT, 'src', 'js', 'gm-flags.js'); C = 'hunt'; DATA = 'hunt.js'
K = {1: 0.51, 2: 0.78, 4: 0.67, 6: 0.79, 7: 0.87, 8: 0.63, 9: 0.67}
assert '/* FG_END */' in open(FL, encoding='utf-8').read(), 'run v1_92_fine_greens_core.py first'
assert '[' + json.dumps(C) + '] = ' in open(os.path.join(ROOT, 'src', 'js', DATA), encoding='utf-8').read(), f'build the data: python3 -I tools/finegreens/build_fg.py {C}'
ks = ', '.join(f'{n}: {str(v).lstrip("0")}' for n, v in sorted(K.items())); ent = f"{C}: {{ on: true, near: 60, band: 15, edge: 2.5, step: .5, drop: .6, k: {{{' ' + ks + ' ' if ks else ''}}}, light: null }}, "
s = open(FL, encoding='utf-8').read(); s2 = re.sub(r'\b' + C + r': \{ on: [^\n]*?light: null \}, ', '', s, count=1); s2 = s2.replace('/* FG_END */', ent + '/* FG_END */', 1)
if s2 != s: open(FL, 'w', encoding='utf-8').write(s2)
print('v1.92', C, 'fine greens', K)
