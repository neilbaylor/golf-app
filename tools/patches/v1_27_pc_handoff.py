# v1.27 PC_HANDOFF (Neil 16 Dec, the pin cam -> shot card hand-off "doesn't look very refined"; he picked all three, and
# for the third "the next shot is usually a putt right beside the hole ... make it smooth"):
# 1. hold: the card comes 0.7 s (of hold) after the ball stops, not the BD take's 1.6 s (650 + 700 ms; a gimme's hole card
#    still waits PC_GIMME_WAIT more). The take's moves through the hold (BD's swing round to the putt line) fit the
#    shorter hold, so they come to rest as the card comes. Holed shots keep the take's own hold (the cup and confetti).
# 2. bars: the letterbox bars slide out with the card (the same moment it shows, over bars s, its drop's .5 s), not
#    barsOut s before it.
# 3. no cut behind the card: the pin cam's picture stays put while the shot card is up (finishShot no longer starts the
#    1.5 s glide behind it, which swung the camera up ~20 yd under the card); the next shot's set-up still runs behind
#    it as before (setupShotSliced), only its line and rings wait. When the card goes (a tap, its own 2.75 s timer,
#    multiplayer's), the camera glides from the pin cam pose to the next shot's resting view over glide s (smoother
#    ease, position and look blended as yaw / pitch / distance, the short way round, no roll, the lens too); a putt or
#    chip goes straight to its overhead / aim view (as finishShot already does for a putt). Far apart (more than far yd,
#    a turn of more than turn degrees, or a tree or the ground in the way), a quick dip to sky instead, the home
#    screen's and the tutorial's colour and ease: fade [in, out] ms, the switch under full cover.
# Multiplayer's own hold (someone else is next) and a glide already running take over as before; fast-forward skips
# the pin cam and so this. null = as v1.26.
import re, pathlib
R = pathlib.Path(__file__).resolve().parents[2]
def edit(p, a, b):
    s = p.read_text()
    if b in s: return
    assert s.count(a) == 1, (p.name, a[:70]); p.write_text(s.replace(a, b))
SH = R / 'src/js/gm-shot.js'; LP = R / 'src/js/gm-loop.js'; H = R / 'src/index.html'
s = SH.read_text(); m = re.search(r"^const PC_NICE = .*$", s, re.M); assert m
FLAG = "const PC_HANDOFF = { hold: 700, bars: .5, glide: .6, far: 25, turn: 150, fade: [120, 200] }; /* PC_HANDOFF (v1.27, Neil 16 Dec: the pin cam's hand-off to the shot card \"doesn't look very refined\", picked all three; the glide: \"the next shot is usually a putt right beside the hole ... make it smooth\"): hold: ms at rest before the card (plus 650) for a shot not holed (was the take's, BD 1600); bars: s the bars take to slide out, as the card shows (its drop is .5 s; was barsOut s before it); the pin cam's picture stays put behind the shot card (no 1.5 s glide under it) and, when the card goes, glides to the next shot's view over glide s (the short way round, no roll; a putt or chip straight to its overhead / aim view); further apart than far yd, a turn of more than turn degrees or a tree or the ground in the way: a dip to sky instead, fade [in, out] ms. null = as v1.26 */"
if 'const PC_HANDOFF = ' not in s:
    SH.write_text(s.replace(m.group(0), m.group(0) + "\n" + FLAG, 1))
# 1. the hold
edit(SH, "const N = { v: V, hold: Q.hold, E, gyP };", "const N = { v: V, hold: PC_HANDOFF && !S.holed ? PC_HANDOFF.hold : Q.hold, E, gyP }; /* (PC_HANDOFF: its hold) */")
# 2. the bars: with the card (finishShot), not before it
edit(SH, "if (S.phase === 'done' && !N.off && N.ht > (650 + N.hold) / 1000 - PC_NICE.barsOut)", "if (S.phase === 'done' && !N.off && !PC_HANDOFF && N.ht > (650 + N.hold) / 1000 - PC_NICE.barsOut)")
edit(SH, "  if (!tdip && !tHole) { $('#result').hidden = false;", "  if (PC_HANDOFF) PC.off(); /* PC_HANDOFF: the bars slide out as the card shows */\n  if (!tdip && !tHole) { $('#result').hidden = false;")
edit(H, "#pcBars.on:before,#pcBars.on:after{transform:scaleY(1)}", "#pcBars.on:before,#pcBars.on:after{transform:scaleY(1)}\n#pcBars.hand:not(.on):before,#pcBars.hand:not(.on):after{transition-duration:var(--pcOut,.5s)} /* v1.27 PC_HANDOFF: out with the card's drop */\n#pcFade{position:absolute;inset:0;pointer-events:none;z-index:3;background:#d6f0ff;opacity:0;transition:opacity var(--pcFo,.2s) cubic-bezier(.45,0,.55,1)}#pcFade.on{opacity:1;transition-duration:var(--pcFi,.12s)} /* v1.27 PC_HANDOFF: the far hand-off's dip to sky (the home seam's colour and ease) */")
edit(H, '<div id="pcBars"></div>', '<div id="pcBars"></div><div id="pcFade"></div>')
# 3. the hold behind the card, then the glide (or the dip)
edit(SH, "else if (!tdip) startCamTween(1.5);", "else if (!tdip) { if (PC_HANDOFF && !holed && S.pc && S.pc.on && !S.pc.skip) PC.hand(); else startCamTween(1.5); } /* PC_HANDOFF: after the pin cam the camera stays on its picture behind the card */")
edit(SH, "function arm(S, full) { off(); ", "function arm(S, full) { off(); if (PC_HANDOFF) hstop(); ")
edit(SH, "  function off() { if (!shown) return;",
 "  /* PC_HANDOFF: the pin cam's picture held behind the shot card (held: updateCamera waits), then from that pose to the next shot's view (blend, on the view updateCamera works out): a glide, or far apart a dip */\n"
 "  const fade = $('#pcFade'), res = $('#result'), _hd = new THREE.Vector3();\n"
 "  if (PC_HANDOFF) { bars.classList.add('hand'); bars.style.setProperty('--pcOut', PC_HANDOFF.bars + 's'); if (fade) { fade.style.setProperty('--pcFi', PC_HANDOFF.fade[0] / 1000 + 's'); fade.style.setProperty('--pcFo', PC_HANDOFF.fade[1] / 1000 + 's'); } }\n"
 "  function hand() { G.pcHold = { st: 'card' }; }\n"
 "  function hstop() { G.pcHold = null; if (fade && fade.classList.contains('on')) fade.classList.remove('on'); }\n"
 "  function held(dt) { const H = G.pcHold, Q = PC_HANDOFF; if (G.camHold || MENU.on || FLY.on || G.drop) { hstop(); return false; } /* (multiplayer's own hold, home, a fly-over, a drop: as before) */\n"
 "    if (H.st === 'card') { if (G.view === 'result' && !res.hidden) return true; /* the card is up: the picture stays */\n"
 "      if (G.camTween) { hstop(); return false; } H.st = 'go'; H.t = 0; H.k = 0; H.am0 = H.am = G.aimT; return false; } /* the card went (a tap, its timer, multiplayer's) */\n"
 "    if (H.st === 'glide') { H.t += dt; H.k = smoother(clamp(H.t / Q.glide, 0, 1)); H.am = lerp(H.am0, G.aimGoal, H.k); } /* (a putt's or chip's own view comes in with the glide, not 1.05 s after it: the aim blend rides on it) */\n"
 "    else if (H.st === 'fade' && !H.sw && performance.now() - H.ft >= Q.fade[0] + 20) { H.sw = true; H.am = G.aimGoal; } return false; } /* (the dip: under full cover, straight to it) */\n"
 "  const yp = (d, o) => { o.y = Math.atan2(d.x, d.z); o.p = Math.atan2(d.y, Math.hypot(d.x, d.z)); o.d = d.length(); return o; }, _hA = { y: 0, p: 0, d: 0 };\n"
 "  function blend(pos, look) { const H = G.pcHold, Q = PC_HANDOFF, c = camera.position; if (H.st === 'card') return;\n"
 "    if (H.fin) { G.pcHold = null; if (!G.aimGoal) G.camEndT = performance.now(); return; } /* (as when a glide lands) */\n"
 "    if (H.st === 'go') { H.p0 = c.clone(); H.l0 = camLook.clone(); H.a = yp(_hd.subVectors(camLook, c), {}); H.f0 = camera.fov; const B = yp(_hd.subVectors(look, pos), _hA); let dy = B.y - H.a.y; dy -= Math.round(dy / (2 * Math.PI)) * 2 * Math.PI;\n"
 "      let far = c.distanceTo(pos) > Q.far || (Math.abs(B.p) < 1.2 && Math.abs(dy) > Q.turn * Math.PI / 180); /* (looking nearly straight down, the turn doesn't count) */\n"
 "      for (let i = 1; i <= 3 && !far; i++) { const k = i / 4, x = c.x + (pos.x - c.x) * k, y = c.y + (pos.y - c.y) * k, z = c.z + (pos.z - c.z) * k; if (y < groundHW(x, z) + .3) far = true; else for (const t of TREES) { if (t.face) continue; if (Math.hypot(t.u - x, t.v + z) < (t.r || 2) + 1 && y < groundHeight(t.u, t.v) + (t.h || 10)) { far = true; break; } } } /* the way there: under the ground or through a tree */\n"
 "      H.st = far && fade ? 'fade' : 'glide'; if (H.st === 'fade') { fade.classList.add('on'); H.ft = performance.now(); } }\n"
 "    if (H.st === 'fade') { if (!H.sw) { pos.copy(H.p0); look.copy(H.l0); H.k = 0; return; } fade.classList.remove('on'); H.k = 1; H.fin = true; return; } /* under full cover: straight to the next view, then the dip goes */\n"
 "    const k = H.k, A = H.a, B = yp(_hd.subVectors(look, pos), _hA); let dy = B.y - A.y; dy -= Math.round(dy / (2 * Math.PI)) * 2 * Math.PI; /* the short way round */\n"
 "    const yw = A.y + dy * k, pt = A.p + (B.p - A.p) * k, dd = A.d + (B.d - A.d) * k; pos.lerpVectors(H.p0, pos, k); if (k < 1) pos.y = Math.max(pos.y, groundHW(pos.x, pos.z) + .5);\n"
 "    look.set(pos.x + Math.sin(yw) * Math.cos(pt) * dd, pos.y + Math.sin(pt) * dd, pos.z + Math.cos(yw) * Math.cos(pt) * dd); if (k >= 1) H.fin = true; } /* the place, the aim and the lens eased together (a smoother ease in and out) */\n"
 "  function off() { if (!shown) return;")
edit(SH, "  return { arm, rate, cam, off };", "  return { arm, rate, cam, off, hand, hstop, held, blend };")
edit(SH, "  if (TUT_CAM_HOLD && G.camHold) return; /* TUT_CAM_HOLD: the tutorial's dip is coming: the camera stays put */",
 "  if (PC_HANDOFF && G.pcHold && PC.held(dt)) return; /* PC_HANDOFF: the pin cam's picture stays behind the shot card */\n"
 "  if (TUT_CAM_HOLD && G.camHold) return; /* TUT_CAM_HOLD: the tutorial's dip is coming: the camera stays put */")
edit(SH, "  camera.position.copy(pos); camLook.copy(look);", "  if (PC_HANDOFF && G.pcHold) PC.blend(pos, look); /* PC_HANDOFF: from the pin cam's pose */\n  camera.position.copy(pos); camLook.copy(look);")
edit(SH, "const nf = FLY.on ? FLY.fov : lerp(camera.fov, fovT, 1 - Math.exp(-dt * 10));", "const nf = FLY.on ? FLY.fov : PC_HANDOFF && G.pcHold && G.pcHold.k != null ? lerp(G.pcHold.f0, fovT, G.pcHold.k) : lerp(camera.fov, fovT, 1 - Math.exp(-dt * 10)); /* (PC_HANDOFF: the lens with the glide) */")
edit(SH, "  if (TUT_CAM_HOLD && G.camHold) { tracer.visible", "  if (PC_HANDOFF && G.pcHold && G.pcHold.st !== 'glide' && !G.pcHold.fin) { tracer.visible = tracerInk.visible = trShadow.visible = rings.visible = false; return; } /* PC_HANDOFF: no next-shot line in the pin cam's picture (behind the card, under the dip) */\n  if (TUT_CAM_HOLD && G.camHold) { tracer.visible")
edit(LP, "G.preview = null; G.camTween = null; G.stroke = 1;", "G.preview = null; G.camTween = null; if (PC_HANDOFF) PC.hstop(); /* (PC_HANDOFF) */ G.stroke = 1;")
H.write_text(re.sub(r"BUILD = 'v[0-9.]+'", "BUILD = 'v1.27'", H.read_text()))
edit(SH, "  G.aimT = clamp(G.aimT + (G.aimGoal ? 1 : -1) * dt / 1.05, 0, 1);", "  G.aimT = PC_HANDOFF && G.pcHold && G.pcHold.am != null ? G.pcHold.am : clamp(G.aimT + (G.aimGoal ? 1 : -1) * dt / 1.05, 0, 1); /* (PC_HANDOFF: with the glide) */")
edit(LP, "  flag.g.visible = G.mode !== 'putt' && !(G.view === 'flight' && G.shot && G.shot.putt);", "  flag.g.visible = (G.mode !== 'putt' || !!(PC_HANDOFF && G.pcHold && G.pcHold.st === 'card')) && !(G.view === 'flight' && G.shot && G.shot.putt); /* (PC_HANDOFF: the flag stays in the pin cam's picture while the card is up) */")
print('v1_27_pc_handoff: ok')
