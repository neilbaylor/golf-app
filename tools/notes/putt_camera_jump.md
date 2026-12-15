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
