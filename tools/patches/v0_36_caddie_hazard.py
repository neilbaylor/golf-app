# v0.36 HAZ_AIM (Neil 14 Dec: "On Toronto Hunt 1 the caddie aims too far right, I think. It's easy to hit it in the ravine."):
# the tee caddie only ever checked a PERFECT strike (TEE_FINISH: it must finish safe on this hole's fairway, and on Hunt 1
# it takes the farthest safe spot, which sits on the right half where the fairway bends toward the green, ~20 yd from the
# lip of the bluff). An ordinary miss was never weighed, and a fader's (or a lefty drawer's) miss goes right, into the bluff.
# With HAZ_AIM on, once the tee shot is set up (TEE_FINISH / TEE_TURN / TEE_CHUTE done; a club or shot you pick is never
# changed), when a penalty area (water, the bluff, a hazard, red/OB stakes) lies anywhere near where the shot is going, the
# caddie weighs the golfer's own miss spread (swung round the ball, a split normal: wider to his shape's side, as
# SHAPE_MISS makes it, narrower for shorter clubs; and a little short) over the plan's landing, run-out and finish, scores
# each aim up to 4 deg either way by the expected cost of where those misses finish (a penalty 1.4 strokes, rough .22,
# sand .4, trees .6 ...), and turns the aim to the best one if it lowers both the penalty share and the cost by .01+
# strokes, and only if the perfect strike from there still finishes as safely as before (TEE_FINISH's own check: tracer
# white, the room TEE_CHUTE wants). Nothing changes when no penalty area is in reach (~90 lie look-ups, no flights).
# Par 3s are left alone (HAZ_AIM.p3). Deterministic (MP rooms stay in step). HAZ_AIM = null: as v0.33.
import re, pathlib
R = pathlib.Path(__file__).resolve().parents[2]
def edit(p, a, b):
    f = R / p; s = f.read_text()
    if b in s: return
    assert s.count(a) == 1, (p, a[:70], s.count(a)); f.write_text(s.replace(a, b))
C = 'src/js/gm-caddie.js'
edit(C, "function* treeMarginG() { /* TREE_MARGIN: -> true when it turned the caddie's tee aim */",
 "const HAZ_AIM = { mu: .5, sdW: 1.9, sdA: 1.1, sdS: 1.6, k: [.88, 1], kw: [.3, .7], step: .5, max: 4, fan: 14, minP: .006, gain: .01, pen: 1.4, dk: .0045, p3: false, lie: { fairway: 0, green: 0, fringe: .05, tee: 0, rough: .22, pine: .3, deep: .4, fescue: .45, sand: .4, trees: .6 } }; /* v0.36 HAZ_AIM (Neil 14 Dec, Hunt 1: \"the caddie aims too far right ... It's easy to hit it in the ravine\"): the tee aim weighs the golfer's own miss spread against the penalty areas near it (see tools/patches/v0_36_caddie_hazard.py). mu, sdW, sdA, sdS: the driver's finish spread in degrees round the ball, measured from the game's launch() over a typical player's tempo and swipe misses (a shaped player: centred mu toward his shape, sdW to that side, sdA against it; a straight hitter sdS either way), narrower for a shorter club by CLUB_K; k / kw: misses at full length and 12% short, and their shares; step, max: the aims tried (deg); fan: the quick look's width (deg); minP: the penalty share under which nothing is weighed; gain: the strokes an aim must save; pen / lie: the cost of where a miss finishes; dk: strokes per yd further from the pin; p3: par 3s too. null = as v0.33 */\n"
 "function hzSpread() { /* HAZ_AIM: the golfer's tee-shot finish spread, deg (+ = right): { mu, sL, sR } */\n"
 "  const H = HAZ_AIM, kc = clubK('full', CLUBS[0]) / clubK('full', CLUBS[G.club]), sh = ME().shape; if (sh !== 'draw' && sh !== 'fade') return { mu: 0, sL: H.sdS * kc, sR: H.sdS * kc };\n"
 "  const r = (sh === 'fade' ? 1 : -1) * (G.lefty ? -1 : 1); return { mu: r * H.mu * kc, sL: (r > 0 ? H.sdA : H.sdW) * kc, sR: (r > 0 ? H.sdW : H.sdA) * kc }; } /* (r: +1 when the shape, and its bigger miss, goes right) */\n"
 "function* hazAimG() { /* HAZ_AIM: -> true when it turned the caddie's tee aim; G.hzT says what it weighed (tests) */\n"
 "  const H = HAZ_AIM; G.hzT = null; if (!H || G.lie !== 'tee' || !G.ball || G.modeManual || G.mode !== 'full' || !HOLE || (HOLE.par === 3 && !H.p3) || (HUNT2_WIND_RIGHT && G.h2w)) return false;\n"
 "  const b = G.ball, T = targetUV(), pen = (u, v) => { const l = lieAt(u, v); return l === 'water' || l === 'ob'; }, at = (du, dv, a, k) => { const r = a * .017453293, c = Math.cos(r) * k, s = Math.sin(r) * k; return [b.u + du * c + dv * s, b.v - du * s + dv * c]; }; /* (at: the point du, dv from the ball swung a deg to the right, k as far) */\n"
 "  { const du = T.u - b.u, dv = T.v - b.v, ex = 1 + 25 / (Math.hypot(du, dv) || 1); let any = false; for (let a = -H.fan; a <= H.fan && !any; a++) for (const k of [H.k[0], 1, ex]) { const p = at(du, dv, a, k); if (pen(p[0], p[1])) { any = true; break; } } if (!any) return false; } /* (the usual case: no penalty area anywhere near where it's going) */\n"
 "  yield; const wv = caddieWv(), p3 = HOLE.par === 3; yield* ptG(); if (planShot().tree) return false; const E0 = F3.slice ? yield* windEndG(wv) : windEnd(wv); if (!E0 || E0.tree || E0.wet || E0.u == null) return false; const r0 = { E: E0, s: taCls(E0, p3) }; if (r0.s >= 3) return false; /* (the plan's perfect strike in the wind: the fit's own flight and one roll; its class as TEE_FINISH's check grades it) */\n"
 "  const S = hzSpread(), nS = Math.ceil((Math.abs(S.mu) + 3 * Math.max(S.sL, S.sR)) / H.step), nD = Math.round(H.max / H.step), W = []; let ws = 0;\n"
 "  for (let i = -nS; i <= nS; i++) { const a = i * H.step, s = a < S.mu ? S.sL : S.sR, w = Math.exp(-(a - S.mu) * (a - S.mu) / (2 * s * s)); W.push(w); ws += w; }\n"
 "  const look = function* (E, nd) { /* for each aim -nd..nd steps off this plan: the spread's expected cost and penalty share, from the plan's perfect finish E (its landing, the middle of its run-out and its finish, swung and shortened together) */\n"
 "    const Lu = E.lu ?? E.u, Lv = E.lv ?? E.v, P = [[Lu - b.u, Lv - b.v], [(Lu + E.u) / 2 - b.u, (Lv + E.v) / 2 - b.v], [E.u - b.u, E.v - b.v]], n = nS + nd, C = new Float64Array(2 * n + 1), Q = new Float64Array(2 * n + 1);\n"
 "    for (let i = -n; i <= n; i++) { const a = i * H.step; let c = 0, q = 0; for (let j = 0; j < H.k.length; j++) { const k = H.k[j]; let x = -1; for (const d of P) { const p = at(d[0], d[1], a, k); if (pen(p[0], p[1])) { x = H.pen; q += H.kw[j]; break; } } if (x < 0) { const p = at(P[2][0], P[2][1], a, k); x = (H.lie[lieAt(p[0], p[1])] ?? .3) + (underCrown(p[0], p[1]) ? H.lie.trees : 0); } c += H.kw[j] * x; } C[i + n] = c; Q[i + n] = q; if (((i + n) & 15) === 15) yield; }\n"
 "    const e0 = Math.hypot(E.u - PIN.u, E.v - PIN.v), out = []; for (let d = -nd; d <= nd; d++) { let c = 0, q = 0; for (let i = -nS; i <= nS; i++) { const w = W[i + nS] / ws; c += w * C[d + i + n]; q += w * Q[d + i + n]; } const e = at(P[2][0], P[2][1], d * H.step, 1); const l = at(Lu - b.u, Lv - b.v, d * H.step, 1); out.push({ d: d * H.step, c: c + H.dk * (Math.hypot(e[0] - PIN.u, e[1] - PIN.v) - e0), q, E: { u: e[0], v: e[1], lu: l[0], lv: l[1] } }); } return out; };\n"
 "  const R0 = yield* look(r0.E, nD), base = R0[nD]; if (base.q < H.minP) return false;\n"
 "  const cand = R0.filter(x => x.d && x.q < base.q && base.c - x.c >= H.gain && taCls(x.E, p3) <= r0.s).sort((x, y) => x.c - y.c || Math.abs(x.d) - Math.abs(y.d)); if (!cand.length) { G.hzT = { deg: 0, p0: +base.q.toFixed(3) }; return false; } /* (the perfect finish swung with it must stay in TEE_FINISH's class: cheap, from the lies alone) */\n"
 "  const d0 = G.dir, a0 = Math.atan2(d0.u, d0.v);\n"
 "  for (const x of cand.slice(0, 2)) { const a = a0 + x.d * .017453293; G.dir = { u: Math.sin(a), v: Math.cos(a) }; yield* psG(); const r = yield* taCheckG(wv, p3, false); if (r.red || !r.E || r.E.tree || r.E.wet || r.E.u == null || r.s > r0.s) continue; /* the perfect strike from there must finish as safely as before (TEE_FINISH's check, TEE_CHUTE's room) */\n"
 "    const m = (yield* look(r.E, 0))[0]; if (m.q < base.q && base.c - m.c >= H.gain * .5) { G.hzT = { deg: x.d, p0: +base.q.toFixed(3), p1: +m.q.toFixed(3), c0: +base.c.toFixed(3), c1: +m.c.toFixed(3) }; G.caddieTree = false; return true; } } /* (and its own spread, from its real finish, still does better) */\n"
 "  G.dir = d0; yield* psG(); G.hzT = { deg: 0, p0: +base.q.toFixed(3), tried: Math.min(2, cand.length) }; return false; }\n"
 "function* treeMarginG() { /* TREE_MARGIN: -> true when it turned the caddie's tee aim */")
edit(C, "if (TEE_CHUTE && G.lie === 'tee' && (yield* teeChuteG())) { placeBall(); updateHUD(); tracerDirty = true; }",
 "if (TEE_CHUTE && G.lie === 'tee' && (yield* teeChuteG())) { placeBall(); updateHUD(); tracerDirty = true; }\n"
 "  if (HAZ_AIM && G.lie === 'tee' && (yield* hazAimG())) { placeBall(); updateHUD(); tracerDirty = true; } /* HAZ_AIM (v0.36): the aim weighs the golfer's miss spread against the penalty areas near it */")
f = R / 'src/index.html'; s = f.read_text(); s2 = re.sub(r"BUILD = 'v[0-9.]+'", "BUILD = 'v0.36'", s, count=1)
if s2 != s: f.write_text(s2)
