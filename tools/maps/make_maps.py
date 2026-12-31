#!/usr/bin/env python3
"""MAP_READY (Neil 22 Dec 13:40, 14:02, 14:17: ready-made compressed maps, downloaded in the background; Clover Links first, behind teeparty.fun/?maps): makes maps/<course>-<hole>.<hash>.tpm from the painted maps
that dump_maps.js read back, with astcenc (ASTC 6x6, every mip level: on this flat art it looks like the original at a ninth of the memory; 4x4 downloads were 2.3x as big; pip install --target <dir> astc-encoder-py archspec brotli pillow; ASTC_PY=<dir>), and tells src/js/gm-flags.js their names (MAP_READY_LIST).
  1. node tools/maps/dump_maps.js <built app> <dump folder> countydown 1-18      2. python3 tools/maps/make_maps.py <dump folder> countydown
Run both again after anything that changes a hole's painted map (its check: tools/maps/README.md).
A file is brotli of: 'TPM1', u16 width, height, levels, mini width, mini height, block edge, u32 block bytes, u32 mini bytes, the levels' blocks (GL row 0 first), the mini map's base as a WebP."""
import sys, os, json, base64, struct, hashlib, re, io, time
sys.path.insert(0, os.environ.get('ASTC_PY', '/tmp/astcpy'))
import astc_encoder as A, brotli
from PIL import Image
R = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
Q = float(os.environ.get('ASTC_Q', 98)); SW = A.ASTCSwizzle()
B = int(os.environ.get('ASTC_B', 6)); CTX = A.ASTCContext(A.ASTCConfig(A.ASTCProfile.LDR, B, B, 1, Q), threads=2)
def one(d):
    W, H = d['W'], d['H']; px = b''; err = None
    for l, b in enumerate(d['L']):
        w, h = max(1, W >> l), max(1, H >> l); raw = base64.b64decode(b); assert len(raw) == w * h * 4
        c = CTX.compress(A.ASTCImage(A.ASTCType.U8, w, h, 1, raw), SW); assert len(c) == ((w + B - 1) // B) * ((h + B - 1) // B) * 16, (l, len(c)); px += c
        if l == 0:
            o = CTX.decompress(c, A.ASTCImage(A.ASTCType.U8, w, h, 1), SW); a, b2 = Image.frombytes('RGBA', (w, h), raw).convert('RGB'), Image.frombytes('RGBA', (w, h), bytes(o.data)).convert('RGB')
            from PIL import ImageChops, ImageStat; D = ImageChops.difference(a, b2); hs = D.convert('L').histogram(); err = (sum(ImageStat.Stat(D).mean) / 3, 100 * sum(hs[25:]) / (w * h))
    m = io.BytesIO(); Image.frombytes('RGBA', (d['mw'], d['mh']), base64.b64decode(d['mini'])).convert('RGB').save(m, 'WEBP', lossless=bool(d.get('exact')), quality=92, method=6); m = m.getvalue()
    return b'TPM1' + struct.pack('<6H2I', W, H, d['lv'], d['mw'], d['mh'], B, len(px), len(m)) + px + m, err
if __name__ == '__main__':
    src, cid = sys.argv[1:3]; out = os.path.join(R, 'maps'); os.makedirs(out, exist_ok=True); L = {}; tot = 0
    for f in sorted((f for f in os.listdir(src) if re.fullmatch(cid + r'-\d+\.json', f)), key=lambda f: int(f.split('-')[1][:-5])):
        n = int(f.split('-')[1][:-5]); d = json.load(open(os.path.join(src, f))); t = time.time(); raw, err = one(d); br = brotli.compress(raw, quality=11, lgwin=24); h = hashlib.sha256(raw).hexdigest()[:10]
        for o in os.listdir(out):
            if re.fullmatch(rf'{cid}-{n}\.[0-9a-f]{{10}}\.tpm', o) and h not in o: os.remove(os.path.join(out, o))
        open(os.path.join(out, f'{cid}-{n}.{h}.tpm'), 'wb').write(br); L[n] = {'h': h, 'src': hashlib.sha256(base64.b64decode(d['L'][0])).hexdigest()[:16]}; tot += len(br); print(f"{cid} {n} {d['W']}x{d['H']} {len(raw)/1e6:.2f} MB -> {len(br)/1e6:.2f} MB, error average {err[0]:.2f} of 255, over 24: {err[1]:.3f}%, {time.time()-t:.0f} s", flush=True)
    print('total %.1f MB' % (tot / 1e6)); json.dump(L, open(os.path.join(out, cid + '.json'), 'w'), separators=(',', ':'))
    p = os.path.join(R, 'src/js/gm-flags.js'); t = open(p, encoding='utf-8').read(); m = re.search(r'const MAP_READY_LIST = (\{.*?\}); /\* MAP_READY', t); assert m, 'MAP_READY_LIST missing: apply tools/patches/v2_13_map_ready.py first'
    A2 = json.loads(m[1]); A2[cid] = {str(n): v['h'] for n, v in L.items()}; t = t[:m.start(1)] + json.dumps(A2, separators=(',', ':')) + t[m.end(1):]; open(p, 'w', encoding='utf-8').write(t); print('gm-flags.js: MAP_READY_LIST', cid, len(L), 'holes')
