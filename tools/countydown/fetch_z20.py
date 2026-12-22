#!/usr/bin/env python3
"""CD_FINE (v1.67): fetch and decode the z20 LiDAR tiles over Course 6's greens (Full_NI_Elevation ImageServer, 2021 NI coastal survey, OGL) for build_cd.py's fine green grids.
Runs the builder once to learn which tiles each green needs (+ GF_OUT + 2 yd), fetches only the missing ones, and saves each as GF_ZDIR/<row>_<col>.npy (float32 256x256: the
tile's 257x257 LERC grid less its last row and column, as the z17 mosaic was made). Usage: python3 tools/countydown/fetch_z20.py   (then build_cd.py as usual). Needs pip lerc."""
import os, sys, ssl, urllib.request, numpy as np, lerc
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import build_cd as B
URL = 'https://tiles-eu1.arcgis.com/kswen6BYexuc1SUk/arcgis/rest/services/Full_NI_Elevation/ImageServer/tile/{z}/{r}/{c}'
B.main('/dev/null', list(range(1, 19)))
need = sorted(B.GF_NEED); print(len(need), 'tiles to fetch')
ctx = ssl.create_default_context(cafile=os.environ.get('SSL_CERT_FILE') or '/root/.ccr/ca-bundle.crt')
for z, r, c in need:
    raw = f'{B.D}e21/z20raw/{r}_{c}.bin'   # (z20_ground.py fetch may already have it)
    b = open(raw, 'rb').read() if z == 20 and os.path.exists(raw) else urllib.request.urlopen(URL.format(z=z, r=r, c=c), context=ctx, timeout=60).read(); res = lerc.decode(b); a = np.array(res[1], np.float32)
    if len(res) > 2 and res[2] is not None and np.shape(res[2]) == a.shape: a = np.where(np.array(res[2]).astype(bool), a, np.nan)
    assert a.shape == (257, 257), a.shape
    np.save(os.path.join(B.GF_ZDIR % z, f'{r}_{c}.npy'), a[:256, :256]); print(z, r, c, len(b))
