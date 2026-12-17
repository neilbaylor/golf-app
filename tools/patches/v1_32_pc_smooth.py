# v1.32 PC_SMOOTH (Neil 17 Dec: "There is still a small 'almost stop' before we show the post shot card that should just be
# one smooth transition"). Measured on v1.31 (camera speed per frame): the pin cam's moves after the touch-down were each
# timed by the ball's roll (smoother(rk): the BD swing round to the putt line, the step toward the ball, the aim's lean
# to the cup) and by the hold (hk), and each eased to rest at the ball stop: the camera fell to ~1 yd/s there, then the
# hold's half of the swing and PC_FLOW's drift (which only began 0.5 s before the stop) both eased in from rest again
# (a hump to ~15 yd/s at +0.3 s), and BD's swing ended dead at about +0.6 s. While the card was up the drift ran over
# a frozen copy of the pin cam's pose, so whatever was left of the swing stopped at the card.
# Now, for a ball that isn't holed, all of it runs on one clock from the touch-down: each move's pace rises over rise s
# and then dies away on an exponential tail timed from the roll ahead (its length is known at the touch-down): the
# swing, the step and the aim's lean over swing x the roll's time (0.6-2 s), PC_FLOW's drift (now from the touch-down,
# not just before the stop) over the roll's time + after s, so it still runs at about half its pace as the card comes. Nothing is tied to the ball stopping or to
# the hold, so the camera slows steadily from the landing through the stop and the card into the drift; the take runs
# on behind the card (the same code, not a frozen copy) and at the flight's 1.15x pace (the drift behind the card ran at
# 1x, a 13% slow-down the frame the card came), so the card's arrival changes nothing either. The card's
# timing, the bars, the glide and the dip are as v1.29-v1.31. Holed balls and the other takes are untouched.
# null = as v1.31.
import re, pathlib
R = pathlib.Path(__file__).resolve().parents[2]
def edit(p, a, b):
    s = p.read_text()
    if b in s: return
    assert s.count(a) == 1, (p.name, a[:70]); p.write_text(s.replace(a, b))
SH = R / 'src/js/gm-shot.js'; H = R / 'src/index.html'
s = SH.read_text(); m = re.search(r"^const PC_FLOW = .*$", s, re.M); assert m
FLAG = "const PC_SMOOTH = { rise: .15, swing: .5, after: 2, rate: 1.15 }; /* PC_SMOOTH (v1.32, Neil 17 Dec: \"There is still a small 'almost stop' before we show the post shot card that should just be one smooth transition\"): for a ball not holed, the pin cam's moves after the touch-down (BD's swing round to the putt line, the step toward the ball, the aim's lean to the cup, PC_FLOW's drift) run on one clock from the touch-down instead of the roll's progress and the hold: each one's pace rises over rise s, then dies away on an exponential tail timed from the roll ahead (known at the touch-down): the swing's over swing x the roll's time (0.6-2 s), the drift's over the roll's time + after s, so it is still going at about half its pace when the card comes; rate: the flight's own pace (frame() plays the flight at 1.15x), which the take keeps behind the card (it slowed by 13% there) and which the glide's start speed is read in, so the camera slows steadily through the ball stopping and the card coming (no ease to rest at the stop, no second start after it), and the take itself runs on behind the card. null = as v1.31 */"
if 'const PC_SMOOTH = ' not in s:
    SH.write_text(s.replace(m.group(0), m.group(0) + "\n" + FLAG, 1))
# nvCam: the moves on the touch-down clock
edit(SH, "A.copy(_nL).lerp(_nB.set(PIN.u, cupY, -PIN.v), S.holed ? smoother(rk) : PC_NICE.cup + (.5 - PC_NICE.cup) * smoother(rk));",
 "A.copy(_nL).lerp(_nB.set(PIN.u, cupY, -PIN.v), S.holed ? smoother(rk) : PC_NICE.cup + (.5 - PC_NICE.cup) * (PC_SMOOTH ? pcRd(lt, pcT(N, T).bs) : smoother(rk))); /* (PC_SMOOTH: the lean to the cup on the touch-down clock) */")
edit(SH, "const f = Q.follow * smoother(rk);", "const f = Q.follow * (PC_SMOOTH && !S.holed ? pcRd(lt, pcT(N, T).bs) : smoother(rk)); /* (PC_SMOOTH) */")
edit(SH, "m = smoother(clamp(Z.k[0] * smoother(rk) + Z.k[1] * hk, 0, 1))", "m = PC_SMOOTH && !S.holed ? pcRd(lt, pcT(N, T).bs) : smoother(clamp(Z.k[0] * smoother(rk) + Z.k[1] * hk, 0, 1))")
edit(SH, "c.lerp(_nC, smoother(m));", "c.lerp(_nC, PC_SMOOTH && !S.holed ? m : smoother(m)); /* (PC_SMOOTH: the swing round on the touch-down clock, no ease to rest at the stop or at its end) */")
edit(SH, "(S.phase === 'done' || (T - S.rollT) / 1.25 / Math.max(.05, P.r || 1) < PC_FLOW.lead)", "(PC_SMOOTH || S.phase === 'done' || (T - S.rollT) / 1.25 / Math.max(.05, P.r || 1) < PC_FLOW.lead)")
edit(SH, "const D = N.fl; D.bP.copy(_nP); D.bL.copy(P.look); D.t += rdt;", "const D = N.fl; (N.bp || (N.bp = new THREE.Vector3())).copy(pos); D.bP.copy(_nP); D.bL.copy(P.look); D.t = PC_SMOOTH ? lt : D.t + rdt; if (PC_SMOOTH) D.bd = pcT(N, T).bd; /* (PC_SMOOTH: the drift from the touch-down) */")
# flowPose: the drift's pace
edit(SH, "p = cstep(D.t, 1 / PC_FLOW.tau)", "p = PC_SMOOTH ? pcRd(D.t, D.bd || 3) : cstep(D.t, 1 / PC_FLOW.tau)")
# held: behind the card the take itself runs on (with the drift over it), not a frozen copy of its pose
edit(SH, "if (H.fl) flowHeld(H.fl, dt); return true; }", "if (H.fl && !(PC_SMOOTH && pcRun(H, dt))) flowHeld(H.fl, dt); return true; }")
edit(SH, "  function pcOrient(L) {",
 "  const pcRd = (t, b) => { const a = PC_SMOOTH.rise, c = a * b / (a + b); return t <= 0 ? 0 : (b * (1 - Math.exp(-t / b)) - c * (1 - Math.exp(-t / c))) / (b - c); }; /* PC_SMOOTH: 0 -> 1, its pace rising over rise s from 0, then dying away over b s (never a stop, never a second start) */\n"
 "  function pcT(N, T) { if (N.bs == null) { const ts = T / 1.25 + .5; N.bs = clamp(ts * PC_SMOOTH.swing, .6, 2); N.bd = ts + PC_SMOOTH.after; } return N; } /* PC_SMOOTH: the tails, from the roll's time ahead (its length at 1.25x, plus the slow motion's ~0.5 s) */\n"
 "  function pcRun(H, dt) { const S = G.shot, P = S && S.pc, N = P && P.nv; if (!N || !N.bp || N.fl !== H.fl || S.phase !== 'done') return false; P.rdt = dt * PC_SMOOTH.rate; nvCam(S, N.bp, dt); /* (at the flight's pace: no slow-down as the card comes) */ camLook.copy(lookFollow); return true; } /* PC_SMOOTH: behind the card, the pin cam's take (and the drift over it) carries on as in flight */\n"
 "  function pcOrient(L) {")
H.write_text(re.sub(r"BUILD = 'v[0-9.]+'", "BUILD = 'v1.32'", H.read_text()))
edit(SH, "flowPose(D, _nP, P.look); flowTrack(D, _nP, P.look, rdt); }", "flowPose(D, _nP, P.look); flowTrack(D, _nP, P.look, PC_SMOOTH ? rdt / PC_SMOOTH.rate : rdt); } /* (PC_SMOOTH: its speed in real time, for the glide) */")
print('v1_32_pc_smooth: ok')
