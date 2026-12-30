#!/usr/bin/env python3
r"""v4.02 (Neil 30 Dec 10:39, "Yes all 4" to the green audit):
PEACH_SHELF: Peach 13's creek side gets a small shelf: the first 2.75 yds outside the green there lie level (sh: [a0, a1, taper deg, width yd, fall]); the height kept is eased away by the water's edge, so the bank below it is steeper. Putts at the pin that ran on 19-43% ground straight off the green into the creek now mostly stop. One height function for physics, ground mesh, map, caddie and every phone.
Idempotent."""
import os, re
H = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..')
def edit(f, tag, reps):
    P = os.path.join(H, f); s = open(P, encoding='utf-8').read()
    if tag in s: return
    for a, b, n in reps:
        assert s.count(a) == n, (f, s.count(a), a[:100]); s = s.replace(a, b)
    open(P, 'w', encoding='utf-8').write(s)
edit('src/js/gm-flags.js', 'PEACH_SHELF', [
    ("const PEACH_SLOPES = {", "const PEACH_SHELF = { 13: [286, 72, 6, 2.75, 0] }; /* v4.02 PEACH_SHELF (tools/patches/v4_02_peach_shelf.py): Peach holes with a small shelf just off the green: [from deg, to deg, taper deg, width in yds, its fall per yd]; null = none, as v4.01 */\nconst PEACH_SLOPES = {", 1),
    ("dr: undefined, t: { wg: 0, fk: 0, dr: 0 }", "dr: undefined, sh: undefined, t: { wg: 0, fk: 0, dr: 0, sh: 0 }", 1)])
edit('src/js/gm-holes.js', 'PEACH_SHELF', [
    ("function* unpTabG(E, k, mk) {", """function* psShelfTG(F, r0, c, gs, hAt, wAt, dig) { /* PEACH_SHELF's table, a degree at a time: how much higher than the bank the ground lies, per quarter yd out from the green's edge */
  const n = Math.round(((F[1] - F[0]) % 360 + 360) % 360 + 2 * F[2]) + 1, A0 = F[0] - F[2], s = .25, M = 65, rw = new Float32Array(n), D = new Float32Array(n * M);
  const one = k => { const a = (A0 + k) * Math.PI / 180, du = Math.cos(a), dv = Math.sin(a), W = psArcW(F, A0 + k); let e = 0; for (let i = 0, j = gs.length - 1; i < gs.length; j = i++) { const px = gs[j][0] - c[0], py = gs[j][1] - c[1], qx = gs[i][0] - gs[j][0], qy = gs[i][1] - gs[j][1], z = du * qy - dv * qx; if (Math.abs(z) < 1e-9) continue; const t = (px * qy - py * qx) / z, w = (px * dv - py * du) / z; if (w >= 0 && w <= 1 && t > e) e = t; } /* the green's edge on this ray */
    rw[k] = e; let g = 0; while (g < 15 && wAt(c[0] + du * (e + g), c[1] + dv * (e + g)) <= 0) g += .1; if (g >= 15 || g < 1 || W <= 0) return; /* (no water near: no shelf) */
    const w = Math.min(F[3], g * .55), hh = x => { const u = c[0] + du * (e + x), v = c[1] + dv * (e + x), q = wAt(u, v); return r0(u, v, hAt(u, v)) + (q > -1.4 ? dig(q) : 0); }, h0 = hh(0); let d = 0;
    for (let i = 1; i < M && i * s <= g; i++) { const x = i * s; if (x <= w) { d = Math.max(0, h0 - F[4] * x - hh(x)); D[k * M + i] = d * W; } else { const t = Math.min(1, (x - w) / (g - w)); D[k * M + i] = d * W * (1 - t * t * (3 - 2 * t)); } } };
  if (unpDue()) yield; for (let k = 0; k < n; k++) { one(k); if (unpDue()) yield; } return { n, A0, s, M, rw, D }; }
function psShelfF(T, r0, c) { const { n, A0, s, M, rw, D } = T; /* PEACH_SHELF: the height function over its table */
  return (u, v, h) => { const h0 = r0(u, v, h), du = u - c[0], dv = v - c[1], q = du * du + dv * dv; if (q > 3600 || q < 1) return h0; const a = ((Math.atan2(dv, du) * 57.29578 - A0) % 360 + 360) % 360; if (a > n - 1.001) return h0; const k = a | 0, f = a - k, x = (Math.sqrt(q) - rw[k] - (rw[k + 1] - rw[k]) * f) / s; if (x < 0 || x > M - 1.001) return h0;
    const i = x | 0, t = x - i, j = k * M + i; return h0 + (D[j] * (1 - t) + D[j + 1] * t) * (1 - f) + (D[j + M] * (1 - t) + D[j + M + 1] * t) * f; }; }
function* unpTabG(E, k, mk) {""", 1),
    ("relief = AN === 16 && AUG16_FEED ?", "relief1 = AN === 16 && AUG16_FEED ?", 1),
    ("d.GREEN.c, hAt, wAt, dig)) : relief0; /* PEACH_SLOPES: F2", "d.GREEN.c, hAt, wAt, dig)) : relief0, SHC = AN && PEACH_SHELF ? PEACH_SHELF[AN] || null : null, relief = SHC ? psShelfF(yield* unpTabG(UE, 'sh', () => psShelfTG(SHC, relief1, d.GREEN.c, gs, hAt, wAt, dig)), relief1, d.GREEN.c) : relief1; /* PEACH_SHELF */ /* PEACH_SLOPES: F2", 1)])
P = os.path.join(H, 'src/index.html'); s = open(P, encoding='utf-8').read(); m = re.search(r"BUILD = 'v([0-9.]+)'", s)
if float(m.group(1)) < 4.02: open(P, 'w', encoding='utf-8').write(s.replace(m.group(0), "BUILD = 'v4.02'"))
