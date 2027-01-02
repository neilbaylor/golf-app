#!/usr/bin/env python3
r"""v4.26, three things from Neil, 1 Jan 2027:
(1) TAP_TIP (17:27 "i still sometimes get a really fast camera transition on the green ... when i tap to skip/make the camera
move faster, it drops down to putt level too quickly ... i think it didnt fix chips"). After a chip, a pitch or an approach the
view tips from nearly level to straight down over the ball. Two moves ran on top of each other (the glide off the flight view and
the 1.05 s rise to the overhead view), and a tap squeezed the first into the second. TAP_SOFT (v3.80) timed the skipped glide by
its turn left/right and its distance only: the tip down counted for nothing, so it got its .25 s minimum. Now a tap there starts
ONE move from where the camera is, at the speed it has, to the overhead view (the pin cam's own glide, PC.blend), paced by the
whole angle left, tip included. The other skipped glides count the tip too. ?nosoftskip still turns all of it off.
(2) The tour hub slides up without going past its stop (11:57 "we do a little bounce. Let's not do the bounce").
(3) The tutorial's blue cards stay up 100 ms less (21:02): 1500 -> 1400, and the hold 180 -> 80. Idempotent."""
import re, os
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'src')
def rd(p): return open(os.path.join(R, p), encoding='utf-8').read()
def wr(p, s): open(os.path.join(R, p), 'w', encoding='utf-8').write(s)
def one(s, a, b):
    if b in s: return s
    assert s.count(a) == 1, (s.count(a), a[:90]); return s.replace(a, b)
s = rd('js/gm-shot.js'); o = s
if 'TAP_TIP' not in s:
    # the pin cam's glide, started by a tap (H.tap): its own length (H.s), and back to the plain glide when the way is blocked
    s = one(s, "  function held(dt) { const H = G.pcHold, Q = PC_HANDOFF; if (G.camHold",
      "  function tip() { /* TAP_TIP (v4.26, Neil 1 Jan: a tap on the way to the overhead view \"drops down to putt level too quickly\"; tools/patches/v4_26_tap_tip.py): one glide from where the camera is, at the speed it has, to the overhead view, paced by all of the angle left, the tip down included */\n"
      "    const T = G.camTween; if (!T || T.ff || !T.dst || !CV.ok || G.pcHold || G.view !== 'aim' || !G.aimGoal || G.drop) return false; const a = aimPose(), c = camera.position, A = _hd.subVectors(camLook, c).normalize().clone(), B = _hd.subVectors(a.look, a.pos).normalize(), deg = Math.acos(clamp(A.dot(B), -1, 1)) * 180 / Math.PI;\n"
      "    const left = Math.max((1 - T.t) * T.dur, (1 - G.aimT) * 1.05), s = Math.min(left, clamp(Math.max(deg / TAP_TIP.deg, c.distanceTo(a.pos) / TAP_TIP.yd), TAP_TIP.min, TAP_TIP.max)); if (s < .05) return false;\n"
      "    G.camTween = null; G.pcHold = { st: 'go', t: 0, k: 0, am0: G.aimT, am: G.aimT, tap: T, s, fl: { vP: CV.v.clone(), wy: CV.wy, wp: CV.wp } }; return true; }\n"
      "  function held(dt) { const H = G.pcHold, Q = PC_HANDOFF; if (H.tap && (G.camTween || !G.aimGoal)) { G.pcHold = null; if (!G.camTween) startCamTween(.9); return false; } /* (TAP_TIP: something else moves the camera now) */ if (G.camHold")
    s = one(s, "H.k = smoother(clamp(H.t / PC_FLOW.glide, 0, 1)); H.am =", "H.k = smoother(clamp(H.t / (H.s || PC_FLOW.glide), 0, 1)); H.am =")
    s = one(s, "let far = c.distanceTo(pos) > Q.far ||", "let far = c.distanceTo(pos) > (H.tap ? TAP_TIP.far : Q.far) ||")
    s = one(s, "      H.st = far && fade ? 'fade' : 'glide';", "      if (H.tap && far) { G.pcHold = null; G.camTween = H.tap; camSoft(H.tap); pos.copy(c); look.copy(camLook); return; } /* (TAP_TIP: a tree or the ground in the way: the plain glide) */\n      H.st = far && fade ? 'fade' : 'glide';")
    s = one(s, "const Z = H.sp, T = PC_FLOW.glide, u =", "const Z = H.sp, T = H.s || PC_FLOW.glide, u =")
    s = one(s, "  return { arm, rate, cam, off, hand, hstop, held, blend };", "  return { arm, rate, cam, off, hand, hstop, held, blend, tip };")
    # the camera's own speed, frame to frame
    s = one(s, "  camera.position.copy(pos); camLook.copy(look);\n  const fovT", "  camVel(pos, look, dt); camera.position.copy(pos); camLook.copy(look);\n  const fovT")
    s = one(s, "function camSoft(T) { /* TAP_SOFT:", "const TAP_TIP = { deg: 62, yd: 40, min: .4, max: 1.2, far: 60 }; /* TAP_TIP (v4.26): deg a second over the whole angle left, yd a second, min..max s; farther than far yd: the plain glide */\n"
      "const CV = { ok: false, v: new THREE.Vector3(), wy: 0, wp: 0 }; /* the play camera's speed: yd/s, and its turn and tip in rad/s */\n"
      "function camVel(p, l, dt) { const c = camera.position; if (!(dt > 0) || !G.camTween) { CV.ok = false; return; } const h = (a, b) => Math.hypot(a.x - b.x, a.z - b.z); CV.v.subVectors(p, c).divideScalar(dt); let y = Math.atan2(l.x - p.x, l.z - p.z) - Math.atan2(camLook.x - c.x, camLook.z - c.z); y -= Math.round(y / (2 * Math.PI)) * 2 * Math.PI; CV.wy = y / dt; CV.wp = (Math.atan2(l.y - p.y, h(l, p)) - Math.atan2(camLook.y - c.y, h(camLook, c))) / dt; CV.ok = CV.v.length() < 120; }\n"
      "function camSoft(T) { /* TAP_SOFT:")
    s = one(s, "if (tn > Math.PI) tn = 2 * Math.PI - tn;\n  const s =", "if (tn > Math.PI) tn = 2 * Math.PI - tn;\n  { const tp = (p, l) => Math.atan2(l.y - p.y, Math.hypot(l.x - p.x, l.z - p.z)); tn = Math.max(tn, Math.abs(tp(D.p, D.l) - tp(camera.position, camLook))); } /* (v4.26: the tip down counts as a turn) */\n  const s =")
    s = one(s, "if (TAP_SOFT.on) { camSoft(G.camTween); return true; }", "if (TAP_SOFT.on) { if (!(PC_HANDOFF && PC_FLOW && PC.tip())) camSoft(G.camTween); return true; } /* (TAP_TIP first) */")
    s = one(s, "G.pcHold && G.pcHold.sp ? G.aimGoal : G.aimT)", "G.pcHold && (G.pcHold.sp || G.pcHold.tap) ? G.aimGoal : G.aimT)")
    s = one(s, "    if (now - (G.skipT || 0) < AIM_STILL.after) { ptrs.delete(e.pointerId); return; } }", "    if (G.pcHold && G.pcHold.tap) { G.skipT = now; ptrs.delete(e.pointerId); return; } /* (TAP_TIP: already on its way) */\n    if (now - (G.skipT || 0) < AIM_STILL.after) { ptrs.delete(e.pointerId); return; } }")
if s != o: wr('js/gm-shot.js', s)
t = rd('js/season.js'); u = one(t, "easing: 'cubic-bezier(.2,.85,.3,1.04)' }); const done", "easing: 'cubic-bezier(.2,.85,.3,1)' }); /* (v4.26, Neil 1 Jan: no bounce at the top) */ const done")
if u != t: wr('js/season.js', u)
t = rd('js/gm-flags.js'); u = one(t, "hold: 180, min: 1500, txt: 220 }; /* (v3.91, Neil 29 Dec: 1700 -> 1500) */", "hold: 80, min: 1400, txt: 220 }; /* (v4.26, Neil 1 Jan: 100 ms less: 1500 -> 1400, hold 180 -> 80) (v3.91, Neil 29 Dec: 1700 -> 1500) */")
if u != t: wr('js/gm-flags.js', u)
h = rd('index.html'); m = re.search(r"BUILD = 'v([0-9.]+)'", h)
if float(m.group(1)) < 4.26: wr('index.html', re.sub(r"BUILD = 'v[0-9.]+'", "BUILD = 'v4.26'", h, count=1))
