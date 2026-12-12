# v878 (Neil 11 Dec 23:10 / 23:12, "yes to C ... I like D too, not overdone"): fairer full swings.
# SHAPE_MISS (C): a shaper's misses mostly go one way (toward his shape); the miss against it is 20% smaller. A straight hitter can miss either way, 6% bigger.
# CADDIE_FAT (D): on a long approach at a pin tucked away from the green's middle, the caddie aims a little toward the middle (up to 4 yds at 200 yds, nothing under 120); the player can still drag the aim to the flag.
from pathlib import Path
R = Path(__file__).resolve().parents[2] / 'src'
def sub(p, old, new, n=1):
    f = R / p; s = f.read_text(); c = s.count(old)
    assert c == n, (p, old[:80], c); f.write_text(s.replace(old, new))
# --- C: SHAPE_MISS (gm-swing.js, launch)
sub('js/gm-swing.js', "const pureWin = (tight = MODES[G.mode].tight || 1) =>",
    "const SHAPE_MISS = { straight: 1.06, against: .8 }; /* SHAPE_MISS (v878, Neil 11 Dec 23:10: straight hitters had it easier): on full swings a draw / fade player's miss against his shape (a block or slice for a draw) is 20% smaller, his miss with it (the hook) as before, so his misses mostly go one way; a straight hitter's misses go either way, 6% bigger. null = as v877 */\n"
    "function shapeMissK(lat, full) { if (!SHAPE_MISS || !full || !lat) return 1; const sh = ME().shape; if (sh !== 'draw' && sh !== 'fade') return SHAPE_MISS.straight; const dir = sh === 'draw' ? drawSign() : -drawSign(); return Math.sign(lat) === -dir ? SHAPE_MISS.against : 1; } /* lat: the miss's side (+ right); dir: the side the shape curves to */\n"
    "const pureWin = (tight = MODES[G.mode].tight || 1) =>")
sub('js/gm-swing.js', "const pathStart = th * .00425 * D, pathCurve = -th * .016 * D; lat += pathStart + pathCurve;",
    "const pathStart = th * .00425 * D, pathCurve = -th * .016 * D; lat += pathStart + pathCurve; const smk = shapeMissK(lat, fullSw); /* SHAPE_MISS */")
sub('js/gm-swing.js', "const tilt = clamp(plan.tiltL - th * 1.6, -48, 48);", "const tilt = clamp(plan.tiltL - th * smk * 1.6, -48, 48);")
sub('js/gm-swing.js', "let startDeg = th * .35;", "let startDeg = th * smk * .35;")
sub('js/gm-swing.js', "if (terr > PERFECT) startDeg += (quick ? -1 : 1) * hs * Math.min(1, terr - PERFECT) * 3.85 * (sgT ? sgT.side : 1);",
    "if (terr > PERFECT) startDeg += (quick ? -1 : 1) * hs * Math.min(1, terr - PERFECT) * 3.85 * (sgT ? sgT.side : 1) * smk;")
# --- D: CADDIE_FAT (gm-caddie.js, end of autoAimG)
sub('js/gm-caddie.js', "  if (tp && CADDIE_CARRY && !h2w && h2wCase(tp)) yield* h2wRescueG(tp, F); /* HUNT2_WIND_RIGHT: still into the trees or OB in the wind: the alt, then a shorter club down the left */\n}",
    "  if (tp && CADDIE_CARRY && !h2w && h2wCase(tp)) yield* h2wRescueG(tp, F); /* HUNT2_WIND_RIGHT: still into the trees or OB in the wind: the alt, then a shorter club down the left */\n"
    "  if (CADDIE_FAT && !tp && tu === PIN.u && tv === PIN.v) yield* fatSideG(pd); /* CADDIE_FAT */\n}\n"
    "const CADDIE_FAT = { d0: 120, d1: 200, k: .4, max: 4 }; /* CADDIE_FAT (v878, Neil 11 Dec 23:12: the caddie was \"a bit too smart\"): a full swing at the pin from d0+ yds aims a little toward the green's middle: k of the pin's distance from it, at most max yds, all of it from d1 yds (none at d0); the fitted aim is moved as a whole, and only when the moved line stays clear of the trees. null = as v877 */\n"
    "function* fatSideG(pd) { const b = G.ball, C = GREEN && GREEN.c; if (!b || !C || !['full', 'power', 'punch'].includes(G.mode) || G.lie === 'green') return;\n"
    "  const cu = C[0] - PIN.u, cv = C[1] - PIN.v, dc = Math.hypot(cu, cv), f = clamp((pd - CADDIE_FAT.d0) / (CADDIE_FAT.d1 - CADDIE_FAT.d0), 0, 1), s = Math.min(CADDIE_FAT.max, dc * CADDIE_FAT.k) * f; if (s < .5 || dc < 1) return;\n"
    "  const d1 = { ...G.dir }, D1 = G.D, T = { u: b.u + d1.u * D1 + cu / dc * s, v: b.v + d1.v * D1 + cv / dc * s }, du = T.u - b.u, dv = T.v - b.v, L = Math.hypot(du, dv) || 1;\n"
    "  G.dir = { u: du / L, v: dv / L }; G.D = clamp(L, dmin(), dmax()); try { yield* psG(); yield* ptG(); if (planShot().tree || underCrown(T.u, T.v)) { G.dir = d1; G.D = D1; yield* psG(); yield* ptG(); return; } } catch (e) { G.dir = d1; G.D = D1; return; }\n"
    "  if (G.fitT && G.fitT.ball === G.ball) { G.fitT.dir = G.dir; G.fitT.D = G.D; } G.fatS = s; }")
sub('index.html', "BUILD = 'v877'", "BUILD = 'v878'")
print('v878 fair in')
# SNAP_033 (Neil 11 Dec 23:16: "instead of 0.5% maybe 0.33%"): the full-swing pin-high power snap is .33% of the meter (was .45%)
sub('js/gm-holes.js', "const FULL_STRICT = { win: .0045, tempoK: 1.2 };", "const FULL_STRICT = { win: .0033, tempoK: 1.2 }; /* (v878, Neil 11 Dec 23:16: the snap .33%, was .45%) */")
