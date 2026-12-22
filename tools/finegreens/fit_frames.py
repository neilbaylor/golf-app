#!/usr/bin/env python3
"""FINE_GREENS: how tools/finegreens/frames.json was made (Hunt, Peach: their data carry no frame). find(): each bearing (every 2-4 deg) the hole's 2-yd grid laid north-up and cross-correlated (FFT, normalised, high-passed) with the lidar DEM; refine(): shift / turn by least height misfit, three passes. Hunt 2 and 9 needed a crop (their bluff and ravine edges fool the whole-hole match): the green and fairway with 12-25 yd round them. Peach 7 is the long hole (AUG7_LONG_HOLE). Usage: import and call with a hole dict from dump.js (j["A"] = the grid as a 2-D array) and a DEM npz from fetch_fg.py."""
import json, math, os, numpy as np
FRAMES = {}   # (course -> frames json files to look in first)
YD = 0.9144
def frame(j):
    """(T(E,N), bearing deg) in the course's grid CRS, or None"""
    for f in FRAMES.get(j['course'], []):
        if os.path.exists(f):
            F = json.load(open(f)).get(str(j['n']))
            if F: return np.array(F['T'], float), float(F['b'])
    m = j['meta'] or {}
    for k in ('frame_riv', 'frame'):
        if k in m:
            f = m[k]; t = [v for kk, v in f.items() if kk.startswith('tee')][0]; return np.array(t, float), float(f['bearing_deg_grid'])
    for kk, v in m.items():
        if kk.startswith('tee_utm'): return np.array(v, float), float(m['bearing_deg_grid'])
    return None
def uv2en(T, b, u, v):
    br = math.radians(b); fe, fn = math.sin(br), math.cos(br); re_, rn = math.cos(br), -math.sin(br)
    u = np.asarray(u, float) * YD; v = np.asarray(v, float) * YD
    return T[0] + u * re_ + v * fe, T[1] + u * rn + v * fn
def en2uv(T, b, E, N):
    br = math.radians(b); fe, fn = math.sin(br), math.cos(br); re_, rn = math.cos(br), -math.sin(br)
    dE = np.asarray(E) - T[0]; dN = np.asarray(N) - T[1]
    return (dE * re_ + dN * rn) / YD, (dE * fe + dN * fn) / YD
def hgrid_uv(j):
    H = j['H']; u = H['u0'] + np.arange(H['nu']) * H['d']; v = H['v0'] + np.arange(H['nv']) * H['d']; return np.meshgrid(u, v)
def bilin(A, x0, y0, dx, dy, X, Y):
    """A[row=y, col=x] with origin (x0,y0), steps dx, dy (dy may be negative: north-up rasters)"""
    fx = (np.asarray(X) - x0) / dx; fy = (np.asarray(Y) - y0) / dy
    i = np.clip(np.floor(fx).astype(int), 0, A.shape[1] - 2); jj = np.clip(np.floor(fy).astype(int), 0, A.shape[0] - 2); a = fx - i; c = fy - jj
    out = A[jj, i] * (1 - a) * (1 - c) + A[jj, i + 1] * a * (1 - c) + A[jj + 1, i] * (1 - a) * c + A[jj + 1, i + 1] * a * c
    bad = (fx < 0) | (fy < 0) | (fx > A.shape[1] - 1) | (fy > A.shape[0] - 1); return np.where(bad, np.nan, out)

from scipy import ndimage
from numpy.fft import rfft2, irfft2
def hp(A, sig):
    m = np.isnan(A); W = (~m).astype(float); B = np.where(m, 0, A); S = ndimage.gaussian_filter(B, sig) / np.maximum(ndimage.gaussian_filter(W, sig), 1e-6); return np.where(m, 0, B - S), m   # (normalised: the gaps don't leak in)
def find(j, npzf, rots=np.arange(0, 360, 2), s=2.0, sig=6, T0=None, win=None):
    """the hole frame (tee E, N, bearing) in the DEM's CRS: for each bearing the hole's grid laid north-up at s m, cross-correlated (FFT, normalised by overlap) with the DEM's high-pass"""
    Z = np.load(npzf); A = Z['A']; x0 = float(Z['x0']); y0 = float(Z['y0']); ss = float(Z['s']); k = int(round(s / ss))
    ny, nx = A.shape[0] // k, A.shape[1] // k; D = np.nanmean(A[:ny * k, :nx * k].reshape(ny, k, nx, k), axis=(1, 3))   # (block means)
    Dx0 = x0 + (k - 1) * ss / 2; Dy0 = y0 - (k - 1) * ss / 2   # (block centres)
    H = j['H']; R = max(H['nu'], H['nv']) * H['d'] * YD * 1.2; n = int(R * 2 / s); pd = n // 2 + 2
    D = np.pad(D, pd, constant_values=np.nan); Dx0 -= pd * s; Dy0 += pd * s   # (room for the hole to hang off the DEM's edge)
    Dh, Dm = hp(D, sig / s); Dh[Dm] = 0; W = (~Dm).astype(float)
    Ah = j['A'] * YD; best = None
    for b in rots:
        # the hole grid on a north-up s-m lattice, centred on the hole's middle (u, v of H's centre)
        uc = H['u0'] + (H['nu'] - 1) * H['d'] / 2; vc = H['v0'] + (H['nv'] - 1) * H['d'] / 2
        dx = (np.arange(n) - n / 2) * s; X, Y = np.meshgrid(dx, -dx)   # (E right, N up; row 0 north)
        br = math.radians(b); u = (X * math.cos(br) - Y * math.sin(br)) / YD + uc; v = (X * math.sin(br) + Y * math.cos(br)) / YD + vc
        P = bilin(Ah, H['u0'], H['v0'], H['d'], H['d'], u, v); Ph, Pm = hp(np.where(np.isnan(P), np.nan, P), sig / s); Pm |= np.isnan(P); Ph[Pm] = 0; Pw = (~Pm).astype(float)
        sh = (D.shape[0] + n, D.shape[1] + n)
        F = lambda a: rfft2(a, sh); C = irfft2(F(Dh) * np.conj(F(Ph)), sh); N1 = irfft2(F(Dh ** 2) * np.conj(F(Pw)), sh); N2 = irfft2(F(W) * np.conj(F(Ph ** 2)), sh)
        cc = C / np.sqrt(np.maximum(N1 * N2, 1e-9)); ov = irfft2(F(W) * np.conj(F(Pw)), sh); cc[ov < .5 * Pw.sum()] = -1
        cc = cc[:D.shape[0], :D.shape[1]]; i = np.unravel_index(np.argmax(cc), cc.shape); c = cc[i]
        if best is None or c > best[0]: best = (float(c), b, i)
    c, b, (r0, c0) = best
    # the lattice's centre (n/2, n/2) sits on D[r0 + n/2, c0 + n/2]
    Ec = Dx0 + (c0 + n / 2) * s; Nc = Dy0 - (r0 + n / 2) * s
    uc = H['u0'] + (H['nu'] - 1) * H['d'] / 2; vc = H['v0'] + (H['nv'] - 1) * H['d'] / 2
    br = math.radians(b); fe, fn = math.sin(br), math.cos(br); re_, rn = math.cos(br), -math.sin(br)
    Te = Ec - (uc * YD * re_ + vc * YD * fe); Tn = Nc - (uc * YD * rn + vc * YD * fn)
    return {'cc': c, 'bearing': float(b), 'T': [float(Te), float(Tn)]}

def refine(j, zf, T, b, rng=4.0, st=.5, rots=np.arange(-3, 3.01, .5)):
    """the coarse frame refined: shift (yd, along the hole's own axes) and turn (deg) that minimise the rms height misfit; returns T, b, rms, offset"""
    U, V = hgrid_uv(j); A = j['A']; sl = (slice(2, -2, 3), slice(2, -2, 3)) if np.isfinite(A).mean() > .5 else (slice(2, -2, 1), slice(2, -2, 1)); U = U[sl]; V = V[sl]; Hm = A[sl] * YD; best = None
    for rot in rots:
        for du in np.arange(-rng, rng + 1e-6, st):
            for dv in np.arange(-rng, rng + 1e-6, st):
                E, N = uv2en(T, b + rot, U + du, V + dv); d = zf(E, N) - Hm; ok = ~np.isnan(d)
                if ok.sum() < .3 * (~np.isnan(Hm)).sum(): continue
                d = d[ok]; off = np.median(d); r = float(np.sqrt(np.mean((d - off) ** 2)))
                if best is None or r < best[0]: best = (r, du, dv, rot, off)
    r, du, dv, rot, off = best; E0, N0 = uv2en(T, b + rot, du, dv)
    return np.array([float(E0), float(N0)]), b + rot, r, off
