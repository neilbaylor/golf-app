#!/usr/bin/env python3
"""v2.02 Clover Links a bit harder (course id countydown only; every hole it has, all 18: nothing here is in the hole data).
Neil 21 Dec, "Just a bit. Don't make them crazy.", three switches, each on its own (gm-flags):

CD_POTS  the pot bunkers gather and bite. gather: within w yd of a pot's edge the roll (PHYS.groundG) feels an extra slope toward the sand,
         strongest at the edge (green surface left alone). face: from a pot, a line whose launch can't clear the bank in front (its real height
         and distance from the ground) comes out steep and short; planShot shows it (the aim line and bullseye end where it will land; the caddie's look-aheads and launch() use the same plan), and
         potOutG lets the caddie turn sideways or take more loft when that leaves a clearly better next shot.
CD_FIRM  fairways, fringes and greens slightly firmer: a little more bounce, less bite, a little more fairway run. Putting speed unchanged.
CD_BLOW  wind a few mph up (average about 13.5, was about 11) with bigger gusts; the direction rule (CD_WIND's south-west) and the random draws unchanged.

Each null = as v2.01. Other courses untouched. Idempotent."""
import os, re
R = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))); P = lambda *a: os.path.join(R, *a)
def edit(p, a, b, n=1):
    s = open(p, encoding='utf-8').read()
    if b in s: return
    assert s.count(a) == n, (p, s.count(a), a[:70]); open(p, 'w', encoding='utf-8').write(s.replace(a, b))
FL, CO, CA, SH, IDX = P('src', 'js', 'gm-flags.js'), P('src', 'js', 'gm-course.js'), P('src', 'js', 'gm-caddie.js'), P('src', 'js', 'gm-shot.js'), P('src', 'index.html')

FLAGS = """const CD_POTS = { gather: .3, w: 5, face: 1.3, m: .3, pop: .62, max: 68, gain: 6 }; /* v2.02 (Neil 21 Dec, Clover Links 'just a bit' harder): its pot bunkers. gather: the extra slope toward the sand a rolling ball feels at a pot's edge, fading to none w yd out. face: the share of the bank's real height (+ m yd) a shot from the sand has to clear at the edge in front; one that can't comes out just over it, steep (at most max deg) and at pop x its speed: short. gain: yds (with the next lie counted) a turned or higher shot must save before the caddie takes it. null = as v2.01 */
const CD_FIRM = { k: 1, fairway: { e: .34, fric: .18, bite: .5, decel: 2.35 }, fringe: { e: .3, fric: .175, bite: .55, decel: 1.32 }, green: { e: .29, fric: .145, bite: .69 } }; /* v2.02: Clover Links' turf a bit firmer (PHYS.LIE's numbers for these lies; k: how much of the change). Putting speed (the green's decel) unchanged. null = as v2.01 */
const CD_BLOW = { mph: r => Math.round(8.5 + 13 * Math.pow(r, 1.6)), walk: { step: 3, lo: 6, hi: 21, pull: .25, mid: 13.5, gust: 5 } }; /* v2.02: Clover Links' wind a few mph up (average ~13.5, was ~11; gusts up to 5, was 4; Neil 22 Dec 07:56 'Just slightly less wind' than the 14.5 he was shown); from where, and the same random draws, as CD_WIND. null = as v2.01 */
"""
s = open(FL, encoding='utf-8').read()
if 'const CD_POTS =' not in s: open(FL, 'w', encoding='utf-8').write(s.rstrip('\n') + '\n' + FLAGS)

# wind
edit(CA, "walk: { step: 3, lo: 4, hi: 20, pull: .25, mid: 11, gust: 4 } }; /* v1.64", "walk: { step: 3, lo: 4, hi: 20, pull: .25, mid: 11, gust: 4 }, ...CD_BLOW /* (v2.02) */ }; /* v1.64")
# firmer turf + the pots' pull, in the ground physics
edit(CO, " || LIE[lie] || LIE.rough, gu0 = x / YD,", " || (CD_FIRM && CD_FIRM.k && CID === 'countydown' && cdFirm(lie)) || LIE[lie] || LIE.rough, gu0 = x / YD,")
edit(CO, "      if (SS && sx * vx + sz * vz > 0) { sx *= SAND_DOWNHILL; sz *= SAND_DOWNHILL; }",
     "      if (CD_POTS && CD_POTS.gather && CID === 'countydown' && lie !== 'green' && lie !== 'sand') { const q = potPull(gu0, gv0); if (q) { sx += GR * q.x; sz += GR * q.z; } } /* v2.02 CD_POTS: a pot gathers what rolls by */\n"
     "      if (SS && sx * vx + sz * vz > 0) { sx *= SAND_DOWNHILL; sz *= SAND_DOWNHILL; }")
edit(CO, "  // ground: bounces + roll. lieAt(u,v) and grad(u,v) work in yards (u = x, v = -z)\n",
     "  const _firm = {}; function cdFirm(lie) { const F = CD_FIRM[lie], B = LIE[lie]; if (!F || !B) return null; const c = _firm[lie]; if (c && c.k === CD_FIRM.k) return c.L; const L = { ...B }; for (const q in F) L[q] = B[q] + (F[q] - B[q]) * CD_FIRM.k; _firm[lie] = { k: CD_FIRM.k, L }; return L; } /* v2.02 CD_FIRM: the lie's numbers on Clover Links */\n"
     "  // ground: bounces + roll. lieAt(u,v) and grad(u,v) work in yards (u = x, v = -z)\n")
edit(CO, "function lieSlope(u, v, d) {",
     "function potPull(u, v) { /* v2.02 CD_POTS: the extra downhill (world x, z; unitless slope) toward the pots within CD_POTS.w yd, or null */\n"
     "  const W = CD_POTS.w; let x = 0, z = 0, any = false; for (const b of BUNKERS) { const c = b.c, R = b._pr || (b._pr = b.sm ? Math.max(...b.sm.map(p => Math.hypot(p[0] - c[0], p[1] - c[1]))) : Math.max(b.rx, b.ry) * 1.3), du = c[0] - u, dv = c[1] - v; if (Math.abs(du) > R + W || Math.abs(dv) > R + W) continue;\n"
     "    const g = outlineGap(u, v, b); if (!(g > 0) || g >= W) continue; const l = Math.hypot(du, dv) || 1, k = CD_POTS.gather * (1 - g / W); x += du / l * k; z -= dv / l * k; any = true; }\n"
     "  return any ? { x, z } : null; }\n"
     "function potFace(d, launch) { /* v2.02 CD_POTS: from the sand along d, launched at launch deg: null when it clears the bank in front, else { launch, k }: how it comes out (steep, at k x the speed) */\n"
     "  if (!CD_POTS || !CD_POTS.face || CID !== 'countydown' || G.lie !== 'sand' || !G.ball) return null; const b = G.ball, h0 = groundHeight(b.u, b.v); let s = 0, up = 0; for (let t = .25; t <= 6; t += .25) if (lieAt(b.u + d.u * t, b.v + d.v * t) !== 'sand') { s = t; break; } if (!s) return null;\n"
     "  for (let t = s; t <= s + .75; t += .25) up = Math.max(up, groundHeight(b.u + d.u * t, b.v + d.v * t) - h0); const need = Math.atan2(up * CD_POTS.face + CD_POTS.m, s) * 57.2958; if (up < .15 || launch >= need) return null;\n"
     "  return { launch: Math.max(launch, Math.min(CD_POTS.max, need + 4)), k: CD_POTS.pop, s, up }; }\n"
     "function lieSlope(u, v, d) {")
# the plan (both ways it is worked out): after the lie's slope and the fit to the target
A1 = "  const launchL = Math.max(3, launch + lie.up * .85), tiltL"
B1 = "  let launchL = Math.max(3, launch + lie.up * .85); const tiltL"
s = open(SH, encoding='utf-8').read()
if 'v2.02 CD_POTS' not in s:
    assert s.count(A1) == 2; s = s.replace(A1, B1)
    A2 = "  if (F3.lazy) { /* CADDIE_FAST3: the rest (the tracer's lift"; assert s.count(A2) == 2
    s = s.replace(A2, "  let faceAt = null; { const pf = CD_POTS && G.lie === 'sand' ? potFace(G.dir, launchL) : null; if (pf) { launchL = pf.launch; sm *= pf.k; f = PHYS.fly(fo = { p, yaw: yaw + yawc2, launch: launchL, spin: spin * spinMul, tilt: tiltL, speed: speed * sm }, gP, 1 / 120); const q = f.pts[f.pts.length - 1]; faceAt = { u: q.x, v: -q.z }; } } /* v2.02 CD_POTS: under the face it only just gets over; faceAt: where it then lands (the line and the bullseye show that) */\n" + A2)
    for x, y, n in ((" speedMul: sm, gP }); pc.lz = {", " speedMul: sm, gP, face: faceAt }); pc.lz = {", 2), (" speedMul: sm, gP, bendRef, tree: null };", " speedMul: sm, gP, bendRef, tree: null, face: faceAt };", 2),
                    ("    const tg0 = targetUV(), E = plan.bendRef", "    const tg0 = plan.face || targetUV(), E = plan.bendRef", 1), ("  MINI.draw(plan);\n  const tg = targetUV(); rings", "  MINI.draw(plan);\n  const tg = plan.face || targetUV(); /* v2.02 CD_POTS */ rings", 1),
                    ("    const tg = targetUV(), m = trPts[TR.segs >> 1]", "    const tg = plan.face || targetUV(), m = trPts[TR.segs >> 1]", 1)):
        assert s.count(x) == n, (s.count(x), x); s = s.replace(x, y)
    open(SH, 'w', encoding='utf-8').write(s)
# the caddie: turned or higher when that leaves a clearly better next shot
edit(CA, "  if (CADDIE_FLOP) yield* caddieFlopG();", "  if (CD_POTS && CD_POTS.face && G.lie === 'sand' && (yield* potOutG())) { placeBall(); updateHUD(); tracerDirty = true; } /* v2.02 CD_POTS */\n  if (CADDIE_FLOP) yield* caddieFlopG();")
edit(CA, "const CADDIE_FAT = {",
     "function* potOutG() { /* v2.02 CD_POTS: -> true when it changed the plan: under a pot's face, sideways, back or with more loft when that leaves a clearly better next shot */\n"
     "  G.potT = null; if (CID !== 'countydown' || !G.ball || G.modeManual) return false; const b = G.ball, pl0 = planShot(); if (!potFace(G.dir, shotSpec(club(), G.mode, G.height, .8, G.D, G.Feff).launch + pl0.lie.up * .85)) return false;\n"
     "  const PEN = { fairway: 0, green: -8, fringe: -4, rough: 10, pine: 18, deep: 20, fescue: 30, sand: 32, trees: 40, water: 90, ob: 90 }, BADS = { fescue: 1, sand: 1, deep: 1, water: 2, ob: 2 }, val = E => { const du = E.u - b.u, dv = E.v - b.v, l = Math.hypot(du, dv) || 1; let s = Math.hypot(E.u - PIN.u, E.v - PIN.v) + (PEN[E.lie] ?? 15) + (E.tree ? 40 : 0); if (l > 45) for (const k of [-10, 10]) s += 9 * (BADS[lieAt(E.u + dv / l * k, E.v - du / l * k)] || 0); return s; }, /* (a long one: what is 10 yds to either side counts too) */ s0 = ofSnap(), a0 = Math.atan2(PIN.u - b.u, PIN.v - b.v), pd = pinDist();\n"
     "  const e0 = yield* caddieEndG(); yield; const v0 = val(e0); let best = null; const opts = [[G.mode, G.club]]; for (const c of pd <= 45 ? [10, 11, 12] : [8, 9, 10, 11, 12]) for (const m of pd <= 45 ? ['sand', 'pitch'] : ['full']) if (modeAllowed(m, c) && !(m === G.mode && c === G.club)) opts.push([m, c]);\n"
     "  for (const o of [0, 20, -20, 40, -40, 60, -60, 90, -90, 130, -130, 180]) for (const [m, c] of opts) { const a = a0 + o * Math.PI / 180; G.mode = m; G.club = c; applyModeTempo(); G.Feff = meterTop(c, m); G.dir = { u: Math.sin(a), v: Math.cos(a) }; G.D = clamp(Math.abs(o) > 50 ? dmax() : Math.min(pd, dmax()), dmin(), dmax());\n"
     "    if (potFace(G.dir, shotSpec(club(), G.mode, G.height, .8, G.D, G.Feff).launch + lieSlope(b.u, b.v, G.dir).up * .85)) continue; yield* psG(); yield* ptG(); const e = yield* caddieEndG(); yield; const v = val(e); if (!best || v < best.v) best = { v, m, c, D: G.D, dir: G.dir, Feff: G.Feff, o }; }\n"
     "  if (best && best.v < v0 - CD_POTS.gain) { G.mode = best.m; G.club = best.c; applyModeTempo(); G.Feff = best.Feff; G.dir = best.dir; G.D = best.D; yield* psG(); yield* ptG(); G.potT = { o: best.o, was: +v0.toFixed(1), now: +best.v.toFixed(1) }; return true; }\n"
     "  ofPut(s0); yield* psG(); yield* ptG(); G.potT = { kept: true }; return false; }\n"
     "const CADDIE_FAT = {")
s = open(IDX, encoding='utf-8').read(); s2 = re.sub(r"BUILD = 'v[0-9.]+'", "BUILD = 'v2.02'", s, count=1)
if s2 != s: open(IDX, 'w', encoding='utf-8').write(s2)
print('v2.02 CD_POTS + CD_FIRM + CD_BLOW applied')
