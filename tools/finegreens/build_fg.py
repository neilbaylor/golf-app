#!/usr/bin/env python3
"""FINE_GREENS (v1.92, Neil 20-21 Dec: 'finer ground on the greens of all courses, as Course 6 got' ... 'except Peach's putting surfaces: there, finer data only around the greens').
Each green (and a few yards of collar) of a course gets a 0.5-yd grid of the lidar's own sub-2-yd shape: the fine ground MINUS the bilinear surface through the same fine ground's samples at the
course's 2-yd grid nodes ('self' residual). It is zero at every node of the 2-yd grid, so the course's ground (the shapes its build and Neil's tuning gave the greens) is untouched: only what lies
between its nodes is added. (Course 6, CD_FINE, keeps its own builder: there the 2-yd grid came from lossy tiles and the fine grid replaces it on the greens.)
The grid is packed as CD_FINE's GF (tools/countydown/build_cd.py gf_pack: int8 steps in thousandths of a yard, weight every 4th cell) and written at the end of the course's data file as
(window.FG_DATA = window.FG_DATA || {})[course] = { hole: GF, ... }; the game reads it in buildDataHoleG when FINE_GREENS[course].on.
The fine ground is the lidar under a 0.5 m Gaussian (0.5 m DEMs / ~0.5-0.8 m point spacing: what two surveys of Palisade agree on at better than 0.9 correlation; finer is mostly noise).
Sources (not in the repo; tools/finegreens/fetch_fg.py fetches them into /home/claude/finedata/<course>/):
  osler: Ontario DTM 2022 Huron-Georgian Bay lidar, 0.5 m (OGL - Ontario), the same DTM OSL_GROUND05's grid came from
  riviera: USGS OPR CA_2025LosAngelesPostWildfire_C25 DEM, 0.5 m (public domain), the same DEM as the 2-yd grid
  pinevalley: DVRPC 2015 Delaware Valley lidar, ground points from the USGS 3DEP EPT copy (public domain), TIN at 0.5 m, as the 2-yd grid
  hunt: Ontario DTM GTA 2014-18 (2015), 0.5 m (OGL - Ontario)
  aug: USGS 3DEP GA_Statewide_2018 B8 lidar, ground points from the EPT copy (public domain), TIN at 0.5 m. Peach: 'collar' mode: weight 0 on the putting surface (and the half-yard cells
       touching it), so its greens play exactly as before; the collar, aprons and run-offs get the detail (full 2-6 yd off the green, none from 9 yd)
REBUILD (Neil 21 Dec 09:45, 'just the fine bumps, or where we had the break wrong, but keep the overall softening'): a green whose 2-yd shape breaks the wrong way against the lidar (more than
20% of its putting surface with the slope's direction over 45 deg off the lidar's, sampled as the game samples: tools/finegreens/breaks.py) takes the lidar's whole shape instead: the fine
ground MINUS the course's 2-yd surface (as CD_FINE), levelled to the 2-yd ground round it (the median over the 5 yd past full weight), full on the green and fringe and faded out by 5.5 yd (Hunt, Neil 21 Dec 09:59: the
green's whole complex: full to 6 yd, none from 14 yd, since its build had smoothed the banks and mounds round each green too).
The game's softening (the green's K) applies to it as to the old shape; FINE_GREENS[course].k keeps its median / steepest tenth where they were. Rebuilt: Hunt 1 2 4 6 7 8 9 (its build had
smoothed every green by a ~4 m Gaussian), Palisade 6.
Frames: the course data's own (meta: tee in the DEM's grid + bearing) or, where the data has none (hunt, aug), fitted to the lidar (tools/finegreens/frames.json: the whole hole's 2-yd grid
against the DEM, then each green's surround (3-20 yd off it) refined by the builder).
Usage: python3 -I tools/finegreens/build_fg.py <course> [holes]     (then python3 tools/build.py)"""
import sys, os, json, math, base64, subprocess, tempfile
import numpy as np
from scipy import ndimage
from matplotlib.path import Path
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
HERE = os.path.dirname(os.path.abspath(__file__))
YD = 0.9144
FD = '/home/claude/finedata'
CFG = {
    'osler': {'file': 'osler.js', 'dem': FD + '/osler/hgb22.npz', 'frame': 'meta', 'sig': .5, 'mode': 'green', 'skip': {'3'}, 'src': 'Ontario DTM 2022 Huron-Georgian Bay lidar 0.5 m (OGL - Ontario)'},
    'riviera': {'file': 'riviera.js', 'dem': FD + '/riviera/c25.npz', 'frame': 'meta', 'sig': .5, 'mode': 'green', 'rebuild': {'6'}, 'src': 'USGS OPR CA_2025LosAngelesPostWildfire_C25 DEM 0.5 m (public domain)'},
    'pinevalley': {'file': 'pinevalley.js', 'dem': FD + '/pinevalley/dv_greens.npz', 'frame': 'meta', 'sig': .5, 'mode': 'green', 'src': 'DVRPC 2015 lidar ground points via USGS 3DEP EPT, TIN 0.5 m (public domain)'},
    'hunt': {'file': 'hunt.js', 'dem': FD + '/hunt/gta15.npz', 'frame': 'json', 'sig': .5, 'mode': 'green', 'rebuild': {'1', '2', '4', '6', '7', '8', '9'}, 'rebuild_w': (6.0, 14.0), 'local': False, 'src': 'Ontario DTM GTA 2014-18 lidar 0.5 m (OGL - Ontario)'},
    'aug': {'file': 'aug.js', 'dem': FD + '/aug/b8.npz', 'frame': 'json', 'sig': .5, 'mode': 'collar', 'src': 'USGS 3DEP GA_Statewide_2018 B8 lidar ground points via EPT, TIN 0.5 m (public domain)'},
}
S = .5                                    # the fine grid's step (yd)
W_GREEN = (2.6, 5.5)                      # 'green': full weight to the fringe's edge (2.6 yd off the green), none from 5.5 yd (CD_FINE's)
W_COLLAR = (.75, 2.0, 6.0, 9.0)           # 'collar' (Peach): none within .75 yd of the green (the half-yard cells touching it), full from 2 to 6 yd, none from 9 yd
W_HAZ = (.6, 1.8)                         # none within .6 yd of sand or water, full from 1.8 yd (CD_FINE's GF_BK)
W_HAZ_RB = (.6, 5.0)                      # a rebuilt green: none within .6 yd of water, full from 5 yd (a gentle blend into the bank)
GAME = {'aug': 'augusta'}                 # (the data key -> the game's course id)

def bilin(A, x0, y0, dx, dy, X, Y):
    fx = (np.asarray(X) - x0) / dx; fy = (np.asarray(Y) - y0) / dy
    i = np.clip(np.floor(fx).astype(int), 0, A.shape[1] - 2); j = np.clip(np.floor(fy).astype(int), 0, A.shape[0] - 2); a = fx - i; c = fy - j
    out = A[j, i] * (1 - a) * (1 - c) + A[j, i + 1] * a * (1 - c) + A[j + 1, i] * (1 - a) * c + A[j + 1, i + 1] * a * c
    bad = (fx < 0) | (fy < 0) | (fx > A.shape[1] - 1) | (fy > A.shape[0] - 1); return np.where(bad, np.nan, out)
def uv2en(T, b, u, v):
    br = math.radians(b); u = np.asarray(u, float) * YD; v = np.asarray(v, float) * YD
    return T[0] + u * math.cos(br) + v * math.sin(br), T[1] - u * math.sin(br) + v * math.cos(br)
def poly_edist(P, q):
    a = np.asarray(P, float); b_ = np.roll(a, -1, 0); ab = b_ - a; L2 = (ab ** 2).sum(1) + 1e-9; out = np.empty(len(q))
    for k in range(0, len(q), 4000):
        Q = q[k:k + 4000]; t = np.clip(((Q[:, None, :] - a[None]) * ab[None]).sum(2) / L2[None], 0, 1); c = a[None] + ab[None] * t[..., None]
        out[k:k + 4000] = np.sqrt(((Q[:, None, :] - c) ** 2).sum(2)).min(1)
    return out
def sstep(x): x = np.clip(x, 0, 1); return x * x * (3 - 2 * x)
def gf_pack(u0, v0, nu, nv, r, w, src):
    """as build_cd.py gf_pack: the residual x its weight in thousandths of a yard, row by row as int8 steps from the cell before (each row from 0; -128 then an int16 LE step past +-127); base64. The weight every 4th cell as 0-255"""
    q = .001; a = np.round(r * w / q).astype(int); B = bytearray(); big = 0
    for j in range(nv):
        rec = 0
        for i in range(nu):
            dd = int(a[j, i] - rec); rec = int(a[j, i])
            if -127 <= dd <= 127: B += int(dd).to_bytes(1, 'little', signed=True)
            else: B += b'\x80' + int(dd).to_bytes(2, 'little', signed=True); big += 1
    w4 = w[::4, ::4]
    return {'u0': round(float(u0), 2), 'v0': round(float(v0), 2), 'd': S, 'nu': int(nu), 'nv': int(nv), 'q': q, 'b64': base64.b64encode(bytes(B)).decode(),
            'wk': 4, 'wnu': int(w4.shape[1]), 'wnv': int(w4.shape[0]), 'w64': base64.b64encode(np.round(w4 * 255).astype('u1').tobytes()).decode(), 'src': src, 'esc': int(big)}

class DEM:
    def __init__(self, f, sig):
        Z = np.load(f); A = Z['A'].astype(np.float64); self.x0 = float(Z['x0']); self.y0 = float(Z['y0']); self.s = float(Z['s'])
        m = np.isnan(A); W = (~m).astype(float)
        if sig: Asm = ndimage.gaussian_filter(np.where(m, 0, A), sig / self.s) / np.maximum(ndimage.gaussian_filter(W, sig / self.s), 1e-6); A = np.where(m, np.nan, Asm)   # (normalised: no-data cells don't leak in)
        self.A = A
    def __call__(self, E, N): return bilin(self.A, self.x0, self.y0, self.s, -self.s, E, N)

def local_fit(j, dem, T, b):
    """the frame refined round this green: shift (yd) and turn (deg) minimising the height misfit of the 2-yd grid against the DEM over the green's surround (3-20 yd off it; the green itself left out, its shape being the course's own)"""
    H = j['H']; A = np.array(j['a']).reshape(H['nv'], H['nu']); P = np.array(j['green'])
    u = H['u0'] + np.arange(H['nu']) * H['d']; v = H['v0'] + np.arange(H['nv']) * H['d']; U, V = np.meshgrid(u, v)
    q = np.c_[U.ravel(), V.ravel()]; box = (U.ravel() > P[:, 0].min() - 22) & (U.ravel() < P[:, 0].max() + 22) & (V.ravel() > P[:, 1].min() - 22) & (V.ravel() < P[:, 1].max() + 22)
    q = q[box]; a = A.ravel()[box]; ins = Path(P).contains_points(q); ed = poly_edist(P, q); ring = ~ins & (ed > 3) & (ed < 20)
    for B_ in j['bk'] + j['water']:
        if len(B_) > 2: ring &= ~Path(np.array(B_)).contains_points(q)
    q = q[ring]; a = a[ring] * YD; best = None
    E, N = uv2en(T, b, q[:, 0], q[:, 1]); d = dem(E, N) - a; d = d[~np.isnan(d)]; r0 = float(np.sqrt(np.mean((d - np.median(d)) ** 2)))
    for st, rng, rots in ((.5, 2, np.arange(-1, 1.01, .5)), (.125, .5, np.arange(-.3, .31, .1))):
        c = best or (0, 0, 0, 0)
        for rot in rots:
            for du in np.arange(-rng, rng + 1e-6, st):
                for dv in np.arange(-rng, rng + 1e-6, st):
                    E, N = uv2en(T, b + c[3] + rot, q[:, 0] + c[1] + du, q[:, 1] + c[2] + dv); d = dem(E, N) - a; ok = ~np.isnan(d)
                    if ok.mean() < .8: continue
                    d = d[ok]; r = float(np.sqrt(np.mean((d - np.median(d)) ** 2)))
                    if best is None or r < best[0] - 1e-9: best = (r, c[1] + du, c[2] + dv, c[3] + rot)
    return best if best[0] < .85 * r0 else (r0, 0.0, 0.0, 0.0)   # (only a clear improvement moves the frame: a flat optimum keeps the hole's own)

def fine_green(j, dem, T, b, mode, fit=None, rebuild=False, wg=None):
    du, dv, rot = (fit[1], fit[2], fit[3]) if fit else (0, 0, 0); wg = wg or W_GREEN
    H = j['H']; P = np.array(j['green'], float); out = wg[1] if mode == 'green' else W_COLLAR[3]
    u0 = math.floor((P[:, 0].min() - out - .5) / S) * S; u1 = math.ceil((P[:, 0].max() + out + .5) / S) * S
    v0 = math.floor((P[:, 1].min() - out - .5) / S) * S; v1 = math.ceil((P[:, 1].max() + out + .5) / S) * S
    nu = int(round((u1 - u0) / S)) + 1; nv = int(round((v1 - v0) / S)) + 1
    uu, vv = np.meshgrid(u0 + np.arange(nu) * S, v0 + np.arange(nv) * S); q = np.c_[uu.ravel(), vv.ravel()]
    E, N = uv2en(T, b + rot, uu + du, vv + dv); F = dem(E, N) / YD
    # the same fine ground at the 2-yd grid's own nodes, and the bilinear surface through them (as the game's hAt)
    Hu = H['u0'] + np.arange(H['nu']) * H['d']; Hv = H['v0'] + np.arange(H['nv']) * H['d']
    iu = np.nonzero((Hu >= u0 - 2 * H['d']) & (Hu <= u1 + 2 * H['d']))[0]; iv = np.nonzero((Hv >= v0 - 2 * H['d']) & (Hv <= v1 + 2 * H['d']))[0]
    NU, NV = np.meshgrid(Hu[iu], Hv[iv]); NE, NN = uv2en(T, b + rot, NU + du, NV + dv); Fn = dem(NE, NN) / YD
    Fs = bilin(Fn, Hu[iu[0]], Hv[iv[0]], H['d'], H['d'], uu, vv); r = F - Fs
    ins = Path(P).contains_points(q).reshape(uu.shape); ed = poly_edist(P, q).reshape(uu.shape); dout = np.where(ins, 0, ed)
    if rebuild:   # the lidar's whole shape: the fine ground minus the course's own 2-yd surface (its hAt), levelled to the ground round the green
        A = np.array(j['a']).reshape(H['nv'], H['nu']); Hb = bilin(A, H['u0'], H['v0'], H['d'], H['d'], uu, vv); r = F - Hb
        ring = (dout > wg[0]) & (dout < wg[0] + 5) & ~np.isnan(r)
        for B_ in j['bk'] + j['water']:
            if len(B_) > 2: ring &= ~Path(np.array(B_, float)).contains_points(q).reshape(uu.shape)
        r = r - np.median(r[ring])
    if mode == 'green': w = 1 - sstep((dout - wg[0]) / (wg[1] - wg[0]))
    else: a0, a1, b0, b1 = W_COLLAR; w = np.where(ins, 0, sstep((dout - a0) / (a1 - a0)) * (1 - sstep((dout - b0) / (b1 - b0))))
    for B_ in (j['water'] if rebuild else j['bk'] + j['water']):   # (a rebuilt green's complex keeps the lidar's own bunker lips and hollows: a taper there would blend two different shapes over a yard)
        B_ = np.array(B_, float); hz = W_HAZ_RB if rebuild else W_HAZ
        if len(B_) < 3 or B_[:, 0].max() < u0 - 3 or B_[:, 0].min() > u1 + 3 or B_[:, 1].max() < v0 - 3 or B_[:, 1].min() > v1 + 3: continue
        bi = Path(B_).contains_points(q).reshape(uu.shape); bd = np.where(bi, 0, poly_edist(B_, q).reshape(uu.shape)); w = w * sstep((bd - hz[0]) / (hz[1] - hz[0]))
    bad = np.isnan(r); r = np.where(bad, 0, r); w = np.where(bad, 0, w)
    # the grid's own edge is 0 (the game reads 0 off it): the weights fade out well inside it
    w[0, :] = w[-1, :] = 0; w[:, 0] = w[:, -1] = 0
    return u0, v0, nu, nv, r, w, ins

def main(course, holes=None):
    C = CFG[course]; dem = DEM(C['dem'], C['sig'])
    with tempfile.TemporaryDirectory() as td:
        subprocess.run(['node', os.path.join(HERE, 'dump.js'), os.path.join(ROOT, 'src', 'js'), course, td], check=True, capture_output=True)
        J = {f.split('_', 1)[1][:-5]: json.load(open(os.path.join(td, f))) for f in os.listdir(td)}
    FR = json.load(open(os.path.join(HERE, 'frames.json'))).get(course, {}) if C['frame'] == 'json' else {}
    keys = [k for k in J if (course != 'aug' or k != '7')]   # (Peach 7 plays the long hole: AUG7_LONG_HOLE, key '7L')
    keys = [k for k in keys if k not in C.get('skip', ())]   # (Osler 3 stays as it is: its back third is steep, and the bumps left the rotating pin too few spots under PIN_SLOPE_MAX: 14% of its back pins came out over 6.5%, 0.8% without them)
    if holes: keys = [k for k in keys if k in holes]
    out = {}; stats = {}
    for k in sorted(keys, key=lambda x: (int(x.rstrip('L')), x)):
        j = J[k]; m = j['meta'] or {}
        if C['frame'] == 'meta':
            f = m.get('frame_riv') or m.get('frame') or {}; T = [v for kk, v in f.items() if kk.startswith('tee')] or [v for kk, v in m.items() if kk.startswith('tee_utm')]
            T = np.array(T[0], float); b = float(f.get('bearing_deg_grid', m.get('bearing_deg_grid'))); fit = None
        else:
            if k not in FR: print(course, k, 'no frame: skipped'); continue
            T = np.array(FR[k]['T'], float); b = float(FR[k]['b']); fit = local_fit(j, dem, T, b) if C.get('local', True) else None   # (Hunt: its 2-yd ground is the lidar smoothed by ~3-4 m, so a green's surround fits the sharp lidar a yard off; against the lidar smoothed the same way every green, surround and fairway sits at the whole-hole frame)
        rb = k in C.get('rebuild', ()); u0, v0, nu, nv, r, w, ins = fine_green(j, dem, T, b, C['mode'], fit, rb, C.get('rebuild_w') if rb else None)
        G = gf_pack(u0, v0, nu, nv, r, w, C['src']); out[k] = G
        rw = (r * w)[ins]; rc = (r * w)[~ins & (w > .5)]
        stats[k] = {'rebuild': rb, 'fit': [round(x, 3) for x in fit] if fit else None, 'green_rms_cm': round(float(np.sqrt(np.mean(rw ** 2))) * 91.44, 2) if rw.size else 0,
                    'green_max_cm': round(float(np.abs(rw).max()) * 91.44, 2) if rw.size else 0, 'collar_rms_cm': round(float(np.sqrt(np.mean(rc ** 2))) * 91.44, 2) if rc.size else 0,
                    'cells': int(nu * nv), 'bytes': len(G['b64']) + len(G['w64'])}
        print(course, k, json.dumps(stats[k]), flush=True)
    gid = GAME.get(course, course); p = os.path.join(ROOT, 'src', 'js', C['file']); s = open(p, encoding='utf-8').read()
    BEG = '\n/* FINE_GREENS data (tools/finegreens/build_fg.py) */ '; i = s.find(BEG)
    if i >= 0: s = s[:i]
    s = s.rstrip('\n') + BEG + '(window.FG_DATA = window.FG_DATA || {})[' + json.dumps(gid) + '] = ' + json.dumps(out, separators=(',', ':')) + '; /* each green\'s 0.5-yd grid of the lidar\'s sub-2-yd shape (' + C['src'] + '), read by FINE_GREENS */\n'
    open(p, 'w', encoding='utf-8').write(s)
    json.dump(stats, open(os.path.join(tempfile.gettempdir(), f'fg_stats_{course}.json'), 'w'), indent=1)
    print('wrote', p, os.path.getsize(p), 'FG bytes', sum(v['bytes'] for v in stats.values()))

if __name__ == '__main__':
    main(sys.argv[1], sys.argv[2].split(',') if len(sys.argv) > 2 else None)
