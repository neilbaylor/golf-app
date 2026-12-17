# v1.29 PC_FLOW (Neil 16 Dec on v1.27: "Pin cam still isn't 'smooth', there is a little pause that's odd. Let's have it be
# smooth the whole time"): measured on v1.27, the camera came to rest three times between the ball's last roll and the
# putt view: at the stop itself (the pin cam follows the roll, so it slows to nothing with the ball), 0.6 s later when
# BD's swing round to the putt line ends (still, 0.6 s -> 2.9 s: the rest of the hold and the whole card), then the
# 0.6 s glide eased in from rest and whipped round (peak 94 yd/s, 357 deg/s) to the overhead putt view.
# Now the camera keeps moving from just before the ball stops until the putt view is settled:
# - a slow drift starts lead s before the ball stops (so it is already moving through the stop) and carries on through
#   the card: a critically damped step (it starts from rest, its speed peaks at tau s, then dies away toward its end
#   framing but never stops), laid over the pin cam's own pose. v picks the drift: 'A' a slow push-in (in toward the
#   ball and the hole by push of the way, up rise yd, the aim aim of the way down to them, as if starting down to the
#   putt view), 'B' a slow orbit (round the hole toward the putt line's side, frac of the way, at most max degrees, a
#   side with no tree or rising ground in the way, else less or none; a touch of push and rise too);
# - closing the card starts the glide from the drift's own speed and heading:
#   to the next shot's view over glide s, a quintic Hermite (from the drift's place and speed, with no jolt of
#   acceleration, to the next view at rest), no ease in from rest; the lens and the putt / chip view blend ease with it
#   (the drift doesn't change them). Far apart, the dip as v1.27.
# Not for a holed ball, a gimme (the hole card's glide as before) or the fallback pin cam with no take. null = as v1.28 (the v1.27 hand-off).
import re, pathlib
R = pathlib.Path(__file__).resolve().parents[2]
def edit(p, a, b):
    s = p.read_text()
    if b in s: return
    assert s.count(a) == 1, (p.name, a[:70]); p.write_text(s.replace(a, b))
SH = R / 'src/js/gm-shot.js'; H = R / 'src/index.html'
s = SH.read_text(); m = re.search(r"^const PC_HANDOFF = .*$", s, re.M); assert m
FLAG = "const PC_FLOW = { v: 'A', lead: .5, tau: 1.1, A: { push: .3, rise: 2, aim: .6 }, B: { frac: .6, max: 40, push: .08, rise: .6, aim: .3 }, glide: 1, turn: .6 }; /* PC_FLOW (v1.29, Neil 16 Dec on v1.27: \"Pin cam still isn't 'smooth', there is a little pause that's odd. Let's have it be smooth the whole time\"): from lead s before the ball stops until the putt view settles the camera never stops: a slow drift over the pin cam's pose (a critically damped step: from rest, fastest at tau s, then dying away toward its end framing without stopping), through the card; v: 'A' push-in (push of the way in toward the ball and the hole, up rise yd, the aim aim of the way down to them), 'B' orbit (round the hole toward the putt line's side, frac of the way, at most max degrees, a clear side; push, rise and aim as A's, smaller); closing the card glides on from the drift's own speed over glide s (a quintic Hermite: the drift's place and speed in, no kick, the next view exactly at the end; the turn round in the first turn of it; the lens and the putt / chip view blend on the same smoother ease). Not after a holed ball or a gimme. null = as v1.28 (the v1.27 hand-off) */"
if 'const PC_FLOW = ' not in s:
    SH.write_text(s.replace(m.group(0), m.group(0) + "\n" + FLAG, 1))
# the drift: laid over the pin cam's pose (nvCam) from lead s before the stop, then over its last pose while the card is up
edit(SH, "    camFollow.copy(_nP); lookFollow.copy(P.look); camera.fov = fov;",
 "    if (PC_FLOW && PC_FLOW.v && PC_HANDOFF && !air && !S.holed) { if (!N.fl && (S.phase === 'done' || (T - S.rollT) / 1.25 / Math.max(.05, P.r || 1) < PC_FLOW.lead) && !pcGimmeEnd(S)) N.fl = flowInit(S, _nP); if (N.fl) { const D = N.fl; D.bP.copy(_nP); D.bL.copy(P.look); D.t += rdt; flowPose(D, _nP, P.look); flowTrack(D, _nP, P.look, rdt); } } /* PC_FLOW: the drift */\n"
 "    camFollow.copy(_nP); lookFollow.copy(P.look); camera.fov = fov;")
edit(SH, "  function hand() { G.pcHold = { st: 'card' }; }",
 "  function hand() { const P = G.shot && G.shot.pc; G.pcHold = { st: 'card', fl: PC_FLOW && PC_FLOW.v && P && P.nv && P.nv.fl || null }; }\n"
 "  /* PC_FLOW: the drift (a critically damped step over the pin cam's pose: A in toward the ball and the hole, B round the hole toward the putt line), and the spring the glide rides on */\n"
 "  const _fP = new THREE.Vector3(), _fL = new THREE.Vector3(), _fA = new THREE.Vector3(), cstep = (t, w) => 1 - (1 + w * t) * Math.exp(-w * t);\n"
 "  function flowArc(c, hx, hz, a) { for (const f of [.5, 1]) { const b = a * f, dx = c.x - hx, dz = c.z - hz, x = hx + dx * Math.cos(b) - dz * Math.sin(b), z = hz + dx * Math.sin(b) + dz * Math.cos(b); if (c.y < groundHW(x, z) + .8) return false; for (const t of TREES) { if (t.face) continue; if (Math.hypot(t.u - x, t.v + z) < (t.r || 2) + 1.5 && c.y < groundHeight(t.u, t.v) + (t.h || 10)) return false; } } return true; } /* the way round: no tree or rising ground */\n"
 "  function flowInit(S, c) { const Q = PC_FLOW, V = Q[Q.v]; if (!V) return null; const b = S.end, F = new THREE.Vector3((b.u + PIN.u) / 2, 0, -(b.v + PIN.v) / 2); F.y = groundHW(F.x, F.z) + .15;\n"
 "    const D = { t: 0, F, V, th: 0, hx: PIN.u, hz: -PIN.v, bP: new THREE.Vector3(), bL: new THREE.Vector3(), lp: null, ya: null, wy: 0, wp: 0, vP: new THREE.Vector3() };\n"
 "    if (Q.v === 'B') { let d = Math.atan2(-b.v - D.hz, b.u - D.hx) - Math.atan2(c.z - D.hz, c.x - D.hx); d -= Math.round(d / (2 * Math.PI)) * 2 * Math.PI; const th = Math.sign(d) * Math.min(Math.abs(d) * V.frac, V.max * Math.PI / 180); for (const f of [1, .5, .25]) if (flowArc(c, D.hx, D.hz, th * f)) { D.th = th * f; break; } } /* round toward the side the putt is played from (behind the ball, on its line to the hole) */\n"
 "    return D; }\n"
 "  function flowPose(D, P, L) { const V = D.V, p = cstep(D.t, 1 / PC_FLOW.tau), dF = D.F.distanceTo(P); _fA.subVectors(L, P).normalize(); L.copy(P).addScaledVector(_fA, dF); /* the aim as a point at the ball and the hole's distance */\n"
 "    if (D.th) { const a = D.th * p, c = Math.cos(a), s = Math.sin(a); for (const X of [P, L]) { const dx = X.x - D.hx, dz = X.z - D.hz; X.x = D.hx + dx * c - dz * s; X.z = D.hz + dx * s + dz * c; } } /* B: the view turned round the hole */\n"
 "    P.x += (D.F.x - P.x) * V.push * p; P.z += (D.F.z - P.z) * V.push * p; P.y = Math.max(P.y + V.rise * p, groundHW(P.x, P.z) + .6); L.lerp(D.F, V.aim * p); }\n"
 "  function flowTrack(D, P, L, dt) { const a = yp(_fA.subVectors(L, P), {}); if (D.lp && dt > 1e-4) { D.vP.subVectors(P, D.lp).divideScalar(dt); let dy = a.y - D.ya.y; dy -= Math.round(dy / (2 * Math.PI)) * 2 * Math.PI; D.wy = dy / dt; D.wp = (a.p - D.ya.p) / dt; } (D.lp || (D.lp = new THREE.Vector3())).copy(P); D.ya = a; } /* its speed and turn, for the glide to start from */\n"
 "  function flowHeld(D, dt) { D.t += dt; _fP.copy(D.bP); _fL.copy(D.bL); flowPose(D, _fP, _fL); flowTrack(D, _fP, _fL, dt); camera.position.copy(_fP); camLook.copy(_fL); pcOrient(camLook); } /* behind the card: the drift goes on over the pin cam's last pose */\n"
 "  function pcOrient(L) { camera.lookAt(L); } /* PC_FLOW's one orientation call (the drift behind the card; the glide is oriented by updateCamera's own lookAt) */\n"
 "  const hq = (s, T) => { const s3 = s * s * s, h0 = 1 - s3 * (10 - 15 * s + 6 * s * s); return [h0, (s - s3 * (6 - 8 * s + 3 * s * s)) * T, 1 - h0]; }; /* quintic Hermite weights: from a value at a speed (no acceleration) to a goal at rest over T s */\n"
 "  function herm(o, x0, v0, g, s, T) { const [h0, h1, h2] = hq(s, T); o.set(x0.x * h0 + v0.x * h1 + g.x * h2, x0.y * h0 + v0.y * h1 + g.y * h2, x0.z * h0 + v0.z * h1 + g.z * h2); return o; }")
edit(SH, "    if (H.st === 'card') { if (G.view === 'result' && !res.hidden) return true;", "    if (H.st === 'card') { if (G.view === 'result' && !res.hidden) { if (H.fl) flowHeld(H.fl, dt); return true; } /* (PC_FLOW: the drift goes on) */")
edit(SH, "    if (H.st === 'glide') { H.t += dt; H.k = smoother(clamp(H.t / Q.glide, 0, 1)); H.am = lerp(H.am0, G.aimGoal, H.k); }",
 "    if (H.st === 'glide' && H.sp) { H.t += dt; H.k = smoother(clamp(H.t / PC_FLOW.glide, 0, 1)); H.am = lerp(H.am0, G.aimGoal, H.k); } /* PC_FLOW: the lens and the view blend on the glide's ease */\n"
 "    else if (H.st === 'glide') { H.t += dt; H.k = smoother(clamp(H.t / Q.glide, 0, 1)); H.am = lerp(H.am0, G.aimGoal, H.k); }")
edit(SH, "      H.st = far && fade ? 'fade' : 'glide'; if (H.st === 'fade') { fade.classList.add('on'); H.ft = performance.now(); } }",
 "      H.st = far && fade ? 'fade' : 'glide'; if (H.st === 'fade') { fade.classList.add('on'); H.ft = performance.now(); } else if (H.fl) { const a0 = yp(_hd.subVectors(camLook, c), {}); H.sp = { p: c.clone(), v: H.fl.vP.clone(), y0: a0.y, p0: a0.p, d0: a0.d, wy: H.fl.wy || 0, wp: H.fl.wp || 0 }; H.t = dt; } } /* (PC_FLOW: the glide starts from the drift's place, aim and speed) */\n"
 "    if (H.st === 'glide' && H.sp) { const Z = H.sp, T = PC_FLOW.glide, u = clamp((H.t || 0) / T, 0, 1); if (u >= 1) { H.k = 1; H.fin = true; return; } /* (there: exactly the next view) */\n"
 "      const B = yp(_hd.subVectors(look, pos), _hA); let dy = B.y - Z.y0; dy -= Math.round(dy / (2 * Math.PI)) * 2 * Math.PI; const [h0, h1, h2] = hq(u, T), Ty = T * PC_FLOW.turn, [, y1, y2] = hq(clamp((H.t || 0) / Ty, 0, 1), Ty), yw = Z.y0 + Z.wy * y1 + dy * y2, pt = Z.p0 * h0 + Z.wp * h1 + B.p * h2, dd = Z.d0 * h0 + B.d * h2; /* the aim: pitch on the glide's curve, the turn (the short way round) done in the first turn of it, while the view still looks out, not down (near straight down a turn spins the picture) */\n"
 "      herm(pos, Z.p, Z.v, pos, u, T); pos.y = Math.max(pos.y, groundHW(pos.x, pos.z) + .5); look.set(pos.x + Math.sin(yw) * Math.cos(pt) * dd, pos.y + Math.sin(pt) * dd, pos.z + Math.cos(yw) * Math.cos(pt) * dd); return; } /* PC_FLOW: from the drift, on to the next view (the place on the same curve; oriented by updateCamera's lookAt) */")
edit(SH, "PC.blend(pos, look);", "PC.blend(pos, look, dt);")
edit(SH, "  function blend(pos, look) {", "  function blend(pos, look, dt) {")
edit(SH, "if (PC_HANDOFF && G.pcHold && G.pcHold.st !== 'glide' && !G.pcHold.fin)", "if (PC_HANDOFF && G.pcHold && G.pcHold.st !== 'glide' && !G.pcHold.fin && !(G.pcHold.sp))")
H.write_text(re.sub(r"BUILD = 'v[0-9.]+'", "BUILD = 'v1.29'", H.read_text()))
edit(SH, "  const e = smoother(G.aimT); SP.dt = dt;", "  const e = smoother(PC_FLOW && PC_HANDOFF && G.pcHold && G.pcHold.sp ? G.aimGoal : G.aimT); /* (PC_FLOW: the glide heads for the view's own end, not a moving one) */ SP.dt = dt;")
print('v1_29_pc_flow: ok')
