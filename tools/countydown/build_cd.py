#!/usr/bin/env python3
"""countydown holes 1-4 (Tee Party): OSM (out geom) + the 2021 NI coastal LiDAR DTM -> src/js/countydown.js
Usage: python3 tools/countydown/build_cd.py src/js/countydown.js [holes=1,2,3,4]   (then python3 tools/patches/v1_58_countydown.py; python3 tools/build.py)
Inputs (not in the repo): /home/claude/rcd/data/osm_geom.json (Overpass out geom, (c) OpenStreetMap contributors, ODbL),
/home/claude/rcd/data/e21/z17.npy + meta.txt (Full_NI_Elevation z17 LERC tiles, OGL), the summits' published positions (MOURNE below; no mountain DEM was reachable).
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
def mourne():
    def az_d(lat, lon):
        e, n = ll2m(lat, lon); return (math.degrees(math.atan2(e, n)) + 360) % 360, math.hypot(e, n)
    pk = []
    for lat, lon, h, l in MOURNE:
        a, dd = az_d(lat, lon); pk.append([round(a, 2), round(math.degrees(math.atan((h - 10) / dd)), 2), round(math.degrees(math.atan((1150 if l == 0 else 1400) / dd)), 2), l])
    top = round(max(p[1] for p in pk) * 1.25, 2)
    return {'a': [150, 275], 'pk': pk, 'top': top, 'r': 2100, 'town': sorted([round(az_d(*TOWN[0])[0], 1), round(az_d(*TOWN[1])[0], 1)]), 'hotel': round(az_d(*HOTEL)[0], 1), 'club': round(az_d(*CLUBHOUSE)[0], 1),
            'src': 'painted: summits at their published positions and heights, seen from the course; the town, hotel and spire by position'}
# Neil's Championship Links card, White tees (74.0 / 131), 6,878 yd, par 71 (out 35, in 36); no stroke index on it (shown as a dash)
CARD18 = {1: (5, 523), 2: (4, 424), 3: (4, 475), 4: (3, 215), 5: (4, 429), 6: (4, 369), 7: (3, 135), 8: (4, 424), 9: (4, 427), 10: (3, 188), 11: (4, 430), 12: (5, 478), 13: (4, 423), 14: (3, 202), 15: (4, 454), 16: (4, 318), 17: (4, 416), 18: (5, 548)}
CARD = {k: (v[0], v[1], None) for k, v in CARD18.items()}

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

def sea_filled(E, N):
    z = z_at(E, N); nan = np.isnan(z)
    if nan.any():
        lab, n = ndimage.label(nan)
        sizes = ndimage.sum(nan, lab, range(1, n + 1))
        sea = np.zeros_like(nan)
        for k, sz in enumerate(sizes, 1):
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
            o2, s2 = proj(q); cands.append((abs((Ltot - s2) - want) + .05 * o2, tuple(q), s2, o2))
    cands.sort()
    if cands and cands[0][0] <= 10 * YD:
        _, c, s_, off = cands[0]; pick = {'how': 'tee box', 'yd_to_pin': round((Ltot - s_) / YD, 1), 'off_line_yd': round(off / YD, 1)}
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
        zm = sea_filled(Eg, Ng)
        ztee = float(z_at(*F.T))
        Hy = (zm - ztee) / YD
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
        above = (Hy - Hy[tuple(idx)]) * YD
        gy, gx = np.gradient(Hy * YD, d * YD); slope = np.degrees(np.arctan(np.hypot(gx, gy)))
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
        for b in BUNK:   # wispy marram along each bunker's outer edge (the islands' blade tufts, gold: f = 1)
            P = b['poly']; A2 = poly_area(P); o = 1 if A2 > 0 else -1
            for i in range(len(P)):
                a_, b_ = P[i], P[(i + 1) % len(P)]; Ls = math.dist(a_, b_)
                if Ls < 1e-6: continue
                tu, tv = (b_[0] - a_[0]) / Ls, (b_[1] - a_[1]) / Ls; nu_, nv_ = o * tv, -o * tu
                for t in np.arange(0, Ls, .55):
                    if R.random() < .3: continue
                    oo = float(R.uniform(.35, 1.4)); lip.append([round(a_[0] + tu * t + nu_ * oo, 2), round(a_[1] + tv * t + nv_ * oo, 2), round(math.atan2(nv_, nu_), 2), 1])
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
        stands(scrub & ~play, 1 / 40.0, [1, 1, 6], (1.8, 3.4), (1.4, 2.3), 2.6, 5)   # OSM gorse (Ulex): banks that swallow the dune faces
        stands(heath & marram & ~scrub, 1 / 260.0, [1, 1, 6], (1.5, 3.0), (1.2, 2.0), 2.2, 4)   # gorse banks in the OSM heath
        scatter(heath & marram & ~scrub, 1 / 70.0, [1, 6, 6, 4, 4, 4], (1.0, 2.2), (.5, 1.2))  # OSM heath: gorse and heather
        scatter(marram & ~heath & ~scrub & (dist_play > 14), 1 / 260.0, [1, 6, 4, 4], (.9, 1.8), (.4, 1.0))  # a little through the dunes
        # marram clumps: long leaning mops (the bunker beards' instanced mesh) through the band where the rough gives way to the dunes, all leaning down the prevailing south-westerly
        lean = math.radians((45 - F.bearing()) % 360); ii, jj = np.where(marram & inC & (dist_play > 2) & (dist_play < 26))
        if len(ii):
            for s0 in R.choice(len(ii), size=min(2600, int(len(ii) * d * d / 3.2)), replace=False):
                u = float(uu[ii[s0], jj[s0]] + R.uniform(-1, 1)); v = float(vv[ii[s0], jj[s0]] + R.uniform(-1, 1))
                lip.append([round(u, 2), round(v, 2), round(lean + float(R.normal(0, .35)), 2), 1, round(float(R.uniform(1.5, 2.6)), 2)])
        if len(isl) > 500: isl = [isl[i] for i in sorted(R.choice(len(isl), 500, replace=False))]   # (a ceiling on the islands' instances: Coniferous carries 121-213, each a few bushes)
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
                                'fescue': ['#6a4552', '#73505a', '#5e3f4b', '#7b5a5e', '#664a50'],
                                'skirt': ['#8f7f5c', '#857655', '#9a8964'],
                                'pad': ['#6f7d45', '#7a8a4c', '#66753f'],
                                'lip': ['#9a9a5c', '#a8a464', '#8c8e54', '#b8ad6e', '#949456', '#c2b478'],
                                'rust': ['#c9ab6a', '#d6b978', '#bfa060', '#ddc285'], 'lean': .32}},
            'bunkerLip': {'mops': {'gap': -0.95, 'k0': 1.55, 'k1': 1.25, 'p1': .8, 'p2': .22, 'step': .26}, 'faceW': .9, 'face': 'rgba(255,250,238,.5)',
                          'shadeW': .42, 'shade': 'rgba(78,58,34,.58)', 'lip': '#6b6a3a', 'step': .4, 'gap': .2, 'jit': .4, 'r0': .13, 'r1': .22},
            'waste': {'sand': '#e9dcbc', 'mottle': ['#f2e8d0', '#e1d2ae', '#efe3c6', '#d9c9a2', '#f6eedb'], 'scrub': '#6d7247', 'straw': '#a08a5a',
                      'tufts': .03, 'tuftCol': ['#a59a62', '#b4a56c', '#9a915c', '#c0ae74'], 'dabs': 0, 'edge': .5, 'litter': .05},
            'bunkerSand': '#e8dbbd',
            'sandTex': {'pits': .35, 'col': 'rgba(150,126,90,.2)', 'hi': 'rgba(255,250,236,.5)', 'streak': .08},
            'obGrey': False,
            'triCap': {'far': [5, 4], 'inkCut': 260, 'flyFar': True, 'lumpFar': [5, 4], 'ulumpFar': [5, 4], 'moundFar': [8, 3]},   # (Coniferous's: the far bushes and mounds in fewer facets)
            'dry': DRY,
            'mourne': dict(MOURNE_D, brg=round(F.bearing(), 2)),
        }
        meta = {'attribution': {'lidar': '2021 NI 3D Coastal Survey LiDAR DTM (DfI / OSNI, Open Government Licence)', 'map': '\u00a9 OpenStreetMap contributors (ODbL)'},
                'ztee_m': round(ztee, 2), 'course': 'countydown', 'ground': 'dtm2021', 'bearing_deg': round(F.bearing(), 2),
                'tee_ll_frame': [round(float(F.T[0]), 2), round(float(F.T[1]), 2)], 'sea_z_m': SEA_Z, 'rules': RULES if n == holes[0] else None,
                'white_tee': TEE_PICK, 'card18': CARD18 if n == holes[0] else None, 'counts': {'dry': len(DRY), 'fescue': len(FESC), 'waste': len(PINE), 'isl': len(isl), 'stones': len(stones), 'bunkers': len(BUNK), 'water': len(WATER)}}
        gcell = Path(GREEN).contains_points(np.c_[uu.ravel(), vv.ravel()]).reshape(uu.shape)
        gs = np.hypot(*np.gradient(Hy, d)) * 100; gmed = float(np.median(gs[gcell])) if gcell.any() else 0.0
        meta['green_slope'] = {'soften_k': round(min(1.0, 3.2 / gmed), 2) if gmed > 3.2 else None, 'note': f'lidar green median {gmed:.1f}%'}
        par, yds, hcp = CARD[n]
        D[str(n)] = {'HOLE': {'n': n, 'par': par, 'yds': yds, 'hcp': '\u2013'}, 'realName': None,
                     'CL': rnd(CL), 'holeLine': rnd(CL), 'lenYds': round(sum(math.dist(CL[i - 1], CL[i]) for i in range(1, len(CL))), 1),
                     'PIN': {'u': 0.0, 'v': L},
                     'GREEN': {'c': [round(float(c[0]), 1), round(float(c[1]), 1)], 'rx': round(float(rx), 1), 'ry': round(float(ry), 1), 'rot': round(rot, 3), 'poly': rnd(GREEN)},
                     'other_greens': OG, 'FWL': FWL, 'FWR': FWR, 'fairways': FWY, 'tees': TEES, 'bunkers': BUNK, 'water': [], 'ob': [],
                     'PINE': PINE, 'BUSHES': [], 'TREES': [], 'paths': PATHS, 'crop': crop,
                     'H': {'u0': hu0, 'v0': hv0, 'd': d, 'nu': nu, 'nv': nv, 'b64': b64h(Hy)}, 'FESCUE': FESC, 'lake': lake, 'meta': meta, 'LAB': LAB}
        print(n, 'tee', TEE_PICK, 'L', L, 'crop', crop, 'H', nu, nv, 'fwy', len(FWY), sum(f['own'] for f in FWY), 'tees', len(TEES), [t['used'] for t in TEES][:3], 'bunk', len(BUNK), 'OG', len(OG),
              'fesc', len(FESC), 'waste', len(PINE), 'water', len(WATER), 'isl', len(isl), 'stones', len(stones), 'paths', len(PATHS), 'FWL', len(FWL), 'lake', lake, 'ztee', round(ztee, 1))
    return D

if __name__ == '__main__':
    out = sys.argv[1]; holes = [int(x) for x in (sys.argv[2] if len(sys.argv) > 2 else '1,2,3,4').split(',')]
    D = main(out, holes)
    crest = os.popen('python3 ' + os.path.join(os.path.dirname(os.path.abspath(__file__)), 'crest_placeholder.py')).read().strip()
    assert crest.startswith('data:image/png;base64,')
    js = ("'use strict'; /* Tee Party: course `countydown` (Course 6, its own link only: CD_ON). Ground: 2021 NI 3D Coastal Survey LiDAR DTM, contains public sector information licensed under the Open Government Licence v3.0; "
          "map data (c) OpenStreetMap contributors (ODbL). Built by tools/countydown/build_cd.py */\n"
          "const CD_LOGO = '" + crest + "'; /* a plain placeholder crest (tools/countydown/crest_placeholder.py) until Neil draws one */\n"
          "const CD_HOLES = " + json.dumps(D, separators=(',', ':'), ensure_ascii=False) + ";\n")
    open(out, 'w', encoding='utf-8').write(js)
    print('wrote', out, os.path.getsize(out))
