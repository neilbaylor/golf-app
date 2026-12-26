# Caddie worker (project, started 26 Dec, Neil: "Yes see if you can do that", "Yes start on it after aim fix")

Goal: the caddie's set-up for a shot (club, aim, line) worked out on a background thread, so a hard spot
(a pitch from the rough by the green, a shot out of the pines) no longer hides the aim line for a second or more
on the slow tablet. The advice must stay identical, shot for shot.

## What was measured (v3.08-v3.09, headless Chrome, Peach 10)

- A set-up from ~30 spots: median 34 ms, worst 390-510 ms (pitch from rough near the green; pine lies ~250 ms).
  Neil's Adreno tablet: usual ~90 ms on the clock, worst 1.2-1.3 s (624 ms of work in 116 slices).
- Time goes to ground-height lookups (groundHeight / terrainH / relief0 / hAt / inPoly) and trial flights
  (planShotG, fthStep, fly). No single cacheable piece: it is real search work, already tuned (CADDIE_FAST..5).
- Code the set-up reaches (tools/caddie_worker/closure.js, acorn + eslint-scope, whole statements, with the
  `__SP.x = () => ...` start-up pieces followed): 717 statements, ~500 KB of 3.6 MB, once everything that touches
  the page or three.js is cut off. 40 cut points (stubs) are referenced from the pure part:
  `$ ball WIND peg ballShadow store camera ltrLight TUT_M FLY tracer tracerInk rings buzz updateElev holeWord
  raycaster/groundPlane/_hit ltrSync LAB_M fgCfg hkGet hkPut previewPose hudPar fitLieSlope setDistLbl bakeDialSet
  installDialImg dcaBoil HP holeUI ballInCup W _bSide/_bM/_bAim _UP/_fwd/_ax FESCUE_FX camLook camPivot measure AV`.
  Those that carry data the advice reads need a data-only stand-in (ball's position, WIND, store); the rest are no-ops.
- The pure part includes the hole's own number set-up (holeAUGD / buildDataHoleG), so the worker can build a
  hole's heights and shapes itself from the course data files (importScripts) instead of being sent them.
- Game state: `G` has 93 fields, all copyable but `caddieFl` (a plan with functions). A set-up writes ~30 of them
  (ball dir fitT D _wa Feff camTween club lie ofT mode caddieFl autoPunch layClr caddieTree drun fullRun pfT sgRob
  pfMiss cfLoss caddieShort shortWarn cfLong cfTry view aimGoal cfUp fatS puttMax).
- Per-hole module state the set-up reads (59 re-assigned variables; BUNKERS FRINGE AUGD FW* GREEN PINE BUSH_GRID
  BUSHES PIN TREES HOLE CID HOLE_N ...): copyable except AUGD's four closures (relief, hAt, wAt, dig), which the
  worker gets by running holeAUGD itself.

## Plan

1. Generator (build time): the pure part as `caddie-core.<hash>.js` + the page constants it needs from
   src/index.html + stubs for the cut points. A stub that is called when it should not be logs it.
2. Proof (headless, no shipping): for a few hundred spots on every course, the worker's set-up and the page's
   give the same ~30 G fields, bit for bit. tools/perf/caddie_same.js is the model.
3. Behind `?caddieworker` (off without it): the set-up is asked of the worker; the page applies the answer and
   builds the one plan it shows. Anything that needs the pick at once (a strike, a club pick, a drag) finishes
   on the page as today, and the worker's answer is dropped. The page's own sliced set-up stays as the fallback.
4. Neil's tablets with `?prof` (caddie set-ups: wall / cpu / slices), then his decision.

Open questions: memory of a second copy of the course data in the worker (load only the course in play);
Safari worker start-up cost; the golfer's skills and settings the set-up reads (through G and store).
