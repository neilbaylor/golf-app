# v1.45: MP_AUTH + MP_CARD_SELF (Neil 18 Dec, after a round with a friend: "Multiple times a putt either went in on his screen and not mine, or the other way around.
# Whoever was actually hitting, what they saw is what actually happened in the game. We need to fix that one." and "In multiplayer only show the post shot popover
# to the person that hit the shot. Also don't show it after a putt or chip on the green, just like regular game play.")
#
# MP_AUTH: a watcher no longer trusts its own re-simulation of someone else's shot. The room always scored the shooter's result (their 'next', or the shot's res
# when their phone went quiet), but every other phone re-ran the shot from its inputs (seed, aim, power, tempo ...) and showed whatever its own simulation
# gave, so a putt that lipped out on one phone could drop on another. The shooter now sends the ball's own path with the shot: the air and the roll as
# keyframes (every dropped sample stays within a few mm of the line between its neighbours at its own time, so the pace is kept; ints in ms and 1/1000 yd,
# as deltas; the last point exact), the ground events (bounces, lips, the cup), and the result (end, lie, holed, landing, carry, roll, apex, the tree it hit).
# The watcher still runs the strike as before (the swing, the sounds, the stamps, the camera set-up), then its ball path and result are replaced by the shooter's
# before the first frame, and the pin cam is armed again on it. So the replay ends exactly where the shooter's ball ended, and the card, the hole-out, the log,
# the turn order and the scores all come from the same result. A shot from an older phone (no path) replays as before. false = as v1.44
#
# MP_CARD_SELF: the post-shot card shows only on the phone that hit the shot (or played it for an away golfer), and like single player never after a putt or a
# short-game shot (chip / pitch / flop / bunker) that finishes on the green, holed or not; a holed one shows its score word as a stamp instead (word).
# Watchers get no card for someone else's shot; where one used to hold the room's next step (2.75 s, or 2.6 s holed), the next turn / the hole's card waits
# hold (holed: holed) ms after the ball stops, with the camera on the ball. null = as v1.44
import re
def edit(p, a, b):
    s = open(p).read()
    if b in s: return
    assert s.count(a) == 1, (p, a[:60])
    open(p, 'w').write(s.replace(a, b))
M = 'src/js/gm-mp.js'
SH = 'src/js/gm-shot.js'
H = 'src/index.html'

# ---- gm-shot: a card finishShot makes but doesn't show
edit(SH, "let PLAN_TREE = null, REPLAY_FL = null;",
     "let PLAN_TREE = null, REPLAY_FL = null, RES_QUIET = false; /* RES_QUIET (v1.45 MP_CARD_SELF): set by multiplayer around finishShot: the card is made as always but not shown (finishShot sets it to 2 when it held one back) */")
edit(SH, "if (!tdip && !tHole) { $('#result').hidden = false; resFit();",
     "if (RES_QUIET && !tdip && !tHole) RES_QUIET = 2; else if (!tdip && !tHole) { $('#result').hidden = false; resFit();")

# ---- gm-mp: the flags
edit(M, "const MP_PIN_SEED = true;",
     "const MP_AUTH = { gTol: .003, aTol: .02, max: 90 }; /* v1.45 (Neil 18 Dec: \"a putt either went in on his screen and not mine, or the other way around ... Whoever was actually hitting, what they saw is what actually happened\"): the shooter's phone is the ball's truth. The shot carries its path (air and roll as keyframes, kept within gTol yd on the ground and aTol in the air, at most max a part; the last point exact) and its result; a watcher's replay plays that path and ends on that result, never its own re-simulation's. The room already scored the shooter's. null = as v1.44 (each phone re-simulated the shot from its inputs) */\n"
     "const MP_CARD_SELF = { hold: 1200, holed: 1800, word: true }; /* v1.45 (Neil 18 Dec: \"In multiplayer only show the post shot popover to the person that hit the shot. Also don't show it after a putt or chip on the green, just like regular game play\"): the result card only on the phone that hit, and never after a putt or a chip / pitch / flop / bunker shot that finishes on the green (word: a holed one stamps its score word, BIRDIE! ...). Where a watcher's card used to hold the room's next step, it waits hold ms (holed: holed) with the camera on the ball. null = as v1.44 */\n"
     "const MP_PIN_SEED = true;")

# ---- gm-mp: path keyframes
edit(M, "const unpackPts = A =>",
     "const kfKeep = (P, tol, keepT) => { const n = P.length, mk = new Uint8Array(n); mk[0] = mk[n - 1] = 1; if (keepT != null) for (let i = 0; i < n; i++) if (P[i].t >= keepT) mk[i] = 1; /* MP_AUTH: which samples stay: each dropped one is within tol yd of the line between the kept ones round it, at its own time (so the pace is kept too); the cup's own fall (from keepT) all stays */\n"
     "    const st = []; for (let a = 0, i = 1; i < n; i++) if (mk[i]) { st.push(a, i); a = i; }\n"
     "    while (st.length) { const b = st.pop(), a = st.pop(); if (b - a < 2) continue; const A = P[a], B = P[b], dt = B.t - A.t; let w = -1, wd = tol; for (let i = a + 1; i < b; i++) { const p = P[i], k = dt > 1e-9 ? (p.t - A.t) / dt : (i - a) / (b - a), d = Math.hypot(p.x - A.x - (B.x - A.x) * k, p.y - A.y - (B.y - A.y) * k, p.z - A.z - (B.z - A.z) * k); if (d > wd) { wd = d; w = i; } } if (w >= 0) { mk[w] = 1; st.push(a, w, w, b); } }\n"
     "    const o = []; for (let i = 0; i < n; i++) if (mk[i]) o.push(i); return o; };\n"
     "  const kfPack = (P, tol, keepT) => { const n = P ? P.length : 0; if (!n) return null; let K = null; for (let k = 0; k < 8; k++) { K = kfKeep(P, tol, keepT); if (K.length <= MP_AUTH.max) break; tol *= 2; } /* MP_AUTH: the kept samples as ints (ms, 1/1000 yd), each the step from the last; the last sample exact */\n"
     "    const q = []; let pt = 0, px = 0, py = 0, pz = 0; for (let j = 0; j < K.length - 1; j++) { const p = P[K[j]], t = Math.round(p.t * 1000), x = Math.round(p.x * 1000), y = Math.round(p.y * 1000), z = Math.round(p.z * 1000); q.push(t - pt, x - px, y - py, z - pz); pt = t; px = x; py = y; pz = z; }\n"
     "    const L = P[n - 1]; return { q, z: [L.t, L.x, L.y, L.z] }; };\n"
     "  const kfUnpack = o => { const P = [], q = o.q || []; let t = 0, x = 0, y = 0, z = 0; for (let i = 0; i + 3 < q.length; i += 4) { t += q[i]; x += q[i + 1]; y += q[i + 2]; z += q[i + 3]; P.push({ t: t / 1000, x: x / 1000, y: y / 1000, z: z / 1000 }); } const L = o.z; if (P.length && P[P.length - 1].t > L[0]) P[P.length - 1].t = L[0]; P.push({ t: L[0], x: L[1], y: L[2], z: L[3] }); return P; };\n"
     "  const pathPack = R => { const g = R.gnd, ev = g.events || [], hT = (ev.find(e => e.type === 'holed') || {}).t; /* MP_AUTH: the shooter's ball: its path and its result */\n"
     "    const o = { e: [R.end.u, R.end.v], el: R.endLie, h: R.holed ? 1 : 0, ll: R.lieLand, r: R.roll, g: kfPack(g.pts, MP_AUTH.gTol, hT), gl: g.lie, gh: g.holed ? 1 : 0, ev: ev.map(e => e.lie ? [+e.t.toFixed(5), e.type, e.lie] : [+e.t.toFixed(5), e.type]) };\n"
     "    if (!R.putt && R.air) { const ti = PLAN_TREE ? TREES.indexOf(PLAN_TREE) : -1; Object.assign(o, { a: kfPack(R.air, MP_AUTH.aTol), la: [R.land.u, R.land.v], c: R.carry, ap: R.apex, ht: R.hitT, st: R.sinkT, rd: R.rd ? [R.rd.u, R.rd.v] : null, ...(ti >= 0 ? { ti } : {}) }); }\n"
     "    return o; };\n"
     "  const pathUse = (R, o) => { if (!o || !o.g || !o.e) return; const gp = kfUnpack(o.g); /* MP_AUTH: this phone's re-simulated ball path and result give way to the shooter's (before the first frame plays it) */\n"
     "    R.gnd = { pts: gp, events: (o.ev || []).map(e => e[2] ? { t: e[0], type: e[1], lie: e[2] } : { t: e[0], type: e[1] }), lie: o.gl, holed: !!o.gh }; R.end = { u: o.e[0], v: o.e[1] }; R.endLie = o.el; R.holed = !!o.h; R.lieLand = o.ll; if (Number.isFinite(o.r)) R.roll = o.r;\n"
     "    if (!R.putt && o.a) { const air = kfUnpack(o.a), Ta = air[air.length - 1].t; R.air = air; R.P = t => { const a = sampleAt(air, t * Ta); return { u: a.x, v: -a.z, y: a.y + BALL_R }; }; R.dur = Ta / 1.6 + .1; R.land = { u: o.la[0], v: o.la[1] }; R.carry = o.c; R.apex = o.ap; R.hitT = o.ht; R.sinkT = o.st; if (o.rd) R.rd = { u: o.rd[0], v: o.rd[1] }; PLAN_TREE = o.ti != null ? TREES[o.ti] || null : R.lieLand === 'trees' ? PLAN_TREE : null; R.landSide = undefined; R.nearGreen = undefined; R.lcam = undefined;\n"
     "      if (PIN_CAM) PC.arm(R, G.mode === 'full' || G.mode === 'power' || G.mode === 'punch'); } };\n"
     "  const unpackPts = A =>")
edit(M, "d.chk = { u: R.end.u, v: R.end.v, lu: R.land.u, lv: R.land.v }; if (R.fl) d.fl = R.fl;",
     "d.chk = { u: R.end.u, v: R.end.v, lu: R.land.u, lv: R.land.v }; if (R.fl) d.fl = R.fl; if (MP_AUTH) try { d.path = pathPack(R); } catch (e) { console.error(e); } /* MP_AUTH: the ball's path and result, as played here */")
edit(M, "const as = S.shootAs || (S.mine ? S.you : null); if (!as) return;",
     "const as = S.shootAs || (S.mine ? S.you : null); if (!as) return; if (MP_AUTH && S.strN != null && S.strN === S.curN && performance.now() - S.launchAt < 20000) { log('second strike on turn', S.curN, 'dropped'); return; } /* MP_AUTH: one shot a turn: the room takes only the first, so a second strike here (a repeated swing event, an AUTO HIT racing a swing) would play a ball nobody else sees (after 20 s the room may truly be offering the turn again: a lost shot) */")
edit(M, "if (MP_SHOT_CATCH) S.shotSeen = Math.max(S.shotSeen || 0, S.curN);\n    sendR({ t: 'shot'",
     "if (MP_SHOT_CATCH) S.shotSeen = Math.max(S.shotSeen || 0, S.curN); S.strN = S.curN; /* (MP_AUTH: struck this turn) */\n    sendR({ t: 'shot'")
edit(M, "S.inRound = true; S.loaded = false; S.hole = 0; S.turnN = -1;", "S.inRound = true; S.loaded = false; S.hole = 0; S.turnN = -1; S.strN = null; /* (MP_AUTH) */")
edit(M, "S.stats.replays++;",
     "S.stats.replays++; if (MP_AUTH && d.path && G.shot) { const R = G.shot, e = Math.hypot(R.end.u - d.path.e[0], R.end.v - d.path.e[1]), hm = !!R.holed !== !!d.path.h; if (e > 1e-6 || hm) { S.stats.simOff = (S.stats.simOff || 0) + 1; if (hm) S.stats.simHoled = (S.stats.simHoled || 0) + 1; log('replay sim off', e.toFixed(4), hm ? 'holed ' + !!R.holed + ' vs ' + !!d.path.h : ''); } try { seeded((d.seed + 1) >>> 0, () => pathUse(R, d.path)); } catch (er) { console.error(er); } } /* MP_AUTH: what this phone's own simulation would have shown (logged), then the shooter's path and result in its place */")
# ---- gm-mp: the card only for the hitter, not after a putt or a green chip
edit(M, "_finish(); S.resAt = performance.now(); S.replaying = null;",
     "const Sh = G.shot, quiet = !!MP_CARD_SELF && !!Sh && (!mine || (Sh.endLie !== 'water' && Sh.endLie !== 'ob' && Sh.lieLand !== 'water' && (!!Sh.putt || (['chip', 'pitch', 'flop', 'sand'].includes(G.prev && G.prev.mode) && (!!Sh.holed || Sh.endLie === 'green'))))); /* (in the water: the hitter's card stays, it has the drop) */ /* MP_CARD_SELF: no card for someone else's shot, or after my putt / my chip that finishes on the green */\n"
     "    RES_QUIET = quiet; let held = false; try { _finish(); } finally { held = RES_QUIET === 2 && G.view === 'result'; RES_QUIET = false; } S.resAt = performance.now(); S.replaying = null; /* (held: a card that would have stayed up was kept down) */")
edit(M, "else if (holed) { keep([]); clearTimeout(G.resTO); if (MP_EARLY_NEXT) nextOut(true, null, K.HOLE_CARD_HOLD); else setTimeout(() => nextOut(true), K.HOLE_CARD_HOLD); }",
     "else if (holed) { keep([]); clearTimeout(G.resTO); const hh = held ? MP_CARD_SELF.holed : K.HOLE_CARD_HOLD; if (held && MP_CARD_SELF.word) { const w = $('#resWord').textContent; if (w) showStamp(w, ''); } if (MP_EARLY_NEXT) nextOut(true, null, hh); else setTimeout(() => nextOut(true), hh); } /* (MP_CARD_SELF: no card: its score word as a stamp, and the room waits the shorter hold) */")
edit(M, "if (MP_EARLY_NEXT) { S.resN = rn; S.resHold",
     "S.qHold = held ? S.resAt + (holed ? MP_CARD_SELF.holed : MP_CARD_SELF.hold) : 0; /* MP_CARD_SELF: the card that isn't shown still holds the next step a moment */\n    if (MP_EARLY_NEXT) { S.resN = rn; S.resHold")
edit(M, "if (e.k === 'turn') { if (busy(K.CARD_HOLD) || S.pend || (MP_EARLY_NEXT && !$('#result').hidden && performance.now() < (S.resHold || 0))) return;",
     "if (e.k === 'turn') { if (busy(K.CARD_HOLD) || S.pend || (MP_EARLY_NEXT && !$('#result').hidden && performance.now() < (S.resHold || 0)) || performance.now() < (S.qHold || 0)) return; /* (MP_CARD_SELF: qHold) */")
edit(M, "if (e.k === 'card') { if (busy(K.HOLE_CARD_HOLD) || S.pend) return;",
     "if (e.k === 'card') { if (busy(K.HOLE_CARD_HOLD) || S.pend || performance.now() < (S.qHold || 0)) return;")

s = open(H).read(); s2 = re.sub(r"BUILD = 'v[0-9.]+'", "BUILD = 'v1.45'", s, count=1)
if s2 != s: open(H, 'w').write(s2)
