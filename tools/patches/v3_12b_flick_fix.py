#!/usr/bin/env python3
"""v3.12 FLICK_FIX (Neil 26 Dec: a rare one-frame whole-screen flicker in play, seen on Coniferous 11, iPhone). The ?black watch found
1-px warm-up draws made BETWEEN frames (the lighting warm-up's, run when the chip says its shaders are linked; others run from
timers the same way). The canvas keeps nothing between refreshes, so if the browser shows it before the next frame's whole draw,
the screen is empty but for that 1 px: a one-frame flicker. HOME_NO_BLANK (v2.39) fixed the same thing on the home screen only.
Now, in play, a canvas touch that is not followed by a whole draw in the same turn of the page gets one at once (a microtask
checks at the end of the turn). In-frame touches cost nothing more: the frame's own draw follows them. ?noflickfix = as v3.11.
?prof counts the redraws. Idempotent."""
import re, os
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'src')
def rd(p): return open(os.path.join(R, p), encoding='utf-8').read()
def wr(p, s): open(os.path.join(R, p), 'w', encoding='utf-8').write(s)
def sub(s, a, b, mark=None):
    if (mark or b) in s: return s
    assert s.count(a) == 1, (a[:70], s.count(a))
    return s.replace(a, b)
c = rd('js/gm-course.js')
c = sub(c, "const cvTouched = () => { HOME_NO_BLANK.d = true; };",
 "const FLICK_FIX = /[?&]noflickfix\\b/.test(location.search) ? null : { d: false, q: false, n: 0, L: [] }; /* v3.12: see tools/patches/v3_12b_flick_fix.py. d: touched since the last whole draw; q: a check is waiting; n, L: redraws made (for ?prof) */\n"
 "function flkCheck() { const F = FLICK_FIX; F.q = false; if (!F.d) return; F.d = false; try { if (MENU.on || BOOT.on || BOOT_HOLD || INTRO.on || !G.view) return; /* play only: the home screen has HOME_NO_BLANK, the covers hide the rest */\n"
 "    if (SWING_DRAWS && SWING_DRAWS.sky && scene.background) skyLast(); const bg = scene.background; if (bg && bg.isTexture && skyHidden()) scene.background = null;\n"
 "    try { renderer.clear(); renderer.render(scene, camera); SKYL.on = false; renderer.render(grain.sc, grain.cam); } finally { scene.background = bg; SKYL.on = false; }\n"
 "    F.d = false; F.n++; if (F.L.length < 12) F.L.push([Math.round(performance.now()), G.view]); } catch (e) {} }\n"
 "const cvTouched = () => { HOME_NO_BLANK.d = true; const F = FLICK_FIX; if (F) { F.d = true; if (!F.q) { F.q = true; Promise.resolve().then(flkCheck); } } };", "const FLICK_FIX = ")
c = sub(c, "!/^(prof|black|prflip|maps|nomaps|", "!/^(prof|black|prflip|noflickfix|maps|nomaps|")
wr('js/gm-course.js', c)
p = rd('js/gm-loop.js')
a = "  try { renderer.clear(); renderer.render(scene, camera); SKYL.on = false; renderer.render(grain.sc, grain.cam); } finally { scene.background = _bg; SKYL.on = false; } if (LOD_FADE || FLY_LOD)"
p = sub(p, a, a.replace("} finally { scene.background = _bg; SKYL.on = false; } if", "if (FLICK_FIX) FLICK_FIX.d = false; /* FLICK_FIX: a whole draw */ } finally { scene.background = _bg; SKYL.on = false; } if"), "FLICK_FIX: a whole draw")
wr('js/gm-loop.js', p)
q = rd('js/gm-prof.js')
a = "    try { if (AIM_STILL) L.push('', `aim touches (AIM_STILL)"
b = "    try { L.push('', FLICK_FIX ? `flicker fix (FLICK_FIX; ?noflickfix = off): ${FLICK_FIX.n} whole redraws in play after the canvas was touched between frames${FLICK_FIX.L.length ? ': ' + FLICK_FIX.L.map(x => '@' + (x[0] / 1000).toFixed(1) + 's ' + x[1]).join(' · ') : ''}` : 'flicker fix (FLICK_FIX): off (?noflickfix)'); } catch (e) {}\n" + a
q = sub(q, a, b, "flicker fix (FLICK_FIX")
wr('js/gm-prof.js', q)
print('ok')
