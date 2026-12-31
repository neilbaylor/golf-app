#!/usr/bin/env python3
"""GREEN_MAPS (Neil 31 Dec 07:42, option A): the greens' paintings compressed (ASTC 5x5, every mip level: 3.8 -> 0.6 MB on the chip), from dump_greens.js' files. Same .tpm format as make_maps.py's, named <course>g-<hole>.
  1. node tools/maps/dump_greens.js <built app> <dump folder> <course> 1-18    2. ASTC_PY=<dir> python3 tools/maps/make_greens.py <dump folder>   (writes maps/*g-*.tpm and GREEN_MAP_LIST in src/js/gm-flags.js), then build
Run again after any change to how a green is painted, or to a green's shape: a file whose size doesn't match is not used, but nothing notices a stale one of the same size."""
import os, sys, json, re, base64, hashlib
os.environ['ASTC_B'] = '5'
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import make_maps as M, brotli
from PIL import Image
src = sys.argv[1]; out = os.path.join(M.R, 'maps'); L = {}; tot = raw_t = n_t = 0; worst = (0, '')
for f in sorted((f for f in os.listdir(src) if re.fullmatch(r'[a-z]+g-\d+\.json', f)), key=lambda f: (f.split('-')[0], int(f.split('-')[1][:-5]))):
    cid, n = f[:-5].split('-'); d = json.load(open(os.path.join(src, f)))
    top = Image.frombytes('RGBA', (d['W'], d['H']), base64.b64decode(d['L'][0])).transpose(Image.FLIP_TOP_BOTTOM).convert('RGB') # (the check reads the colours without their alpha: the small picture is made the same way)
    d['mini'] = base64.b64encode(top.resize((d['mw'], d['mh']), Image.BOX).convert('RGBA').tobytes()).decode()
    raw, err = M.one(d); br = brotli.compress(raw, quality=11, lgwin=24); h = hashlib.sha256(raw).hexdigest()[:10]
    for o in os.listdir(out):
        if re.fullmatch(rf'{cid}-{n}\.[0-9a-f]{{10}}\.tpm', o) and h not in o: os.remove(os.path.join(out, o))
    open(os.path.join(out, f'{cid}-{n}.{h}.tpm'), 'wb').write(br); L.setdefault(cid, {})[n] = h; tot += len(br); raw_t += len(raw); n_t += 1; worst = max(worst, (err[1], f))
    print(cid, n, f"{d['W']}x{d['H']} {len(raw)/1e6:.2f} MB -> {len(br)/1e3:.0f} KB, mean error {err[0]:.2f}, off by >24: {err[1]:.3f}%", flush=True)
p = os.path.join(M.R, 'src/js/gm-flags.js'); t = open(p, encoding='utf-8').read(); m = re.search(r'const GREEN_MAP_LIST = (\{.*?\}); /\* GREEN_MAPS', t); assert m, 'GREEN_MAP_LIST missing: apply tools/patches/v4_10_green_maps.py first'
A = json.loads(m[1]); A.update(L); open(p, 'w', encoding='utf-8').write(t[:m.start(1)] + json.dumps(A, separators=(',', ':')) + t[m.end(1):])
print(f'{n_t} greens, download {tot/1e6:.1f} MB, on the chip {raw_t/n_t/1e6:.2f} MB each; worst {worst}')
