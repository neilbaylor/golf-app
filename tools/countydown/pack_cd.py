#!/usr/bin/env python3
"""pack_cd.py RAW.js OUT.js: Course 6's data file packed (Neil 21 Dec: the whole file at most 1.5 MB as sent). The raw file is build_cd.py's; the packed one carries its own unpacker, run for a hole the first time CD_HOLES[n] is read, and gives
back the same object the raw file has. So the game's code knows nothing of it.
Heights (H): bit for bit the same (steps of .01 yd, one character a cell: the difference from a fixed 8-neighbour prediction).
Greens' fine grid (GF): the same bytes. Marram clumps, gorse, straw and fescue outlines, fairways: positions to .1 yd, angles to .1 rad, sizes to .05 / .1 yd (the clumps sorted by place: which clump gets which shade of straw may change)."""
import base64, json, sys, numpy as np
from scipy import ndimage
from matplotlib.path import Path
NEAR, FAR = 1e9, 1e9   # off: every height exact (1.49 MB as sent). To save more: the step is .02 yd past NEAR and .04 yd past FAR yards from any fairway, green, tee, bunker or the line (60, 1e9: 1.44 MB; 26, 60: 1.35 MB)
W = (9, -4, 5, -2, -2, 0, 0, -2)   # /16: up, up-left, up-right, left-left, up-up, up-left-left, up-up-left, up-up-right, each less the left neighbour (fitted on the 18 holes)

def ch(v):   # -44..45: one character (35..126, no backslash); '!' and three characters for more
    v = int(v); f = lambda c: chr(c if c < 92 else c + 1)
    if -44 <= v <= 45: return f(v + 80)
    u = v + 300000; return '!' + f(35 + u // 8100 % 90) + f(35 + u // 90 % 90) + f(35 + u % 90)
S = lambda a: ''.join(ch(v) for v in np.asarray(a).ravel())
d1 = lambda a: np.diff(np.asarray(a, int), prepend=0)
R = lambda a, k: np.floor(np.asarray(a, float) * k + .5).astype(int)

def steps(h, g):   # a digit a block of 8 x 8 cells: the height step there
    H = h['H']; nu, nv, d = H['nu'], H['nv'], H['d']; U, V = np.meshgrid(H['u0'] + np.arange(nu) * d, H['v0'] + np.arange(nv) * d); q = np.c_[U.ravel(), V.ravel()]; m = np.zeros(nu * nv, bool)
    for P in [f['poly'] for f in h['fairways']] + [t['poly'] for t in h['tees']] + [b['poly'] for b in h['bunkers']] + [h['GREEN']['poly']] + [o if isinstance(o, list) else o['poly'] for o in h['other_greens']]:
        if len(P) > 2: m |= Path(P).contains_points(q, radius=1.5) | Path(P).contains_points(q, radius=-1.5)
    m = m.reshape(nv, nu); C = h['CL']
    for (a, b), (x, y) in zip(C[:-1], C[1:]):
        for t in np.linspace(0, 1, 200):
            j = int(round((a + (x - a) * t - H['u0']) / d)); i = int(round((b + (y - b) * t - H['v0']) / d))
            if 0 <= i < nv and 0 <= j < nu: m[i, j] = True
    e = ndimage.distance_transform_edt(~m) * d; bv, bu = (nv + 7) // 8, (nu + 7) // 8; o = np.ones((bv, bu), int)
    for i in range(bv):
        for j in range(bu): k = e[i * 8:i * 8 + 8, j * 8:j * 8 + 8].min(); o[i, j] = 4 if k > FAR else 2 if k > NEAR else 1
    return o

def grid(g, st):   # -> the residuals, and the heights as they come back
    nv, nu = g.shape; o = np.zeros_like(g); r = np.zeros_like(g); w = W
    G = [[0] * nu for _ in range(nv)]; src = g.tolist(); T = np.repeat(np.repeat(st, 8, 0), 8, 1)[:nv, :nu].tolist()
    for y in range(nv):
        A = G[y]; B = G[y - 1] if y else None; C = G[y - 2] if y > 1 else B; s_ = src[y]; t_ = T[y]
        for x in range(nu):
            if not y: p = A[x - 1] if x else 0
            else:
                L = A[x - 1] if x else B[0]; LL = A[x - 2] if x > 1 else L; UL = B[x - 1] if x else B[0]; X = x + 1 if x + 1 < nu else x
                p = L + ((9 * (B[x] - L) - 4 * (UL - L) + 5 * (B[X] - L) - 2 * (LL - L) - 2 * (C[x] - L) - 2 * (C[X] - L) + 8) >> 4)
            k = t_[x]; q = (2 * s_[x] + k) // (2 * k); pq = (2 * p + k) // (2 * k); r[y, x] = q - pq; A[x] = q * k
    return r, np.array(G)

def pts(P): a = R(P, 10); return [S(d1(a[:, 0])), S(d1(a[:, 1]))]
def pack_hole(h, rep):
    h = json.loads(json.dumps(h)); H = h['H']; g = np.frombuffer(base64.b64decode(H['b64']), '<i2').astype(int).reshape(H['nv'], H['nu']); st = steps(h, g); r, b = grid(g, st); rep.append((np.abs(b - g).max(), float((st == 1).mean()), float((st == 4).mean())))
    del H['b64']; H['z'] = S(r); H['s'] = ''.join(map(str, st.ravel()))
    G = h.get('GF')
    if G:
        raw = base64.b64decode(G.pop('b64')); o = []; k = 0
        while k < len(raw):
            x = raw[k]; k += 1
            if x == 128: x = int.from_bytes(raw[k:k + 2], 'little', signed=True); k += 2
            elif x > 127: x -= 256
            o.append(x)
        G['z'] = S(o)
    I = h['LAB']['islands']; L = np.array(I['lip'], float); q = np.stack([R(L[:, 0], 10), R(L[:, 1], 10), R(L[:, 2] % 6.28318, 10), L[:, 3].astype(int), R(L[:, 4], 20)], 1); v0 = int(q[:, 1].min()); c = (q[:, 1] - v0) // 30
    q = q[np.lexsort((np.where(c % 2, -q[:, 0], q[:, 0]), c))]; c = (q[:, 1] - v0) // 30; I['lip'] = {'v': v0, 'n': S(np.bincount(c)), 'z': [S(d1(q[:, 0])), S((q[:, 1] - v0) % 30), S(q[:, 2] * 2 + q[:, 3] - 60), S(q[:, 4] - 50)]}
    q = np.array(I['isl'], float); q = np.stack([R(q[:, 0], 10), R(q[:, 1], 10), R(q[:, 2], 10), R(q[:, 3], 10), R(q[:, 4] % 6.28318, 10), q[:, 5].astype(int), R(q[:, 6], 10)], 1); I['isl'] = [S(d1(q[:, 0])), S(d1(q[:, 1])), S(q[:, 2] - 30), S(q[:, 3] - q[:, 2]), S(q[:, 4] - 30), S(q[:, 5]), S(q[:, 6] - 20)]
    h['FESCUE'] = [pts(P) for P in h['FESCUE']]; h['PINE'] = [pts(P) for P in h['PINE']]; h['LAB']['dry'] = [[*pts(D['p']), D['a'], D['k']] for D in h['LAB']['dry']]
    h['fairways'] = [[*pts(f['poly']), int(f['own'])] for f in h['fairways']]; return h

UNPACK = r"""const CD_HOLES = {}; { /* each hole unpacked the first time it is read (pack_cd.py): its heights, greens, clumps and outlines back to the arrays build_cd.py made */
  const rd = s => { const n = s.length, o = []; let i = 0; const c = () => { const k = s.charCodeAt(i++); return k > 92 ? k - 1 : k; }; while (i < n) { const k = c(); o.push(k === 33 ? ((c() - 35) * 8100 + (c() - 35) * 90 + c() - 35) - 300000 : k - 80); } return o; };
  const sum = (s, k) => { const a = rd(s); let t = 0; for (let i = 0; i < a.length; i++) { t += a[i]; a[i] = t / k; } return a; }, pts = p => { const x = sum(p[0], 10), y = sum(p[1], 10); return x.map((u, i) => [u, y[i]]); };
  const b64 = b => { let s = ''; for (let i = 0; i < b.length; i += 8190) s += btoa(String.fromCharCode.apply(null, b.subarray(i, i + 8190))); return s; };
  /* CD_UNPACK_ROWS (v2.59, Neil's v2.56 tablet log: `grid` 563 of 7243 profiler samples, 5.6 s, where this machine takes 10 ms a hole: one long loop that ran once per hole, which a browser that doesn't swap a running loop for compiled code runs in its interpreter from start to end): the heights are unpacked a row at a time by two small plain functions (rdN: a row's numbers out of the text into whole-number storage; gRow: the row's heights from the rows above, the same predictor with its terms gathered, each neighbour read once), called hundreds of times a hole so they are compiled after the first rows. The same numbers: every hole's unpacked data is identical (tools/perf/cd_unpack_check.js) */
  const rdN = (s, i, o, n) => { const e = s.length; let j = 0; for (; j < n && i < e; j++) { let k = s.charCodeAt(i++); if (k > 92) k--; if (k === 33) { let a = s.charCodeAt(i++), b = s.charCodeAt(i++), c = s.charCodeAt(i++); if (a > 92) a--; if (b > 92) b--; if (c > 92) c--; o[j] = (a - 35) * 8100 + (b - 35) * 90 + c - 35 - 300000; } else o[j] = k - 80; } rdJ = j; return i; }; let rdJ = 0; /* (rd's numbers, n of them from place i, into o; the next place; rdJ how many were there) */
  const gRow = (g, r, S, i, y, nu, so) => { /* one row of heights: i its first cell, r its numbers, so the place of its first step code */
    if (!y) { for (let x = 0, p = 0; x < nu; x++) { const k = S.charCodeAt(so + (x >> 3)) - 48; p = ((k === 1 ? p + r[x] : (Math.floor((2 * p + k) / (2 * k)) + r[x]) * k) << 16) >> 16; g[i + x] = p; } return; }
    const b = i - nu, c = y > 1 ? b - nu : b; let B = g[b], A = B, E = g[c], L = B, D = B, k = 1; /* (B, A, C: the row above, left to right; E, F: two rows above; L, D: this row's last two) */
    for (let x = 0; x < nu; x++) { const X = x + 1 < nu ? x + 1 : x, C = g[b + X], F = g[c + X]; if (!(x & 7)) k = S.charCodeAt(so + (x >> 3)) - 48; const p = L + ((9 * A - 4 * B + 5 * C - 2 * D - 2 * E - 2 * F - 4 * L + 8) >> 4), v = ((k === 1 ? p + r[x] : (Math.floor((2 * p + k) / (2 * k)) + r[x]) * k) << 16) >> 16; g[i + x] = v; B = A; A = C; E = F; D = x ? L : v; L = v; } };
  const grid = H => { const nu = H.nu, nv = H.nv, g = new Int16Array(nu * nv), bu = (nu + 7) >> 3, r = new Int32Array(nu), z = H.z, S = H.s; for (let y = 0, i = 0, q = 0; y < nv; y++, i += nu) { q = rdN(z, q, r, nu); if (rdJ < nu) r.fill(0, rdJ); gRow(g, r, S, i, y, nu, (y >> 3) * bu); } H.b64 = b64(new Uint8Array(g.buffer)); delete H.z; delete H.s; };
  const fRow = (r, n, o, m) => { for (let j = 0; j < n; j++) { const v = r[j]; if (v >= -127 && v <= 127) o[m++] = v & 255; else { o[m++] = 128; o[m++] = v & 255; o[m++] = v >> 8 & 255; } } return m; }; /* (a stretch of the fine grid's numbers as its bytes) */
  const fine = G => { const z = G.z, e = z.length, r = new Int32Array(512), o = new Uint8Array(3 * e); let m = 0; for (let q = 0; q < e;) { q = rdN(z, q, r, 512); m = fRow(r, rdJ, o, m); } G.b64 = b64(o.subarray(0, m)); delete G.z; };
  const open = h => { if (h.H.z !== undefined) grid(h.H); if (h.GF && h.GF.z !== undefined) fine(h.GF); /* (UNPACK: both may be done already, CD_HOLES.__pre) */ const I = h.LAB.islands, l = I.lip, n = rd(l.n), u = sum(l.z[0], 10), v = rd(l.z[1]), a = rd(l.z[2]), w = rd(l.z[3]), O = []; for (let c = 0, i = 0; c < n.length; c++) for (let k = 0; k < n[c]; k++, i++) { const q = a[i] + 60; O.push([u[i], (l.v + c * 30 + v[i]) / 10, (q >> 1) / 10, q & 1, (w[i] + 50) / 20]); } I.lip = O;
    { const [U, V, A, B, T, K, Z] = I.isl, u = sum(U, 10), v = sum(V, 10), a = rd(A), b = rd(B), t = rd(T), k = rd(K), z = rd(Z); I.isl = u.map((x, i) => [x, v[i], (a[i] + 30) / 10, (a[i] + 30 + b[i]) / 10, (t[i] + 30) / 10, k[i], (z[i] + 20) / 10]); }
    h.FESCUE = h.FESCUE.map(pts); h.PINE = h.PINE.map(pts); h.LAB.dry = h.LAB.dry.map(d => ({ p: pts(d), a: d[2], k: d[3] })); h.fairways = h.fairways.map(f => ({ own: !!f[2], poly: pts(f) })); return h; };
  const P = __DATA__;
  const PM = {}; Object.defineProperty(CD_HOLES, '__pre', { value: function* (n, due, fill) { /* UNPACK: grid() and fine() for hole n in steps (due(): this step has run its time; fill: the later strings filled in, in steps), their results put in place at once at the end; a hole read meanwhile is unpacked there in one go and this stops */
    const p = P[n]; if (!p || !p.H || p.H.z === undefined) return; const live = () => P[n] === p && p.H.z !== undefined; if (fill) { yield* fill('countydown', +n, p); if (!live()) return; } if (typeof ltrLight === 'function' && ltrLight('countydown', +n, p)) return; if (due()) { yield; if (!live()) return; } let t = performance.now(), ms = 0; const lap = () => { ms += performance.now() - t; }, go = () => { t = performance.now(); };
    const H = p.H, nu = H.nu, nv = H.nv, g = new Int16Array(nu * nv), bu = (nu + 7) >> 3, r = new Int32Array(nu), z = H.z, S = H.s; for (let y = 0, i = 0, q = 0; y < nv; y++, i += nu) { q = rdN(z, q, r, nu); if (rdJ < nu) r.fill(0, rdJ); gRow(g, r, S, i, y, nu, (y >> 3) * bu); if (due()) { lap(); yield; if (!live()) return; go(); } }
    let fb = null; lap(); yield; if (!live()) return; go();
    if (p.GF && p.GF.z !== undefined) { const G = p.GF, z = G.z, e = z.length, r = new Int32Array(512), o = new Uint8Array(3 * e); let m = 0; for (let q = 0; q < e;) { q = rdN(z, q, r, 512); m = fRow(r, rdJ, o, m); } fb = b64(o.subarray(0, m)); lap(); yield; if (!live()) return; go(); }
    H.i16 = g; delete H.z; delete H.s; /* (the heights as they are, hundredths of a yard: buildDataHoleG reads them straight, without grid()'s base64 text and its decoding; the same numbers) */ if (fb !== null) { p.GF.b64 = fb; delete p.GF.z; } lap(); PM[n] = ms; } });
  for (const n in P) { let h = null; Object.defineProperty(CD_HOLES, n, { enumerable: true, get() { if (!h) { const t = performance.now(); h = open(P[n]); P[n] = null; (window.__cdUnp || (window.__cdUnp = [])).push([+n, performance.now() - t + (PM[n] || 0), t]); /* (UNPACK: with the part done in steps) */ /* (?prof: how long each hole's unpacking took, and when) */ } return h; } }); } }"""

def pack(src):
    i = src.index('const CD_HOLES = '); D, e = json.JSONDecoder().raw_decode(src[i + 17:]); rep = []; Q = {n: pack_hole(h, rep) for n, h in D.items()}; e += i + 17; assert src[e] == ';'
    print('packed: heights off by at most %.2f yd; share of the map at full step %.0f%%, at .04 yd %.0f%%' % (max(r[0] for r in rep) / 100, 100 * np.mean([r[1] for r in rep]), 100 * np.mean([r[2] for r in rep])))
    return src[:i] + UNPACK.replace('__DATA__', json.dumps(Q, separators=(',', ':'), ensure_ascii=False)) + src[e + 1:]
if __name__ == '__main__':
    s = pack(open(sys.argv[1], encoding='utf-8').read()); open(sys.argv[2], 'w', encoding='utf-8').write(s); print('wrote', sys.argv[2], len(s))
