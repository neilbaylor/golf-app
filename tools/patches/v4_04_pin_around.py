#!/usr/bin/env python3
r"""v4.04 PIN_ROUND (Neil 30 Dec 11:45: "Should we also not put a pin (other than peach of course) right near a big slope like that if possible? We don't want to slow down pin selection"): a rotating pin's spots were judged on their own slope only. Now also on the green around them: the steepest green slope at 12 points within 4 yds. Spots over max are dropped; with fewer than 4 left it tries up to 30 more in the same third; with none it takes one of the 3 calmest. About 0.1-0.5 ms a hole more on a desktop, once, while the hole is built. Seeded and rounded as before, so every phone in a room gets the same pin. Peach's pins are fixed: untouched. Idempotent."""
import os, re
H = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..')
def edit(f, tag, reps):
    P = os.path.join(H, f); s = open(P, encoding='utf-8').read()
    if tag in s: return
    for a, b, n in reps:
        assert s.count(a) == n, (f, s.count(a), a[:100]); s = s.replace(a, b)
    open(P, 'w', encoding='utf-8').write(s)
edit('src/js/gm-flags.js', 'PIN_ROUND', [("const PEACH_SHELF = ", "const PIN_ROUND = { max: .05, keep: 4, more: 30 }; /* v4.04 PIN_ROUND (Neil 30 Dec 11:45; tools/patches/v4_04_pin_around.py): a rotating pin keeps off spots with a green slope over max within 4 yds, looking at up to 'more' further spots when fewer than keep are left (none at all: one of the 3 calmest). max 0 = as v4.03 */\nconst PEACH_SHELF = ", 1)])
edit('src/js/gm-holes.js', 'PIN_ROUND', [
    ("  function sandNear(E) {", """  const RD12 = [[2, 0], [0, 2], [-2, 0], [0, -2], [3.7, 0], [2.6, 2.6], [0, 3.7], [-2.6, 2.6], [-3.7, 0], [-2.6, -2.6], [0, -3.7], [2.6, -2.6]];
  function slopeRound(P, u, v) { /* PIN_ROUND: the steepest green slope at 12 points within 4 yds of a spot */
    let m = 0; for (const d of RD12) { const a = u + d[0], b = v + d[1]; if (inPoly(a, b, P)) m = Math.max(m, slopeAt(a, b)); } return Math.round(m * 1e4); }
  function sandNear(E) {""", 1),
    ("P.some(p => edgeD(E.sm, p[0], p[1]) > .5)) L.push(P);", "P.some(p => p[0] > x0 && p[0] < x1 && p[1] > y0 && p[1] < y1 && edgeD(E.sm, p[0], p[1]) > .5)) L.push(P);", 1), # the green's box first: the same answer, far fewer sums
    ("if (!PIN_ROT_MORE.includes(CID) || typeof BUNKERS === 'undefined') return null; const L = [];", "if (!PIN_ROT_MORE.includes(CID) || typeof BUNKERS === 'undefined') return null; const L = [], [x0, x1] = span(E.sm, [1, 0]), [y0, y1] = span(E.sm, [0, 1]);", 1),
    ("clear = (u, v) => !SN || SN.every(Q => edgeD(Q, u, v) <= -M);", "SB = SN && SN.map(Q => [span(Q, [1, 0]), span(Q, [0, 1])]), clear = (u, v) => !SN || SN.every((Q, i) => { const [x, y] = SB[i]; return u < x[0] - M || u > x[1] + M || v < y[0] - M || v > y[1] + M || edgeD(Q, u, v) <= -M; });", 1),
    ("    C.sort((p, q) => p.s - q.s); C = C.slice(0, Math.max(1, Math.ceil(C.length / 2))); /* the flatter half */", """    if (PIN_ROUND && PIN_ROUND.max && !late.on) { const K = PIN_ROUND, cap = K.max * 1e4; for (const c of C) c.n = slopeRound(P, c.u, c.v); const C0 = Math.max(cap + 1, C.reduce((m, c) => Math.min(m, c.n), 1e9)); let ok = C.filter(c => c.n <= cap);
      for (let j = 0, n = 0; j < 90 && n < K.more && ok.length < K.keep; j++) { const t = lo + R() * (hi - lo), s = s0 + R() * (s1 - s0), u = f[0] * t + r[0] * s, v = f[1] * t + r[1] * s; if (!inPoly(u, v, P) || edgeD(P, u, v) < M) continue; n++; const q = { u, v, s: Math.round(slopeAt(u, v) * 1e4) }; if (PIN_SLOPE_MAX && q.s > PIN_SLOPE_MAX * 1e4) continue; q.n = slopeRound(P, u, v); if (q.n < C0 && clear(u, v)) { C.push(q); if (q.n <= cap) ok.push(q); } } /* (too few: up to 'more' further spots in the same third) */
      if (ok.length) C = ok; else { C.sort((p, q) => p.n - q.n); C = C.slice(0, 3); } } /* PIN_ROUND */
    C.sort((p, q) => p.s - q.s); C = C.slice(0, Math.max(1, Math.ceil(C.length / 2))); /* the flatter half */""", 1)])
P = os.path.join(H, 'src/index.html'); s = open(P, encoding='utf-8').read(); m = re.search(r"BUILD = 'v([0-9.]+)'", s)
if float(m.group(1)) < 4.04: open(P, 'w', encoding='utf-8').write(s.replace(m.group(0), "BUILD = 'v4.04'"))
