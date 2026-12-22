#!/usr/bin/env python3
"""FINE_GREENS: fetch the lidar build_fg.py reads, into /home/claude/finedata/<course>/ (outside the repo; ~100-300 MB a course while building, the saved grids 80-100 MB).
Every grid is saved as npz: A (float32 metres, rows north to south), x0 / y0 (the first pixel's centre), s (metres), in the course frame's grid CRS.
  osler:      Ontario DTM 2022 Huron-Georgian Bay, 0.5 m (ws.geoservices.lrc.gov.on.ca Ontario_DTM_LidarDerived ImageServer, native EPSG 2958, exported uncompressed F32, nearest)
  hunt:       Ontario DTM 'GTA 2014-18', 0.5 m (same server, mosaicRule Project = 'GTA 2014-18')
  riviera:    USGS OPR CA_2025LosAngelesPostWildfire_C25 DEM tiles, 0.5 m (TNM API -> prd-tnm.s3.amazonaws.com), EPSG 6340
  pinevalley: DVRPC 2015 lidar ground points (class 2) from the USGS 3DEP EPT copy (usgs-lidar-public: USGS_LPC_DE_DelawareValley_HD_2015_LAS_2017), TIN at 0.5 m round every green, EPSG 6347
  aug:        GA_Statewide_2018 B8 ground points from the EPT copy (usgs-lidar-public: GA_Statewide_B8_2018), TIN at 0.5 m over the course, EPSG 6346
Usage: python3 -I tools/finegreens/fetch_fg.py <course>      Needs numpy scipy pyproj tifffile imagecodecs laspy lazrs (pip)."""
import sys, os, io, json, ssl, glob, urllib.request, urllib.parse, subprocess, tempfile, math
import numpy as np
FD = '/home/claude/finedata'
CTX = ssl.create_default_context(cafile=os.environ.get('SSL_CERT_FILE') or '/root/.ccr/ca-bundle.crt')
YD = .9144
def get(u, tries=3):
    for t in range(tries):
        try: return urllib.request.urlopen(u, context=CTX, timeout=300).read()
        except Exception:
            if t == tries - 1: raise

def ontario(x0, y0, x1, y1, out, project, s=.5, step=1000):
    import tifffile
    B = 'https://ws.geoservices.lrc.gov.on.ca/arcgis5/rest/services/Elevation/Ontario_DTM_LidarDerived/ImageServer/exportImage'
    A = np.full((int(round((y1 - y0) / s)), int(round((x1 - x0) / s))), np.nan, np.float32)
    for xa in np.arange(x0, x1, step):
        for ya in np.arange(y0, y1, step):
            xb = min(x1, xa + step); yb = min(y1, ya + step); w = int(round((xb - xa) / s)); h = int(round((yb - ya) / s))
            q = {'bbox': f'{xa},{ya},{xb},{yb}', 'bboxSR': 2958, 'imageSR': 2958, 'size': f'{w},{h}', 'format': 'tiff', 'pixelType': 'F32', 'noData': -9999, 'noDataInterpretation': 'esriNoDataMatchAny',
                 'interpolation': 'RSP_NearestNeighbor', 'compression': 'None', 'f': 'image', 'mosaicRule': json.dumps({'mosaicMethod': 'esriMosaicNorthwest', 'where': f"Project = '{project}'"})}
            a = tifffile.imread(io.BytesIO(get(B + '?' + urllib.parse.urlencode(q)))).astype(np.float32); a[a < -1000] = np.nan
            j = int(round((y1 - yb) / s)); i = int(round((xa - x0) / s)); A[j:j + a.shape[0], i:i + a.shape[1]] = a
    np.savez(out, A=A, x0=x0 + s / 2, y0=y1 - s / 2, s=s); print(out, A.shape)

def opr_tiles(bbox_ll, project_key, out):
    import tifffile
    u = 'https://tnmaccess.nationalmap.gov/api/v1/products?datasets=' + urllib.parse.quote('Original Product Resolution (OPR) Digital Elevation Model (DEM)') + '&bbox=' + ','.join(map(str, bbox_ll)) + '&max=100'
    L = [it['downloadURL'] for it in json.loads(get(u))['items'] if project_key in it['downloadURL']]
    td = tempfile.mkdtemp(); T = []
    for url in L:
        f = os.path.join(td, url.split('/')[-1]); open(f, 'wb').write(get(url)); t = tifffile.TiffFile(f); p = t.pages[0]
        tp = p.tags['ModelTiepointTag'].value; sc = p.tags['ModelPixelScaleTag'].value; T.append((f, tp[3], tp[4], sc[0], p.shape))
    s = T[0][3]; x0 = min(t[1] for t in T); y0 = max(t[2] for t in T); x1 = max(t[1] + (t[4][1] - 1) * s for t in T); y1 = min(t[2] - (t[4][0] - 1) * s for t in T)
    A = np.full((int(round((y0 - y1) / s)) + 1, int(round((x1 - x0) / s)) + 1), np.nan, np.float32)
    for f, tx, ty, _, sh in T:   # (PixelIsPoint tiepoints: the pixel centres)
        a = tifffile.imread(f).astype(np.float32); a[a < -1000] = np.nan; i = int(round((tx - x0) / s)); j = int(round((y0 - ty) / s))
        sub = A[j:j + sh[0], i:i + sh[1]]; A[j:j + sh[0], i:i + sh[1]] = np.where(np.isnan(a), sub, a); os.remove(f)
    np.savez(out, A=A, x0=x0, y0=y0, s=s); print(out, A.shape)

def ept_ground(base, bbox, cache):
    """class-2 points (EPSG 3857) inside bbox from an EPT"""
    import laspy
    os.makedirs(cache, exist_ok=True); E = json.loads(get(base + '/ept.json')); B = E['bounds']; hier = {}
    def load_h(key):
        f = os.path.join(cache, 'h_' + key + '.json')
        h = json.load(open(f)) if os.path.exists(f) else json.loads(get(f'{base}/ept-hierarchy/{key}.json'))
        json.dump(h, open(f, 'w')); hier.update(h)
    load_h('0-0-0-0'); stack = [(0, 0, 0, 0)]; out = []
    while stack:
        d, x, y, z = stack.pop(); key = f'{d}-{x}-{y}-{z}'
        if key not in hier: continue
        if hier[key] == -1: load_h(key)
        w = (B[3] - B[0]) / 2 ** d; h = (B[4] - B[1]) / 2 ** d; b = (B[0] + x * w, B[1] + y * h, B[0] + (x + 1) * w, B[1] + (y + 1) * h)
        if b[2] < bbox[0] or b[0] > bbox[2] or b[3] < bbox[1] or b[1] > bbox[3]: continue
        if hier[key] > 0:
            f = os.path.join(cache, key + '.laz')
            if not os.path.exists(f): open(f, 'wb').write(get(f'{base}/ept-data/{key}.laz'))
            las = laspy.read(f); X = np.asarray(las.x); Y = np.asarray(las.y); Z = np.asarray(las.z); m = (np.asarray(las.classification) == 2) & (X >= bbox[0]) & (X <= bbox[2]) & (Y >= bbox[1]) & (Y <= bbox[3])
            if m.any(): out.append(np.c_[X[m], Y[m], Z[m]])
        stack += [(d + 1, 2 * x + i, 2 * y + j, 2 * z + k) for i in (0, 1) for j in (0, 1) for k in (0, 1)]
    return np.concatenate(out) if out else np.zeros((0, 3))

def tin_into(A, x0, y1, s, pts_xy, z, box):
    from scipy.interpolate import LinearNDInterpolator
    f = LinearNDInterpolator(pts_xy, z); i0 = max(0, int((box[0] - x0) / s)); i1 = min(A.shape[1], int((box[2] - x0) / s) + 1); j0 = max(0, int((y1 - box[3]) / s)); j1 = min(A.shape[0], int((y1 - box[1]) / s) + 1)
    X, Y = np.meshgrid(x0 + np.arange(i0, i1) * s, y1 - np.arange(j0, j1) * s); Z = f(X, Y); sub = A[j0:j1, i0:i1]; A[j0:j1, i0:i1] = np.where(np.isnan(sub), Z, sub)

def holes(course):
    td = tempfile.mkdtemp(); subprocess.run(['node', os.path.join(os.path.dirname(os.path.abspath(__file__)), 'dump.js'), os.path.join(os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))), 'src', 'js'), course, td], check=True, capture_output=True)
    return {f.split('_', 1)[1][:-5]: json.load(open(os.path.join(td, f))) for f in os.listdir(td)}

def main(course):
    from pyproj import Transformer
    os.makedirs(f'{FD}/{course}', exist_ok=True)
    if course == 'osler': ontario(557880, 4922700, 560360, 4924100, f'{FD}/osler/hgb22.npz', 'DEDSFM Huron-Georgian Bay 2022-23')
    elif course == 'hunt': ontario(637800, 4837000, 640000, 4839000, f'{FD}/hunt/gta15.npz', 'GTA 2014-18')
    elif course == 'riviera': opr_tiles((-118.5112, 34.0385, -118.4936, 34.0522), 'CA_2025LosAngelesPostWildfire_C25', f'{FD}/riviera/c25.npz')
    elif course == 'pinevalley':   # TIN round every green (+28 yd), in the frame's EPSG 6347
        base = 'https://usgs-lidar-public.s3.amazonaws.com/USGS_LPC_DE_DelawareValley_HD_2015_LAS_2017'; x0, x1, y0, y1, s = 501900, 503400, 4403500, 4404950, .5
        A = np.full((int((y1 - y0) / s) + 1, int((x1 - x0) / s) + 1), np.nan, np.float32); fw = Transformer.from_crs(6347, 3857, always_xy=True); bk = Transformer.from_crs(3857, 6347, always_xy=True)
        for k, j in holes('pinevalley').items():
            m = j['meta']; T = np.array(m['tee_utm18n_nad83_2011'], float); b = math.radians(m['bearing_deg_grid']); P = np.array(j['green']); pad = 28
            U, V = np.meshgrid(np.linspace(P[:, 0].min() - pad, P[:, 0].max() + pad, 9), np.linspace(P[:, 1].min() - pad, P[:, 1].max() + pad, 9))
            E = T[0] + (U * math.cos(b) + V * math.sin(b)) * YD; N = T[1] + (-U * math.sin(b) + V * math.cos(b)) * YD; X, Y = fw.transform(E, N)
            p = ept_ground(base, (X.min() - 4, Y.min() - 4, X.max() + 4, Y.max() + 4), f'{FD}/pinevalley/ept_dv'); ex, ny = bk.transform(p[:, 0], p[:, 1])
            tin_into(A, x0, y1, s, np.c_[ex, ny], p[:, 2], (E.min(), N.min(), E.max(), N.max())); print('pinevalley', k, len(p))
        np.savez(f'{FD}/pinevalley/dv_greens.npz', A=A, x0=x0, y0=y1, s=s)
    elif course == 'aug':   # the whole course in 400 m (Mercator) strips, then a TIN in 300 m tiles, EPSG 6346
        base = 'https://usgs-lidar-public.s3.amazonaws.com/GA_Statewide_B8_2018'; t = Transformer.from_crs(4326, 3857, always_xy=True); X0, Y0 = t.transform(-82.0335, 33.4925); X1, Y1 = t.transform(-82.0105, 33.5105); P = []
        for xa in np.arange(X0, X1, 400.0):
            for ya in np.arange(Y0, Y1, 400.0):
                P.append(ept_ground(base, (xa, ya, min(X1, xa + 400), min(Y1, ya + 400)), f'{FD}/aug/ept'))
                for q in glob.glob(f'{FD}/aug/ept/*.laz'): os.remove(q)
        P = np.concatenate(P); x, y = Transformer.from_crs(3857, 6346, always_xy=True).transform(P[:, 0], P[:, 1]); z = P[:, 2]; s = .5
        x0 = np.ceil(x.min() + 5); x1 = np.floor(x.max() - 5); y0 = np.ceil(y.min() + 5); y1 = np.floor(y.max() - 5); A = np.full((int((y1 - y0) / s) + 1, int((x1 - x0) / s) + 1), np.nan, np.float32)
        for xa in np.arange(x0, x1, 300):
            for ya in np.arange(y0, y1, 300):
                m = (x > xa - 25) & (x < xa + 325) & (y > ya - 25) & (y < ya + 325)
                if m.sum() > 10: tin_into(A, x0, y1, s, np.c_[x[m], y[m]], z[m], (xa, ya, xa + 300, ya + 300))
        np.savez(f'{FD}/aug/b8.npz', A=A, x0=x0, y0=y1, s=s)
    else: raise SystemExit('courses: osler hunt riviera pinevalley aug')

if __name__ == '__main__': main(sys.argv[1])
