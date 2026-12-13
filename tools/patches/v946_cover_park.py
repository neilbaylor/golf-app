"""screens_v1_coverpark (perf agent 'screens', 13 Dec): the home screen idles behind the MP lobby and Season's screens.
Both are opaque and cover the whole home screen (glCovered: COVER_SKIP already skips the 3D draw under them), yet underneath
 - the title's letters (letterHop, 8) and the picked golfer's head bob (faceBob) kept running: a restyle of them every frame;
 - TITLE_PIN's rAF read the title's box every frame, which forced that restyle (and a layout when one was due) inside the rAF:
   the biggest item in Season's long frames in the Trophy Room (LoAF 'tick' with 150-410 ms of forced style/layout in 4 s);
 - HOMEAV kept typing the hidden golfer's speech bubble and moving its eyes and mouth (SVG attribute writes, ~10 a second).
COVER_PARK: while the cover is up (the same glCovered check, once a frame, now made at the top of the home frame and kept in
_cov.on) the letters and the bob are paused and put back on their own clock (their original start times) the frame the cover
goes, before anything is uncovered (INTRO_TITLE_PARK's way): the frames they show are the ones they would have shown.
TITLE_PIN skips its read while Season is open, the lobby is up and covering, or the intro's opaque cover is up (INTRO.glHid,
the cover INTRO_TITLE_PARK already pauses the letters under); it reads again the frame any of them goes.
COVER_AV: HOMEAV's talk and blinks wait while covered and carry on from there (nothing of it can be seen meanwhile).
COVER_PARK = false / COVER_AV = false: as before. Run from the repo root: python3 tools/patches/screens_v1_coverpark.py"""
import pathlib, sys
R = pathlib.Path(sys.argv[1]).resolve() if len(sys.argv) > 1 else pathlib.Path(__file__).resolve().parents[2]
def edit(p, pairs):
    f = R / p; s = f.read_text()
    for a, b in pairs:
        if b in s: continue
        assert s.count(a) == 1, (p, a[:90], s.count(a)); s = s.replace(a, b)
    f.write_text(s)
edit('src/js/gm-loop.js', [
("const COVER_SKIP = true;\nconst _cov = {};\n",
 "const COVER_SKIP = true;\nconst _cov = {};\n"
 "const COVER_PARK = true; /* screens_v1 (perf, 13 Dec): under the MP lobby and Season's screens (opaque, covering: glCovered) the home title's letters and the picked golfer's bob are paused and put back on their own clock (their original start times) the frame the cover goes, before anything shows (as INTRO_TITLE_PARK); TITLE_PIN skips its box read meanwhile (_cov.on). Unseen restyles every frame, gone. false = as v940 */\n"
 "const COVER_AV = true; /* screens_v1: HOMEAV (the hidden golfer's speech bubble, eyes and mouth) waits while covered and carries on from there. false = as v940 */\n"
 "const CPK = { m: null, n: 0 }; /* COVER_PARK: the animations it paused, with their start times */\n"
 "function cpPark() { if (CPK.n++ % 10) return; const M = CPK.m || (CPK.m = new Map()); for (const s of document.querySelectorAll('#bootTitle span, #bunch .face.sel svg.avHeadL')) for (const a of s.getAnimations()) { if (a.playState !== 'running' || a.startTime === null || M.has(a)) continue; M.set(a, a.startTime); a.pause(); } } /* COVER_PARK (re-checked every 10 frames: a pick made in the lobby starts a new bob) */\n"
 "function cpWake() { CPK.n = 0; const M = CPK.m; if (!M || !M.size) return; for (const [a, st] of M) { if (a.playState !== 'paused' || !a.effect) continue; try { a.startTime = st; } catch (e) {} } M.clear(); } /* COVER_PARK: on their own clock again */\n"),
("    homeCam(dt); HCL.update(true, t); CRITTERS.update(dt, t); HOMEAV.update(dt); if (HOME_NO_READ)",
 "    const _cvr = COVER_SKIP && glCovered(); if (COVER_PARK) { _cov.on = _cvr; if (_cvr) cpPark(); else cpWake(); } /* COVER_PARK (glCovered once a frame, as before, made first) */\n"
 "    homeCam(dt); HCL.update(true, t); CRITTERS.update(dt, t); if (!(COVER_AV && _cvr)) HOMEAV.update(dt); /* COVER_AV */ if (HOME_NO_READ)"),
("    const _hd = !(COVER_SKIP && glCovered()) && hfpsOK(now);",
 "    const _hd = !_cvr && hfpsOK(now);"),
("  if (FF_UNSTICK && G.ff && !FFP.size) G.ff = false; /* FF_UNSTICK",
 "  if (COVER_PARK && _cov.on) { _cov.on = false; cpWake(); } /* COVER_PARK: never held into a round */\n  if (FF_UNSTICK && G.ff && !FFP.size) G.ff = false; /* FF_UNSTICK"),
])
edit('src/index.html', [
("var y0 = null, off = 0, w0 = innerWidth, tick = function () {",
 "var y0 = null, off = 0, w0 = innerWidth, H0 = document.documentElement, lob = null, cov = function () { if (typeof COVER_PARK === 'undefined' || !COVER_PARK) return false; if (H0.classList.contains('seaOpen')) return true; if (typeof INTRO !== 'undefined' && INTRO.on && INTRO.glHid) return true; lob = lob || document.getElementById('mpLobby'); return !!(lob && !lob.hidden && typeof _cov !== 'undefined' && _cov.on); } /* COVER_PARK (screens_v1): Season open, the intro's opaque cover up (INTRO_GL_HIDE), or the lobby up and covering */, tick = function () {"),
("if (b.classList.contains('fontOk') && !b.classList.contains('done')) { var y = t.getBoundingClientRect().top - off;",
 "if (b.classList.contains('fontOk') && !b.classList.contains('done') && !cov()) { var y = t.getBoundingClientRect().top - off;"),
])
print('screens_v1_coverpark: applied')
