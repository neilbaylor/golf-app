#!/usr/bin/env python3
r"""v4.00 PUNCH_ROLL (Neil 30 Dec 07:57 "punches - can caddie take roll in to account?", 08:23 "Yes"): the caddie's punches at the pin were fitted to LAND on it (CADDIE_CARRY), then ran ~30 yds: about 25 past.
When its final pick is a punch aimed within near yds of the pin, it looks at the same line landed shorter (this club, and the next one or two more lofted punches once this one's meter runs out), each played out in the shown wind over the real ground at the top, middle and bottom of the lie's range,
then turns once for the break; the best is kept only if it's predicted min yds better on average, the line stays clear at all of them (and a little either side, if it was) and none is wet. The club, line or yardage you pick yourself is never touched. How a punch rolls is unchanged.
PUNCH_ROLL = null: as v3.99. Idempotent."""
import os, re
H = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..')
P = os.path.join(H, 'src/js/gm-caddie.js'); s = open(P, encoding='utf-8').read()
def rep(a, b, n=1):
    global s; assert s.count(a) == n, (s.count(a), a[:100]); s = s.replace(a, b)
if 'PUNCH_ROLL' not in s:
    rep("function* treeFitG(far) {", """const PUNCH_ROLL = { near: 25, pd: 45, min: 6, wet: 7, K: [.92, .84, .76, .68, .6, .52], turn: 5 }; /* v4.00 PUNCH_ROLL (Neil 30 Dec): a caddie punch at the pin lands short and runs up to it. near: aimed within this many yds of the pin; K: landings looked at, as parts of the first; min: yds better to be taken (checked again over five strikes, not three); wet: never with a hazard this close to a finish; turn: degrees at most for the break. null = as v3.99 */
function* punchRollG() { /* -> true when it changed the plan; G.prT says what it did (tests) */
  const R = PUNCH_ROLL; G.prT = null; if (!R || !G.ball || !HOLE || G.modeManual || G.mode !== 'punch' || G.lie === 'green') return false;
  const b = G.ball, pd = pinDist(), t0 = targetUV(); if (pd < R.pd || Math.hypot(t0.u - PIN.u, t0.v - PIN.v) > R.near) return false;
  const c0 = G.club, D0 = G.D, d0 = { ...G.dir }, F0 = G.Feff, a0 = Math.atan2(d0.u, d0.v), wv = caddieWv(), L = LIES[G.lie] || {}, rr = L.r ? L.r / L.f : 0, V = rr ? [1, 1 - rr / 2, 1 - rr] : [1, .97];
  const put = (c, a, D) => { G.club = c; applyModeTempo(); G.Feff = meterTop(c, 'punch'); G.dir = { u: Math.sin(a), v: Math.cos(a) }; G.D = D; };
  const wetBy = (u, v) => [0, 1, 2, 3, 4, 5, 6, 7].some(k => { const l = lieAt(u + Math.sin(k * .7854) * R.wet, v + Math.cos(k * .7854) * R.wet); return l === 'water' || l === 'ob'; });
  const look = function* (c, a, D, V) { put(c, a, D); let s = 0, wet = 0, tree = 0, m = null; for (const k of V) { G.D = Math.max(D * k, dmin() * .7); yield* psG(); const E = F3.slice ? yield* windEndG(wv) : windEnd(wv); yield; if (!E || E.tree || E.u == null) { tree++; s += 60; continue; } const l = E.wet ? 'water' : lieAt(E.u, E.v); if (l === 'water' || l === 'ob') { wet++; s += 60; } else if (wetBy(E.u, E.v)) wet++; s += Math.hypot(PIN.u - E.u, PIN.v - E.v) + (TF.PEN[l] ?? 10) + (underCrown(E.u, E.v) ? 30 : 0); if (k === V[V.length > 2 ? 1 : 0]) m = E; } put(c, a, D); return { c, a, D, s: s / V.length, wet, tree, m }; };
  let best = null, lat0 = false; const ok = q => !q.wet && !q.tree;
  try { const q0 = yield* look(c0, a0, D0, V); lat0 = !(yield* latHitG(TF.LAT)); const T = []; for (const k of R.K) { const D = D0 * k; for (const c of [c0, c0 + 1, c0 + 2]) { if (c > c0 && !modeAllowed('punch', c)) break; put(c, a0, D); if (D < dmin() - .01) continue; if (D > dmax() + .01) continue; T.push([c, D]); break; } }
    let n = 0; for (const [c, D] of T) { const q = yield* look(c, a0, D, V); if (ok(q) && (!best || q.s < best.s)) { best = q; n = 0; } else if (best && ++n >= 2) break; } /* (two worse running: past the best) */
    if (best) for (const f of [1.04, .96]) { put(best.c, a0, best.D); const D = best.D * f; if (D < dmin() || D > dmax() || D >= D0) continue; const q = yield* look(best.c, a0, D, V); if (ok(q) && q.s < best.s) { best = q; break; } }
    if (best && best.m) { const r = best.m, side = Math.atan2(PIN.u - b.u, PIN.v - b.v) - Math.atan2(r.u - b.u, r.v - b.v), da = clamp(side, -R.turn * Math.PI / 180, R.turn * Math.PI / 180); if (Math.abs(da) > .01) { const q = yield* look(best.c, a0 + da, best.D, V); if (ok(q) && q.s < best.s - 1) best = q; } } /* the break */
    if (best && best.s < q0.s - R.min) { const V5 = rr ? [1, 1 - rr * .25, 1 - rr * .5, 1 - rr * .75, 1 - rr] : [1.02, 1, .98, .96, .94], x0 = yield* look(c0, a0, D0, V5), x1 = yield* look(best.c, best.a, best.D, V5); if (!ok(x1) || x1.s > x0.s - R.min) best = null; else { best.s = x1.s; q0.s = x0.s; } } /* (over the whole spread) */
    if (best && best.s < q0.s - R.min) { put(best.c, best.a, best.D); yield* psG(); if (!planShot().tree && !(lat0 && (yield* latHitG(TF.LAT))) && !(yield* caddieWetG())) { G.prT = { ok: 1, s0: +q0.s.toFixed(1), s: +best.s.toFixed(1), D0: Math.round(D0), D: Math.round(best.D), c0, c: best.c }; tracerDirty = true; return true; } }
    G.prT = { ok: 0, s0: +q0.s.toFixed(1), s: best && +best.s.toFixed(1) };
  } catch (e) { punchRollG.err = String(e.stack || e); }
  G.club = c0; applyModeTempo(); G.Feff = F0; G.dir = d0; G.D = D0; yield* psG(); return false; }
function* treeFitG(far) {""")
    rep("if (CADDIE_FAR && (yield* caddieFarG())) placeBall(); /* CADDIE_FAR */", "if (CADDIE_FAR && (yield* caddieFarG())) placeBall(); /* CADDIE_FAR */ if (PUNCH_ROLL && (yield* punchRollG())) placeBall(); /* PUNCH_ROLL */")
    open(P, 'w', encoding='utf-8').write(s)
P = os.path.join(H, 'src/index.html'); s = open(P, encoding='utf-8').read(); m = re.search(r"BUILD = 'v([0-9.]+)'", s)
if float(m.group(1)) < 4: open(P, 'w', encoding='utf-8').write(s.replace(m.group(0), "BUILD = 'v4.00'"))
