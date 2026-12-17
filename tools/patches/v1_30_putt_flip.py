# v1.30 CAM_UP + STRIKE_ONCE: the putt camera flip, fixed at the root (Neil 16 Dec: "Putt camera on your phone (Peach
# National 10 from 26 yds, Hunt 3 from 59 ft). It's a flip. Feels the same as the one we thought we fixed." ... "Make sure
# it's fixed, not just some kind of patch that will keep showing up." His Android tablet ?prof log (v1.24, 800x1106):
# Peach National 11 and 13, a 142-159 deg turn in one frame while the putt rolled, 0.1 deg from straight down, and back
# ~230 ms later; neither putt marked as struck from the overhead view.)
#
# 1. The flip itself (CAM_UP). Every camera in play was aimed with camera.lookAt and world up (0,1,0). That picture's
#    "up" is the look's own horizontal direction, which is undefined straight down and reverses as the look point passes
#    under the camera: the overhead putt camera easing down behind a rolling ball turned the picture ~180 deg in a frame,
#    then back as it passed over the ball. v0.71 / v1.17 (PUTT_CAM_UP) patched one path (a shot flagged fromTop, in
#    updateFlight); any other path still flipped. Now every in-play camera aim goes through one helper, camAim(look):
#    clear of vertical it is exactly the old lookAt; within ~24 deg of straight down (or straight up: a high ball over a low camera) it carries the screen-up over from
#    the previous frame (held while the view is within ~3.4 deg of vertical, turned onto the look's direction at most
#    CAM_UP.rate deg/s otherwise; while the look points back against it, held until the view is well clear of vertical,
#    then turned round at that rate, never flipped; a view at rest settles onto the plain picture at that rate). A cut (a new hole, a jump of the camera, a frame without the helper)
#    starts from the plain lookAt's picture, as before. PUTT_CAM_UP stays only as the fallback when CAM_UP is null.
#    Sites routed (all of them that aim the play camera): updateCamera's lookAt (swing view, aim / overhead views,
#    putt view, glides and CAM_ORBIT arcs, the look-out preview, the fly-over, drops, the PC_HANDOFF / v1.29 PC_FLOW glide, which
#    sets pos/look there), updateFlight's lookAt (flight follow, putt roll), the pin cam's PIN_CAM / PIN_CAM3 views
#    (3 sites), PC_FLYIN, PC_NICE's nvCam, PC_FLOW's pcOrient (the drift behind the card), and the two hole-start
#    snaps in gm-loop. Not routed (not the play view): the
#    home fly-over (gm-home, MENU), warmAll's off-screen renders (gm-loop, restores the camera), the framing helper _fc2.
# 2. Why the tablet's putts had no fromTop (STRIKE_ONCE): a touch pointermove carries several samples
#    (getCoalescedEvents; touch is sampled faster than the screen draws), and the dial's handler fed every one to
#    swingSample, which struck (impact -> launch) for each sample past the start line: one flick, two strikes. The second
#    ran after the first had closed the overhead view (aimT 0), so the putt lost fromTop, and it replaced the first
#    strike's shot (and played the strike sound again; in multiplayer it sent the shot twice). Now one strike a swing,
#    struck once the event's samples are all in, from the last sample past the line: the same values (time, power =
#    the backswing's top, tempo, line from that sample's x) as the last repeat players got before.
# 3. ?prof guard (PROF_CAMJ4): the camera-jumps catcher flags any one-frame picture turn of 20 deg or more (was 40)
#    and warns in the console ("[camj] picture turned ...") the moment it happens.
# CAM_UP = null, STRIKE_ONCE = false, PROF_CAMJ4 = null: as v1.29.
import re, pathlib
R = pathlib.Path(__file__).resolve().parents[2]
def edit(p, a, b, n=1):
    s = p.read_text()
    if b in s: return
    assert s.count(a) == n, (p.name, s.count(a), a[:70]); p.write_text(s.replace(a, b))
FL, SH, LP, SW, PR = (R / 'src/js' / f for f in ('gm-flags.js', 'gm-shot.js', 'gm-loop.js', 'gm-swing.js', 'gm-prof.js'))
edit(FL, "const PUTT_CAM_UP = { lo: .015, hi: .06, hold: true };",
 "const CAM_UP = { lo: .015, hi: .06, b0: .2, b1: .45, rate: 360, cut: 4 }; /* v1.30 (Neil 16 Dec, \"it's a flip ... make sure it's fixed, not just some kind of patch\"): every in-play camera aim goes through camAim(look): clear of vertical exactly the old lookAt (world up); within ~24 deg of straight down or straight up (sideways / drop below b1) the picture's up is carried over from the last frame: held below lo..hi (~0.9-3.4 deg from straight down), else turned onto the look's own direction at most rate deg/s; while the look points back against it, held until b0..b1 (~11-24 deg), then turned round at rate, never flipped. A cut (new hole, a camera jump over cut yd + 20% of the look distance, a frame without camAim) starts from the plain lookAt's picture. Makes PUTT_CAM_UP (below) redundant: it is only the fallback when CAM_UP is null. null = as v1.29 */\n"
 "const CAMU = { n: 0, dt: 0, fn: -9, u: null, px: 0, py: 0, pz: 0, lx: 0, ly: 0, lz: 0, steep: false }; /* CAM_UP: its state (frame count, frame dt, the carried screen-up) */\n"
 "const STRIKE_ONCE = true; /* v1.30 (why Neil's tablet putts had no fromTop): a touch pointermove carries several samples (getCoalescedEvents) and the dial fed each to swingSample, which struck for every sample past the start line: one flick, two strikes, the second after the overhead view had closed (aimT 0), replacing the first's shot (and its sound; in multiplayer, sent twice). Now one strike a swing, struck after the event's samples are all in, from the last one past the line: the same time, power, tempo and line as the strike players got before (the last repeat), without the repeats. false = as v1.29 */\n"
 "const PROF_CAMJ4 = { deg: 20 }; /* v1.30: ?prof flags any one-frame picture turn of deg or more (was 40) and warns in the console at once. null = as v1.29 */\n"
 "const PUTT_CAM_UP = { lo: .015, hi: .06, hold: true };")
edit(SH, "function puttCamLook(S, dt) {",
 "function camAim(L) { /* CAM_UP: aim the play camera at L (as camera.lookAt) with its screen-up carried over from the last frame near vertical */\n"
 "  if (!CAM_UP) { camera.lookAt(L); return; }\n"
 "  const F = CAM_UP, C = CAMU, P = camera.position, dx = L.x - P.x, dz = L.z - P.z, dy = P.y - L.y, hh = Math.hypot(dx, dz), d = Math.hypot(hh, dy);\n"
 "  const same = C.fn === C.n, fresh = !C.u || C.n - C.fn > 2, cut = fresh || (!same && Math.hypot(P.x - C.px, P.y - C.py, P.z - C.pz) > F.cut + .2 * d), bud = same ? 0 : F.rate * Math.PI / 180 * Math.max(0, C.dt); /* (a second aim in one frame turns no further) */\n"
 "  const still = !cut && !same && Math.hypot(P.x - C.px, P.y - C.py, P.z - C.pz) + Math.hypot(L.x - C.lx, L.y - C.ly, L.z - C.lz) < 1e-3 * d + 1e-4; /* a view at rest: nothing to carry through, so it settles onto the plain lookAt's picture */\n"
 "  C.fn = C.n; C.px = P.x; C.py = P.y; C.pz = P.z; C.lx = L.x; C.ly = L.y; C.lz = L.z; const U = C.u || (C.u = new THREE.Vector3(0, 0, -1));\n"
 "  const sg = dy < 0 ? -1 : 1, ay = Math.abs(dy); /* looking up (a high ball over a low camera): the same, mirrored (the plain lookAt's up is then the look's direction reversed) */\n"
 "  if (ay <= .02 * hh || d < 1e-6) { if (hh > 1e-9) U.set(sg * dx / hh, 0, sg * dz / hh); C.steep = false; camera.lookAt(L); return; } /* about level: the plain lookAt */\n"
 "  if (cut || hh < 1e-9 * d) { if (hh >= 1e-9 * d && hh / ay >= F.lo) U.set(sg * dx / hh, 0, sg * dz / hh); else if (cut) { const u = new THREE.Vector3(0, 1, 0).applyQuaternion(camera.quaternion); u.y = 0; if (u.lengthSq() > 1e-8) U.copy(u.normalize()); else if (hh > 0) U.set(sg * dx / hh, 0, sg * dz / hh); } C.steep = hh / ay < F.b1; camera.up.copy(U); camera.lookAt(L); camera.up.set(0, 1, 0); return; } /* a cut: the plain lookAt's picture (straight down: the picture the camera had) */\n"
 "  const r = hh / ay, sx = sg * dx / hh, sz = sg * dz / hh, ang = Math.atan2(U.x * sz - U.z * sx, U.x * sx + U.z * sz), sm = (a, b) => { const w = clamp((r - a) / (b - a), 0, 1); return w * w * (3 - 2 * w); };\n"
 "  if (r >= F.b1 && !C.steep) U.set(sx, 0, sz); /* clear of vertical and caught up: exactly the plain lookAt */\n"
 "  else { const w = r >= F.b1 || (still && r >= F.lo) ? 1 : Math.abs(ang) > Math.PI / 2 ? Math.min(sm(F.lo, F.hi), sm(F.b0, F.b1)) : sm(F.lo, F.hi), m = bud * w; /* (looking back against it: held until well clear of vertical) */\n"
 "    if (Math.abs(ang) <= m) U.set(sx, 0, sz); else if (m > 0) { const a = Math.sign(ang) * m, c = Math.cos(a), s = Math.sin(a), x = U.x * c - U.z * s, z = U.x * s + U.z * c; U.set(x, 0, z).normalize(); } }\n"
 "  C.steep = r < F.b1 || U.x * sx + U.z * sz < .99999; camera.up.copy(U); camera.lookAt(L); camera.up.set(0, 1, 0); }\n"
 "function puttCamLook(S, dt) {")
edit(SH, "camera.position.copy(P.pos); camera.lookAt(P.look);", "camera.position.copy(P.pos); camAim(P.look); /* CAM_UP */", 3)
edit(SH, "camera.position.copy(_fe); camera.lookAt(lookFollow);", "camera.position.copy(_fe); camAim(lookFollow); /* CAM_UP */")
edit(SH, "camera.position.copy(_nP); camera.lookAt(P.look);", "camera.position.copy(_nP); camAim(P.look); /* CAM_UP */")
edit(SH, "camera.position.copy(camFollow); camLook.copy(lookFollow); if (PUTT_CAM_UP && S.fromTop) puttCamLook(S, dt); else camera.lookAt(camLook);",
 "camera.position.copy(camFollow); camLook.copy(lookFollow); if (CAM_UP) camAim(camLook); /* CAM_UP: every flight, every putt */ else if (PUTT_CAM_UP && S.fromTop) puttCamLook(S, dt); else camera.lookAt(camLook);")
edit(SH, "\n  camera.lookAt(camLook);\n  // with the camera pulled back", "\n  camAim(camLook); /* CAM_UP: the swing, aim, putt and drop views, glides, orbits, the look-out, the fly-over, the PC_HANDOFF glide */\n  // with the camera pulled back")
edit(LP, "camLook.copy(s.look); camera.lookAt(camLook); }", "camLook.copy(s.look); camAim(camLook); }", 2)
edit(LP, "dt = clamp(rawDt, 0, .05) || 0; last = now;", "dt = clamp(rawDt, 0, .05) || 0; last = now; if (CAM_UP) { CAMU.n++; CAMU.dt = dt; } /* CAM_UP: its frame clock */")
edit(SW, "    if (y <= SW.y0) { const a = SW.pts[SW.pts.length - 2]; const f = a && a.y !== y ? clamp((a.y - SW.y0) / (a.y - y), 0, 1) : 1; impact(a ? lerp(a.t, t, f) : t, x); }",
 "    if (y <= SW.y0) { const a = SW.pts[SW.pts.length - 2]; const f = a && a.y !== y ? clamp((a.y - SW.y0) / (a.y - y), 0, 1) : 1; if (STRIKE_ONCE) SW.hit = [a ? lerp(a.t, t, f) : t, x]; else impact(a ? lerp(a.t, t, f) : t, x); } /* STRIKE_ONCE: noted; struck once the event's samples are all in */")
edit(SW, "  for (const c of (ev.length ? ev : [e])) swingSample(c.clientX, c.clientY, performance.now());\n",
 "  for (const c of (ev.length ? ev : [e])) swingSample(c.clientX, c.clientY, performance.now());\n"
 "  if (STRIKE_ONCE && SW.hit) { const h = SW.hit; SW.hit = null; impact(h[0], h[1]); } /* STRIKE_ONCE: one strike a swing, with the last sample past the line: the very values the last of the old repeated strikes used */\n")
edit(PR, "      if ((Math.abs(r.rt) >= 40 || s >= 90) && Math.abs(now - CAMJ.lf) > 500) { CAMJ.lf = now;",
 "      if (PROF_CAMJ4 && Math.abs(r.rt) >= PROF_CAMJ4.deg) { try { console.warn(`[camj] picture turned ${r.rt.toFixed(0)} deg in one frame (${r.dn.toFixed(1)} deg from straight down) · ${hole} · view ${r.v}`); } catch (er) {} } /* PROF_CAMJ4: say so at once */\n"
 "      if ((Math.abs(r.rt) >= (PROF_CAMJ4 ? PROF_CAMJ4.deg : 40) || s >= 90) && Math.abs(now - CAMJ.lf) > 500) { CAMJ.lf = now; /* (PROF_CAMJ4: from deg) */")
edit(SH, "  function pcOrient(L) { camera.lookAt(L); }", "  function pcOrient(L) { camAim(L); /* CAM_UP */ }")
H = R / 'src/index.html'; H.write_text(re.sub(r"BUILD = 'v[0-9.]+'", "BUILD = 'v1.30'", H.read_text()))
print('v1_30_putt_flip: ok')
