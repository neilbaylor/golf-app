#!/usr/bin/env python3
"""v4.14 PV_OPEN (perf agent, Neil 31 Dec 11:19, 13:54): Coniferous's 18 holes are unpacked (lips, waste, bunker outlines) when each is first used, in steps, not all at once as its file loads.
The same numbers (every hole's JSON is byte for byte the same). Usage: python3 pv_open.py <repo root>. Idempotent."""
import os, sys
H = sys.argv[1] if len(sys.argv) > 1 else os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..')
def rd(f): return open(os.path.join(H, f), encoding='utf-8').read()
def wr(f, s): open(os.path.join(H, f), 'w', encoding='utf-8').write(s)
def r(s, a, b): assert s.count(a) == 1, (a[:90], s.count(a)); return s.replace(a, b)
f = 'src/js/pinevalley.js'; s = rd(f)
if 'PV_OPEN' not in s:
    s = r(s, "const PV_HOLES = ((D) => { const dz = a => { for (let i = 1; i < a.length; i++) a[i] += a[i - 1]; return a; },", "const PV_HOLES = ((D) => { /* PV_OPEN: each hole unpacked the first time it is used (as CD_HOLES), not all 18 as this file loads; __pre does it in steps for the background build */ const dz = a => { const o = a.slice(); for (let i = 1; i < o.length; i++) o[i] += o[i - 1]; return o; },")
    a = s.index(" for (const k in D) { const h = D[k], P = h.PK; if (!P) continue; delete h.PK; if (P.lip)"); e = "b.poly = poly(P.bunk[i], P.bs); }); } return D; })("; b = s.index(e, a) + len(e)
    s = s[:a] + """ const openG = function* (h, due) { const P = h.PK; if (!P) return; const live = () => h.PK === P; let L = null, W = null, B = null; /* (the hole is changed only at the end, at once: whoever asks for it meanwhile unpacks it whole, and this one stops) */
    if (P.lip) { const c = P.lip, u = dz(c[0]), v = dz(c[1]), n = u.length, m = c.length, S = P.ls; L = new Array(n); for (let i = 0; i < n; i++) { const t = new Array(m); t[0] = u[i] / S; t[1] = v[i] / S; for (let j = 2; j < m; j++) t[j] = c[j][i] / S; L[i] = t; if (due && (i & 255) === 255 && due()) { yield; if (!live()) return; } } }
    if (P.pine) { W = []; for (const q of P.pine) { W.push(poly(q, P.ps)); if (due && due()) { yield; if (!live()) return; } } }
    if (P.bunk) { B = []; for (let i = 0; i < h.bunkers.length; i++) { B.push(poly(P.bunk[i], P.bs)); if (due && (i & 7) === 7 && due()) { yield; if (!live()) return; } } }
    delete h.PK; if (L) h.LAB.islands.lip = L; if (W) h.PINE = W; if (B) h.bunkers.forEach((b, i) => { b.poly = B[i]; }); }, far = n => typeof ltrLight === 'function' && ltrLight('pinevalley', +n, D[n]), R = {};
  for (const n in D) Object.defineProperty(R, n, { enumerable: true, get() { const h = D[n]; if (h.PK && !far(n)) for (const it = openG(h, null); !it.next().done;); return h; } }); /* (its later strings not here yet: only its card line is read, as before) */
  Object.defineProperty(R, '__pre', { value: function* (n, due, fill) { const h = D[n]; if (!h || !h.PK) return; if (fill) yield* fill('pinevalley', +n, h); if (!h.PK || far(n)) return; if (due()) { yield; if (!h.PK) return; } yield* openG(h, due); } }); return R; })(""" + s[b:]
    wr(f, s)
f = 'src/js/gm-holes.js'; s = rd(f)
if 'PV_OPEN' not in s:
    s = r(s, "if (cid === 'countydown' && T.__pre) yield* T.__pre(n, unpDue, ltrLightG);", "if (T.__pre) /* (PV_OPEN: Coniferous too) */ yield* T.__pre(n, unpDue, ltrLightG);")
    wr(f, s)
