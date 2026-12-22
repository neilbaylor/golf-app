#!/usr/bin/env python3
"""CD_Z20GND (v1.69, Neil 21 Dec): Course 6's whole 2-yd ground from the z20 LiDAR tiles (Full_NI_Elevation ImageServer, 2021 NI coastal survey, OGL) instead of the lossy z17 mosaic,
by the method v1.68 used for the greens (build_cd.gf_src): each z20 LERC block's mean at its middle, joined across tiles by a C1 Clough-Tocher surface, then a GF_SIG (0.25 m) Gaussian.

  python3 tools/countydown/z20_ground.py list     the tiles under holes 1-18's 2-yd grids (+ one tile round them), how many are cached
  python3 tools/countydown/z20_ground.py fetch    fetch the missing ones (one at a time, resumable: each raw LERC tile saved as GND_RAW/<row>_<col>.bin as it arrives; a 404 noted in GND_RAW/missing.txt)
  python3 tools/countydown/z20_ground.py smooth   build the smoothed surface cache (GND_CACHE/<row>_<col>.npy, float32 128x128: every second pixel of the smoothed z20 grid, NaN where the survey has no data
                                                  within a block (+ the Gaussian's reach) of the spot); resumable by chunk. build_cd.py (GND_ON) samples it bilinearly.
Needs pip lerc. The caches live outside the repo (~25 MB raw, ~170 MB smoothed)."""
import os, sys, ssl, time, math, json, urllib.request, urllib.error
import numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import build_cd as B
from geo import ll2m, m2merc, load_osm, ring_m, polys, inners, K
URL = 'https://tiles-eu1.arcgis.com/kswen6BYexuc1SUk/arcgis/rest/services/Full_NI_Elevation/ImageServer/tile/{z}/{r}/{c}'
Z = 20; O = 20037508.342787404; RZ = 2 * O / (256 * 2 ** Z)
GND_RAW, GND_NPY, GND_CACHE = '/home/claude/rcd/data/e21/z20raw', '/home/claude/rcd/data/e21/z20', '/home/claude/rcd/data/e21/z20g'
CH = 8   # chunk: CH x CH tiles smoothed together (with a tile of neighbours round them for the Clough-Tocher surface)

def hole_grids(holes=range(1, 19)):
    """each hole's 2-yd grid points as local metres (E, N), exactly as build_cd.main lays them out"""
    els = load_osm(); tag = lambda e: e.get('tags', {})
    HW = {tag(e)['ref']: ring_m(e['geometry']) for e in els if tag(e).get('golf') == 'hole' and tag(e).get('golf:course:name') == 'Championship'}
    tees = []
    for e in els:
        t = tag(e)
        if t.get('golf') == 'tee' and e['type'] in ('way', 'relation'):
            for P in polys(e):
                if len(P) >= 4: tees.append({'P': P[:-1] if math.dist(P[0], P[-1]) < .05 else P})
    out = {}
    for n in holes:
        g, _ = B.white_tee(HW[str(n)], n, tees); F = B.Frame(g[0], g[-1])
        CL = [F.uv(p) for p in g]; CL[0] = (0.0, 0.0); CL[-1] = (0.0, round(F.L / B.YD, 1)); L = CL[-1][1]
        U0 = math.floor(min(p[0] for p in CL)) - 70; U1 = math.ceil(max(p[0] for p in CL)) + 70; V0 = -30; V1 = int(round(L + 60))
        hu0, hu1, hv0, hv1 = U0 - 130, U1 + 130, V0 - 70, V1 + 140; d = 2.0; nu = int((hu1 - hu0) / d) + 1; nv = int((hv1 - hv0) / d) + 1
        uu, vv = np.meshgrid(hu0 + np.arange(nu) * d, hv0 + np.arange(nv) * d); out[n] = F.en(uu, vv)
    return out

def tile_of(E, N):
    x, y = m2merc(np.asarray(E), np.asarray(N)); return ((O - y) / RZ // 256).astype(int), ((x + O) / RZ // 256).astype(int)

def needed(ring=1):
    S = set()
    for n, (E, N) in hole_grids().items():
        r, c = tile_of(E.ravel(), N.ravel())
        for rr, cc in set(zip(r.tolist(), c.tolist())):
            for dr in range(-ring, ring + 1):
                for dc in range(-ring, ring + 1): S.add((rr + dr, cc + dc))
    return sorted(S)

def missing404():
    f = os.path.join(GND_RAW, 'missing.txt')
    return set(tuple(map(int, l.split())) for l in open(f)) if os.path.exists(f) else set()

def have(r, c): return os.path.exists(f'{GND_RAW}/{r}_{c}.bin') or os.path.exists(f'{GND_NPY}/{r}_{c}.npy')

def fetch():
    os.makedirs(GND_RAW, exist_ok=True); T = needed(); gone = missing404(); todo = [t for t in T if not have(*t) and t not in gone]
    print(len(T), 'tiles,', len(todo), 'to fetch,', len(gone), 'known 404', flush=True)
    ctx = ssl.create_default_context(cafile=os.environ.get('SSL_CERT_FILE') or '/root/.ccr/ca-bundle.crt'); t0 = time.time(); nb = 0
    for k, (r, c) in enumerate(todo):
        for tr in range(5):
            try:
                req = urllib.request.Request(URL.format(z=Z, r=r, c=c), headers={'User-Agent': 'tile-fetch/1.0'})
                b = urllib.request.urlopen(req, context=ctx, timeout=60).read(); break
            except urllib.error.HTTPError as e:
                if e.code == 404: b = None; break
                time.sleep(2 + 4 * tr)
            except Exception as e:
                time.sleep(2 + 4 * tr)
        else: print('gave up on', r, c, flush=True); continue
        if b is None: open(os.path.join(GND_RAW, 'missing.txt'), 'a').write(f'{r} {c}\n'); continue
        tmp = f'{GND_RAW}/{r}_{c}.bin.tmp'; open(tmp, 'wb').write(b); os.replace(tmp, f'{GND_RAW}/{r}_{c}.bin'); nb += len(b)
        if k % 50 == 0: print(f'{k}/{len(todo)} {time.time() - t0:.0f}s {nb / 1e6:.1f} MB', flush=True)
        time.sleep(.08)
    print('fetched', len(todo), 'in', round(time.time() - t0), 's', flush=True)

def tile(r, c):
    """one z20 tile as float32 256x256 (NaN = no data), or None"""
    f = f'{GND_NPY}/{r}_{c}.npy'
    if os.path.exists(f): return np.load(f)
    f = f'{GND_RAW}/{r}_{c}.bin'
    if not os.path.exists(f): return None
    import lerc
    res = lerc.decode(open(f, 'rb').read()); a = np.array(res[1], np.float32)
    if len(res) > 2 and res[2] is not None and np.shape(res[2]) == a.shape: a = np.where(np.array(res[2]).astype(bool), a, np.nan)
    assert a.shape == (257, 257), a.shape
    return a[:256, :256]

def smooth():
    from scipy import ndimage
    from scipy.interpolate import CloughTocher2DInterpolator
    os.makedirs(GND_CACHE, exist_ok=True); T = needed(); TS = set(T)
    rs = [t[0] for t in T]; cs = [t[1] for t in T]; r0, c0 = min(rs), min(cs)
    chunks = sorted(set(((r - r0) // CH, (c - c0) // CH) for r, c in T)); sig = B.GF_SIG * K / RZ; M = 24   # (the Gaussian in z20 pixels; M px of margin round the chunk for it)
    print(len(T), 'tiles in', len(chunks), 'chunks; sigma', round(sig, 2), 'px', flush=True); t0 = time.time()
    for k, (ci, cj) in enumerate(chunks):
        R0, C0 = r0 + ci * CH, c0 + cj * CH; mine = [(r, c) for r in range(R0, R0 + CH) for c in range(C0, C0 + CH) if (r, c) in TS]
        if all(os.path.exists(f'{GND_CACHE}/{r}_{c}.npy') for r, c in mine): continue
        gone = missing404(); wait = [(r, c) for r in range(R0 - 1, R0 + CH + 1) for c in range(C0 - 1, C0 + CH + 1) if (r, c) in TS and not have(r, c) and (r, c) not in gone]
        if wait: print(f'chunk {k + 1}: {len(wait)} tiles not fetched yet: skipped (run fetch)', flush=True); continue
        pts = []; nanm = np.ones(((CH + 2) * 256, (CH + 2) * 256), bool); Bmax = 8
        for r in range(R0 - 1, R0 + CH + 1):
            for c in range(C0 - 1, C0 + CH + 1):
                a = tile(r, c)
                if a is None: continue
                Bs, P_ = B.gf_blocks(a); Bmax = max(Bmax, Bs); y0, x0 = (r - R0 + 1) * 256, (c - C0 + 1) * 256
                pts += [(y0 + y_, x0 + x_, z_) for y_, x_, z_ in P_]; nanm[y0:y0 + 256, x0:x0 + 256] = np.isnan(a)
        pts = np.array(pts)
        a0, a1 = 256 - M, (CH + 1) * 256 + M; yy, xx = np.mgrid[a0:a1, a0:a1]
        A = CloughTocher2DInterpolator(pts[:, :2], pts[:, 2])(yy, xx).astype(np.float32) if len(pts) > 3 and np.ptp(pts[:, 0]) > 1 and np.ptp(pts[:, 1]) > 1 else np.full(yy.shape, np.nan, np.float32)   # (a chunk the survey has no data in at all)
        bad = nanm[a0:a1, a0:a1] | np.isnan(A); A = np.where(np.isnan(A), np.nanmean(A) if np.isfinite(A).any() else 0, A)
        A = ndimage.gaussian_filter(A, sig, mode='nearest')
        bad = ndimage.binary_dilation(bad, iterations=int(Bmax + math.ceil(3 * sig)))   # (within a block of a no-data pixel, or within the Gaussian's reach of one: not trusted; build_cd uses z17 there)
        A[bad] = np.nan
        for r, c in mine:
            if os.path.exists(f'{GND_CACHE}/{r}_{c}.npy'): continue   # (v1.78, the back nine: never rewrite a cached tile: holes 1-9's ground stays exactly as shipped, though the chunks' grid has moved)
            y0, x0 = (r - R0 + 1) * 256 - a0, (c - C0 + 1) * 256 - a0
            np.save(f'{GND_CACHE}/{r}_{c}.npy', A[y0:y0 + 256:2, x0:x0 + 256:2].copy())
        print(f'chunk {k + 1}/{len(chunks)} tiles {len(mine)} pts {len(pts)} {time.time() - t0:.0f}s', flush=True)

if __name__ == '__main__':
    cmd = sys.argv[1] if len(sys.argv) > 1 else 'list'
    if cmd == 'list':
        T = needed(); print(len(T), 'tiles;', sum(have(*t) for t in T), 'cached;', len(missing404()), 'known 404')
    elif cmd == 'fetch': fetch()
    elif cmd == 'smooth': smooth()
