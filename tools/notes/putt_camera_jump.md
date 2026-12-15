# Putt camera jump — parked (14 Dec)

**Report (Neil, 14 Dec, iPhone, ~v0.25):** "sometimes after putting the camera jumps up and then jumps back down into
putt view very quickly." Later: maybe only the first putt of the game (not sure; couldn't repro that), maybe when the
ball is on the fringe. He has seen it "lots of times".

**Status:** not reproduced; parked by Neil (21:47). Pick up when he sends a `?prof` report that shows it.

## What was tried (agent, headless Chromium + swiftshader)
- Per-frame log of camera pos/quat, G.view/mode/lie, aim blend, glide, aim frame, caddie set-up, card, build activity,
  plus a pixel row/column read-back after every draw (to catch a one-frame glitch the numbers wouldn't show).
- Real swings on Osler 1-2 (3 runs, with and without ANGLE parallel compile, so ASYNC_COMPILE's path ran); ~70
  scripted putts/chips (short, long, off onto the fringe, from the fringe, chips ending on green / fringe, 24 random),
  hole 1, 1x and 4x CPU, caddie forced to slice over many frames; hole-2 prebuild finishing during the hole-1 putt view.
- Result: no step, no one-frame glitch, one draw to screen per frame, no canvas/aspect change. Warm-up draws
  (ASYNC_COMPILE, warm, warmOne) all scissored and restore camera/hole state.
- Minor: after a missed putt the caddie's pick lands one frame late, so the glide aims at the old target for one frame
  then restarts (mm-scale on device). Putt-to-putt glides overshoot their landing height by <= 0.24 yd (~2%).

## Likely causes, ranked
1. **The glide "hop" when a chip/pitch stops on the green** (since at least v821): no card, the camera glides straight
   to the putt view and, when the new view faces within 50 deg of the old one, adds a hop of 0.3 x the camera's travel.
   One test chip (leaving a 2.4-yd putt): camera rose 6.5 -> 12.1 yd, settled 9.2 yd, within ~1 s. Fits "fringe" if he
   chipped from there; doesn't fit "after putting". Fix if confirmed (Neil's call, it's a deliberate effect): no hop
   when the glide ends in the overhead putt view.
2. Device-only: an iOS Safari viewport/toolbar change while the putt view is still, or a stall mid-glide (hole-2 build).
3. The first-frame caddie lag above, if the phone's caddie is much slower than his logs show.

## The catcher (shipped, v0.30, tools/patches/v0_30_cam_jump_prof.py)
Only with `?prof`: a ring buffer of drawn frames (not full-shot flights or home); the report gets a "camera jumps"
section flagging step / rise / turn / size events with frames from 0.8 s before to 0.6 s after (camera, view, mode, lie,
glide progress, aim frame / glide start, caddie, card, build and shader activity). Without `?prof` nothing runs.

Agent scratch (scripts and per-frame logs): scratchpad/agents/puttjump/ (t/pj.js, t/real.js, out/r2/res.json = the chip hop).
