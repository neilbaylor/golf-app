# perf_v1 (perf agent, 11 Dec): changes from the perf pass, each behind its own flag. Run from the repo root: python3 tools/patches/perf_v1.py
# Every replacement asserts its count, so a source that has moved on stops the patch instead of half-applying it.
import os
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
def rep(path, a, b, n=1):
    p = os.path.join(ROOT, path); s = open(p, encoding='utf-8').read(); c = s.count(a)
    assert c == n, f'{path}: expected {n} of {a[:90]!r}, found {c}'
    open(p, 'w', encoding='utf-8').write(s.replace(a, b))

# ---- FPS_CAP (Neil 11 Dec: in iPhone Low Power Mode the readout says "30/60 fps", should be 30/30) ----
# iOS Low Power Mode caps requestAnimationFrame at 30 Hz. The scaler only knew 120 / 90 / 60 Hz budgets (8.33 / 11.1 / 16.7 ms), so at a
# steady 33 ms every frame was "late" (over 16.7 x 1.3) and the resolution stepped down every 2.5 s to the floor for nothing (bench, 30 Hz cap:
# 2x -> 0.75x in 12 s, chip "30/60 fps · 0.75×"; PR_REMEMBER then saved 0.75x for the next visit). A lower resolution can't beat an OS cap.
# Now: when the last 60 frame intervals are steady at ~33 ms (p10 and p90 within 30-36 ms) and the game's own work in the frame is light
# (p75 under 12 ms), the scaler tests it once: it drops to the floor (or, already at the floor, steps up .25) for 60 frames. Timing unchanged
# = resolution isn't what holds the frame rate: 30 Hz is the cap, the budget becomes 33.3 ms (chip 30/30) and the resolution goes back up
# (to where it was; to full after a test up). Timing changed = a GPU-bound phone: it carries on stepping down exactly as before (one step below
# where it was, no new test for 60 s); a test up that made it slower goes back and isn't tried again this visit. When the cap lifts (frames
# under 30 ms again) the 60 / 90 / 120 Hz budget comes back by itself. Bench (tools/perf cap.js): 30 Hz cap 2x held, chip 30/30;
# GPU-bound phone at 2x steps down to 1.5x and 60/60 as before. null = as before.
rep('src/js/gm-loop.js', "const SC = { prev: 0, slow: 0, fast: 0, cool: 0, hist: [], budget: 16.7 };",
    "const FPS_CAP = { lo: 30, hi: 36, work: 12, n: 60, retry: 60000 }; /* FPS_CAP (perf agent, Neil 11 Dec: iPhone Low Power Mode read \"30/60 fps\" and stepped the resolution down to the floor for nothing: iOS caps the frame rate at 30 Hz there and a lower resolution can't beat it): frame intervals steady at lo-hi ms (p10 and p90 of the last n) with the game's own frame work light (p75 under work ms) set off one test: the resolution goes to the floor (at the floor: .25 up) for n frames; no change in timing = an OS cap: the budget is 33.3 ms (the chip reads 30/30) and the resolution goes back up; faster = GPU-bound: stepping down carries on as before (no new test for retry ms, doubling after each such result); never right after a step up (its frames were faster a step down). The cap lifting (frames under lo ms) brings back the 60 / 90 / 120 Hz budget. null = as before */\n"
    "const SC = { prev: 0, slow: 0, fast: 0, cool: 0, hist: [], budget: 16.7 };")
rep('src/js/gm-loop.js', "  SC.hist.push(ft); if (SC.hist.length > 90) SC.hist.shift();\n",
    "  SC.hist.push(ft); if (SC.hist.length > 90) SC.hist.shift();\n"
    "  if (FPS_CAP) { const W = SC.wk || (SC.wk = []); W.push(SC.f0 ? performance.now() - SC.f0 : 0); if (W.length > 90) W.shift(); SC.since = (SC.since || 0) + 1; } /* FPS_CAP: the game's own work in each measured frame (frame start to here), beside SC.hist; frames since the last resolution change */\n")
rep('src/js/gm-loop.js', "SC.budget = best < 9.5 ? 8.33 : best < 12.5 ? 11.1 : 16.7; }\n",
    "SC.budget = best < 9.5 ? 8.33 : best < 12.5 ? 11.1 : 16.7; }\n"
    "  if (FPS_CAP && fpsCap(now)) return; /* FPS_CAP: no other step while a 30 Hz test waits or runs */\n")
rep('src/js/gm-loop.js', "// resolution changes resize the canvas, which wipes it: do it at the START of a frame",
    "function fpsCap(now) { /* FPS_CAP: once a frame, after the budget is learnt; true = the usual step up / down waits (counted in place: no per-frame arrays) */\n"
    "  const K = FPS_CAP, C = SC.cap || (SC.cap = { on: false, probe: null, no: 0 }), H = SC.hist, W = SC.wk || [], m = Math.min(K.n, SC.since || 0, H.length, W.length); if (C.on) SC.budget = 33.3;\n"
    "  let nLo = 0, nHi = 0, nW = 0; for (let i = H.length - m, j = W.length - m; i < H.length; i++, j++) { const f = H[i]; if (f < K.lo) nLo++; else if (f > K.hi) nHi++; if (W[j] >= K.work) nW++; } /* (only frames at the resolution now) */\n"
    "  const full = m >= K.n, steady = nLo <= m * .1 && nHi <= m * .1, light = nW <= m * .25; /* p10 >= lo, p90 <= hi; p75 of the work under work ms */\n"
    "  const note = t => { try { (SC.log || (SC.log = [])).push([Math.round(performance.now() / 1000), glPR, SC.pending || glPR, t]); if (SC.log.length > 30) SC.log.shift(); } catch (e) {} };\n"
    "  if (C.probe) { if (!full) return true; const P = C.probe; C.probe = null;\n"
    "    if (steady) { C.on = true; SC.budget = 33.3; const to = Math.max(P.from, glPR, P.dir > 0 ? GLMAX : 0); SC.pending = to !== glPR ? to : 0; note('30 Hz cap: resolution held'); } /* no change: an OS cap */\n"
    "    else if (P.dir < 0) { SC.pending = Math.max(PR_FLOOR, P.from - .25); SC.cool = 2500; SC.lastDrop = now; C.neg = (C.neg || 0) + 1; C.no = now + K.retry * Math.pow(2, C.neg - 1); note('not a cap: steps down as before'); } /* faster at the floor: GPU-bound, one step below where it was (as before) */\n"
    "    else { SC.pending = P.from; C.no = Infinity; note('not a cap: back down'); } /* slower a step up: back, not tried again */\n"
    "    return true; }\n"
    "  if (C.on) { if (full && nLo > m * .1) { C.on = false; C.no = 0; SC.budget = 16.7; H.length = 0; W.length = 0; if (SC.ownH) SC.ownH.length = 0; SC.since = 0; note('30 Hz cap lifted'); } return false; } /* (lifted: the frames start again, so the capped ones can't read as late ones; the screen's own rate is learnt again from the new ones) */\n"
    "  if (now < C.no || m < 20 || now - (SC.upAt || -1e9) < 20000) return false; /* (just stepped up: frames were faster a step down, so it isn't a cap; the usual step down follows) */ if (!full) return m - nLo - nHi >= m * .8; /* (looks like 30 Hz so far: wait for the whole window before any step) */\n"
    "  if (!steady || !light) return false; if (glPR > PR_FLOOR) { C.probe = { from: glPR, dir: -1 }; SC.pending = PR_FLOOR; } else if (glPR < GLMAX) { C.probe = { from: glPR, dir: 1 }; SC.pending = Math.min(GLMAX, glPR + .25); } else return false;\n"
    "  note('30 Hz? testing'); return true; }\n"
    "// resolution changes resize the canvas, which wipes it: do it at the START of a frame")
rep('src/js/gm-loop.js', "glPR = SC.pending; renderer.setPixelRatio(glPR); if (PR_REMEMBER && !MENU.on)",
    "glPR = SC.pending; if (FPS_CAP) SC.since = 0; /* FPS_CAP */ renderer.setPixelRatio(glPR); if (PR_REMEMBER && !MENU.on && !(FPS_CAP && SC.cap && SC.cap.probe))")
rep('src/js/gm-loop.js', "function frame(now) {\n  if (DIAL_LAZY",
    "function frame(now) {\n  if (FPS_CAP) SC.f0 = performance.now(); /* FPS_CAP: the frame's own work starts */\n  if (DIAL_LAZY")

print('perf_v1 ok')

# ---- CULL_LIST_GHOST (perf agent, Neil's v876 slow-tablet ?prof log: updateCull is the most sampled function of the game's own script) ----
# CULL_LIST walks only the instances of the cells the frustum doesn't reject. It was switched off for EVERY culled group whenever GHOST_LINE
# had a crown to show see-through (the aim and swing views, whenever the yellow line passes under a crown near the ball): then every group
# walked all its instances, rejected cells included, only so a crown group could keep the see-through copies of crowns in rejected cells.
# Only crown groups do anything in a rejected cell, so every other group (tufts, lip mops, bushes, heather, mounds: most of the instances)
# keeps CULL_LIST then; crown groups walk as before. The same instances drawn, in the same slots, the same see-through copies in the same
# order. Bench (tools/perf cull3.js, Coniferous 1, aim-view camera sweep, 500 poses): instances walked in rejected cells per pass, see report.
# false = as before.
rep('src/js/gm-course.js', "const IT = CULL_LIST && RJ && !_gho.size ? cullIter(C, RJ) : null, NI = IT ? C.cc.itn : C.n; /* CULL_LIST */",
    "const IT = CULL_LIST && RJ && (!_gho.size || (CULL_LIST_GHOST && !C.crown)) ? cullIter(C, RJ) : null, NI = IT ? C.cc.itn : C.n; /* CULL_LIST (CULL_LIST_GHOST: with crowns see-through, only the crown groups walk their hidden cells) */")
rep('src/js/gm-course.js', "const FSR = { k: 0, ch: false, lo: 1e9, hi: -1, kf: 0, chf: false, flo: 1e9, fhi: -1 };",
    "const CULL_LIST_GHOST = true; /* CULL_LIST_GHOST (perf agent, Neil's v876 tablet log: updateCull the most sampled function of the game's own script): while GHOST_LINE shows a crown see-through, only crown groups walk the instances of their hidden cells (for the see-through copies); every other group keeps CULL_LIST (only the cells in view). The same instances, slots and see-through copies. false = as before (every group walked every instance then) */\n"
    "const FSR = { k: 0, ch: false, lo: 1e9, hi: -1, kf: 0, chf: false, flo: 1e9, fhi: -1 };")
print('perf_v1 CULL_LIST_GHOST ok')

# ---- SND_WARM (perf agent, Neil's hunch 11 Dec: "the first sound played might cause a stutter") ----
# Measured on a cold page (tools/perf audio.js, desktop, no CPU throttle): the session's first SND.strike took 24.3 ms of script inside the
# launch frame; the next ones 9.8 and 5.1 ms (the first land 1.0 ms, then 0.3-0.4). The context itself is made by AUDIO_PREWARM (or, when the
# first tap comes before it, inside the tap: 46.5 ms). The first strike pays for its graph's first build: the waveshaper's curve, the first
# node of each kind on the context, and its code's first runs. Now, an idle moment after the context is made (prewarm or first tap), one
# driver strike, one iron strike, one putt and two landings are built once into a gain node that goes nowhere: nothing is connected to the
# speakers, so nothing is heard and nothing plays before the first tap (the context may still be suspended); the sounds' own random numbers
# are SND's own (never Math.random). false = as before.
rep('src/js/gm-shot.js', "const AUDIO_PREWARM = { delay: 1500 };",
    "const SND_WARM = { delay: 400 }; /* SND_WARM (perf agent, Neil 11 Dec 'the first sound might cause a stutter': the first strike's script was 24 ms in the launch frame on a cold page, later ones 5-10): delay ms after the audio context is made, in an idle moment, a driver, an iron, a putt and two landings are built once into a gain that goes nowhere (silent, nothing reaches the speakers), so the first real strike doesn't pay for its graph's first build. null = as before */\n"
    "const AUDIO_PREWARM = { delay: 1500 };")
rep('src/js/gm-scenery.js', "bus = ac.createGain(); bus.gain.value = .9; bus.connect(ac.destination); noise(ac); return true;",
    "bus = ac.createGain(); bus.gain.value = .9; bus.connect(ac.destination); noise(ac); if (SND_WARM) sndWarm(ac); return true;")
rep('src/js/gm-scenery.js', "  function sndMk() { /* AUDIO_PREWARM: make the context, bus and noise (no gesture needed: a context made outside one starts suspended) */",
    "  function sndWarm(c0) { /* SND_WARM: the strike / putt / landing graphs built once, silently (into a gain connected to nothing), in an idle moment */\n"
    "    setTimeout(() => { const f = () => { try { if (ac !== c0) return; const sink = c0.createGain(), t = c0.currentTime + .5;\n"
    "      strike(c0, sink, t, { club: 0, mode: 'full', lie: 'tee', p: 1, q: 1, tq: 'perfect', flub: null, wood: true }); strike(c0, sink, t, { club: 6, mode: 'full', lie: 'fairway', p: 1, q: .8, tq: 'good', flub: null, wood: false }); strike(c0, sink, t, { mode: 'putt', p: .5, v: 2.5, tq: 'good' });\n"
    "      land(c0, sink, t, 'fairway', .7); land(c0, sink, t, 'green', .5); } catch (e) {} }; if (window.requestIdleCallback) requestIdleCallback(f, { timeout: 3000 }); else f(); }, SND_WARM.delay); }\n"
    "  function sndMk() { /* AUDIO_PREWARM: make the context, bus and noise (no gesture needed: a context made outside one starts suspended) */")
print('perf_v1 SND_WARM ok')

# ---- HOME_CULL_DRAWN (perf agent, Neil's v876 slow-tablet ?prof log: home 68 fps on a 90 Hz screen, updateCull the most sampled function, cull 1.4 ms a home frame) ----
# The home fly-over is drawn at HOME_FPS (30) but updateCull ran on every refresh (90 or 120 a second), so 2 of 3 (3 of 4) passes culled for a
# frame that was never drawn. It now runs on the frames that draw, just before the draw, from the camera as drawn (the camera, critters,
# clouds and the rest still move every refresh). Each drawn frame culls exactly as before: the same instances with the same matrices; only the
# order of instances inside one instanced draw can differ (slots follow the passes, as MOCK_FIXED_SLOTS already allows), which shows only where
# two surfaces of one draw meet at exactly equal depth. updateCull passes on the home screen: HOME_FPS a second instead of the refresh rate
# (90 Hz tablet: 30 instead of 90; 120 Hz iPhone: 30 instead of 120). false = as before.
rep('src/js/gm-loop.js', "    updateCull(); { const ch = Math.max(0, camera.position.y - (AUGD ? groundHeight(camera.position.x, -camera.position.z) : TERRAIN_BASE)); scene.fog.near = 240 + ch * 2.4; scene.fog.far = 1050 + ch * 3.2; } HLOOK.set(true); /* HOME_LOOK */",
    "    if (!HOME_CULL_DRAWN) updateCull(); { const ch = Math.max(0, camera.position.y - (AUGD ? groundHeight(camera.position.x, -camera.position.z) : TERRAIN_BASE)); scene.fog.near = 240 + ch * 2.4; scene.fog.far = 1050 + ch * 3.2; } HLOOK.set(true); /* HOME_LOOK */")
rep('src/js/gm-loop.js', "    const _hd = !(COVER_SKIP && glCovered()) && hfpsOK(now); if (_hd && FULL_WARM_BG",
    "    const _hd = !(COVER_SKIP && glCovered()) && hfpsOK(now); if (HOME_CULL_DRAWN && _hd) updateCull(); /* HOME_CULL_DRAWN: only for a frame that is drawn */ if (_hd && FULL_WARM_BG")
rep('src/js/gm-loop.js', "function frame(now) {\n",
    "const HOME_CULL_DRAWN = true; /* HOME_CULL_DRAWN (perf agent, Neil's v876 tablet log: home 68 fps at 90 Hz, updateCull the most sampled function): the home fly-over is drawn at HOME_FPS, and updateCull now runs only on the frames that draw (it ran every refresh: 2 of 3 passes at 90 Hz, 3 of 4 at 120, for frames never drawn). Each drawn frame culls as before. false = as before */\n"
    "function frame(now) {\n")
print('perf_v1 HOME_CULL_DRAWN ok')

# ---- SCALE_BACKOFF (Neil 11 Dec 23:22 on his slow tablet's render scale bouncing 1 <-> 1.5 all game, 10 changes in 241 s ending "held down":
# "once you've bounced down, stay down a bit longer") ----
# The step up's wait is a backoff: after a step down the smooth count starts again from 0 and a step up needs w0 (8 s) of smooth frames in
# the heavy views (swing, flight, fly-over: the ones that set the limit; heavy: false = every view) and at least 30 s since the drop (kept
# from before); each step up that has to come back down within fail ms (20 s) doubles the wait (8 -> 16 -> 32 -> 60 s, max). The wait goes
# back to 8 s after stable ms (60 s) at the higher scale with no step down, and on a new round (hole: true = on every hole, as first asked:
# measured, it undoes the backoff, a hole lasting about a minute). A step up only happens at a calm moment (aim, putt, address, the result
# card: never mid-swing, in flight or in the fly-over), where its resize hitch is hidden. Steps DOWN are exactly as before. PR_UP_EASE's
# visit-long hold after a failed step up is replaced by the backoff while this is on. Bench: tools/perf sim.js (the game's own scaler code
# against a scripted round and a GPU model of Neil's 90 Hz tablet: 1.5x fine in calm views, late in heavy ones): see report. null = as before.
rep('src/js/gm-loop.js', "  if (SC.cool > 0 || nL < 60) return;",
    "  if (SCALE_BACKOFF) { const B = SCALE_BACKOFF; if (B.heavy && upFrac < .08 && scCalm()) SC.smooth = Math.max(0, (SC.smooth || 0) - ft); /* heavy: the smooth count only runs in the views that set the limit (swing, flight, fly-over) */\n"
    "    let k = '', nr = false; try { k = B.hole ? CID + ':' + HOLE_N : CID; nr = HOLE_N < (SC.bh || 0); SC.bh = HOLE_N; } catch (e) {} if (SC.bk !== k || nr || !SC.bw) { SC.bk = k; SC.bw = B.w0; } /* a new round (or course; with hole: every hole): the wait starts again at w0 */\n"
    "    if (SC.upAt && !SC.bwOk && now - SC.upAt > B.stable && (SC.lastDrop || -1e9) < SC.upAt) { SC.bw = B.w0; SC.bwOk = true; } } /* SCALE_BACKOFF: stable ms at the higher scale: back to w0 */\n"
    "  if (SC.cool > 0 || nL < 60) return;")
rep('src/js/gm-loop.js', "SC.cool = 2500; SC.lastDrop = now; if (PR_UP_EASE && now - (SC.upAt || -1e9) < 60000) SC.noUp = true; }",
    "SC.cool = 2500; SC.lastDrop = now; if (PR_UP_EASE && now - (SC.upAt || -1e9) < 60000) SC.noUp = true; if (SCALE_BACKOFF) { SC.smooth = 0; if (now - (SC.upAt || -1e9) < SCALE_BACKOFF.fail) { SC.bw = Math.min(SCALE_BACKOFF.max, (SC.bw || SCALE_BACKOFF.w0) * 2); try { (SC.log || (SC.log = [])).push([Math.round(performance.now() / 1000), glPR, SC.pending, 'step up failed: next wait ' + Math.round(SC.bw / 1000) + ' s']); } catch (e) {} } } } /* SCALE_BACKOFF: the smooth count starts again; a step up that came back down within fail ms doubles the wait */")
rep('src/js/gm-loop.js', "  else if (SC.smooth > 8000 && !(PR_UP_EASE && SC.noUp) && glPR < (HOME_PR_CAP",
    "  else if ((SCALE_BACKOFF ? SC.smooth > SC.bw && scCalm() : SC.smooth > 8000 && !(PR_UP_EASE && SC.noUp)) && glPR < (HOME_PR_CAP")
rep('src/js/gm-loop.js', " && now - (SC.lastDrop || -1e9) > 30000) { SC.pending = Math.min(",
    " && now - (SC.lastDrop || -1e9) > (SCALE_BACKOFF ? SCALE_BACKOFF.after : 30000)) { SC.pending = Math.min(")
rep('src/js/gm-loop.js', "SC.cool = 4000; SC.smooth = 0; SC.upAt = now; }",
    "SC.cool = 4000; SC.smooth = 0; SC.upAt = now; SC.bwOk = false; }")
rep('src/js/gm-loop.js', "// resolution changes resize the canvas, which wipes it: do it at the START of a frame",
    "function scCalm() { try { if (MENU.on || FLY.on || SW.phase !== 'idle') return false; if (G.view !== 'flight') return true; const r = SC.resEl || (SC.resEl = $('#result')); return !!r && !r.hidden; } catch (e) { return false; } } /* SCALE_BACKOFF: a calm moment for a step up (aim, putt, address, the result card): never mid-swing, in flight or in the fly-over */\n"
    "// resolution changes resize the canvas, which wipes it: do it at the START of a frame")
rep('src/js/gm-loop.js', "const SC = { prev: 0, slow: 0, fast: 0, cool: 0, hist: [], budget: 16.7 };",
    "const SCALE_BACKOFF = { w0: 8000, max: 60000, fail: 20000, stable: 60000, after: 30000, heavy: true, hole: false }; /* SCALE_BACKOFF (Neil 11 Dec 23:22, his slow tablet's render scale bouncing 1 <-> 1.5 all game: \"once you've bounced down, stay down a bit longer\"): after a step down the smooth count starts again and a step up needs w0 ms of it (counted only in the heavy views, swing / flight / fly-over, with heavy) and at least after ms since the drop; each step up that comes back down within fail ms doubles the wait (8, 16, 32, 60 s max); back to w0 after stable ms at the higher scale with no drop, or on a new round (hole: true = every hole). A step up only at a calm moment (aim, putt, address, the result card), never mid-swing, in flight or in the fly-over. Steps down as before. null = as before (30 s after a drop + 8 s smooth, PR_UP_EASE's hold) */\n"
    "const SC = { prev: 0, slow: 0, fast: 0, cool: 0, hist: [], budget: 16.7 };")
print('perf_v1 SCALE_BACKOFF ok')
