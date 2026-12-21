#!/usr/bin/env python3
"""countydown holes 1-9 (Tee Party): OSM (out geom) + the 2021 NI coastal LiDAR DTM -> src/js/countydown.js
Usage: python3 tools/countydown/build_cd.py src/js/countydown.js [holes=1,...,9]   (then python3 tools/patches/v1_63_cd_holes5_9.py; python3 tools/build.py)
(v1.69 CD_Z20GND: the 2-yd ground needs the z20 cache first: python3 tools/countydown/z20_ground.py fetch; python3 tools/countydown/z20_ground.py smooth. The greens' fine grids: tools/countydown/fetch_z20.py)
Inputs (not in the repo): /home/claude/rcd/data/osm_geom.json (Overpass out geom, (c) OpenStreetMap contributors, ODbL),
/home/claude/rcd/data/e21/z17.npy + meta.txt (Full_NI_Elevation z17 LERC tiles, OGL), /home/claude/rcd/data/dtm/J*.asc (2010 OSNI 1 m DTM, OGL: only inland gaps in the 2021 survey, holes 5 on: GAP10_FROM), the summits' published positions (MOURNE below; no mountain DEM was reachable).
Everything placed comes from those sources; the rules that turn them into game features are listed in RULES below."""
import sys, os, json, math, base64
import numpy as np
from scipy import ndimage
from matplotlib.path import Path
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from geo import *

YD = 0.9144
RULES = {
 'frame': 'tee = the OSM hole way start (inside its back tee), pin = the way end (inside its green); +v toward the pin, +u to the right',
 'crop': 'hole line u-range +-70 yd, 30 yd behind the tee, 60 past the pin (as the other data courses)',
 'H': 'LiDAR DTM sampled every 2 yd; out to 130 yd either side of the crop, 70 behind, 140 past it, so the land round the map is the real dunes',
 'sea': 'no-data cells joined to the open sea -> -1.6 m; small inland gaps filled from their neighbours; the sea plays as water past the waterline (SEA_Z)',
 'marram': 'unmapped ground more than 9 yd from any fairway/green/tee/bunker that is a dune (slope > 11 deg or > 1.6 m above the nearest playing surface), plus OSM heath: FESCUE (marram) polygons',
 'gorse': 'OSM natural=scrub (Ulex europaeus) filled with gorse clumps; sparse gorse and heather clumps inside OSM heath',
 'blowouts': 'dune faces steeper than 30 deg inside the marram: open sand (waste)',
 'beach': 'OSM natural=beach landward of the waterline: open sand (waste)',
 'revetment': 'OSM man_made=breakwater (rock): rocks filling its outline',
}
SEA_Z = 1.0   # m OD: the sea's level in the game (about mid tide: a strand of beach below the dunes)
# the mountains across the bay for CD_BACK: summit (lat, lon, metres, layer 0 near / 1 behind) from published summit positions (approximate), the town and hotel by the shore
MOURNE = [(54.1795, -5.9206, 850, 0), (54.1878, -5.9417, 767, 0), (54.1676, -5.8850, 656, 0), (54.1960, -5.9560, 586, 0), (54.2030, -5.9420, 280, 0), (54.1600, -5.8700, 420, 0),
          (54.1845, -5.9925, 739, 1), (54.1440, -5.9800, 747, 1), (54.1905, -6.0170, 680, 1), (54.1560, -6.0300, 600, 1)]
TOWN = ((54.2140, -5.8880), (54.2005, -5.8866)); HOTEL = (54.2156, -5.8862); CLUBHOUSE = (54.2170, -5.8840)  # the hotel carries its own spire (Neil's photos 02-03); the clubhouse: white, red roof (approximate position)
# CD_VIEW (v1.63, holes 5 on: VIEW_FROM): the card's shore buildings placed as seen from the hole's own tee, at their true angular sizes. Positions: the hotel's spire (OSM node 11038034687, inside the hotel's OSM way 237510081), the club's listed location (36 Golf Links Road; it fits the hole 9 frames: from mid-fairway the hotel ~8 deg right of the summit, the clubhouse ~23 deg right of the hotel). Sizes: estimated from those frames (clubhouse ~60 m long, ~9 m to its ridge; hotel ~80 m across, ~17 m to its gables, its spire ~36 m)
VIEW_FROM = 5
G7_CAP = {2: 320, 4: 720, 6: 370}   # v1.63: hole 2's gorse masses 320 of its 1,114 (its frames: grassy marram dunes, modest gorse; and its fly-over peaked at 218k triangles); hole 4's 720 of its 3,299 (Neil's hole 4 photos 13-14: gorse covering the slopes either side); hole 6's (its dense OSM gorse bank behind the green) held to 370 instead of 460, so its fly-over stays under Peach 1's ~193k triangles (197.5k at 460)
HOTEL2 = (54.21568, -5.88466); CLUB2 = (54.21792, -5.88323); BLD = {'club': (60.0, 9.0), 'hotel': (80.0, 17.0, 36.0)}
def mourne_view(F, L, R_yd=1450):
    """az on the card's arc (radius R_yd round the hole's middle, the DEM card's) where each landmark lies on the line from the tee; and its painted width / heights in degrees, so from the tee it shows at its true bearing and size"""
    T = np.array(F.T); M = np.array(F.en(0, L / 2)); Rm = R_yd * YD
    def on_arc(e, n):
        dv = np.array([e, n]) - T; dist = float(np.hypot(*dv)); dv /= dist
        w = T - M; b = float(w @ dv); c = float(w @ w) - Rm * Rm; t = -b + math.sqrt(b * b - c); P = T + dv * t
        return (math.degrees(math.atan2(P[0] - M[0], P[1] - M[1])) + 360) % 360, dist, t
    out = {}
    for k, ll in (('club', CLUB2), ('hotel', HOTEL2)):
        az, dist, t = on_arc(*ll2m(*ll)); k_ = t / Rm   # (the card is t from the tee, R from the middle: angular sizes painted x t / R)
        dims = BLD[k]; out[k] = round(az, 2)
        out[k + 'Sz'] = [round(math.degrees(2 * math.atan(dims[0] / 2 / dist)) * k_, 2)] + [round(math.degrees(math.atan(h / dist)) * k_, 2) for h in dims[1:]]
    out['town'] = sorted([round(on_arc(*ll2m(*TOWN[0]))[0], 1), round(on_arc(*ll2m(*TOWN[1]))[0], 1)])
    out['view'] = 'tee'
    return out
# CD_HEATH2 (v1.63, Neil 20 Dec 18:35: 'Why so much red plants on hole 1? I don't see that much red in the photos'): heather per hole from that hole's own reference frames.
# (patches: share of the v1.61 count, their radius range, only on dune faces / banks steeper than this many degrees (0: anywhere); pads: share of the kind-4 heather pads kept; style)
# 1-3: golden marram and straw with dark gorse, heather barely there (faint dusty mauve); 4: a little russet-mauve on the dune tops; 5: rust-crimson patches on the far dunes; 6: the big dune faces; 7, 8: the banks; 9: a few by the tee and the ridges
HEATHER = {1: (.1, (1.0, 2.4), 0, .15, 'rust'), 2: (.08, (1.0, 2.2), 0, .12, 'rust'), 3: (.08, (1.0, 2.2), 0, .12, 'rust'), 4: (.1, (1.0, 2.4), 10, .1, 'rust'),
           5: (.3, (1.4, 3.4), 10, .35, 'crimson'), 6: (.34, (1.4, 3.6), 12, .4, 'crimson'), 7: (.32, (1.4, 3.4), 10, .4, 'crimson'), 8: (.32, (1.4, 3.4), 10, .4, 'crimson'), 9: (.22, (1.2, 3.0), 10, .3, 'crimson')}
HEATH_STYLE = {'rust': {'fill': None, 'dabs': ['rgba(138,86,50,.42)', 'rgba(118,72,42,.4)', 'rgba(156,102,60,.36)', 'rgba(104,70,44,.4)'], 'k': .55, 'pad': ['#7a5a3a', '#6e5034', '#866244', '#735238', '#80603e']},   # (v1.63, Neil 20:41 and his hole 4 photos 13-14: holes 1-4 have no pink at all; at most a little rust-brown bracken / dead heather)
               'mauve': {'fill': None, 'dabs': ['rgba(138,104,112,.42)', 'rgba(122,92,100,.38)', 'rgba(154,120,126,.36)', 'rgba(112,86,90,.4)'], 'k': .55, 'pad': ['#8a7076', '#7e666c', '#93787e', '#76626a', '#86706a']},
               'crimson': {'fill': 'rgba(120,44,58,.12)', 'dabs': ['rgba(150,40,62,.62)', 'rgba(168,54,74,.55)', 'rgba(128,34,52,.62)', 'rgba(140,58,64,.5)', 'rgba(110,40,48,.55)'], 'k': .8, 'pad': ['#8c3a4a', '#9a4654', '#7e3242', '#a04e5a', '#86404a']}}
# CD_POTS (v1.63, Neil's reference 11: 'small, round, deep bowls with steep revetted faces, dark sand floors in shadow'): each OSM bunker's bowl as deep as the full-resolution lidar (1.2 m) has it; the 2-yd height grid smooths a 3-5 yd pot to a shallow pan. Only ever lowers the ground inside the bunker's outline (and .6 yd past it), never raises; outlines and lies stay OSM's
POTS = True
def pot_bowls(Hy, BUNK, F, ztee, hu0, hv0, d):
    out = []
    for b in BUNK:
        P = np.array(b['poly'], float); pth = Path(P); (bu0, bv0), (bu1, bv1) = P.min(0), P.max(0)
        xs, ys = np.meshgrid(np.arange(bu0 - 3, bu1 + 3, .4), np.arange(bv0 - 3, bv1 + 3, .4)); pts = np.c_[xs.ravel(), ys.ravel()]
        def edist(q):
            a = P; b_ = np.roll(P, -1, 0); ab = b_ - a; L2 = (ab ** 2).sum(1) + 1e-9
            t = np.clip(((q[:, None, :] - a[None]) * ab[None]).sum(2) / L2[None], 0, 1); c = a[None] + ab[None] * t[..., None]
            return np.sqrt(((q[:, None, :] - c) ** 2).sum(2)).min(1)
        ins = pth.contains_points(pts); ed = edist(pts); E, N = F.en(pts[:, 0], pts[:, 1]); zf = (z_at(E, N) - ztee) / YD
        zg = (gnd_z(E, N) - ztee) / YD if GND_ON else zf; zg = np.where(np.isnan(zg), zf, zg)   # (CD_Z20GND: the rim the bowl is cut from is the z20 ground's; its depth is v1.68's)
        rim = ~ins & (ed > 1.0) & (ed < 2.5) & ~np.isnan(zf); fl = ins & ~np.isnan(zf)
        if rim.sum() < 4 or fl.sum() < 3: continue
        rz = float(np.median(zf[rim])); real = float(np.clip(rz - np.percentile(zf[fl], 15), 0, 2.2))
        if real < .25: continue
        i0 = max(0, int((bv0 - 2 - hv0) / d)); i1 = min(Hy.shape[0] - 1, int((bv1 + 2 - hv0) / d) + 1); j0 = max(0, int((bu0 - 2 - hu0) / d)); j1 = min(Hy.shape[1] - 1, int((bu1 + 2 - hu0) / d) + 1)
        gj, gi = np.meshgrid(np.arange(j0, j1 + 1), np.arange(i0, i1 + 1)); g = np.c_[(hu0 + gj * d).ravel(), (hv0 + gi * d).ravel()]
        gin = pth.contains_points(g); ged = edist(g); sel = gin | (ged < .6)
        if not sel.any(): continue
        dd = np.where(gin, ged, -ged); k = np.clip((dd + .6) / 1.6, 0, 1); k = k * k * (3 - 2 * k)   # (a steep revetted face: full depth 1 yd in from the edge)
        rg = rim & ~np.isnan(zg); rz = float(np.median(zg[rg])) if GND_ON and rg.sum() >= 4 else rz
        tgt = rz - real * k; ii, jj = gi.ravel()[sel], gj.ravel()[sel]; Hy[ii, jj] = np.minimum(Hy[ii, jj], tgt[sel])
        out.append(round(real, 2))
    return out
# CD_FINE (v1.67, Neil 20 Dec 20:06: 'Add finer ground just where it matters ... Just do the greens'): each green, its fringe and a few yards of collar get a 0.5-yd height grid from the
# same 2021 LiDAR (z17, ~0.7 m; z18 tiles where fetched), stored as the fine ground MINUS the 2-yd grid's own bilinear height (the game adds it back), so the 2-yd ground is untouched and the fine
# detail fades to nothing by GF_OUT yd off the green (and 1 yd short of any bunker). Nothing shaped by hand: the LiDAR minus its own 2-yd sampling, weighted by distance only
GF_ON = True
GF_S, GF_IN, GF_OUT, GF_BK = 0.5, 2.6, 5.5, (.6, 1.8)   # grid step; full weight out to the fringe's edge (2.6 yd), none from GF_OUT yd off the green; bunkers: none within GF_BK[0] yd of the sand, full from GF_BK[1]
GF_Z, GF_ZDIR, GF_SIG = 20, '/home/claude/rcd/data/e21/z%d', .25   # the greens' tiles (z20, ~0.09 m pixels, decoded to .npy per tile: tools/countydown/fetch_z20.py), and the Gaussian (ground metres) over their LERC blocks
def poly_edist(P, q):
    a = np.asarray(P, float); b_ = np.roll(a, -1, 0); ab = b_ - a; L2 = (ab ** 2).sum(1) + 1e-9; out = np.empty(len(q))
    for k in range(0, len(q), 4000):
        Q = q[k:k + 4000]; t = np.clip(((Q[:, None, :] - a[None]) * ab[None]).sum(2) / L2[None], 0, 1); c = a[None] + ab[None] * t[..., None]
        out[k:k + 4000] = np.sqrt(((Q[:, None, :] - c) ** 2).sum(2)).min(1)
    return out
def gf_blocks(a):
    """one z20 tile (256 x 256): its LERC block size B (one per tile, 8-32 px: where nearly every row steps at once) and each block's mean height at the block's middle (pixel row, col)"""
    ch = (np.abs(np.diff(a, axis=1)) > 1e-6).sum(0); cr = (np.abs(np.diff(a, axis=0)) > 1e-6).sum(1); B = 0
    for cnt in (ch, cr):
        q = np.nonzero(cnt >= 200)[0]
        if len(q) > 2: B = max(B, int(np.bincount(np.diff(q)).argmax()))
    if B < 2: B = 8
    e = list(range(0, 256, B)) + [256]; P = []
    for i in range(len(e) - 1):
        for j in range(len(e) - 1):
            blk = a[e[i]:e[i + 1], e[j]:e[j + 1]]
            if blk.size and not np.isnan(blk).all(): P.append(((e[i] + e[i + 1] - 1) / 2, (e[j] + e[j + 1] - 1) / 2, float(np.nanmean(blk))))
    return B, P
GF_NEED = set()   # (tiles gf_src wanted and didn't find)
# CD_Z20GND (v1.69, Neil 21 Dec): the whole 2-yd ground from the z20 tiles too, by the greens' method (each LERC block's mean at its middle, C1 Clough-Tocher across the tiles, the GF_SIG
# Gaussian), cached by tools/countydown/z20_ground.py (fetch, smooth). The z17 mosaic packs each 5.6 m block to +-0.1 m: on hole 1 the z17 ground was 6.3 cm RMS off z20 (44 cm at worst) and
# gave the fairways ripples of ~4% slope that aren't there. z17 stays only where z20 has no data (the sea's edge and the survey's gaps), blended in over GND_FADE yd; the lies, rough,
# marram, heather and gorse are still laid out from the z17 ground (so each hole's look stays as v1.68 placed it), as are the tee's reference height, the sea line and the pots' depths
GND_ON = True
GND_CACHE, GND_FADE = '/home/claude/rcd/data/e21/z20g', 6.0
GND_MISS = set(); _GND_T = {}; GND_STAT = {}
def gnd_z(E, N):
    """the smoothed z20 ground (z20_ground.py smooth: every second z20 pixel) at local metres, bilinear; NaN where it has no data (or its tile isn't cached: GND_MISS)"""
    O = 20037508.342787404; Rz = 2 * O / (256 * 2 ** 20); x, y = m2merc(np.asarray(E, float), np.asarray(N, float)); off = RES / 2 / Rz   # (pixel centres read as gf_src reads them)
    gc = ((x + O) / Rz - off) / 2; gr = ((O - y) / Rz - off) / 2; c0 = np.floor(gc).astype(np.int64); r0 = np.floor(gr).astype(np.int64); fc = gc - c0; fr = gr - r0
    def at(R, C):
        out = np.full(R.shape, np.nan, np.float64); tr, tc = R // 128, C // 128
        for key in set(zip(tr.ravel().tolist(), tc.ravel().tolist())):
            if key not in _GND_T:
                f = f'{GND_CACHE}/{key[0]}_{key[1]}.npy'; _GND_T[key] = np.load(f) if os.path.exists(f) else None
            A = _GND_T[key]
            if A is None: GND_MISS.add(key); continue
            m = (tr == key[0]) & (tc == key[1]); out[m] = A[R[m] - key[0] * 128, C[m] - key[1] * 128]
        return out
    return (at(r0, c0) * (1 - fc) + at(r0, c0 + 1) * fc) * (1 - fr) + (at(r0 + 1, c0) * (1 - fc) + at(r0 + 1, c0 + 1) * fc) * fr
def gf_src(F, GREEN, Z=None, sig=None):
    """the z20 tiles (cached in GF_ZDIR, one per ~22 m) round this green, as a bilinear height function (local metres -> m), or None (no tiles: z17).
    The service's LERC tiles keep each 8x8-ish block to within 0.1 m: at z17 / z18 a block spans 5.6 / 2.8 m of a green, flat to a single level (steps of up to 0.2 m at its edges,
    the green's real humps lost); at z20 a block is ~0.7 m and a green's own rise across it is far under the 0.2 m step, so each block holds its own middle height to about a centimetre.
    Each block's mean at its middle (gf_blocks), joined by a smooth (C1) Clough-Tocher surface across all the tiles, then a light Gaussian (GF_SIG m)"""
    Z = Z or GF_Z; sig = GF_SIG if sig is None else sig; dd = GF_ZDIR % Z
    if not os.path.isdir(dd): os.makedirs(dd, exist_ok=True)
    P = np.array(GREEN, float); m = GF_OUT + 2; corners = [F.en(u, v) for u in (P[:, 0].min() - m, P[:, 0].max() + m) for v in (P[:, 1].min() - m, P[:, 1].max() + m)]
    O = 20037508.342787404; Rz = 2 * O / (256 * 2 ** Z); xs, ys = zip(*[m2merc(e, n_) for e, n_ in corners])
    c0, c1 = int((min(xs) + O) / Rz // 256), int((max(xs) + O) / Rz // 256); r0, r1 = int((O - max(ys)) / Rz // 256), int((O - min(ys)) / Rz // 256)
    A = np.full(((r1 - r0 + 1) * 256, (c1 - c0 + 1) * 256), np.nan, np.float32); pts = []; miss = False
    for r in range(r0, r1 + 1):
        for c in range(c0, c1 + 1):
            f = f'{dd}/{r}_{c}.npy'
            if not os.path.exists(f): GF_NEED.add((Z, r, c)); miss = True; continue
            B_, P_ = gf_blocks(np.load(f)); pts += [((r - r0) * 256 + y_, (c - c0) * 256 + x_, z_) for y_, x_, z_ in P_]
    if miss: return None
    from scipy.interpolate import CloughTocher2DInterpolator
    pts = np.array(pts); yy, xx = np.mgrid[0:A.shape[0], 0:A.shape[1]]
    A = CloughTocher2DInterpolator(pts[:, :2], pts[:, 2])(yy, xx).astype(np.float32)   # (the blocks' middles joined smoothly, across tile edges too: no steps, no creases)
    A = np.where(np.isnan(A), np.nanmean(A), A)   # (outside the outermost middles, half a block at the mosaic's rim: never sampled)   # (a tile not fetched yet: tools/countydown/fetch_z20.py)
    if sig: A = ndimage.gaussian_filter(A, sig * K / Rz, mode='nearest')   # (sig ground metres -> Mercator pixels)
    X0 = -O + c0 * 256 * Rz; Y0 = O - r0 * 256 * Rz; off = RES / 2 / Rz   # (the tiles' samples sit on pixel corners, and z17.npy is read as pixel centres, half a z17 pixel off: these are read with the same offset so the two line up; fitted on z18: exactly this)
    def z(e, n_):
        x, y = m2merc(e, n_); cc = (x - X0) / Rz - off; rr = (Y0 - y) / Rz - off
        ci = np.clip(np.floor(cc).astype(int), 0, A.shape[1] - 2); ri = np.clip(np.floor(rr).astype(int), 0, A.shape[0] - 2); fc = cc - ci; fr = rr - ri
        return A[ri, ci] * (1 - fc) * (1 - fr) + A[ri, ci + 1] * fc * (1 - fr) + A[ri + 1, ci] * (1 - fc) * fr + A[ri + 1, ci + 1] * fc * fr
    z.tiles = (Z, r0, r1, c0, c1); return z
def fine_green(F, GREEN, BUNK, Hq, hu0, hv0, d, ztee, zsrc=None):
    """the green's fine grid: (u0, v0, nu, nv, residual yd (rows v, cols u), weight) on a GF_S grid; Hq the 2-yd grid as the game decodes it"""
    zsrc = zsrc or z_at; P = np.array(GREEN, float); s = GF_S
    u0 = math.floor((P[:, 0].min() - GF_OUT - .5) / s) * s; u1 = math.ceil((P[:, 0].max() + GF_OUT + .5) / s) * s
    v0 = math.floor((P[:, 1].min() - GF_OUT - .5) / s) * s; v1 = math.ceil((P[:, 1].max() + GF_OUT + .5) / s) * s
    nu = int(round((u1 - u0) / s)) + 1; nv = int(round((v1 - v0) / s)) + 1
    uu, vv = np.meshgrid(u0 + np.arange(nu) * s, v0 + np.arange(nv) * s); q = np.c_[uu.ravel(), vv.ravel()]
    E, N = F.en(uu, vv); zf = (zsrc(E, N) - ztee) / YD
    Hn = Hq.shape; fx = np.clip((uu - hu0) / d, 0, Hn[1] - 1.001); fy = np.clip((vv - hv0) / d, 0, Hn[0] - 1.001); i = fx.astype(int); j = fy.astype(int); a_ = fx - i; b_ = fy - j
    hb = (Hq[j, i] * (1 - a_) + Hq[j, i + 1] * a_) * (1 - b_) + (Hq[j + 1, i] * (1 - a_) + Hq[j + 1, i + 1] * a_) * b_   # (the game's hAt)
    r = zf - hb
    ins = Path(P).contains_points(q).reshape(uu.shape); ed = poly_edist(P, q).reshape(uu.shape); dout = np.where(ins, 0, ed)
    x = np.clip((dout - GF_IN) / (GF_OUT - GF_IN), 0, 1); w = 1 - x * x * (3 - 2 * x)
    for b in BUNK:
        B = np.array(b['poly'], float)
        if B[:, 0].max() < u0 - 3 or B[:, 0].min() > u1 + 3 or B[:, 1].max() < v0 - 3 or B[:, 1].min() > v1 + 3: continue
        bi = Path(B).contains_points(q).reshape(uu.shape); bd = np.where(bi, 0, poly_edist(B, q).reshape(uu.shape))
        y = np.clip((bd - GF_BK[0]) / (GF_BK[1] - GF_BK[0]), 0, 1); w = w * (y * y * (3 - 2 * y))
    r = np.where(np.isnan(r), 0, r); w = np.where(np.isnan(zf), 0, w)
    return u0, v0, nu, nv, r, w, ins

def gf_pack(G, src):
    """CD_FINE's grid for the game: the residual (fine minus 2-yd, x its weight) in thousandths of a yard, row by row as steps from the cell before (each row starts from 0): a byte (int8) a step,
    or -128 then the step as int16 LE when it is past +-127 (a steep bank edge: a few dozen cells a green); base64. And the weight every 4th cell (2 yd) as 0-255, for the green's relief light"""
    u0, v0, nu, nv, r, w, ins = G; q = .001; a = np.round(r * w / q).astype(int); B = bytearray(); big = 0
    for j in range(nv):
        rec = 0
        for i in range(nu):
            dd = int(a[j, i] - rec); rec = int(a[j, i])
            if -127 <= dd <= 127: B += int(dd).to_bytes(1, 'little', signed=True)
            else: B += b'\x80' + int(dd).to_bytes(2, 'little', signed=True); big += 1
    w4 = w[::4, ::4]
    return {'u0': round(float(u0), 2), 'v0': round(float(v0), 2), 'd': GF_S, 'nu': int(nu), 'nv': int(nv), 'q': q, 'b64': base64.b64encode(bytes(B)).decode(),
            'wk': 4, 'wnu': int(w4.shape[1]), 'wnv': int(w4.shape[0]), 'w64': base64.b64encode(np.round(w4 * 255).astype('u1').tobytes()).decode(),
            'src': f'z{src.tiles[0]} tiles ({(src.tiles[2] - src.tiles[1] + 1) * (src.tiles[4] - src.tiles[3] + 1)}), Gaussian {GF_SIG} m' if src else 'z17', 'esc': int(big)}

def mourne_dem():
    """the Mournes from Copernicus GLO-30 (30 m DSM, (c) DLR / ESA Copernicus, free licence): ~240 m grid, south-west of the course, 3.5 km out and beyond, above 25 m; vertices as course-local metres (east, north) and height"""
    Z = np.load(D + 'mourne_cop30.npz'); z = Z['z']; lat0, lon0, dlat, dlon = float(Z['lat0']), float(Z['lon0']), float(Z['dlat']), float(Z['dlon'])
    st = 8; zs = z[::st, ::st]; ny, nx = zs.shape
    E = np.zeros((ny, nx)); N = np.zeros((ny, nx))
    for i in range(ny):
        for j in range(nx): E[i, j], N[i, j] = ll2m(lat0 - i * st * dlat, lon0 + j * st * dlon)
    dist = np.hypot(E, N); az = (np.degrees(np.arctan2(E, N)) + 360) % 360
    keep = (dist > 3500) & (az > 150) & (az < 275)
    vi = -np.ones((ny, nx), int); V = []
    for i in range(ny):
        for j in range(nx):
            if keep[i, j]: vi[i, j] = len(V); V.append([int(round(E[i, j] / 10)), int(round(N[i, j] / 10)), int(round(max(0, zs[i, j])))])
    T = []
    for i in range(ny - 1):
        for j in range(nx - 1):
            a, b, c, e = vi[i, j], vi[i, j + 1], vi[i + 1, j], vi[i + 1, j + 1]
            if min(a, b, c, e) < 0: continue
            T += [int(a), int(c), int(b), int(b), int(c), int(e)]
    return {'v': [x for p in V for x in p], 't': T, 'step_m': round(st * 30.9), 'src': 'Copernicus GLO-30 DEM (c) DLR e.V. 2010-2014 and (c) Airbus Defence and Space GmbH 2014-2018, provided under COPERNICUS by the European Union and ESA'}

def mourne():
    def az_d(lat, lon):
        e, n = ll2m(lat, lon); return (math.degrees(math.atan2(e, n)) + 360) % 360, math.hypot(e, n)
    pk = []
    for lat, lon, h, l in MOURNE:
        a, dd = az_d(lat, lon); pk.append([round(a, 2), round(math.degrees(math.atan((h - 10) / dd)), 2), round(math.degrees(math.atan((1150 if l == 0 else 1400) / dd)), 2), l])
    top = round(max(p[1] for p in pk) * 1.25, 2)
    return {'a': [150, 275], 'pk': pk, 'top': top, 'r': 2100, 'town': sorted([round(az_d(*TOWN[0])[0], 1), round(az_d(*TOWN[1])[0], 1)]), 'hotel': round(az_d(*HOTEL)[0], 1), 'club': round(az_d(*CLUBHOUSE)[0], 1),
            'src': 'painted: summits at their published positions and heights, seen from the course; the town, hotel and spire by position'}
# Neil's Championship Links card, White tees (74.0 / 131), 6,878 yd, par 71 (out 35, in 36): (par, yards, men's stroke index)
# stroke index (v1.62, Neil 20 Dec 17:18): GolfPass's Championship Links scorecard; the club's own pages confirm 3 = 3, 4 = 15, 6 = 11, 14 = 12
CARD18 = {1: (5, 523, 13), 2: (4, 424, 9), 3: (4, 475, 3), 4: (3, 215, 15), 5: (4, 429, 7), 6: (4, 369, 11), 7: (3, 135, 17), 8: (4, 424, 1), 9: (4, 427, 5), 10: (3, 188, 18), 11: (4, 430, 8), 12: (5, 478, 16), 13: (4, 423, 2), 14: (3, 202, 12), 15: (4, 454, 4), 16: (4, 318, 14), 17: (4, 416, 10), 18: (5, 548, 6)}
assert sorted(v[2] for v in CARD18.values()) == list(range(1, 19))
CARD = CARD18

def poly_area(P):
    a = 0.0
    for i in range(len(P)):
        x0, y0 = P[i]; x1, y1 = P[(i + 1) % len(P)]; a += x0 * y1 - x1 * y0
    return a / 2

def clip_rect(P, u0, u1, v0, v1):
    def clip(P, inside, inter):
        out = []
        for i in range(len(P)):
            a, b = P[i - 1], P[i]
            ia, ib = inside(a), inside(b)
            if ib:
                if not ia: out.append(inter(a, b))
                out.append(b)
            elif ia: out.append(inter(a, b))
        return out
    def ix(a, b, x): t = (x - a[0]) / ((b[0] - a[0]) or 1e-9); return (x, a[1] + (b[1] - a[1]) * t)
    def iy(a, b, y): t = (y - a[1]) / ((b[1] - a[1]) or 1e-9); return (a[0] + (b[0] - a[0]) * t, y)
    for ins, inter in ((lambda p: p[0] >= u0, lambda a, b: ix(a, b, u0)), (lambda p: p[0] <= u1, lambda a, b: ix(a, b, u1)),
                       (lambda p: p[1] >= v0, lambda a, b: iy(a, b, v0)), (lambda p: p[1] <= v1, lambda a, b: iy(a, b, v1))):
        if not P: break
        P = clip(P, ins, inter)
    return P

def keyhole(outer, holes):
    """one simple ring from an outer ring and its holes (zero-width bridges): even-odd and nonzero fills both read it right"""
    R = list(outer)
    if poly_area(R) < 0: R = R[::-1]
    for h in sorted(holes, key=lambda h: -abs(poly_area(h))):
        h = list(h)
        if poly_area(h) > 0: h = h[::-1]
        best = None
        for i, p in enumerate(R):
            for j, q in enumerate(h):
                d = (p[0] - q[0]) ** 2 + (p[1] - q[1]) ** 2
                if best is None or d < best[0]: best = (d, i, j)
        _, i, j = best
        R = R[:i + 1] + h[j:] + h[:j + 1] + R[i:]
    return R

def simplify(P, tol):
    """Douglas-Peucker on a closed ring"""
    P = list(P)
    if len(P) < 5: return P
    def dp(pts):
        if len(pts) < 3: return pts
        a, b = np.array(pts[0]), np.array(pts[-1]); ab = b - a; L = np.hypot(*ab) or 1e-9
        q = np.array(pts[1:-1]) - a; dd = np.abs(ab[0] * q[:, 1] - ab[1] * q[:, 0]) / L
        k = int(np.argmax(dd)) + 1
        if dd[k - 1] > tol: return dp(pts[:k + 1])[:-1] + dp(pts[k:])
        return [pts[0], pts[-1]]
    n = len(P) // 2
    return dp(P[:n + 1])[:-1] + dp(P[n:] + [P[0]])[:-1]

def mask_polys(mask, u0, v0, d, tol=0.8, min_area=30.0):
    """grid mask (rows v, cols u) -> simple rings (keyholed) in hole yards"""
    import matplotlib
    matplotlib.use('Agg')
    import matplotlib.pyplot as plt
    m = np.pad(mask.astype(float), 1)
    m = ndimage.gaussian_filter(m, 0.7)
    ny, nx = m.shape
    xs = u0 + (np.arange(nx) - 1) * d; ys = v0 + (np.arange(ny) - 1) * d
    fig = plt.figure(); cs = plt.contourf(xs, ys, m, levels=[0.5, 2.0]); plt.close(fig)
    rings = []
    for path in cs.get_paths():
        for poly in path.to_polygons():
            if len(poly) >= 4: rings.append([(float(x), float(y)) for x, y in poly])
    outers = [r for r in rings if poly_area(r) > 0]
    holes = [r for r in rings if poly_area(r) < 0]
    if not outers and holes:  # orientation convention flipped
        outers, holes = [r[::-1] for r in holes], [r[::-1] for r in outers]
    res = []
    for o in outers:
        if abs(poly_area(o)) < min_area: continue
        po = Path(o); hs = [h for h in holes if po.contains_point(h[0]) and abs(poly_area(h)) >= 6]
        r = keyhole(simplify(o, tol), [simplify(h, tol) for h in hs])
        res.append([[round(x, 1), round(y, 1)] for x, y in r])
    return res

class Frame:
    def __init__(s, T, P):
        s.T = np.array(T, float); f = np.array(P, float) - s.T; s.L = np.hypot(*f); s.f = f / s.L; s.r = np.array([s.f[1], -s.f[0]])
    def uv(s, p):
        d = np.asarray(p, float) - s.T; return (float(d @ s.r) / YD, float(d @ s.f) / YD)
    def en(s, u, v):
        u = np.asarray(u, float) * YD; v = np.asarray(v, float) * YD
        return s.T[0] + s.r[0] * u + s.f[0] * v, s.T[1] + s.r[1] * u + s.f[1] * v
    def bearing(s): return (math.degrees(math.atan2(s.f[0], s.f[1])) + 360) % 360

GAP10_FROM = 5   # CD_GAP10 (v1.63): from this hole on, a large no-data gap in the 2021 survey is the sea only where the 2010 OSNI DTM has no land there either; where it has land, that land fills the gap (levelled to the 2021 ground round the gap's edge). Hole 9's gap past its green (the clubhouse side) was being drawn as a pool of sea. Hole 1 has one behind its tee, out of its views: left as shipped (holes 1-4 unchanged)
def sea_filled(E, N, gap10=False):
    z = z_at(E, N); nan = np.isnan(z)
    if nan.any():
        lab, n = ndimage.label(nan)
        sizes = ndimage.sum(nan, lab, range(1, n + 1))
        sea = np.zeros_like(nan)
        for k, sz in enumerate(sizes, 1):
            if sz > 400 and gap10:
                from dtm2010 import z10
                cm = lab == k; ring = ndimage.binary_dilation(cm, iterations=2) & ~nan
                zb = z10(E[cm], N[cm]); zr = z10(E[ring], N[ring]); ok = ~np.isnan(zr)
                off = float(np.median(z[ring][ok] - zr[ok])) if ok.sum() > 10 else 0.0
                land = ~np.isnan(zb) & (zb + off > SEA_Z)
                zz = z[cm]; zz[land] = zb[land] + off; z[cm] = zz
                cm2 = cm.copy(); cm2[cm] = ~land; sea |= cm2 & (cm2.sum() > 400)
                print('  gap10: gap of', int(sz), 'cells,', int(land.sum()), 'filled from the 2010 DTM (offset %.2f m)' % off, int((~land).sum()), 'left')
                continue
            if sz > 400: sea |= lab == k
        z = np.where(sea, -1.6, z)
        gap = np.isnan(z)
        if gap.any():
            idx = ndimage.distance_transform_edt(gap, return_distances=False, return_indices=True)
            z = z[tuple(idx)]
    return z

def b64h(a):
    q = np.clip(np.round(a * 100), -32768, 32767).astype('<i2')
    return base64.b64encode(q.tobytes()).decode()

TEE_HARD_FROM = 5   # v1.63: from this hole on TEE_ROOM is a hard rule (holes 1-4 keep v1.62's picks)
TEE_MID, TEE_ROOM = 1.0, 3.2   # v1.62: the White spot kept this many metres in from both sides of its box, across the line off it (the game's two markers sit square to that line, about 2.4 yd either side of the ball, 1 yd in from the edge); each metre short costs TEE_MID m of card distance
def lat_room(P, q, g):
    """the room from q to the box's edge across the line off the tee (the lesser side, metres; 0 if q is outside)"""
    a = np.array(q, float); b = np.array(g[1] if math.dist(g[0], g[1]) > 1 else g[-1], float); f = b - a; f /= (np.hypot(*f) or 1); r = np.array([f[1], -f[0]]); PP = Path(P)
    if not PP.contains_point(tuple(a)): return 0.0
    out = []
    for sgn in (1, -1):
        t = 0.0
        while t < 15 and PP.contains_point(tuple(a + r * sgn * (t + .25))): t += .25
        out.append(t)
    return min(out)

def white_tee(g, n, tees):
    """the White tee: of the tee boxes by this hole's start, the one whose distance to the pin along the hole line best matches the card; none within 10 yd: the point that far back along the line"""
    want = CARD18[n][1] * YD; seg = [math.dist(g[i], g[i + 1]) for i in range(len(g) - 1)]; Ltot = sum(seg)
    def proj(p):
        best = None; acc = 0
        for i in range(len(g) - 1):
            a, b = np.array(g[i]), np.array(g[i + 1]); ab = b - a; t = max(0, min(1, float((np.array(p) - a) @ ab / (ab @ ab)))); q = a + ab * t; dd = float(np.hypot(*(np.array(p) - q)))
            if best is None or dd < best[0]: best = (dd, acc + t * seg[i])
            acc += seg[i]
        return best
    def at(s_):
        acc = 0
        for i in range(len(g) - 1):
            if s_ <= acc + seg[i]: t = (s_ - acc) / seg[i]; return (g[i][0] + (g[i + 1][0] - g[i][0]) * t, g[i][1] + (g[i + 1][1] - g[i][1]) * t), i
            acc += seg[i]
        return g[-1], len(g) - 2
    cands = []
    for f in tees:   # every spot on the box (a 0.5 m grid inside it): the one nearest the card's distance, then nearest the line
        P = np.array(f['P']); c = P.mean(0); off, s_ = proj(c)
        if off > 30 or s_ > Ltot * .5: continue
        (x0, y0), (x1, y1) = P.min(0), P.max(0); xs, ys = np.meshgrid(np.arange(x0, x1, .5), np.arange(y0, y1, .5)); pts = np.c_[xs.ravel(), ys.ravel()]
        pts = pts[Path(P).contains_points(pts)] if len(pts) else pts
        for q in (pts if len(pts) else [c]):
            o2, s2 = proj(q); er = abs((Ltot - s2) - want); lr = lat_room(P, q, g); cands.append((er + .05 * o2 + TEE_MID * max(0.0, TEE_ROOM - lr), tuple(q), s2, o2, er, lr))
    cands.sort(); ok = [k for k in cands if k[4] <= 10 * YD]
    if n >= TEE_HARD_FROM:   # (v1.63, holes 5 on: at least TEE_ROOM of box on both sides is a rule, not a cost: the roomy spot nearest the card's distance, within 10 yd if there is one, else within 20 yd (hole 5: its 429-yd box is 3.5 m wide, so the big box's far end))
        rm = sorted((k[4] + .05 * k[3], k) for k in cands if k[5] >= TEE_ROOM and k[4] <= 20 * YD)
        if rm: ok = [k for _, k in rm if k[4] <= 10 * YD] or [rm[0][1]]
   # (within 10 yd of the card's distance; the room across the box only chooses among those spots)
    if ok:
        _, c, s_, off, _, _ = ok[0]; pick = {'how': 'tee box', 'yd_to_pin': round((Ltot - s_) / YD, 1), 'off_line_yd': round(off / YD, 1)}
        _, i = at(s_); return [c] + list(g[i + 1:]), pick
    s_ = max(0.0, Ltot - want); p, i = at(s_)
    return [p] + list(g[i + 1:]), {'how': 'on the line (no tee box within 10 yd)', 'yd_to_pin': round(want / YD, 1), 'nearest_box_off_yd': round(cands[0][0] / YD, 1) if cands else None}

def main(out, holes):
    els = load_osm()
    tag = lambda e: e.get('tags', {})
    HW = {tag(e)['ref']: ring_m(e['geometry']) for e in els if tag(e).get('golf') == 'hole' and tag(e).get('golf:course:name') == 'Championship'}
    feats = {k: [] for k in ('green', 'fairway', 'tee', 'bunker', 'rough', 'heath', 'scrub', 'beach', 'breakwater', 'wood')}
    for e in els:
        t = tag(e); k = t.get('golf') or t.get('natural') or t.get('man_made')
        if k in feats and e['type'] in ('way', 'relation'):
            for P in polys(e):
                if len(P) >= 4: feats[k].append({'P': P[:-1] if math.dist(P[0], P[-1]) < .05 else P, 'in': inners(e), 'id': e['id'], 't': t})
    paths = [ring_m(e['geometry']) for e in els if e['type'] == 'way' and tag(e).get('highway') in ('path', 'footway', 'track', 'service', 'steps', 'cycleway', 'bridleway')]
    coast = [ring_m(e['geometry']) for e in els if e['type'] == 'way' and tag(e).get('natural') == 'coastline']
    starts = {n: HW[n][0] for n in HW}
    global SEA_LINE, MOURNE_D
    MOURNE_D = mourne()
    global MDEM
    MDEM = mourne_dem(); print('mourne dem', len(MDEM['v']) // 3, 'verts', len(MDEM['t']) // 3, 'tris')
    cp = np.array([p for P in coast for p in P if -600 < p[0] < 900 and -900 < p[1] < 450])
    cm = cp.mean(0); _, _, vt = np.linalg.svd(cp - cm); t = vt[0]; nrm = np.array([-t[1], t[0]])
    land_c = np.mean([HW[k][0] for k in '1234'], 0)
    if (land_c - cm) @ nrm > 0: nrm = -nrm
    offs = []
    for s_ in np.arange(-700, 701, 50):
        b0 = cm + t * s_
        for o in np.arange(0, 600, 2.0):
            z = z_at(*(b0 + nrm * o))
            if np.isnan(z) or z <= SEA_Z: offs.append(o); break
    SEA_LINE = (cm, t, nrm, float(np.median(offs)))
    print('sea line', np.round(cm), np.round(t, 3), np.round(nrm, 3), 'waterline off m', SEA_LINE[3], 'spread', np.percentile(offs, [10, 90]))
    D = {}
    for n in holes:
        g = HW[str(n)]; g, TEE_PICK = white_tee(g, n, feats['tee'])
        F = Frame(g[0], g[-1])
        CL = [F.uv(p) for p in g]; CL[0] = (0.0, 0.0); CL[-1] = (0.0, round(F.L / YD, 1))
        L = CL[-1][1]
        U0 = math.floor(min(p[0] for p in CL)) - 70; U1 = math.ceil(max(p[0] for p in CL)) + 70; V0 = -30; V1 = int(round(L + 60))
        crop = {'U0': U0, 'U1': U1, 'V0': V0, 'V1': V1}
        hu0, hu1, hv0, hv1 = U0 - 130, U1 + 130, V0 - 70, V1 + 140
        d = 2.0; nu = int((hu1 - hu0) / d) + 1; nv = int((hv1 - hv0) / d) + 1
        uu, vv = np.meshgrid(hu0 + np.arange(nu) * d, hv0 + np.arange(nv) * d)
        Eg, Ng = F.en(uu, vv)
        zm = sea_filled(Eg, Ng, gap10=n >= GAP10_FROM)
        ztee = float(z_at(*F.T))
        Hy = (zm - ztee) / YD
        Hy17 = Hy   # (the z17 ground: the lies, rough and plants below are laid out from it, as in v1.68)
        if GND_ON:   # CD_Z20GND: the ground itself from z20 wherever it has data (and z17 had land there: z17's gaps keep their sea / 2010 fill), z17 blended in over GND_FADE yd at its edge
            zg = gnd_z(Eg, Ng); ok = ~np.isnan(zg) & ~np.isnan(z_at(Eg, Ng))
            x_ = np.clip(ndimage.distance_transform_edt(ok) * d / GND_FADE, 0, 1); wg = x_ * x_ * (3 - 2 * x_)
            Hy = (np.where(ok, zm + wg * (np.where(ok, zg, 0) - zm), zm) - ztee) / YD
            GND_STAT[n] = {'z20': round(float(ok.mean()), 4), 'full': round(float((wg >= 1).mean()), 4)}
        teeP = [P for P in ([F.uv(q) for q in f['P']] for f in feats['tee']) if any(hu0 < u < hu1 and hv0 < v < hv1 for u, v in P)]
        if teeP and False:   # (v1.61: off again: the tees keep the lidar's raised platform, its open sides edged in boards by the paint) CD_TEE: each tee platform's bank eased over ~3 yd (a natural bank, not a step); the tee top keeps the lidar's level
            tm = np.zeros(uu.shape, bool); pts_ = np.c_[uu.ravel(), vv.ravel()]
            for P in teeP: tm.ravel()[Path(P).contains_points(pts_)] = True
            dt = ndimage.distance_transform_edt(~tm) * d; sm_ = ndimage.gaussian_filter(Hy, 1.4)
            w_ = np.clip((dt - .5) / 3.0, 0, 1) * np.clip((6.0 - dt) / 2.0, 0, 1); w_ = np.where(tm, 0, w_)
            Hy = Hy * (1 - w_) + sm_ * w_
        box = (hu0, hu1, hv0, hv1)
        def tf(P): return [F.uv(p) for p in P]
        def keep(P, pad=0):
            return any(U0 - 25 - pad <= u <= U1 + 25 + pad and V0 - 25 - pad <= v <= V1 + 25 + pad for u, v in P)
        def rnd(P): return [[round(u, 1), round(v, 1)] for u, v in P]
        def clipH(P, b=None):
            b = b or (U0 - 30, U1 + 30, V0 - 25, V1 + 30); Q = clip_rect(P, *b); return rnd(Q) if len(Q) >= 3 else None
        # greens
        pin = (0.0, L); GREEN = None; OG = []
        for f in feats['green']:
            P = tf(f['P'])
            if Path(P).contains_point(pin): GREEN = P
            elif keep(P): q = clipH(P); OG.append(q) if q else None
        assert GREEN, 'no green at the pin'
        G = np.array(GREEN); c = G.mean(0); ev, evec = np.linalg.eigh(np.cov((G - c).T)); rx, ry = np.sqrt(ev) * 2.0
        rot = math.atan2(evec[1, 1], evec[0, 1])
        # fairways (OSM inners keyholed in), own = crossed by the hole line
        def crosses(P):
            pth = Path(P)
            for i in range(1, len(CL)):
                a, b = np.array(CL[i - 1]), np.array(CL[i])
                for t in np.linspace(0, 1, 60):
                    if pth.contains_point(tuple(a + (b - a) * t)): return True
            return False
        FWY = []
        for f in feats['fairway']:
            P = tf(f['P'])
            if not keep(P): continue
            inn = [tf(h) for h in f['in']]
            own = crosses(P)
            P2 = keyhole(P, inn) if inn else P
            q = clipH(P2)
            if q: FWY.append({'own': own, 'poly': q})
        # tees: own = nearest hole start is this hole's; used = holds the origin
        TEES = []
        for f in feats['tee']:
            P = tf(f['P'])
            if not keep(P): continue
            cen = np.mean(f['P'], 0); near = min(starts, key=lambda k: math.dist(cen, starts[k]))
            used = Path(P).contains_point((0, 0))
            own = near == str(n) and math.dist(cen, starts[str(n)]) < 60
            q = clipH(P)
            if q: TEES.append({'own': own, 'used': used, 'poly': q})
        TEES.sort(key=lambda t: (not t['used'], not t['own']))
        BUNK = []
        for f in feats['bunker']:
            P = tf(f['P'])
            if keep(P, -10) and all(U0 - 30 <= u <= U1 + 30 and V0 - 25 <= v <= V1 + 30 for u, v in P): BUNK.append({'deep': False, 'poly': rnd(P)})
        # playing surfaces mask on the H grid (for the rough / marram rules)
        def rast(Ps):
            m = np.zeros(uu.shape, bool)
            pts = np.c_[uu.ravel(), vv.ravel()]
            for P in Ps:
                Pa = np.array(P); bu0, bv0 = Pa.min(0) - 2; bu1, bv1 = Pa.max(0) + 2
                sel = (pts[:, 0] >= bu0) & (pts[:, 0] <= bu1) & (pts[:, 1] >= bv0) & (pts[:, 1] <= bv1)
                if sel.any(): m.ravel()[np.where(sel)[0][Path(P).contains_points(pts[sel])]] = True
            return m
        play = rast([f['poly'] for f in FWY] + [t['poly'] for t in TEES] + [b['poly'] for b in BUNK] + [GREEN] + OG)
        fw_or_green = rast([f['poly'] for f in FWY] + [GREEN] + OG + [t['poly'] for t in TEES])
        dist_play = ndimage.distance_transform_edt(~play) * d
        # height above the nearest playing surface
        idx = ndimage.distance_transform_edt(~fw_or_green, return_distances=False, return_indices=True)
        above = (Hy17 - Hy17[tuple(idx)]) * YD
        gy, gx = np.gradient(Hy17 * YD, d * YD); slope = np.degrees(np.arctan(np.hypot(gx, gy)))
        slope_s = ndimage.uniform_filter(slope, 3)
        land = zm > SEA_Z + 0.6
        heath = rast([tf(f['P']) for f in feats['heath'] if keep(tf(f['P']), 60)])
        scrub = rast([tf(f['P']) for f in feats['scrub'] if keep(tf(f['P']), 60)])
        sea0 = zm <= SEA_Z
        near_sea = ndimage.distance_transform_edt(~sea0) * d < 70
        beachm = (rast([tf(f['P']) for f in feats['beach']]) | (near_sea & (zm < SEA_Z + 2.4))) & (zm > SEA_Z + .15)
        rev = rast([tf(f['P']) for f in feats['breakwater'] if keep(tf(f['P']), 60)])
        dune = (slope_s > 11) | (above > 1.6)
        marram = land & ~play & ~beachm & ~rev & (((dist_play > 9) & dune) | (heath & (dist_play > 3)) | (scrub & (dist_play > 3)))
        marram = ndimage.binary_opening(marram, iterations=1)
        marram = ndimage.binary_closing(marram, iterations=2) & ~play & land & ~beachm
        blow = marram & (slope > 30) & (dist_play > 12)
        blow = ndimage.binary_opening(blow, iterations=1)
        # only the crop's neighbourhood carries lies; polygons clipped there
        inC = (uu >= U0 - 30) & (uu <= U1 + 30) & (vv >= V0 - 25) & (vv <= V1 + 30)
        FESC = mask_polys(marram & inC, hu0, hv0, d)
        waste_m = (beachm | blow) & inC & ~play
        PINE = mask_polys(waste_m, hu0, hv0, d, tol=.6, min_area=12)
        sea_m = (zm <= SEA_Z) & inC
        # heather patches (CD_HEATH paint): through the marram and the OSM heath, away from play
        hk, hr, hs, hpad, hsty = HEATHER.get(n, (1, (2.0, 5.5), 0, 1, None))   # (CD_HEATH2)
        ii, jj = np.where((marram | heath) & inC & (dist_play > 4) & land & (slope_s > hs))
        HEATH = []
        if len(ii):
            Rh = np.random.default_rng(3000 + n)
            for s0 in Rh.choice(len(ii), size=min(len(ii), int(min(700, int(len(ii) * d * d / 90)) * hk)), replace=False):
                HEATH.append([round(float(uu[ii[s0], jj[s0]] + Rh.uniform(-1, 1)), 1), round(float(vv[ii[s0], jj[s0]] + Rh.uniform(-1, 1)), 1), round(float(Rh.uniform(*hr)), 1)])
        # straw-dry rough on the dune shoulders and banks (Riviera's LAB.dry paint): rough cells on a slope or raised, not beside the fairway
        drym = land & ~play & ~marram & ~beachm & ~rev & (dist_play > 2.5) & ((slope_s > 6) | (above > .8)) & inC
        drym = ndimage.binary_opening(drym, iterations=1)
        DRY = []
        for P in mask_polys(drym, hu0, hv0, d, tol=.8, min_area=20):
            pa = np.array(P); i0 = np.clip(((pa[:, 1] - hv0) / d).astype(int), 0, nv - 1); j0 = np.clip(((pa[:, 0] - hu0) / d).astype(int), 0, nu - 1)
            gu = float(np.mean(gx[i0, j0])); gv = float(np.mean(gy[i0, j0]))
            DRY.append({'p': P, 'a': round(math.atan2(-gv, -gu), 2), 'k': round(float(min(1, max(0, np.mean(slope_s[i0, j0]) / 20))), 2)})
        WATER = [{'kind': 'sea', 'poly': P} for P in mask_polys(sea_m, hu0, hv0, d, tol=1.0, min_area=200)]
        # islands: gorse (kind 1, some in bloom: kind 6) and heather (kind 4: a low pad in the heather tones)
        R = np.random.default_rng(1000 + n)
        isl = []; stones = []; lip = []
        for t_ in TEES:   # marram along each tee's edge (not its front), leaning in over the mown edge
            P = t_['poly']; A2 = poly_area(P); o = 1 if A2 > 0 else -1
            for i in range(len(P)):
                a_, b_ = P[i], P[(i + 1) % len(P)]; Ls = math.dist(a_, b_)
                if Ls < 1e-6: continue
                tu, tv = (b_[0] - a_[0]) / Ls, (b_[1] - a_[1]) / Ls; nu_, nv_ = o * tv, -o * tu
                if nv_ > .7: continue
                for t in np.arange(0, Ls, .7):
                    if R.random() < .35: continue
                    oo = float(R.uniform(.6, 2.0)); uu_, vv_ = a_[0] + tu * t + nu_ * oo, a_[1] + tv * t + nv_ * oo
                    i2 = int(round((vv_ - hv0) / d)); j2 = int(round((uu_ - hu0) / d))
                    if 0 <= i2 < nv and 0 <= j2 < nu and fw_or_green[i2, j2]: continue
                    lip.append([round(uu_, 2), round(vv_, 2), round(math.atan2(nv_, nu_), 2), int(R.random() < .5), round(float(R.uniform(1.6, 3.0)), 2)])
        for b in BUNK:   # the bunker beards: long leaning mops along each bunker's outer edge
            P = b['poly']; A2 = poly_area(P); o = 1 if A2 > 0 else -1
            for i in range(len(P)):
                a_, b_ = P[i], P[(i + 1) % len(P)]; Ls = math.dist(a_, b_)
                if Ls < 1e-6: continue
                tu, tv = (b_[0] - a_[0]) / Ls, (b_[1] - a_[1]) / Ls; nu_, nv_ = o * tv, -o * tu
                for t in np.arange(0, Ls, .55):
                    if R.random() < .3: continue
                    oo = float(R.uniform(.2, 1.1)); lip.append([round(a_[0] + tu * t + nu_ * oo, 2), round(a_[1] + tv * t + nv_ * oo, 2), round(math.atan2(nv_, nu_), 2), 1, round(float(R.uniform(1.3, 2.3)), 2)])
        def free(u, v, r):
            i = int(round((v - hv0) / d)); j = int(round((u - hu0) / d))
            if not (0 <= i < nv and 0 <= j < nu): return False
            return dist_play[i, j] > r + 2.5 and land[i, j] and not beachm[i, j]
        def scatter(mask, dens, kinds, rr, hh):
            ii, jj = np.where(mask & inC)
            if not len(ii): return
            area = len(ii) * d * d; k = int(area * dens)
            for s in R.choice(len(ii), size=min(k, len(ii)), replace=False):
                u = float(uu[ii[s], jj[s]] + R.uniform(-1, 1)); v = float(vv[ii[s], jj[s]] + R.uniform(-1, 1))
                kind = kinds[int(R.integers(len(kinds)))]; a = float(R.uniform(*rr)); b = a * float(R.uniform(.6, 1))
                if not free(u, v, a): continue
                isl.append([round(u, 1), round(v, 1), round(a, 2), round(b, 2), round(float(R.uniform(0, 6.28)), 2), kind, round(float(R.uniform(*hh)), 2)])
        def stands(mask, n_seed_per, kinds, rr, hh, spread, per):   # gorse in banks: a seed, then a clump of overlapping bushes round it
            ii, jj = np.where(mask & inC)
            if not len(ii): return
            k = int(len(ii) * d * d * n_seed_per)
            for s0 in R.choice(len(ii), size=min(k, len(ii)), replace=False):
                cu, cv = float(uu[ii[s0], jj[s0]]), float(vv[ii[s0], jj[s0]])
                for _ in range(per):
                    u = cu + float(R.normal(0, spread)); v = cv + float(R.normal(0, spread)); a = float(R.uniform(*rr)); b = a * float(R.uniform(.65, 1))
                    i2 = int(round((v - hv0) / d)); j2 = int(round((u - hu0) / d))
                    if not (0 <= i2 < nv and 0 <= j2 < nu) or not mask[i2, j2] or not free(u, v, a * .6): continue
                    isl.append([round(u, 1), round(v, 1), round(a, 2), round(b, 2), round(float(R.uniform(0, 6.28)), 2), kinds[int(R.integers(len(kinds)))], round(float(R.uniform(*hh)), 2)])
        stands(scrub & ~play, 1 / 22.0, [7], (3.2, 6.0), (2.4, 3.6), 4.2, 6)   # OSM gorse (Ulex): banks of big masses over the dune faces (kind 7: CD_GORSE)
        stands(heath & marram & ~scrub, 1 / 70.0, [7], (2.8, 5.4), (2.1, 3.2), 3.8, 6)   # gorse banks in the OSM heath
        stands(marram & ~heath & ~scrub & (slope_s > 12) & (dist_play > 9), 1 / 420.0, [7], (2.6, 5.0), (2.0, 3.0), 3.4, 5)   # and on the steeper dune faces
        scatter(heath & marram & ~scrub, 1 / 70.0, [1, 6, 6, 4, 4, 4], (1.0, 2.2), (.5, 1.2))  # OSM heath: gorse and heather
        scatter(marram & ~heath & ~scrub & (dist_play > 14), 1 / 260.0, [1, 6, 4, 4], (.9, 1.8), (.4, 1.0))  # a little through the dunes
        # marram clumps: long leaning mops (the bunker beards' instanced mesh) through the band where the rough gives way to the dunes, all leaning down the prevailing south-westerly
        lean = math.radians((45 - F.bearing()) % 360); ii, jj = np.where(marram & inC & (dist_play > 2) & (dist_play < 26))
        if len(ii):
            for s0 in R.choice(len(ii), size=min(3000, len(ii), int(len(ii) * d * d / 2.4)), replace=False):
                u = float(uu[ii[s0], jj[s0]] + R.uniform(-1, 1)); v = float(vv[ii[s0], jj[s0]] + R.uniform(-1, 1))
                lip.append([round(u, 2), round(v, 2), round(lean + float(R.normal(0, .35)), 2), int(R.random() < .55), round(float(R.uniform(2.2, 3.8)), 2)])
        g7 = [x for x in isl if x[5] == 7]; o7 = [x for x in isl if x[5] != 7]
        c7 = G7_CAP.get(n, 460)
        if len(g7) > c7: g7 = [g7[i] for i in sorted(R.choice(len(g7), c7, replace=False))]
        if len(o7) > 160: o7 = [o7[i] for i in sorted(R.choice(len(o7), 160, replace=False))]
        isl = g7 + o7   # (a ceiling on the islands' instances: Coniferous carries 121-213, each a few bushes)
        if hpad < 1: Rk = np.random.default_rng(5000 + n); isl = [x for x in isl if x[5] != 4 or Rk.random() < hpad]   # (CD_HEATH2: the heather pads thinned per hole, after the ceilings: the gorse and the rest keep their places)
        for f in feats['breakwater']:
            P = tf(f['P'])
            if not keep(P, 40): continue
            pa = np.array(P); bu0, bv0 = pa.min(0); bu1, bv1 = pa.max(0); pth = Path(P)
            for _ in range(int(abs(poly_area(P)) / 1.6)):
                u, v = R.uniform(bu0, bu1), R.uniform(bv0, bv1)
                if pth.contains_point((u, v)) and U0 - 30 <= u <= U1 + 30 and V0 - 25 <= v <= V1 + 30:
                    stones.append([round(float(u), 1), round(float(v), 1), round(float(R.uniform(.45, 1.0)), 2), round(float(R.uniform(0, 6.28)), 2)])
        # cart paths and footpaths (clipped to the map)
        PATHS = []
        for P in paths:
            Q = [F.uv(p) for p in P]
            run = []
            for q in Q:
                if U0 - 20 <= q[0] <= U1 + 20 and V0 - 20 <= q[1] <= V1 + 25: run.append([round(q[0], 1), round(q[1], 1)])
                else:
                    if len(run) >= 2: PATHS.append(run)
                    run = []
            if len(run) >= 2: PATHS.append(run)
        # fairway edges every 4 yd along the line (own fairways), for the caddie and the camera
        FWL, FWR = [], []
        own = [f['poly'] for f in FWY if f['own']]
        def cl_u(v):
            for i in range(1, len(CL)):
                (a, b), (x, y) = CL[i - 1], CL[i]
                if v <= y or i == len(CL) - 1: return a + (x - a) * min(1, max(0, (v - b) / ((y - b) or 1)))
        if own:
            vmin = min(p[1] for P in own for p in P); vmax = max(p[1] for P in own for p in P)
            for v in range(int(math.ceil(vmin / 4) * 4), int(vmax) + 1, 4):
                c0 = cl_u(v); us = np.arange(c0 - 80, c0 + 80, .5)
                ins = np.zeros(len(us), bool)
                for P in own: ins |= Path(P).contains_points(np.c_[us, np.full(len(us), v)])
                if not ins.any(): continue
                # the run nearest the line
                runs = []; s = None
                for i, x in enumerate(ins):
                    if x and s is None: s = i
                    if not x and s is not None: runs.append((s, i - 1)); s = None
                if s is not None: runs.append((s, len(us) - 1))
                a, b = min(runs, key=lambda r: 0 if us[r[0]] <= c0 <= us[r[1]] else min(abs(us[r[0]] - c0), abs(us[r[1]] - c0)))
                FWL.append([round(float(us[a]), 1), v]); FWR.append([round(float(us[b]), 1), v])
        # the sea for the horizon: the coast's line (OSM coastline nodes near holes 1-4, fitted), moved out to the SEA_Z waterline; normal toward the sea
        cm, t, nrm, off = SEA_LINE
        p0 = np.array(F.uv(cm + nrm * off)); p1 = np.array(F.uv(cm + nrm * (off + 100)))
        nn = (p1 - p0) / np.hypot(*(p1 - p0))
        lake = [round(float(p0[0]), 1), round(float(p0[1]), 1), round(float(nn[0]), 4), round(float(nn[1]), 4), 0, round((SEA_Z - ztee) / YD, 2)]
        # LAB: the look (lab systems the other data courses use)
        LAB = {
            'islands': {'isl': isl, 'stones': stones, 'lip': lip, 'wasteLie': 'sand', 'tuftFar': 100, 'tuftNear': 60,
                        'pal': {'shrub': ['#2f3f1f', '#36471f', '#2a3a1c', '#3b4b25', '#33441f', '#2c3d1b', '#405126', '#374a22'],
                                'broom': ['#e8b923', '#f0c534', '#e0a51e', '#3c4c24', '#efc23a', '#33441f'],
                                'fescue': HEATH_STYLE[hsty]['pad'] if hsty else ['#9e2f5c', '#b4406c', '#8a2a50', '#c0507a', '#963a62'],
                                'skirt': ['#8f7f5c', '#857655', '#9a8964'],
                                'pad': ['#6f7d45', '#7a8a4c', '#66753f'],
                                'lip': ['#9a9a5c', '#a8a464', '#8c8e54', '#b8ad6e', '#949456', '#c2b478'],
                                'rust': ['#d3c287', '#c9b67a', '#ddcd98', '#bcaa70'], 'lean': .32}},
            'bunkerLip': {'mops': {'gap': -0.95, 'k0': 1.55, 'k1': 1.25, 'p1': .8, 'p2': .22, 'step': .26}, 'faceW': .9, 'face': 'rgba(170,146,104,.55)' if POTS else 'rgba(255,250,238,.5)',
                          'shadeW': .75 if POTS else .42, 'shade': 'rgba(60,44,26,.66)' if POTS else 'rgba(78,58,34,.58)', 'lip': '#6b6a3a', 'step': .4, 'gap': .2, 'jit': .4, 'r0': .13, 'r1': .22},
            'waste': {'sand': '#e9dcbc', 'mottle': ['#f2e8d0', '#e1d2ae', '#efe3c6', '#d9c9a2', '#f6eedb'], 'scrub': '#6d7247', 'straw': '#a08a5a',
                      'tufts': .03, 'tuftCol': ['#a59a62', '#b4a56c', '#9a915c', '#c0ae74'], 'dabs': 0, 'edge': .5, 'litter': .05},
            'bunkerSand': '#d6c29b' if POTS else '#e8dbbd',   # (CD_POTS: darker sand, as on reference 11)
            'sandTex': {'pits': .35, 'col': 'rgba(150,126,90,.2)', 'hi': 'rgba(255,250,236,.5)', 'streak': .08},
            'obGrey': False,
            'triCap': {'far': [5, 4], 'inkCut': 260, 'flyFar': True, 'lumpFar': [5, 4], 'ulumpFar': [5, 4], 'moundFar': [8, 3], 'stoneFar': 0},   # (Coniferous's: the far bushes and mounds in fewer facets; v1.62 stoneFar: the revetment's rocks past the far-detail distance as 20-facet stones, CD_STONE_FAR)
            'dry': DRY,
            'heath': HEATH, **({'heathStyle': {k: v for k, v in HEATH_STYLE[hsty].items() if k != 'pad'}} if hsty else {}),
            'mourne': dict(MOURNE_D, brg=round(F.bearing(), 2), tee=[round(float(F.T[0]), 1), round(float(F.T[1]), 1)], sea=SEA_Z, **(mourne_view(F, L) if n >= VIEW_FROM else {})),
        }
        meta = {'attribution': {'lidar': '2021 NI 3D Coastal Survey LiDAR DTM (DfI / OSNI, Open Government Licence)', 'map': '\u00a9 OpenStreetMap contributors (ODbL)'},
                'ztee_m': round(ztee, 2), 'course': 'countydown', 'ground': 'dtm2021', 'bearing_deg': round(F.bearing(), 2),
                'tee_ll_frame': [round(float(F.T[0]), 2), round(float(F.T[1]), 2)], 'sea_z_m': SEA_Z, 'rules': RULES if n == holes[0] else None,
                'white_tee': TEE_PICK, 'card18': CARD18 if n == holes[0] else None, 'counts': {'dry': len(DRY), 'fescue': len(FESC), 'waste': len(PINE), 'isl': len(isl), 'stones': len(stones), 'bunkers': len(BUNK), 'water': len(WATER)}}
        GFD = fine_green(F, GREEN, BUNK, np.round(Hy * 100) / 100, hu0, hv0, d, ztee, gf_src(F, GREEN)) if (GF_ON or os.environ.get('CD_GF_DUMP')) else None   # (CD_FINE: against the 2-yd grid before the pots are dug, so the pots stay as they are)
        if GFD and os.environ.get('CD_GF_DUMP'):
            np.savez(os.environ['CD_GF_DUMP'] + f'/gf{n}.npz', u0=GFD[0], v0=GFD[1], r=GFD[4], w=GFD[5], ins=GFD[6], zt=ztee, T=F.T, f=F.f, green=np.array(GREEN))
        GF = gf_pack(GFD, gf_src(F, GREEN)) if GF_ON and GFD else None
        if GND_ON: meta['gnd'] = dict(src=f'z20 tiles (LERC block means, Clough-Tocher, Gaussian {GF_SIG} m)', **GND_STAT[n])   # (CD_Z20GND: the share of the 2-yd grid on z20, and fully so)
        POTD = pot_bowls(Hy, BUNK, F, ztee, hu0, hv0, d) if POTS else []; meta['pots'] = {'n': len(POTD), 'depth_yd': sorted(POTD)} if POTS else None   # (CD_POTS)
        gcell = Path(GREEN).contains_points(np.c_[uu.ravel(), vv.ravel()]).reshape(uu.shape)
        gs = np.hypot(*np.gradient(Hy, d)) * 100; gmed = float(np.median(gs[gcell])) if gcell.any() else 0.0
        meta['green_slope'] = {'soften_k': round(min(1.0, 3.2 / gmed), 2) if gmed > 3.2 else None, 'note': f'lidar green median {gmed:.1f}%'}
        par, yds, hcp = CARD[n]
        D[str(n)] = {'HOLE': {'n': n, 'par': par, 'yds': yds, 'hcp': hcp}, 'realName': None,
                     'CL': rnd(CL), 'holeLine': rnd(CL), 'lenYds': round(sum(math.dist(CL[i - 1], CL[i]) for i in range(1, len(CL))), 1),
                     'PIN': {'u': 0.0, 'v': L},
                     'GREEN': {'c': [round(float(c[0]), 1), round(float(c[1]), 1)], 'rx': round(float(rx), 1), 'ry': round(float(ry), 1), 'rot': round(rot, 3), 'poly': rnd(GREEN)},
                     'other_greens': OG, 'FWL': FWL, 'FWR': FWR, 'fairways': FWY, 'tees': TEES, 'bunkers': BUNK, 'water': [], 'ob': [],
                     'PINE': PINE, 'BUSHES': [], 'TREES': [], 'paths': PATHS, 'crop': crop,
                     'H': {'u0': hu0, 'v0': hv0, 'd': d, 'nu': nu, 'nv': nv, 'b64': b64h(Hy)}, 'FESCUE': FESC, 'lake': lake, 'meta': meta, 'LAB': LAB, **({'GF': GF} if GF else {})}
        print(n, 'tee', TEE_PICK, 'L', L, 'crop', crop, 'H', nu, nv, 'fwy', len(FWY), sum(f['own'] for f in FWY), 'tees', len(TEES), [t['used'] for t in TEES][:3], 'bunk', len(BUNK), 'OG', len(OG),
              'fesc', len(FESC), 'waste', len(PINE), 'water', len(WATER), 'isl', len(isl), 'stones', len(stones), 'paths', len(PATHS), 'FWL', len(FWL), 'lake', lake, 'ztee', round(ztee, 1))
    return D

if __name__ == '__main__':
    out = sys.argv[1]; holes = [int(x) for x in (sys.argv[2] if len(sys.argv) > 2 else '1,2,3,4,5,6,7,8,9').split(',')]
    D = main(out, holes)
    _cw = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'clover_links_crest.webp')  # v1.72: Neil's Clover Links crest
    crest = ('data:image/webp;base64,' + base64.b64encode(open(_cw, 'rb').read()).decode()) if os.path.exists(_cw) else os.popen('python3 ' + os.path.join(os.path.dirname(os.path.abspath(__file__)), 'crest_placeholder.py')).read().strip()
    assert crest.startswith('data:image/png;base64,')
    js_m = "const CD_MTN = " + json.dumps(MDEM, separators=(',', ':')) + "; /* CD_DEM: the Mournes, Copernicus GLO-30 (course-local 10 m units east, north; metres up) */\n"
    js = ("'use strict'; /* Tee Party: course `countydown` (Course 6, its own link only: CD_ON). Ground: 2021 NI 3D Coastal Survey LiDAR DTM, contains public sector information licensed under the Open Government Licence v3.0; "
          "map data (c) OpenStreetMap contributors (ODbL). Built by tools/countydown/build_cd.py */\n"
          "const CD_LOGO = '" + crest + "'; /* Neil's Clover Links crest (v1.72; tools/art/clover_links_crest.webp) */\n"
          "const CD_HOLES = " + json.dumps(D, separators=(',', ':'), ensure_ascii=False) + ";\n" + js_m)
    open(out, 'w', encoding='utf-8').write(js)
    print('wrote', out, os.path.getsize(out))
