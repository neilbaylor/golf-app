#!/usr/bin/env python3
"""v1.69: tee markers a touch smaller and spread to a steady 7 yd (Neil 21 Dec 08:07-08:33, from the teemarkers_B_wide / B_mild mocks:
"B tee box spread is good but the original one has a nicer black outline", "a bit too wide apart now in some", "7 yds apart looks good. Less is ok when
tee block won't let it", "the tee blocks could be a touch bigger but not as big as before").
TEE_MARK2 (gm-holes; null = v1.68 exactly: cube, outline and placement):
- the cube .50 x .44 yd (was .612 x .54; the mocks' B was .42 x .37), same proportions, same colour;
- today's outline weight kept in yards: ink hull 1.122 (0.031 yd a side, as .612 x 1.1), edge strokes still .045 thick, their overshoot .171 of an edge
  (0.086 yd, as .14 x .612);
- teeMarks(): each marker at least edge (0.5) yd in from the tee box's edge (was .7 / 1 yd; the box's half-width less .5, was .6), the pair's half-width
  at most maxhw (3.5 yd: 7 yd between centres; TEE_SPREAD's 4.2 x 1.12 = 4.7 is above it, so any box with room lands at exactly 7);
- the fallback takes the widest pair that fits (was: the first width that fit at the first spot tried, which on Coniferous 3 at a 0.6-yd edge gave a
  2.6-yd pair on a 20-yd-wide box): at each spot 3, 2.5, 3.5, 2, 4 ... 0 yd ahead of the tee, the widest pair square about the ball's line, or slid across
  as little as the box needs when that gains a yard (the ball still at least a yard in from each marker: Peach 2, whose ball sits near the box's right
  side, 3.85 -> 5 yd instead of 2.4); an earlier spot unless a later one is 0.2 yd a side wider or reaches the full 7 yd; spots behind the ball only when
  no spot level with or ahead of it fits. The old box-centred and walk-in steps stay as the last resort (IN = edge);
- teeSeat: each cube sits flat on the ground under it, leaning with the slope (a plane fitted to the ground at its middle and 8 points round its
  corners, lowered by any hollow), not upright on the ground at its middle: on a slope (a box's edge bank) a corner stood off the ground by up to 8.3 cm
  in v1.68 (Hunt 1; Clover Links 6 7.8, Osler 1 6.0), and the 0.5-yd edge would have put Clover Links 3's left one on its bank (6.9 cm).
Idempotent."""
import os, re
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
P = lambda *a: os.path.join(ROOT, *a)
def edit(p, a, b, n=1):
    s = open(p, encoding='utf-8').read()
    if b in s: return False
    c = s.count(a); assert c == n, f'{p}: expected {n} of {a[:80]!r}, found {c}'
    open(p, 'w', encoding='utf-8').write(s.replace(a, b)); return True
IDX = P('src', 'index.html'); HO = P('src', 'js', 'gm-holes.js'); SC = P('src', 'js', 'gm-scenery.js')

edit(HO, "const TEE_CUBE = { w: .612, h: .54, col: 0xfbfaf4, ink: 1.1 };",
     "const TEE_MARK2 = { w: .5, h: .44, ink: 1.122, over: .171, edge: .5, maxhw: 3.5 }; /* v1.69 (Neil 21 Dec 08:07-08:33: 'a touch bigger [than B] but not as big as before', 'the original one has a nicer black outline', '7 yds apart looks good. Less is ok when tee block won't let it'): the tee cubes .50 x .44 yd with today's outline weight in yards (ink hull 0.031 yd a side, stroke overshoot 0.086 yd), each marker edge yds in from the box's edge, the pair at most maxhw yds either side of the line (7 yd between centres) and the widest pair that fits (teeMarks). null = v1.68 */\n"
     "const TEE_CUBE = TEE_MARK2 ? { w: TEE_MARK2.w, h: TEE_MARK2.h, col: 0xfbfaf4, ink: TEE_MARK2.ink } : { w: .612, h: .54, col: 0xfbfaf4, ink: 1.1 }; /* (TEE_MARK2) */")
edit(HO, "const TEE_EDGES = { t: .045, over: .14, jit: .05 };", "const TEE_EDGES = { t: .045, over: TEE_MARK2 ? TEE_MARK2.over : .14, jit: .05 }; /* (TEE_MARK2: over is a share of the edge's length) */")
edit(SC, "(AUGD.tees.find(q => q.used) || AUGD.tees[0]).P : [[-5, -7], [5, -7], [5, 7], [-5, 7]], IN = 1;\n",
     "(AUGD.tees.find(q => q.used) || AUGD.tees[0]).P : [[-5, -7], [5, -7], [5, 7], [-5, 7]], IN = TEE_MARK2 ? TEE_MARK2.edge : 1, E1 = TEE_MARK2 ? TEE_MARK2.edge : .7, CUT = TEE_MARK2 ? TEE_MARK2.edge : .6, MXH = TEE_MARK2 ? TEE_MARK2.maxhw : 1e9; /* (TEE_MARK2) */\n")
edit(SC, "hw1 = AUGD ? clamp(Math.min(-Math.min(...ws), Math.max(...ws)) - .6, 2.4, 4.2) : 4.2, hw0 = AUGD ? clamp(Math.min(-Math.min(...ws), Math.max(...ws)) - .6, 2.4, 4.2 * TEE_SPREAD) : 4.2 * TEE_SPREAD,",
     "hw0 = Math.min(MXH, AUGD ? clamp(Math.min(-Math.min(...ws), Math.max(...ws)) - CUT, 2.4, 4.2 * TEE_SPREAD) : 4.2 * TEE_SPREAD), hw1 = Math.min(hw0, AUGD ? clamp(Math.min(-Math.min(...ws), Math.max(...ws)) - CUT, 2.4, 4.2) : 4.2),")
edit(SC, "if (ed(...at(3, w, -1)) >= .7 && ed(...at(3, w, 1)) >= .7) return [at(3, w, -1), at(3, w, 1)];",
     "if (ed(...at(3, w, -1)) >= E1 && ed(...at(3, w, 1)) >= E1) return [at(3, w, -1), at(3, w, 1)];")
edit(SC, "  for (const a of [3, 2.5, 3.5, 2, 4, 1.5, 1, .5, 0, -.5, -1, -1.5, -2]) for (let k = 0; hw0 - k * .1 >= 1.2; k++) {",
     "  if (TEE_MARK2) { let B = null; /* TEE_MARK2: the widest pair that fits, not the first width at the first spot (Coniferous 3 at a 0.6-yd edge: 2.6 yds on a 20-yd box) */\n"
     "    for (const pass of [0, 1]) { for (const a of [3, 2.5, 3.5, 2, 4, 1.5, 1, .5, 0, -.5, -1, -1.5, -2]) { if ((a < 0) !== (pass === 1)) continue; /* (spots behind the ball only when none ahead of it fits) */\n"
     "        let s = 0; for (let w = hw0; w >= 1.2 - 1e-6; w -= .05) if (ed(...at(a, w, -1)) >= IN - 1e-6 && ed(...at(a, w, 1)) >= IN - 1e-6) { s = w; break; } /* square about the ball's line */\n"
     "        let lo = 1e9, hi = -1e9; for (let t = -12; t <= 12.001; t += .05) if (ed(...at(a, t, 1)) >= IN - 1e-6) { lo = Math.min(lo, t); hi = Math.max(hi, t); }\n"
     "        const ow = Math.min(hw0, (hi - lo) / 2), m = clamp(0, lo + ow, hi - ow), o = hi > lo && m - ow <= -1 && m + ow >= 1 && ed(...at(a, m - ow, 1)) >= IN - 1e-6 && ed(...at(a, m + ow, 1)) >= IN - 1e-6 ? ow : 0; /* or slid across as little as the box needs, the ball still a yard in from each (a ball near one side of a narrow box: Peach 2) */\n"
     "        const c = o >= s + .5 ? { a, w: o, m } : s ? { a, w: s, m: 0 } : null; if (c && (!B || c.w > B.w + .2 || (c.w >= hw0 - 1e-6 && B.w < hw0 - 1e-6))) B = c; } /* (square unless sliding gains a yard; an earlier spot unless a later one is 0.2 yd a side wider or reaches the full width) */\n"
     "      if (B) break; }\n"
     "    if (B) return [at(B.a, B.m - B.w, 1), at(B.a, B.m + B.w, 1)]; }\n"
     "  else for (const a of [3, 2.5, 3.5, 2, 4, 1.5, 1, .5, 0, -.5, -1, -1.5, -2]) for (let k = 0; hw0 - k * .1 >= 1.2; k++) {")
edit(SC, "if (cube) m.rotation.y = Math.atan2(L[1][1] - L[0][1], L[1][0] - L[0][0]); HS.add(m);", "if (cube) m.rotation.y = Math.atan2(L[1][1] - L[0][1], L[1][0] - L[0][0]); if (cube && TEE_MARK2) teeSeat(m, u, v); /* (TEE_MARK2) */ HS.add(m);")
edit(SC, "function teeMarks() {", "function teeSeat(m, u, v) { /* TEE_MARK2: a cube sits flat on the ground under it, leaning with the slope (the plane through the ground at its middle and 8 points round its corners), lowered by any hollow so no corner stands off the ground; it was upright on the ground at its middle, and on a slope (a box's edge bank) one corner stood up to 8 cm off it (Hunt 1, Clover Links 6) */\n"
     "  const r = TEE_CUBE.w * .7072, g0 = groundHeight(u, v), H = [], yaw = m.rotation.y; let su = 0, sv = 0, sh = g0;\n"
     "  for (let k = 0; k < 8; k++) { const du = r * Math.cos(k * Math.PI / 4), dv = r * Math.sin(k * Math.PI / 4), h = groundHeight(u + du, v + dv); H.push([du, dv, h]); su += h * du; sv += h * dv; sh += h; }\n"
     "  const bu = su / (4 * r * r), bv = sv / (4 * r * r), a = sh / 9; let lo = g0 - a; for (const [du, dv, h] of H) lo = Math.min(lo, h - (a + bu * du + bv * dv));\n"
     "  const n = new THREE.Vector3(-bu, 1, bv).normalize(); m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), n).multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), yaw)); m.position.copy(W(u, v, a + lo)).addScaledVector(n, TEE_CUBE.h / 2 + .01); }\n"
     "function teeMarks() {")
s = open(IDX, encoding='utf-8').read(); s2 = re.sub(r"BUILD = 'v[0-9.]+'", "BUILD = 'v1.69'", s, count=1)
if s2 != s: open(IDX, 'w', encoding='utf-8').write(s2)
print('v1.69 tee markers applied')
