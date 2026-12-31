#!/usr/bin/env python3
"""PIC_FILES (Neil 31 Dec 09:55, option A): the big painted pictures (cards, clubhouse, birds, the opening holes' flags and signs) compressed (ASTC 5x5, every mip level), from dump_pics.js' files. Same .tpm format as make_maps.py's, named tx-<number>;
the small picture in the file is the painting's own 64 x 64 check picture (pcGrid): its colours above, its alpha below.
  1. TP_LIB=<lib> node tools/maps/dump_pics.js <built app> <dump folder>    2. ASTC_PY=<dir> python3 tools/maps/make_pics.py <dump folder>   (writes maps/tx-*.tpm and PIC_LIST in src/js/gm-flags.js), then build
Run again after a change to a crest, flag, tee sign, card, the clubhouse or the birds: a picture that no longer matches is left as painted (?prof says so)."""
import os, sys, json, re, base64, hashlib
os.environ['ASTC_B'] = '5'
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import make_maps as M, brotli
src = sys.argv[1]; out = os.path.join(M.R, 'maps'); p = os.path.join(M.R, 'src/js/gm-flags.js'); t = open(p, encoding='utf-8').read(); m = re.search(r'const PIC_LIST = (\{.*?\}); /\* PIC_FILES', t); assert m, 'PIC_LIST missing: apply tools/patches/v4_12_pic_files.py first'
A = json.loads(m[1]); tot = big = n_t = 0; D = sorted((json.load(open(os.path.join(src, f))) for f in os.listdir(src) if f.endswith('.json')), key=lambda d: d['k'])
for d in D:
    k = d['k']; n = A[k][0] if k in A else 1 + max([v[0] for v in A.values()] or [0]); g = base64.b64decode(d['grid']); d['mw'], d['mh'], d['exact'] = 64, 128, True
    top = b''.join(g[i:i + 3] + b'\xff' for i in range(0, 16384, 4)); low = b''.join(bytes([g[i + 3]]) * 3 + b'\xff' for i in range(0, 16384, 4)); d['mini'] = base64.b64encode(top + low).decode()
    raw, err = M.one(d); br = brotli.compress(raw, quality=11, lgwin=24); h = hashlib.sha256(raw).hexdigest()[:10]
    for o in os.listdir(out):
        if re.fullmatch(rf'tx-{n}\.[0-9a-f]{{10}}\.tpm', o) and h not in o: os.remove(os.path.join(out, o))
    open(os.path.join(out, f'tx-{n}.{h}.tpm'), 'wb').write(br); A[k] = [n, h]; tot += len(br); big += len(raw); n_t += 1
    print(n, k[:60], f"{d['W']}x{d['H']} {len(raw)/1e6:.2f} MB -> {len(br)/1e3:.0f} KB, mean error {err[0]:.2f}, off by >24: {err[1]:.3f}%", flush=True)
open(p, 'w', encoding='utf-8').write(t[:m.start(1)] + json.dumps(A, separators=(',', ':'), ensure_ascii=True) + t[m.end(1):])
print(f'{n_t} pictures, download {tot/1e6:.2f} MB, on the chip {big/1e6:.1f} MB')
