#!/usr/bin/env python3
"""MAP_READY for all six courses (Neil 22 Dec 18:22: 'Yes' to making the other five courses' maps ahead; still behind teeparty.fun/?maps until his tablet log): maps/<course>-<hole>.<hash>.tpm and MAP_READY_LIST are written by
tools/maps/make_maps.py from tools/maps/dump_maps.js (run on the v2.21 build); this only checks they are all there and bumps the label. 99 maps: 135 MB to download, 245 MB kept (MAP_READY.mb: 300). Idempotent."""
import os, re, json
R = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
L = json.loads(re.search(r'const MAP_READY_LIST = (\{.*?\}); /\* MAP_READY', open(os.path.join(R, 'src/js/gm-flags.js'), encoding='utf-8').read())[1])
assert {c: len(v) for c, v in L.items()} == {'countydown': 18, 'hunt': 9, 'osler': 18, 'riviera': 18, 'pinevalley': 18, 'augusta': 18}, {c: len(v) for c, v in L.items()}
for c in L:
    for n, h in L[c].items(): assert os.path.exists(os.path.join(R, f'maps/{c}-{n}.{h}.tpm')), (c, n)
p = os.path.join(R, 'src/index.html'); t = open(p, encoding='utf-8').read(); u = re.sub(r"BUILD = 'v[0-9.]+'", "BUILD = 'v2.22'", t, count=1)
if u != t: open(p, 'w', encoding='utf-8').write(u)
print('MAP_READY: 99 maps in place')
