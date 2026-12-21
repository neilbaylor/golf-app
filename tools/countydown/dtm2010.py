"""The 2010 OSNI 1 m DTM tiles (Irish Grid ASCII, /home/claude/rcd/data/dtm/J*.asc): only to fill inland no-data gaps in the 2021 coastal survey (CD_GAP10)."""
import glob, math, os, numpy as np
from geo import D, R, m2merc
_M = None
def _mosaic():
    global _M
    if _M is not None: return _M
    T = []
    for f in sorted(glob.glob(D + 'dtm/J*.asc')):
        h = {}
        with open(f) as fh:
            for _ in range(6): k, v = fh.readline().split(); h[k.lower()] = float(v)
        x0 = h['xllcorner'] if 'xllcorner' in h else h['xllcenter'] - .5; y0 = h['yllcorner'] if 'yllcorner' in h else h['yllcenter'] - .5
        T.append((f, x0, y0, int(h['ncols']), int(h['nrows']), h['nodata_value']))
    X0 = math.floor(min(t[1] for t in T)); Y0 = math.floor(min(t[2] for t in T)); X1 = math.ceil(max(t[1] + t[3] for t in T)); Y1 = math.ceil(max(t[2] + t[4] for t in T))
    A = np.full((Y1 - Y0, X1 - X0), np.nan, np.float32)
    for f, x0, y0, nc, nr, nd in T:
        a = np.loadtxt(f, skiprows=6, dtype=np.float32); a[a == nd] = np.nan; a[a < -50] = np.nan
        c0 = int(round(x0 - X0)); r0 = int(round(Y1 - (y0 + nr)))
        sub = A[r0:r0 + nr, c0:c0 + nc]; m = ~np.isnan(a[:sub.shape[0], :sub.shape[1]]); sub[m] = a[:sub.shape[0], :sub.shape[1]][m]
    _M = (A, X0, Y1); return _M
def z10(E, N):
    """the 2010 DTM (metres) at local metres E, N (arrays), bilinear; NaN where it has no data"""
    import pyproj
    A, X0, Y1 = _mosaic(); E = np.asarray(E, float); N = np.asarray(N, float)
    x, y = m2merc(E, N); lon = np.degrees(x / R); lat = np.degrees(2 * np.arctan(np.exp(y / R)) - math.pi / 2)
    X, Y = pyproj.Transformer.from_crs('EPSG:4326', 'EPSG:29903', always_xy=True).transform(lon, lat)
    c = X - X0 - .5; r = Y1 - Y - .5; c0 = np.floor(c).astype(int); r0 = np.floor(r).astype(int); fc = c - c0; fr = r - r0
    ok = (c0 >= 0) & (r0 >= 0) & (c0 < A.shape[1] - 1) & (r0 < A.shape[0] - 1); c0 = np.clip(c0, 0, A.shape[1] - 2); r0 = np.clip(r0, 0, A.shape[0] - 2)
    z = A[r0, c0] * (1 - fc) * (1 - fr) + A[r0, c0 + 1] * fc * (1 - fr) + A[r0 + 1, c0] * (1 - fc) * fr + A[r0 + 1, c0 + 1] * fc * fr
    return np.where(ok, z, np.nan)
