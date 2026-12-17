# Putt camera jump: found and fixed (15 Dec, v0.71, PUTT_CAM_UP)

**Report (Neil, 14 Dec, iPhone, ~v0.25):** "sometimes after putting the camera jumps up and then jumps back down into
putt view very quickly." **15 Dec:** "i can recreate the putting 'camera jump' in the tutorial, it seems to happen every
time on my desktop".

## What it is
It isn't a jump in height. Right after a putt struck from the overhead putt view, the picture **spins ~170 deg in one
frame, stays upside down for ~170 ms, then spins back**. The camera's position, height and pitch stay smooth, which is
why the 14 Dec traces and the v0.30 `?prof` catcher (it flags steps, rises, pitch turns and size changes, not yaw)
never saw it.

Tutorial putt (stroke 4, the set spot), stepped at 60 fps, v0.66/v0.67:

| window | putt view height | closest to straight down | worst screen turn in one frame |
|---|---|---|---|
| 1440x900 | 42.7 yd | 0.02 deg | 103 deg (flips at +200 ms, back at +383 ms) |
| 1280x800 | 44.9 yd | 0.06 deg | 153 deg |
| 1920x1080 | 34.8 yd | 0.03 deg | 156 deg |
| 390x844 (phone) | 34.2 yd | 1.4 deg | 0.2 deg (no flip) |

## Cause
`updateFlight` (gm-shot), a putt with `S.fromTop` (struck from the overhead view): the camera eases from above the middle
of the putt down to just behind the ball (`camFollow` toward `chase`, 2/s). Its look point eases back onto the ball much
faster (`lookFollow`, 7/s). The overhead view stands beyond the ball, so the look point passes right under the camera
while it is still ~35 yd up. For a moment it looks exactly straight down, and `camera.lookAt` (world up) takes the
screen's "up" from a sideways offset of a few cm. That offset reverses as the look passes under the camera (flip) and
again as the camera passes back over the ball (flip back). Whether it happens depends on the geometry: the
desktop (landscape) framing puts the camera far enough past the ball that the look point crosses right under it. The
phone framing of the tutorial putt misses by 1.4 deg, and other putts on a phone can cross (his "sometimes").

## Fix (v0.71, tools/patches/v0_68_putt_cam_jump.py; `PUTT_CAM_UP = { lo: .015, hi: .06 }` in gm-flags, null = as v0.69)
`puttCamLook(S, dt)` replaces the flight camera's last `lookAt` for shots from the overhead view. It takes the overhead
view's screen-up (flattened) when the shot starts. While the look is within ~3.4 deg of straight down (sideways / drop
< hi), it keeps that up, fully held below lo (0.9 deg) and easing over to the look's own direction in between (frame-rate
independent). Clear of vertical it is exactly the plain `lookAt`: a horizontal up along the look's direction gives the
same picture as world up. Camera position and path are untouched.
Result: worst turn 1.1-1.5 deg/frame (1440, 1280, 1920; was 103-156); same frames from ~600 ms on; putt view, putt-to-putt glides and
the holed-putt glide unchanged. Regular-round putts (Osler 1, 5 on the green + 3 from the fringe, desktop 1440x900 and
phone 390x844, scripted strike, 60 fps steps): none flipped in either version (closest pass 0.5-2.2 deg from vertical;
desktop putt views sit closer to vertical than phone ones), worst turn 0.1-1.8 deg/frame in both v0.69 and v0.71.

## Not it (checked 15 Dec)
- The "4 of 4 Putting" dip: the putt view is set under full cover (`puttView`, `G.aimT = 1`). There is no glide after
  it (TUT_CAM reframe skipped: `topB` matched `puttTop`), and no canvas/aspect/size change on desktop.
- The glide "hop" and the one-frame caddie lag (14 Dec, next bullet): present, but not this.
- Earlier ideas kept for reference: the glide hop when a chip stops on the green (0.3 x travel when the new view faces
  within 50 deg); the caddie's pick a frame late after a missed putt; iOS toolbar/viewport changes.

## Harness (agent scratch, scratchpad/agents/pcj/t)
`pcj.js` plays the tutorial with real mouse gestures at any window size, logs the camera every drawn frame (incl. the
screen-up azimuth `upa`), and steps each putt at a fixed 60 fps (rAF queued, fake `now`) for frame strips. `rp.js`: the
same for scripted regular-round putts. `sum.py` / `an.py`: worst frame-to-frame screen turn per putt.


## Parked again (15 Dec, after v0.74)

Neil (18:05): "kill the putt camera hunt for now, I haven't reproduced it lately". The desktop flip is fixed (v0.71 PUTT_CAM_UP); a second iPhone path was reported on v0.71 once and not found. v0.74 PROF_CAMJ2 makes ?prof log any picture flip with the view, last shot, overhead-or-not and lie, so the next ?prof log that catches it names the path. The hunt notes below are from the paused agent.

# Putt camera hunt, round 2: paused (15 Dec, ~17:50)

## State
- v0.71 PUTT_CAM_UP shipped (overhead putt flip, desktop tutorial). Neil confirms a flip "on the green" still happens on
  his iPhone on v0.71, so there is a second path.
- v0.74 PROF_CAMJ2 shipped (patch v0_74_camj_flip.py; my copy final2/v0_73_camj_flip.py). ?prof now logs
  "flip N deg (... in 150 ms, ... deg from straight down) · view · last shot <mode> (from the overhead view) · lie" with
  per-frame dn / rt rows. Verified it catches the v0.70 flip (PUTT_CAM_UP forced off: "flip -111 deg, 0.1 deg from
  straight down, view flight, last shot putt (from the overhead view), lie green"). **Neil's next ?prof log should name the
  path.**
- The next fix, if any: tools/patches/v0_77_putt_cam_more.py, BUILD v0.77, rebased on main.

## Covered so far (no second path found yet)
- Tutorial at 1440x900 / 1280x800 / 1920x1080 / 390x844 (mouse, 60 fps steps): fixed on v0.71+, phone never flipped.
- Regular-round putts, Osler 1, desktop + 390x844 (8 each, scripted): no flips either version.
- Phone hunt (t/hunt.js, 390x844 DPR 1, rendering stubbed so frames come at a real pace; app74 = v0.72 + catcher):
  25 scenarios on Hunt holes 1-2 (7 overhead putts incl. the round's first, 6 normal-view putts, 6 fringe putts, 6 chips)
  before the pause. The catcher saw no flip. Its only events were "rise" glides when my script teleports the ball
  to a new spot (startCamTween(.8) hop: a setup artifact, not a candidate). The rows file was not written (it is
  written at course end).
- A first DPR 3 run crashed the renderer (OOM, box shared). Use DPR 1, or DPR 3 on one course only.

## Suspects not yet tested (from reading the code)
1. **Normal-view putt that rolls back** (sloped green, putt that stalls and comes back): PUTT_CAM_UP only covers
   `S.fromTop`. A putt from the normal view has a chase cam 6.6 yd up and 0.75 yd behind the ball (~84 deg down). If
   the ball rolls back under the lagging camera (camera follows at 2/s, look at 7/s), the look passes under the camera
   and the picture flips. Scenario `rb` in hunt.js aims uphill on the steepest spot with 45-85% power. Not reached yet.
2. **Flight → glide handoff**: a short putt from the overhead view that ends while the held up (PUTT_CAM_UP band) still
   differs from the look direction. finishShot's glide (updateCamera, plain world-up lookAt) would snap on its first
   frame. Look for frames where rt is large at the flight → result/aim change.
3. updateCamera glides (camTween straight or CAM_ORBIT) and aimT swing<->overhead blends between two near-vertical
   views. Linear lerp of pos/look can only cross under if the two offsets are nearly opposite, which CAM_ORBIT should
   catch (> 50 deg). Low odds.
4. Pin cam (PC_NICE 'BD') ending → glide to the putt view: views are low; low odds of a flip, but check rises.

## Next steps
1. If Neil's ?prof log has a "flip" event, read its header (view, last shot, overhead or not, lie) and dn/rt rows, then
   go straight to that path.
2. Otherwise resume the hunt on a quiet box:
   `APPDIR=<app> node t/hunt.js <port> out/h390 390x844 1 hunt,riviera,osler 1 'po:7,pn:6,pf:6,ch:7,ap:7,ho:3,rb:6'`,
   then `python3 t/han.py out/h390` (flips >= 25 deg/frame, rises, closest-to-vertical per scenario). Then 430x932 and
   375x667 (DPR 1), one DPR 3 course, and the tutorial on phones with touch:
   `TOUCH=1 APPDIR=<app> node t/pcj.js <port> <out> 390x844 1 0 3 'prof&pr=.3' 0`.
   Rebuild app on current main + nothing else (the catcher is in main now).
3. Likely fix shape if 1 or 2 is confirmed: generalise PUTT_CAM_UP to every putt flight (`S.putt || S.fromTop`). Hold
   the up from the previous frame's camera (flattened) rather than a stored one, and use the same held up in updateCamera
   while a glide / aimT blend is running, so the handoff is continuous. Flag-gated, null = as before.

Scripts: t/hunt.js (scenarios po/pn/pf/ch/ap/ho/rb, per-frame quaternion log, catcher events harvested per scenario),
t/han.py (analysis), t/pcj.js (tutorial; PHONE + TOUCH), t/rp.js, t/sum.py, t/an.py. Builds: app74 (v0.72 + catcher),
app74x (same, PUTT_CAM_UP off).

## 15 Dec, v0.97 log and v0.99
- Neil, v0.97 `?prof` log: "my last putt kinda did one", "jumped up I think". The catcher (v0.74) flagged only two
  full-shot rises, which are the normal glide back to the ball (glide 0..1.5, y up ~35-70 yd and back over ~1.4 s).
  Nothing on the putts: no step, pitch turn, rise or flip over their thresholds.
- v0.99 PROF_CAMJ3: the log's "putt cameras" section: each putt from the stroke to 2.5 s after the ball stops, with
  rise / drop from the start, yaw / pitch / fov swing, biggest one-frame step and turn (and when, which view), and the
  views passed. Sideways turns caught too. With his next log, read the putt whose rise is large and its stepAt / view
  changes (flight>result@ms): a rise at the flight->result handoff points at suspect 2 above.

## 16 Dec, v1.17: the second path found
- Neil's desktop `?prof` log (v1.16, 1799x911, 30 Hz, Peach National 1): two 180° flips, each in the first frames of a
  putt struck from the overhead view (aimT 1, dn 2.3° from straight down), then a ~140° turn back ~0.3 s later.
- Cause: puttCamLook eases the held screen-up toward the look's horizontal direction while r = hh/dy is between lo and
  hi. The wide desktop overhead framing has the camera a touch past its look point, so that direction is the OPPOSITE
  of the screen-up: the ease flips the picture in 1-2 frames (fast at 30 Hz), and flips it back once the chase camera
  moves behind the ball. Reproduced in isolation (flip/sim.js: camera at 50 up, screen-up +z, look at -z): v1.16 turns
  180 then back; v1.17 holds.
- Fix (v1.17, PUTT_CAM_UP.hold): while the look points against the held screen-up, hold it; resume when it comes round.

## 16-17 Dec, v1.30: the root fix (CAM_UP + STRIKE_ONCE), patch tools/patches/v1_30_putt_flip.py
- Neil's Android tablet `?prof` log (v1.24): flips of 142-159 deg mid-roll on Peach National 11 / 13, 0.1 deg from
  straight down, and the putts were NOT marked "top". Why: a touch pointermove carries several coalesced samples, and
  swingSample struck (impact -> launch) for every sample past the start line. The second strike ran with aimT already 0,
  so fromTop was false and v1.17's PUTT_CAM_UP never applied. It replaced the first strike's shot with identical
  power and tempo (the samples share a timestamp), played the strike sound twice, and sent multiplayer packets twice.
  Reproduced with CDP touch events: 2 launchPutt calls, then a 160-180 deg flip.
- STRIKE_ONCE: the samples are noted, and one strike happens once the event's samples are all in, from the last
  sample past the line (the values players got before).
- CAM_UP: every in-play camera aim goes through camAim(look) (gm-shot): updateCamera, updateFlight, the pin cam's
  views, PC_FLYIN, nvCam, PC_FLOW's pcOrient, the hole-start snaps. Clear of vertical it gives exactly the plain lookAt. Within ~24 deg of
  straight down OR up (a high wedge over a low camera also spun 60-90 deg a frame) the screen-up carries over from the
  last frame and turns at most 360 deg/s. Looking back against it, it is held until the view is clear. A view at rest
  settles onto the plain picture. A cut starts from the plain picture. PUTT_CAM_UP is only the fallback when CAM_UP is null.
- PROF_CAMJ4: ?prof flags one-frame turns >= 20 deg and console.warns "[camj] ...".
- Stress test: tools/perf/putt_flip_stress.js (see its header).
