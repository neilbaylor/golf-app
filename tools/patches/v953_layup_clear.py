"""v953 (Neil 13 Dec, Peach 13): a lay-up whose line clips a tree (red tracer) and the
fit's give-back can't clear it: the caddie looks for the nearest clear lay-up instead
(this hole's own fairway, angles nearest the line first, a club's reach down to 55%),
fitted like any spot and kept only when clear() passes (marker, tracer, the finish in the
wind, the near misses). LAYUP_CLEAR = null: as v952."""
import pathlib, re
R = pathlib.Path(__file__).resolve().parents[2]
P = R / 'src/js/gm-caddie.js'

def edit(f, a, b):
    s = f.read_text()
    if b in s: return
    assert s.count(a) == 1, (f.name, a[:80], s.count(a))
    f.write_text(s.replace(a, b))

edit(P, "function* treeSafeG(d0, D0, atPin) {",
 "const LAYUP_CLEAR = { min: .55, stepR: .05, stepA: 1.5, maxA: 36 }; /* v953 (Neil 13 Dec, Peach 13's second from the right side): a lay-up still red after the give-back: the nearest clear lay-up (see treeSafeG). null = as v952 */\n"
 "function* treeSafeG(d0, D0, atPin) {")

edit(P, "      const cu = PIN.u + (GREEN.c[0] - PIN.u) * t, cv = PIN.v + (GREEN.c[1] - PIN.v) * t, du = cu - b.u, dv = cv - b.v, L = Math.hypot(du, dv) || 1; G.dir = { u: du / L, v: dv / L }; G.D = clamp(L, dmin(), dmax()); yield* caddieFitG(false); if (yield* clear()) return; }\n",
 "      const cu = PIN.u + (GREEN.c[0] - PIN.u) * t, cv = PIN.v + (GREEN.c[1] - PIN.v) * t, du = cu - b.u, dv = cv - b.v, L = Math.hypot(du, dv) || 1; G.dir = { u: du / L, v: dv / L }; G.D = clamp(L, dmin(), dmax()); yield* caddieFitG(false); if (yield* clear()) return; }\n"
 "    if (LAYUP_CLEAR && red0 && !atPin && G.lie !== 'tee' && ['full', 'power'].includes(G.mode)) { /* LAYUP_CLEAR: arcs from a club's reach down, each tried from the line outward; the first clear tracer on this hole's fairway is fitted and kept if clear() passes */\n"
 "      const LC = LAYUP_CLEAR, F = dmax(), a0 = Math.atan2(T0.u - b.u, T0.v - b.v), own = (u, v) => AUGD && AUGD.own ? AUGD.own.some(q => inPB(u, v, q)) : lieAt(u, v) === 'fairway'; let n = 0;\n"
 "      for (let R = Math.min(F, D0); R >= F * LC.min; R -= F * LC.stepR) for (let k = 0; k <= LC.maxA / LC.stepA; k++) for (const sg of k ? [-1, 1] : [1]) { const a = a0 + sg * k * LC.stepA * Math.PI / 180, u = b.u + Math.sin(a) * R, v = b.v + Math.cos(a) * R; if (!own(u, v) || underCrown(u, v)) continue;\n"
 "        G.dir = { u: Math.sin(a), v: Math.cos(a) }; G.D = clamp(R, dmin(), F); if (++n % 3 === 0) yield; yield* psG(); yield* ptG(); if (planShot().tree) continue; yield* caddieFitG(false); if (yield* clear()) { G.layClr = { R: Math.round(R), deg: +(sg * k * LC.stepA).toFixed(1), n }; return; } } }\n")
s = P.read_text()
s = __import__('pathlib').Path(R/'src/index.html'); t = s.read_text(); s.write_text(re.sub(r"BUILD = 'v95[0-2]'", "BUILD = 'v953'", t))
