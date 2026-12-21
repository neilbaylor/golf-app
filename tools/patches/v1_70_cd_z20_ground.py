#!/usr/bin/env python3
"""v1.70: CD_Z20GND (Course 6, hidden: #countydown links only). Neil 21 Dec: rebuild all of holes 1-9's ground from the accurate z20 LiDAR, by the method v1.68 used for the greens.
The 2-yd heightfield (fairways, tees, rough, dunes: everything under the hole) came from the z17 tiles of the 2021 NI coastal survey (Full_NI_Elevation ImageServer), which the
service LERC-packs to +-0.1 m in ~5.6 m blocks: on the fairways that read as ripples of ~3.5% slope (RMS; p90 ~5.7%) and steps of up to ~12 cm that aren't on the ground.
It now comes from the z20 tiles (1,893 of them, ~22 m each: each LERC block (0.7-2.8 m) holds its middle height to about a centimetre): each block's mean at its middle, joined across
the tiles by a C1 Clough-Tocher surface, then the same light Gaussian as the greens (build_cd.gf_src: GF_SIG), sampled at the grid's nodes exactly as before. No hand shaping: the
only other source is z17 where z20 has no data (none inside any hole's drawn map; the far shore and hole 9's survey gap), blended over 6 yd.
Unchanged: every outline, lie, the rough / marram / heather / gorse layout (still laid out from the z17 ground, so each hole looks as v1.68 placed it), the tees and Hole 5's length,
the pots' depths (dug from the z20 rim to v1.68's LiDAR depth), the fine greens (CD_FINE: the same z20 surface; their residual over the 2-yd ground is now ~0.8 cm inside the green, so
the fade ring blends two nearly equal surfaces), CD_GREEN_K, CD_WIND. The game's code is unchanged: this is a data rebuild plus the BUILD label.
Rebuild the data first (caches outside the repo): python3 tools/countydown/z20_ground.py fetch; python3 tools/countydown/z20_ground.py smooth;
python3 tools/countydown/build_cd.py src/js/countydown.js. Idempotent."""
import os, re
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
P = lambda *a: os.path.join(ROOT, *a)
cd = open(P('src', 'js', 'countydown.js'), encoding='utf-8').read()
assert '"gnd":{"src":"z20 tiles' in cd and '"GF":{' in cd, 'rebuild src/js/countydown.js: python3 tools/countydown/z20_ground.py fetch; python3 tools/countydown/z20_ground.py smooth; python3 tools/countydown/build_cd.py src/js/countydown.js'
IDX = P('src', 'index.html')
s = open(IDX, encoding='utf-8').read(); s2 = re.sub(r"BUILD = 'v[0-9.]+'", "BUILD = 'v1.70'", s, count=1)
if s2 != s: open(IDX, 'w', encoding='utf-8').write(s2)
print('v1.70 CD_Z20GND applied')
