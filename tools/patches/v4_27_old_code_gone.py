"""v4.24, part 2 (Neil 1 Jan 09:51, "You delete all the code around the flags too right?"): the code that only ran with v4_26's 13 links is gone
with them: the "off" branches, the yes/no constants and the checks for them. What runs is what ran for everyone. Kept: the settings objects still
read for their numbers (CARD_KEEP, LANE_AWARE, SWIPE, SHOT_WARM, GRAIN_IN, FLICK_FIX), TILE_KEEP (it asks whether the browser has a store at all)
and MAP_READY (?nomaps). ?probe=ground stays a tool: it takes the ground's shader apart again, the old shader it compared with is gone.
Run again: no change."""
import os
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..')
def rd(f): return open(os.path.join(R, f), encoding='utf-8').read()
def wr(f, s): open(os.path.join(R, f), 'w', encoding='utf-8').write(s)
BAD = []
def ed(f, mark, subs):
    s = rd(f)
    if mark not in s: return
    for a, b, *n in subs:
        n = n[0] if n else 1
        if s.count(a) != n: BAD.append((f, a[:100], s.count(a)))
        s = s.replace(a, b)
    OUT.append((f, s))
OUT = []
ed('src/index.html', '!O.all', [(" || !O.all) return;", ") return;", 2),
  ("if (SWIPE) document.documentElement.classList.add('swipeL');", "document.documentElement.classList.add('swipeL');")])
ed('src/js/gm-flags.js', 'const SIG_ALL', [
  ("const SIG_ALL = true; /* SIG_ALL", "/* SIG_ALL"), ("const a = SIG_ALL && HOLE_SIG &&", "const a = HOLE_SIG &&", 2),
  (": SIG_ALL ? 'by the build (this release has no per-hole fingerprints: tools/hk_sig.js was not run)' : 'by the build'}", ": 'by the build (this release has no per-hole fingerprints: tools/hk_sig.js was not run)'}"),
  (" false = signed by the build, as v2.78 */", " */"),
  ("const SWP_EARLY = true; /* SWP_EARLY", "/* SWP_EARLY"), ("every load). false = as before */", "every load) */"),
  ("const TINT_FAST = true; /* on since v3.56 (tablet: median 0.5 ms saved, 8 of 9 stands; false = the old shader;", "/* TINT_FAST: for everyone since v3.56 (tablet: median 0.5 ms saved, 8 of 9 stands;"),
  ("const TUT_DIM_LEAN = true; /* v3.19:", "/* TUT_DIM_LEAN, v3.19:"),
  ("const CARD_BOOT = CARD_KEEP ? { late: true } : null;", "const CARD_BOOT = { late: true };"),
  ("return MAP_READY_ALL; } catch (e) { return MAP_READY_ALL; } })()", "} catch (e) {} return true; })()"),
  ("const MAP_READY_ALL = true; /* MAP_READY for everyone", "/* MAP_READY for everyone"), (" ?nomaps = without them for that load. false = by ?maps only, as v3.03 */", " ?nomaps = without them for that load */"), ("const MAPS_OFF = false; /*", "/*"),
  ("if (MAPS_OFF) { sessionStorage.removeItem('tp_maps'); sessionStorage.removeItem('tp_astc'); return false; } ", "")])
ed('src/js/gm-loop.js', 'if (CARD_KEEP)', [("if (CARD_KEEP) ", "", 4), ("if (MR_SWAP && ", "if (MAP_READY && "),
  ("const G0 = GRAIN_IN; if (G0) { const c", "const G0 = GRAIN_IN; { const c"), ("if (FLICK_FIX) FLICK_FIX.d = false;", "FLICK_FIX.d = false;"),
  ("if (typeof SWIPE !== 'undefined' && SWIPE && SWIPE.cad && CJ.g)", "if (CJ.g)"), ("if (SHOT_WARM && !ROUND.auto", "if (!ROUND.auto")])
ed('src/js/gm-swing.js', '!SHOT_WARM ||', [("if (!SHOT_WARM || G.mode", "if (G.mode")])
ed('src/js/gm-scenery.js', '!CARD_KEEP ||', [("if (!CARD_KEEP || K.bad", "if (K.bad"), ("if (CARD_KEEP && kk)", "if (kk)"),
  ("CARD_KEEP ? { k: 'north'", "{ k: 'north'"), ("eT, eye] } : null)", "eT, eye] })"), ("CARD_KEEP ? { k: 'mtn'", "{ k: 'mtn'"), ("ZW ? ZW.segs : 0] } : null)", "ZW ? ZW.segs : 0] })"),
  ("if (SWP_EARLY && SHADER_WARM_PLAY", "if (SHADER_WARM_PLAY"), ("if (!P.t1 && MR_FIRST && BOOT_HOLD", "if (!P.t1 && BOOT_HOLD"),
  ("const MR_FIRST = !!MAP_READY; /* MR_FIRST", "/* MR_FIRST"), ("const MR_SWAP = !!MAP_READY; /* MR_SWAP", "/* MR_SWAP"), ("JSON.stringify({ all: MAP_READY_ALL, l: E,", "JSON.stringify({ all: true, l: E,")])
ed('src/js/gm-course.js', 'if (LANE_AWARE)', [("if (LANE_AWARE) { MAPW.ask();", "{ MAPW.ask();"), ("if (LANE_AWARE && !l.bad) l.ask();", "if (!l.bad) l.ask();"), ("(LANE_AWARE && l.mute ? 1e3 : 0)", "(l.mute ? 1e3 : 0)"),
  ("if (!LANE_AWARE || !w || LA.out", "if (!w || LA.out"), ("const F = FLICK_FIX; if (F) { F.d = true; if (!F.q) { F.q = true; Promise.resolve().then(flkCheck); } } };", "const F = FLICK_FIX; F.d = true; if (!F.q) { F.q = true; Promise.resolve().then(flkCheck); } };"),
  ("${TINT_FAST ? 'uniform float gmode; ' : ''}", "uniform float gmode; "), ("(TINT_FAST ? LOOK_FS.replace(GF.fO, GF.fN) : LOOK_FS)", "LOOK_FS"),
  ("const LOOK_FS = 'if(gx!=vec3(1.0,1.0,0.0)||smul!=vec3(1.0)||gall!=vec3(1.0)){", "const LOOK_FS = 'if(gmode>1.5){"),
  ("const GF = { fO: 'if(gx!=vec3(1.0,1.0,0.0)||smul!=vec3(1.0)||gall!=vec3(1.0)){', fN: 'if(gmode>1.5){', tO: 'if(gmul!=vec3(1.0)){', tN: 'if(gmode>0.5){' }; /* TINT_FAST (v3.50): the old and new text of the two tests (the probe swaps them back) */", "const GF = { fN: 'if(gmode>1.5){', tN: 'if(gmode>0.5){' }; /* TINT_FAST (v3.50): the two tests' text (the first is in LOOK_FS; ?probe=ground turns them off) */"), ("${TINT_FAST ? GF.tN : GF.tO}", "${GF.tN}"), ("if (TINT_FAST) m.uniforms.gmode", "m.uniforms.gmode")])
ed('src/js/gm-prof.js', 'if (LANE_AWARE)', [("if (LANE_AWARE) L.push", "L.push"), ("try { if (CARD_KEEP) L.push(cardKeepWhy());", "try { L.push(cardKeepWhy());"),
  ("if (typeof GRAIN_IN !== 'undefined' && GRAIN_IN) L.push", "L.push"), ("const GI = GRAIN_IN && GRAIN_IN.on ?", "const GI = GRAIN_IN.on ?"),
  ("PRB_G = TINT_FAST ? ['g_old'] : ['g_nodetail', 'g_nograde', 'g_aniso1']; if (PRB && PRB_GROUND && TINT_FAST) PRB.rounds = 6; /* v3.50: one comparison, twice the rounds */", "PRB_G = ['g_nodetail', 'g_nograde', 'g_aniso1'];"),
  ("if (kind === 'g_old') fs = fs.replace(GF.fN, GF.fO).replace(GF.tN, GF.tO); /* TINT_FAST (v3.50): the two tests back to their old text */ else if (kind === 'g_nodetail')", "if (kind === 'g_nodetail')"),
  ("fs = fs.replace('if(gx!=vec3(1.0,1.0,0.0)||smul!=vec3(1.0)||gall!=vec3(1.0)){', 'if(false){').replace('else if(gmul!=vec3(1.0)){', 'else if(false){');", "fs = fs.replace(GF.fN, 'if(false){').replace('else ' + GF.tN, 'else if(false){');"),
  ("PRB_GROUND ? (TINT_FAST ? ['all', 'empty'] : ['all', 'empty', 'ground', 'flat']).concat(PRB_G, 'all')", "PRB_GROUND ? ['all', 'empty', 'ground', 'flat'].concat(PRB_G, 'all')"),
  (" || k === 'g_old'", "")])
if OUT and OUT[-1][0].endswith('gm-prof.js'):
    s = OUT[-1][1]; i = s.index("  if (PRB_GROUND && TINT_FAST) { /* v3.50"); j = s.index("  if (PRB_GROUND) { const nm", i); OUT[-1] = (OUT[-1][0], s[:i] + s[j:])
ed('src/js/tut.js', 'TUT_DIM_LEAN &&', [("if (TUT_DIM_LEAN && ((el.id === 'pcBars' || el.id === 'pcFade') ? !el.classList.contains('on') : el.id === 'mpFx' && !el.firstElementChild)) return;", "if ((el.id === 'pcBars' || el.id === 'pcFade') ? !el.classList.contains('on') : el.id === 'mpFx' && !el.firstElementChild) return;"),
  ("if (todo && TUT_DIM_LEAN) {", "if (todo) {"), ("if (TUT_DIM_LEAN && !dimWarm.d) dimWarm();", "if (!dimWarm.d) dimWarm();")])
if OUT and OUT[-1][0].endswith('tut.js'): # the old way of dimming, under an else that could no longer run
    s = OUT[-1][1]; i = s.index(" else\\n    if (todo) { const cts ="); j = s.index(" }\\n  const shape", i); OUT[-1] = (OUT[-1][0], s[:i] + s[j:])
if BAD:
    for b in BAD: print('NOT FOUND', b)
    raise SystemExit(1)
for f, s in OUT: wr(f, s)
