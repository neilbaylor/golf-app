# v0.93 (Neil 15 Dec, iPhone ?prof v0.72: "pretty big stutter at start of tutorial, when first showing club control"):
# the crest transition's reveal onto the practice hole ran 63 + 36 ms frames ('tut:1 ... next 3 frame gaps 63 36 16').
# Traced (headless Chromium, 402x714 touch, fresh player, 1x and 4x CPU): the swap's timeout (34 ms on the phone) was
#  - the tutorial's own stylesheet going into the page (its @keyframes make WebKit restyle the whole page, ~4,500
#    elements, the home screen's included) and its 100 KB of code compiled there (eval),
#  - #boot.done restyling the whole home screen (visibility:hidden inherits), then again 600 ms later (hidden) mid-reveal;
# and the first frame on the hole (the 36 ms one: 'tex+3 ... gl tex 17 2.6MB') painted and uploaded
#  - the flag's two 512x320 faces (the practice hole never got its own pair: its crest picture wasn't decoded yet
#    when the hole was built, and HOME_FLAG_PRE only does the home courses),
#  - the geese's frames (each drawn on first show: 3 at once as they start grazing; walk and fly frames later).
# TUT_PRE (null = as v0.72): the stylesheet and the compiled tutorial made under the boot cover (or at a calm moment
# at home if the file came late), taken over as is by the tutorial; under the closed crest the home screen hidden at
# once; the practice hole's flag faces and every goose frame made and sent up with its build. Same pixels, same timing.
import re, pathlib
R = pathlib.Path(__file__).resolve().parents[2]
def edit(p, a, b, done=None):
    s = p.read_text()
    if (done or b) in s: return
    assert s.count(a) == 1, (p.name, a[:70]); p.write_text(s.replace(a, b))
H = R / 'src/js/gm-home.js'; L = R / 'src/js/gm-loop.js'; S = R / 'src/js/gm-scenery.js'; T = R / 'src/js/tut.js'

# --- gm-home: the flag, the prep, the compiled tutorial, the stylesheet hand-over, the home screen hidden under the crest
edit(H, "__SP.TUTOR_MK = () => (TUT_PLAY ? () => window.__TUT_SRC ? eval(window.__TUT_SRC) : null : null);",
 "const TUT_PRE = { css: true, fn: true, hide: true, flag: true, geese: true }; /* TUT_PRE (v0.93, Neil 15 Dec iPhone ?prof: 'pretty big stutter at start of tutorial'; the crest's reveal onto the practice hole ran 63 + 36 ms frames): what the swap and the hole's first frame did is done before Play: css: the tutorial's stylesheet in the page under the boot cover (its @keyframes restyled the whole page in the swap), handed to the tutorial as is; fn: its code compiled then too (was eval'd in the swap); hide: under the closed crest the home screen goes display:none at once (#boot.done restyled all of it, and hidden again 600 ms later mid-reveal); flag: the practice hole's own flag faces, made and sent up behind the home screen (were painted and sent up in its first frame); geese: every goose frame drawn and sent up with the hole's build (were drawn as each first showed). null = as v0.72 */\n"
 "const TPS = { css: null, fn: null, src: null, done: false }; /* TUT_PRE: what tutPrep made */\n"
 "function tutPrep() { /* TUT_PRE: a first-time player's tutorial stylesheet and compiled code, made once (true: it did something) */\n"
 "  if (!TUT_PRE || TPS.done || TUT_ON || ROUND.auto || !window.__TUT_SRC) return false; try { if (!tutWanted()) return false; } catch (e) { return false; } TPS.done = true; const src = window.__TUT_SRC; let did = false;\n"
 "  if (TUT_PRE.fn) try { TPS.fn = new Function(\"'use strict'; return \" + src); TPS.src = src; did = true; } catch (e) { TPS.fn = null; } /* (the same code TUTOR_MK evals, strict as there; run with the page's this) */\n"
 "  if (TUT_PRE.css) try { const a = src.indexOf('/*TUT_CSS{*/'), b = src.indexOf('/*}TUT_CSS*/'); if (a > 0 && b > a) { const t = (0, eval)('(' + src.slice(a + 12, b) + ')'); if (typeof t === 'string') { const s = document.createElement('style'); s.textContent = t; document.head.appendChild(s); TPS.css = s; did = true; } } } catch (e) { console.error(e); } /* (the tutorial's own text, from its own expression: it takes this element only if the text is the same) */\n"
 "  return did; }\n"
 "function tutCssTake() { const s = TPS.css; TPS.css = null; return s && s.isConnected ? s : null; } /* TUT_PRE: the tutorial's stylesheet, already in the page */\n"
 "function tutCssDrop() { const s = TPS.css; TPS.css = null; if (s) s.remove(); } /* TUT_PRE: a round that isn't the tutorial: out again */\n"
 "__SP.TUTOR_MK = () => (TUT_PLAY ? () => window.__TUT_SRC ? (TUT_PRE && TUT_PRE.fn && TPS.fn && TPS.src === window.__TUT_SRC ? TPS.fn.call(window) : eval(window.__TUT_SRC)) : null : null); /* (TUT_PRE fn: compiled already) */",
 done="const TUT_PRE = {")
edit(H, "const swap = (el, g) => { el.style.transition = 'none'; g(); setTimeout",
 "const swap = (el, g) => { el.style.transition = 'none'; g(); if (TUT_PRE && TUT_PRE.hide && !BOOT.on && el.classList.contains('done')) el.hidden = true; /* TUT_PRE hide: under the closed crest */ setTimeout")
edit(H, "function setHome(on) {\n", "function setHome(on) {\n  if (!on && TUT_PRE && TPS.css && !TUT_ON) tutCssDrop(); /* TUT_PRE: off the home screen into something else than the tutorial */\n")

# --- gm-loop: made under the boot cover; at a calm moment at home if late; the flag and the geese with the hole's upload
edit(L, "if (HOLE_PREFIT) holePrefit('boot'); /* HOLE_PREFIT: under the cover */",
 "if (HOLE_PREFIT) holePrefit('boot'); /* HOLE_PREFIT: under the cover */ if (TUT_PRE) try { if (tutPrep() && TPS.css) void document.body.offsetWidth; for (let k = 0; k < 16 && HOLESYS.tutPre(); k++); } catch (e) { console.error(e); } /* TUT_PRE: under the cover (its restyle too) */")
edit(L, "if (prewarm(now)) return;",
 "if (prewarm(now)) return; if (TUT_PRE && MENU.on && !INTRO.on && !want && !down && now - lastPtr > 400 && now >= (INTRO.calm || 0) && now - TPT.at > 250) { TPT.at = now; if (tutPrep() || tutPre()) return; } /* TUT_PRE: whatever the boot cover couldn't (the file or the hole came later), one piece a calm frame */")
edit(L, "  function prewarm(now) {",
 "  const TPT = { at: 0 }; function tutPre() { /* TUT_PRE flag / geese: the practice hole behind the home screen gets its own flag faces (as HOME_FLAG_PRE's) and its geese's frames, onto the GPU, one piece a call (true: it did something) */\n"
 "    if (!TUT_PRE || !COURSE_DEF.tut) return false; const J = jobs.get(keyOf('tut', 1)); if (!J || !J.ready || J.err || J === cur || !J.v || !J.v.HS || J.tpDone) return false; let did = false, wait = false;\n"
 "    within(J, () => { if (TUT_PRE.flag && FLAG_PRE && !HS.ud.flag) { homeFlagPre(); if (HS.ud.flag) did = true; else wait = true; } /* (the crest or the font not in yet: again later) */\n"
 "      if (!did && TUT_PRE.geese && HS.ud.geese) { const u = GEESE.preOne() || GEESE.texs().find(x => !GEESE.sent(x)); if (u) { try { renderer.initTexture(u); } catch (e) {} GEESE.sent(u, true); did = true; } } });\n"
 "    if (!did && !wait) J.tpDone = true; return did; }\n"
 "  function prewarm(now) {")
edit(L, "if (FLAG_PRE && HS.ud.flag) { add(HS.ud.flag.ft); add(HS.ud.flag.ftB); }",
 "if (TUT_PRE && TUT_PRE.flag && FLAG_PRE && !HS.ud.flag && CID === 'tut') HS.ud.flag = flag.pre(); /* TUT_PRE flag: the crest picture is in by now (it wasn't at the build's flag step) */ if (FLAG_PRE && HS.ud.flag) { add(HS.ud.flag.ft); add(HS.ud.flag.ftB); } if (TUT_PRE && TUT_PRE.geese && HS.ud.geese) for (const t of GEESE.texs()) { T.add(t); GEESE.sent(t, true); } /* TUT_PRE geese: their frames (SHARED, so not in the walk above) */")
edit(L, "HS.read = yield* READ.make();",
 "if (TUT_PRE && TUT_PRE.geese && HS.ud.geese) { while (GEESE.preOne()) yield; } /* TUT_PRE geese: every frame drawn now, one a step */ HS.read = yield* READ.make();")
edit(L, "return { showPill, warmAll, boot, bootTut,", "return { tutPre, showPill, warmAll, boot, bootTut,")

# --- gm-scenery: GEESE makes its frames ahead
edit(S, "return { build, update, reset }; })());",
 "const KINDS = ['up', 'down', 'walk', 'fly1', 'fly2'], sentW = new WeakSet(); /* TUT_PRE geese: every frame update() can show */\n"
 "  function preOne() { for (const k of KINDS) for (const f of [0, 1]) if (!T[k + f]) return tex(k, f); return null; } /* the next missing frame drawn (its texture; null: none left) */\n"
 "  return { build, update, reset, preOne, texs: () => Object.values(T), sent: (t, v) => v ? sentW.add(t) : sentW.has(t) }; })());")

# --- tut.js: the stylesheet: the one already in the page if its text is the same (the expression marked for tutPrep)
edit(T, "const css = document.createElement('style'); css.textContent = ",
 "const css = (typeof tutCssTake === 'function' && tutCssTake()) || document.createElement('style'); const cssT = /*TUT_CSS{*/")
edit(T, "`; document.head.appendChild(css);",
 "`/*}TUT_CSS*/; if (css.textContent !== cssT) css.textContent = cssT; if (!css.isConnected) document.head.appendChild(css); /* (TUT_PRE: taken from the page as is) */")

p = R / 'src/index.html'; h = p.read_text(); p.write_text(re.sub(r"BUILD = 'v[0-9.]+'", "BUILD = 'v0.93'", h))
print('v0_76_tut_club_stutter: ok')
