#!/usr/bin/env python3
"""UNPACK (v2.86, Neil's tablets 25 Dec: 'holeAUGDg' 209-346 ms a session in the ?prof hole-build steps, worst slices 14-23 ms, 'holeAUGDg (1st slice)' 16-17 ms: long enough for a late frame at 90 Hz).
The data step at the start of every hole build, with the same results:
 (b) no long step: what the first step did in one go the first time a hole is built in a visit now runs in steps of its own before it: the later strings filled in (ltrLight), Clover Links' heights unpacked a few
     rows at a time (CD_HOLES.__pre), OslerBrook's ground fix (oslAfx), the hole's shapes (normA) and the bunker lips a bunker at a time (lipPrepG). Inside buildDataHoleG the heights are decoded in runs
     (bdhRun / pvHRun), the water and green-relief grids pause by the clock (UNPACK.ms) instead of every 4 rows, Peach National's false-front and creek-bank tables are made a row at a time (psFrontKTG /
     psDrainTG) and the last step (trees moved, flower clumps, islands, the bluff) pauses between its parts.
 (a) nothing worked out twice in a visit: the water grid, the green-relief grid and Peach's two tables of the last few holes built are kept in memory (UNP.m: at most UNPACK.n holes and UNPACK.max bytes,
     the longest unused dropped first) and copied in when the same hole is built again (Play after a round, a second round on the course, KEEP_HOME1). Kept arrays are never handed out: the grids are
     copied in, the two tables are only ever read.
?nounpack (null) = as v2.85. ?prof: one line (unpWhy)."""
import os, sys
R = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
def rd(f): return open(os.path.join(R, f), encoding='utf-8').read()
def edit(f, a, b):
    p = os.path.join(R, f); s = rd(f)
    if b in s: return
    assert s.count(a) == 1, (f, s.count(a), a[:110]); open(p, 'w', encoding='utf-8').write(s.replace(a, b))
F, H, S, P = ('src/js/gm-%s.js' % x for x in ('flags', 'holes', 'scenery', 'prof'))
if 'const UNPACK = ' in rd(F): print('v2_86_unpack: already applied'); sys.exit(0)

# ---- gm-flags: the flag, the in-memory store, the step clock ----
edit(F, "const READ_KEEP = /[?&]noreadkeep\\b/.test(location.search) ? null :", r"""const UNPACK = /[?&]nounpack\b/.test(location.search) ? null : { ms: 3, n: 12, max: 2.5e6 }; /* UNPACK (v2.86, Neil's tablets 25 Dec: 'holeAUGDg' 209-346 ms a session in ?prof's hole-build steps, worst slices 14-23 ms, its first slice 16-17 ms): the data step at the start of every hole build, same results. (b) No long step: the first step's one-go work (later strings, Clover Links' unpacking, OslerBrook's ground fix, the hole's shapes, the bunker lips) runs in steps of its own (unpPreG, normHoleG, lipPrepG, CD_HOLES.__pre); the heights decode in runs, the water and relief grids pause once a step has run ms (not every 4 rows), Peach's false-front and creek-bank tables are made a row at a time and the last step pauses between its parts. (a) Nothing twice in a visit: the water grid, the relief grid and Peach's two tables of the last n holes built (at most max bytes; the longest unused goes first) are kept in memory and copied in when that hole is built again (Play after a round, a second round, KEEP_HOME1). ?nounpack (null) = as v2.85 */
const UNP = { m: new Map(), cur: null, by: 0, st: { hit: 0, made: 0, saved: 0, f: 0, fk: '', w: 0, wk: '', ev: 0, peak: 0 } }; /* UNPACK: m, course|hole -> what is kept (in build order, the last used last); cur, the data step that is running (its clock); st, for ?prof (hit: holes built with something reused, made: worked out whole, saved: the ms the reused parts took to make, f / w: the worst first step and the worst step of holeAUGDg, ev: holes dropped, peak: most bytes held) */
const unpDue = () => !!UNP.cur && performance.now() - UNP.cur.t0 > UNPACK.ms; /* UNPACK: this step of the data step has run its time (never when the hole is built in one go) */
const unpNow = () => UNP.cur ? UNP.cur.acc + performance.now() - UNP.cur.t0 : performance.now(); /* (the running data step's own working time so far: the frames between its steps don't count) */
function unpDrop(k) { const e = UNP.m.get(k); if (e) { UNP.by -= e.by; UNP.m.delete(k); } }
function unpEnt(d) { /* UNPACK: the kept parts of this hole (made empty the first time), or null (off, the practice hole, the lab). Kept only for the same data: its height grid, green outline and water outlines are the very same objects */
  if (!UNPACK || !d.HOLE || !d.course || d.course === 'tut' || d.course === 'lab') return null; const k = d.course + '|' + d.HOLE.n, M = UNP.m; let e = M.get(k); if (e && (e.H !== d.H || e.G !== d.GREEN.poly || e.W !== d.WATER)) { unpDrop(k); e = null; }
  if (e) M.delete(k); else e = { H: d.H, G: d.GREEN.poly, W: d.WATER, by: 0, wg: null, rw: null, fk: undefined, dr: undefined, t: { wg: 0, fk: 0, dr: 0 } }; M.set(k, e); return e; }
function unpAdd(e, by) { /* (a part kept: by bytes; then the longest unused holes go until the store is within its bounds) */ e.by += by; UNP.by += by; if (UNP.cur) UNP.cur.made++; for (const k of [...UNP.m.keys()]) { if (UNP.by <= UNPACK.max && UNP.m.size <= UNPACK.n) break; if (UNP.m.get(k) === e) continue; unpDrop(k); UNP.st.ev++; } if (UNP.by > UNP.st.peak) UNP.st.peak = UNP.by; }
function unpHit(ms) { UNP.st.saved += ms || 0; if (UNP.cur) UNP.cur.hit++; }
function* unpMapG(A, f) { const O = []; for (let i = 0; i < A.length; i++) { if (i && unpDue()) yield; O.push(f(A[i], i)); } return O; } /* UNPACK: A.map(f), able to pause between two of them */
function unpWhy() { const S = UNP.st, f1 = x => (Math.round(x * 10) / 10).toFixed(1); return 'derived hole data (UNPACK): ' + S.hit + ' holes reused from this visit / ' + S.made + ' worked out, about ' + Math.round(S.saved) + ' ms saved; worst first slice ' + f1(S.f) + ' ms' + (S.fk ? ' (' + S.fk + ')' : '') + ', worst slice ' + f1(S.w) + ' ms' + (S.wk ? ' (' + S.wk + ')' : '') + '; kept now: ' + UNP.m.size + ' holes, ' + Math.round(UNP.by / 1024) + ' KB (most ' + Math.round(S.peak / 1024) + ' KB, ' + S.ev + ' dropped)'; }
const READ_KEEP = /[?&]noreadkeep\b/.test(location.search) ? null :""")

# ---- gm-holes: the heights decoded in runs ----
edit(H, "function pvHDec(s, a, nu) {", """function pvHRun(r, g, a, nu, i0, i1, q) { for (let i = i0; i < i1; i++) { let v = 0, sh = 0, c; do { c = r.charCodeAt(q++); v += (c & 127) * Math.pow(2, sh); sh += 7; } while (c & 128); const e = v % 2 ? -(v + 1) / 2 : v / 2, x = i % nu; g[i] = e + (i < nu ? (x ? g[i - 1] : 0) : x ? g[i - 1] + g[i - nu] - g[i - nu - 1] : g[i - nu]); a[i] = g[i] / 100; } return q; } /* UNPACK: pvHDec's cells i0..i1 (q: the place in the text), the same sums */
function* pvHDecG(s, a, nu) { const r = atob(s), g = new Int32Array(a.length); let q = 0; for (let i = 0; i < a.length; i += nu * 8) { q = pvHRun(r, g, a, nu, i, Math.min(a.length, i + nu * 8), q); if (unpDue()) yield; } } /* UNPACK: pvHDec eight rows at a time */
function i16Run(g, a, i0, i1) { for (let i = i0; i < i1; i++) a[i] = g[i] / 100; } /* UNPACK: heights kept as whole hundredths (CD_HOLES.__pre): the same numbers bdhDecode reads out of their text */
function bdhRun(raw, a, i0, i1) { for (let i = i0; i < i1; i++) { const x = raw.charCodeAt(2 * i) | raw.charCodeAt(2 * i + 1) << 8; a[i] = (x & 0x8000 ? x - 0x10000 : x) / 100; } } /* UNPACK: bdhDecode's cells i0..i1 */
function pvHDec(s, a, nu) {""")
edit(H, "const H = Object.assign({}, d.H), raw = H.p2v ? '' : atob(H.b64),", "const H = Object.assign({}, d.H), raw = H.p2v || H.i16 ? '' : atob(H.b64),")
edit(H, "  H.a = a; delete H.b64;", "  H.a = a; delete H.i16; delete H.b64;")
edit(H, "if (H.p2v) pvHDec(H.p2v, a, H.nu); /* PV_PACK */ else if (BDH_HOT) bdhDecode(raw, a);", "if (H.i16) { const g = H.i16; for (let i = 0; i < a.length; i += 16384) { if (unpDue()) yield; i16Run(g, a, i, Math.min(a.length, i + 16384)); } } /* UNPACK (Clover Links, unpacked in steps) */ else if (H.p2v && UNPACK) yield* pvHDecG(H.p2v, a, H.nu); /* UNPACK */ else if (H.p2v) pvHDec(H.p2v, a, H.nu); /* PV_PACK */ else if (BDH_HOT && UNPACK) { for (let i = 0; i < a.length; i += 16384) { if (unpDue()) yield; bdhRun(raw, a, i, Math.min(a.length, i + 16384)); } } /* UNPACK */ else if (BDH_HOT) bdhDecode(raw, a);")

# ---- gm-holes: Peach's two tables, made in rows, apart from the functions that read them ----
edit(H, "function psFrontK(F, r0, RW, c, gs, hAt) {", """function* psFrontKTG(F, c, gs, hAt) { /* UNPACK: psFrontK's table on its own (the band's weight B and weight x height BH on a half-yard grid), a row at a time; null: no front arc. The same sums as psFrontK */
  const [a0, a1, tp, st, i0, i1] = F, O = [], A = [a0, a1, tp]; for (let i = 0; i < gs.length; i++) { const p = gs[i], q = gs[(i + 1) % gs.length], n = Math.max(1, Math.ceil(Math.hypot(q[0] - p[0], q[1] - p[1]) / .25)); for (let k = 0; k < n; k++) { const x = p[0] + (q[0] - p[0]) * k / n, y = p[1] + (q[1] - p[1]) * k / n, w = psArcW(A, Math.atan2(y - c[1], x - c[0]) * 57.29578); if (w > 0) O.push([x, y, w]); } }
  if (!O.length) return null; const M = Math.max(i1, 7) + 1, s = .5; let u0 = 1e9, u1 = -1e9, v0 = 1e9, v1 = -1e9; for (const p of O) { u0 = Math.min(u0, p[0] - M); u1 = Math.max(u1, p[0] + M); v0 = Math.min(v0, p[1] - M); v1 = Math.max(v1, p[1] + M); }
  const nu = Math.ceil((u1 - u0) / s) + 1, nv = Math.ceil((v1 - v0) / s) + 1, B = new Float32Array(nu * nv), BH = new Float32Array(nu * nv), sm = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
  const row = j => { for (let i = 0; i < nu; i++) { const u = u0 + i * s, v = v0 + j * s; let m = -1, d2 = 1e18; for (let k = 0; k < O.length; k++) { const e = (O[k][0] - u) ** 2 + (O[k][1] - v) ** 2; if (e < d2) { d2 = e; m = k; } } const dd = Math.sqrt(d2); if (dd > M) continue;
    const q = O[m], b = st * q[2] * (inPoly(u, v, gs) ? 1 - sm(i0, i1, dd) : 1); if (b <= 0) continue; const L = Math.hypot(c[0] - q[0], c[1] - q[1]) || 1; B[j * nu + i] = b; BH[j * nu + i] = b * hAt(q[0] + (c[0] - q[0]) / L * i1, q[1] + (c[1] - q[1]) / L * i1); } };
  if (unpDue()) yield; for (let j = 0; j < nv; j++) { row(j); if (unpDue()) yield; } return { u0, v0, nu, nv, s, B, BH }; }
function psFrontKF(T, r0, RW) { if (!T) return r0; const { u0, v0, nu, nv, s, B, BH } = T; /* UNPACK: psFrontK's height function over a table (only ever read) */
  return (u, v, h) => { const h0 = r0(u, v, h), fx = (u - u0) / s, fy = (v - v0) / s; if (fx < 0 || fy < 0 || fx > nu - 1.001 || fy > nv - 1.001) return h0; const i = fx | 0, j = fy | 0, a = fx - i, t = fy - j, k = j * nu + i;
    const b = (B[k] * (1 - a) + B[k + 1] * a) * (1 - t) + (B[k + nu] * (1 - a) + B[k + nu + 1] * a) * t; if (b <= 0) return h0; const bh = (BH[k] * (1 - a) + BH[k + 1] * a) * (1 - t) + (BH[k + nu] * (1 - a) + BH[k + nu + 1] * a) * t;
    const gx = (u - RW.u0) / RW.s, gy = (v - RW.v0) / RW.s; if (gx < 0 || gy < 0 || gx > RW.nu - 1.001 || gy > RW.nv - 1.001) return h0; const I = gx | 0, J = gy | 0, S = gx - I, T = gy - J, K = J * RW.nu + I, W = RW.a, w = (W[K] * (1 - S) + W[K + 1] * S) * (1 - T) + (W[K + RW.nu] * (1 - S) + W[K + RW.nu + 1] * S) * T;
    return h0 - w * (b * h - bh); }; }
function* psDrainTG(F, r0, c, hAt, wAt, dig) { /* UNPACK: psDrain's table on its own, a degree at a time. The same sums as psDrain */
  const n = Math.round(((F[1] - F[0]) % 360 + 360) % 360 + 2 * F[2]) + 1, A0 = F[0] - F[2], B = 4.5, E = 2, s = .25, M = Math.round((B + E) / s) + 1, rw = new Float32Array(n), D = new Float32Array(n * M);
  const one = k => { const a = (A0 + k) * Math.PI / 180, du = Math.cos(a), dv = Math.sin(a), W = psArcW(F, A0 + k); let r = 6; while (r < 45 && wAt(c[0] + du * r, c[1] + dv * r) <= 0) r += .1; rw[k] = r; if (r >= 45) return; let m = 1e9, d = 0;
    for (let i = 0; i < M; i++) { const x = i * s - B; if (x <= .01) { const u = c[0] + du * (r + x), v = c[1] + dv * (r + x), w = wAt(u, v), h = r0(u, v, hAt(u, v)) + (w > -1.4 ? dig(w) : 0); m = Math.min(h, m - F[3] * s); d = h - m; D[k * M + i] = d * W; } else { const t = x / E; D[k * M + i] = d * W * (1 - Math.min(1, t * t * (3 - 2 * t))); } } };
  if (unpDue()) yield; for (let k = 0; k < n; k++) { one(k); if (unpDue()) yield; } return { n, A0, B, s, M, rw, D }; }
function psDrainF(T, r0, c) { const { n, A0, B, s, M, rw, D } = T; /* UNPACK: psDrain's height function over a table (only ever read) */
  return (u, v, h) => { const h0 = r0(u, v, h), du = u - c[0], dv = v - c[1], q = du * du + dv * dv; if (q > 2300 || q < 1) return h0; const a = ((Math.atan2(dv, du) * 57.29578 - A0) % 360 + 360) % 360; if (a > n - 1.001) return h0; const k = a | 0, f = a - k, x = (Math.sqrt(q) - rw[k] - (rw[k + 1] - rw[k]) * f + B) / s; if (x < 0 || x > M - 1.001) return h0;
    const i = x | 0, t = x - i, j = k * M + i; return h0 - ((D[j] * (1 - t) + D[j + 1] * t) * (1 - f) + (D[j + M] * (1 - t) + D[j + M + 1] * t) * f); }; }
function* unpTabG(E, k, mk) { /* UNPACK: one of Peach's tables: the kept one, or made now (in steps) and kept */ if (E && E[k] !== undefined) { unpHit(E.t[k]); return E[k]; } const t = unpNow(), T = yield* mk(); if (E) { E[k] = T; E.t[k] = unpNow() - t; unpAdd(E, T ? (k === 'fk' ? T.B.byteLength + T.BH.byteLength : T.rw.byteLength + T.D.byteLength) : 0); } return T; }
function psFrontK(F, r0, RW, c, gs, hAt) {""")
edit(H, "? psFrontK(PEACH_SLOPES[AN].fk, relief0, RW, d.GREEN.c, gs, hAt) :", "? (UNPACK ? psFrontKF(yield* unpTabG(UE, 'fk', () => psFrontKTG(PEACH_SLOPES[AN].fk, d.GREEN.c, gs, hAt)), relief0, RW) /* UNPACK */ : psFrontK(PEACH_SLOPES[AN].fk, relief0, RW, d.GREEN.c, gs, hAt)) :")
edit(H, "? psDrain(PEACH_SLOPES[AN].dr, relief0, d.GREEN.c, hAt, wAt, dig) : relief0;", "? (UNPACK ? psDrainF(yield* unpTabG(UE, 'dr', () => psDrainTG(PEACH_SLOPES[AN].dr, relief0, d.GREEN.c, hAt, wAt, dig)), relief0, d.GREEN.c) /* UNPACK */ : psDrain(PEACH_SLOPES[AN].dr, relief0, d.GREEN.c, hAt, wAt, dig)) : relief0;")

# ---- gm-holes: the water grid and the relief grid kept, and paused by the clock ----
edit(H, "WG.a = new Float32Array(WG.nu * WG.nv).fill(-3);", "WG.a = new Float32Array(WG.nu * WG.nv).fill(-3); const UE = unpEnt(d), UWG = UE && UE.wg && UE.wg.length === WG.a.length ? UE.wg : null, ut0 = unpNow(); if (UWG) { WG.a.set(UWG); unpHit(UE.t.wg); } /* UNPACK: the water grid made earlier this visit, copied in */")
edit(H, "  for (const w of water) { const P = w.P, n = P.length;", "  for (const w of UWG ? [] : water) { const P = w.P, n = P.length;")
edit(H, "{ if (j % BDH_ROWS === BDH_ROWS - 1) yield; if (wRow)", "{ if (UNPACK ? unpDue() : j % BDH_ROWS === BDH_ROWS - 1) yield; if (wRow)")
edit(H, "  const wAt = (u, v) => { const fx = (u - WG.u0), fy = (v - WG.v0);", "  if (UE && !UWG && water.length) { UE.wg = WG.a.slice(); UE.t.wg = unpNow() - ut0; unpAdd(UE, UE.wg.byteLength); } /* UNPACK: a copy of its own */\n  const wAt = (u, v) => { const fx = (u - WG.u0), fy = (v - WG.v0);")
edit(H, "  if (!hkOk) for (let j = 0; j < RW.nv; j++) { if (j % BDH_ROWS === BDH_ROWS - 1) yield; if (rwRow)", "  const USG = [RW.nu, RW.nv, RW.u0, RW.v0, GREEN_K, RE0, RE1].join(), URW = !hkOk && UE && UE.rw && UE.rw.s === USG && UE.rw.a.length === RW.a.length ? UE.rw : null, ut1 = unpNow(); /* UNPACK: the relief grid made earlier this visit (same grid, same scale) */ if (URW) { RW.a.set(URW.a); hs = URW.hs; hn = URW.hn; unpHit(URW.ms); } else if (!hkOk) for (let j = 0; j < RW.nv; j++) { if (UNPACK ? unpDue() : j % BDH_ROWS === BDH_ROWS - 1) yield; if (rwRow)")
edit(H, "  if (rwRow && d.HOLE) hkPut(d.course, d.HOLE.n, 'rw',", "  if (UE && !URW) { UE.rw = { a: RW.a.slice(), hs, hn, s: USG, ms: unpNow() - ut1 }; unpAdd(UE, UE.rw.a.byteLength); } /* UNPACK: a copy of its own */\n  if (rwRow && d.HOLE) hkPut(d.course, d.HOLE.n, 'rw',")

# ---- gm-holes: the last step pauses between its parts ----
edit(H, "  if (AUG18_TIGHT && AN && AUG_EDITS[AN]) { const E = AUG_EDITS[AN],", "  if (UNPACK && unpDue()) yield; if (AUG18_TIGHT && AN && AUG_EDITS[AN]) { const E = AUG_EDITS[AN],")
edit(H, "  if (FULL_CLUMPS) { const Rc = rng(4400", "  if (UNPACK && unpDue()) yield; if (FULL_CLUMPS) { const Rc = rng(4400")
edit(H, "    for (const b of lone) { const a0 = Rc() * 6.28;", "    for (const b of lone) { if (UNPACK && unpDue()) yield; const a0 = Rc() * 6.28;")
edit(H, "if (AUG_AZ_ISLANDS && d.course === 'augusta' && !FMH && !(AUG_AZ_ISLANDS.skip || []).includes(AN)) {", "if (UNPACK && unpDue()) yield; if (AUG_AZ_ISLANDS && d.course === 'augusta' && !FMH && !(AUG_AZ_ISLANDS.skip || []).includes(AN)) {")
edit(H, "  const c1 = d.CL[1], L1 = Math.hypot(c1[0], c1[1]) || 1, f0 = { u: c1[0] / L1, v: c1[1] / L1 };", "  if (UNPACK && unpDue()) yield; const c1 = d.CL[1], L1 = Math.hypot(c1[0], c1[1]) || 1, f0 = { u: c1[0] / L1, v: c1[1] / L1 };")
edit(H, "  return { ...d, H, GREEN, FRINGE, relief, RW, GFD: FGC ? cdFineDec(FGC.gf) : null,", "  if (UNPACK && unpDue()) yield; const GFD = FGC ? cdFineDec(FGC.gf) : null; if (UNPACK && unpDue()) yield;\n  return { ...d, H, GREEN, FRINGE, relief, RW, GFD,")

# ---- gm-holes: normHole in parts (the same statements in the same order), and as steps ----
edit(H, "  const n = j.HOLE.n, card = (course === 'hunt' && HUNT_CARD[n]) || {}, m = j.meta || {}, B = ", "  return normB(j, course, j.HOLE.n, normA(j, course)); } /* (UNPACK: its parts below; normHoleG runs them as steps) */ function normA(j, course) { /* the hole's data in the AUG_HOLES shape, all but the bunker lips and the bluff face's trees */\n  const n = j.HOLE.n, card = (course === 'hunt' && HUNT_CARD[n]) || {}, m = j.meta || {}, B = ")
edit(H, "  if (LIP_OSL || LIP_HUNT) lipPrep(d, course, n);", "  return d; } function normB(j, course, n, d) { if (LIP_OSL || LIP_HUNT) lipPrep(d, course, n); return normC(j, course, n, d); } function normC(j, course, n, d) { /* (the end of normHole: kept on the source, so made once) */")
edit(H, "function* holeAUGDg(cid, n) { /* holeAUGD as build steps (HOLESYS, BDH_CHUNK) */", """function* ltrLightG(cid, n, j) { /* UNPACK: ltrLight's filling-in, a top-level part of the hole's data at a time (the same walk; a mark filled is no mark any more, so a plain ltrLight meanwhile just finishes it). Nothing done when there is nothing to do or the strings aren't here */
  const k = cid + ':' + n; if (n === 1 || !ltrOf(cid) || LTR.done.has(k)) return; const D = LTR.d[cid]; if (!D) return; const rx = cid === 'countydown' ? /^@@(\\d+)@@$/ : /@@(\\d+)@@/, seen = new Set();
  const one = (o, p) => { const v = o[p]; if (typeof v === 'string') { const m = rx.exec(v); if (m) { if (D[+m[1]] === undefined) throw new Error('LATER_DATA ' + k + ' ' + m[1]); o[p] = v.replace(m[0], () => D[+m[1]]); } } else w(v); }, w = o => { if (!o || typeof o !== 'object' || seen.has(o)) return; seen.add(o); if (Array.isArray(o) && typeof o[0] === 'number') return; for (const p of Object.keys(o)) one(o, p); };
  const top = function* (o) { if (!o || typeof o !== 'object' || seen.has(o)) return; seen.add(o); if (Array.isArray(o) && typeof o[0] === 'number') return; for (const p of Object.keys(o)) { one(o, p); if (unpDue()) { yield; if (LTR.done.has(k)) return; } } };
  yield* top(j); const F = window.FG_DATA && window.FG_DATA[cid]; if (F && !LTR.done.has(k)) { yield* top(F[n]); yield* top(F[n + 'L']); } LTR.done.add(k); }
function* normHoleG(j, course) { /* UNPACK: normHole's work the first time, in steps (the later strings, OslerBrook's fixes, the shapes, the lips a bunker at a time). If the hole is asked for in one go meanwhile (normHole), that result stands and this one is dropped */
  if (j._norm) return; yield* ltrLightG(course, j.HOLE.n, j); if (j._norm || ltrLight(course, j.HOLE.n, j)) return; if (unpDue()) { yield; if (j._norm) return; } if (OSL_AER_FIX && course === 'osler' && !j._afx) { yield* osl05G(j); if (j._norm) return; if (!j._afx) oslAfx(j); yield; if (j._norm) return; } if (OSL_PC_PINES && course === 'osler' && !j._pcp) oslPcPines(j);
  const n = j.HOLE.n, d = normA(j, course); yield; if (j._norm) return; if (LIP_OSL || LIP_HUNT) { const it = lipPrepG(d, course, n); while (!it.next().done) { yield; if (j._norm) return; } } if (unpDue()) { yield; if (j._norm) return; } normC(j, course, n, d); }
function* unpPreG(cid, n) { /* UNPACK: before holeAUGDg0, which then finds this done: the hole's source data made ready in steps (Peach's: only its later strings; data not here yet: as before) */
  while (ltrWait(cid, n)) yield HATCH_WAIT; const T = cid === 'countydown' ? (CD_ON && typeof CD_HOLES !== 'undefined' ? CD_HOLES : null) : cid === 'pinevalley' ? (PV_LIVE && typeof PV_HOLES !== 'undefined' ? PV_HOLES : null) : cid === 'riviera' ? (RIV_LIVE && typeof RIV_HOLES !== 'undefined' ? RIV_HOLES : null) : cid === 'osler' ? (OSLER_DEV && typeof OSLER_HOLES !== 'undefined' ? OSLER_HOLES : null) : cid === 'hunt' ? (typeof HUNT_HOLES !== 'undefined' ? HUNT_HOLES : null) : null; if (cid === 'augusta' && typeof AUG_HOLES !== 'undefined' && AUG_HOLES[n]) yield* ltrLightG(cid, n, AUG_HOLES[n]); if (!T) return;
  if (cid === 'countydown' && T.__pre) yield* T.__pre(n, unpDue, ltrLightG); const j = cid === 'hunt' && H1_DATA && n === 1 ? HUNT_H1D : T[n]; if (j && j.HOLE && !j._norm) { yield* normHoleG(j, cid); yield; } }
function* holeAUGDg(cid, n) { /* UNPACK: the data step with its own clock (UNP.cur: unpDue's pauses, the time its parts take) and, for ?prof, its worst first step and worst step */ if (!UNPACK) return yield* holeAUGDg0(cid, n);
  const C = { t0: 0, acc: 0, hit: 0, made: 0 }, g = (function* () { yield* unpPreG(cid, n); return yield* holeAUGDg0(cid, n); })(), S = UNP.st; let k = 0;
  for (;;) { const was = UNP.cur; let r; UNP.cur = C; C.t0 = performance.now(); try { r = g.next(); } finally { UNP.cur = was; } const dt = performance.now() - C.t0; C.acc += dt;
    if (r.done || r.value !== HATCH_WAIT) { if (!k++ && dt > S.f) { S.f = dt; S.fk = cid + ' ' + n; } if (dt > S.w) { S.w = dt; S.wk = cid + ' ' + n; } }
    if (r.done) { if (r.value) { if (C.hit) S.hit++; else S.made++; } return r.value; } yield r.value; } }
function* holeAUGDg0(cid, n) { /* holeAUGD as build steps (HOLESYS, BDH_CHUNK) */""")

# ---- gm-holes: OslerBrook's half-metre ground (the live grid + its delta) worked out in runs, kept as whole hundredths ----
edit(H, "function oslAfx(j) { j._afx = 1; if (OSL_GROUND05 && j.H05 && j.H) {", """function osl05Run(raw, d, g, i0, i1) { for (let i = i0; i < i1; i++) g[i] = ((raw.charCodeAt(2 * i) | raw.charCodeAt(2 * i + 1) << 8) << 16 >> 16) + (d.charCodeAt(i) << 24 >> 24); } /* UNPACK: oslAfx's sum for cells i0..i1, into 16-bit storage (it wraps as oslAfx's text does) */
function* osl05G(j) { /* UNPACK: oslAfx's OSL_GROUND05 part in steps, put in place at once at the end as whole hundredths (H.i16: buildDataHoleG reads them straight; the same numbers as the text oslAfx writes). oslAfx run meanwhile (j._afx): that stands and this stops */
  if (!(OSL_GROUND05 && j.H05 && j.H && !j.H.i16 && typeof j.H.b64 === 'string') || j._afx) return; const raw = atob(j.H.b64); yield; if (j._afx) return; const d = atob(j.H05.d8), N = raw.length >> 1, g = new Int16Array(N); for (let i = 0; i < N; i += 16384) { osl05Run(raw, d, g, i, Math.min(N, i + 16384)); if (unpDue()) { yield; if (j._afx) return; } }
  const H2 = { ...j.H, i16: g }; delete H2.b64; j.H = H2; if (j.meta && j.H05.zt != null) j.meta = { ...j.meta, ztee_m: j.H05.zt }; }
function oslAfx(j) { j._afx = 1; if (OSL_GROUND05 && j.H05 && j.H && !j.H.i16) {""")

# ---- gm-scenery: the bunker lips a bunker at a time ----
edit(S, "function lipPrep(d, course, n) { /*", "function lipPrep(d, course, n) { const it = lipPrepG(d, course, n); while (!it.next().done); } /* (UNPACK: all at once) */\nfunction* lipPrepG(d, course, n) { /*")
edit(S, "    d.BUNK = d.BUNK.map((P, i) => { const b = lipBox(P, 3.5);", "    d.BUNK = yield* unpMapG(d.BUNK, (P, i) => { const b = lipBox(P, 3.5);")
edit(S, "  else { d.BUNK = d.BUNK.map((P, i) => { T.push(i); const A = Math.abs(lipArea(P));", "  else { d.BUNK = yield* unpMapG(d.BUNK, (P, i) => { T.push(i); const A = Math.abs(lipArea(P));")

# ---- Clover Links: its heights unpacked a few rows at a time before the hole is first read (the packer writes the same text) ----
for f in ('src/js/countydown.js', 'tools/countydown/pack_cd.py'):
    edit(f, "const open = h => { grid(h.H); if (h.GF) fine(h.GF);", "const open = h => { if (h.H.z !== undefined) grid(h.H); if (h.GF && h.GF.z !== undefined) fine(h.GF); /* (UNPACK: both may be done already, CD_HOLES.__pre) */")
    edit(f, "for (const n in P) { let h = null; Object.defineProperty(CD_HOLES, n, {", """const PM = {}; Object.defineProperty(CD_HOLES, '__pre', { value: function* (n, due, fill) { /* UNPACK: grid() and fine() for hole n in steps (due(): this step has run its time; fill: the later strings filled in, in steps), their results put in place at once at the end; a hole read meanwhile is unpacked there in one go and this stops */
    const p = P[n]; if (!p || !p.H || p.H.z === undefined) return; const live = () => P[n] === p && p.H.z !== undefined; if (fill) { yield* fill('countydown', +n, p); if (!live()) return; } if (typeof ltrLight === 'function' && ltrLight('countydown', +n, p)) return; if (due()) { yield; if (!live()) return; } let t = performance.now(), ms = 0; const lap = () => { ms += performance.now() - t; }, go = () => { t = performance.now(); };
    const H = p.H, nu = H.nu, nv = H.nv, g = new Int16Array(nu * nv), bu = (nu + 7) >> 3, r = new Int32Array(nu), z = H.z, S = H.s; for (let y = 0, i = 0, q = 0; y < nv; y++, i += nu) { q = rdN(z, q, r, nu); if (rdJ < nu) r.fill(0, rdJ); gRow(g, r, S, i, y, nu, (y >> 3) * bu); if (due()) { lap(); yield; if (!live()) return; go(); } }
    let fb = null; lap(); yield; if (!live()) return; go();
    if (p.GF && p.GF.z !== undefined) { const G = p.GF, z = G.z, e = z.length, r = new Int32Array(512), o = new Uint8Array(3 * e); let m = 0; for (let q = 0; q < e;) { q = rdN(z, q, r, 512); m = fRow(r, rdJ, o, m); } fb = b64(o.subarray(0, m)); lap(); yield; if (!live()) return; go(); }
    H.i16 = g; delete H.z; delete H.s; /* (the heights as they are, hundredths of a yard: buildDataHoleG reads them straight, without grid()'s base64 text and its decoding; the same numbers) */ if (fb !== null) { p.GF.b64 = fb; delete p.GF.z; } lap(); PM[n] = ms; } });
  for (const n in P) { let h = null; Object.defineProperty(CD_HOLES, n, {""")
    edit(f, ".push([+n, performance.now() - t, t]);", ".push([+n, performance.now() - t + (PM[n] || 0), t]); /* (UNPACK: with the part done in steps) */")

# ---- ?prof ----
edit(P, "    try { if (TUFT_KEEP) L.push(tuftKeepWhy()); } catch (e) {} /* TUFT_KEEP */", "    try { if (UNPACK) L.push(unpWhy()); } catch (e) {} /* UNPACK */ try { if (TUFT_KEEP) L.push(tuftKeepWhy()); } catch (e) {} /* TUFT_KEEP */")
print('v2_86_unpack: applied')
