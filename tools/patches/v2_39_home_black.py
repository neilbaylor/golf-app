#!/usr/bin/env python3
"""HOME_NO_BLANK (Neil 23 Dec: 'Rarely but sometimes the homescreen course background has a black frame'): the home fly-over is drawn at HOME_FPS and the refreshes between keep the last picture. But the browser empties the canvas once it has shown it, so
anything that touches it on one of those refreshes shows an empty (black) canvas till the next draw: a prebuilt hole's 1-px warm-up draw, a resolution step, a resize (the phone's address bar). Now such a refresh draws the fly-over too. false = as v2.38. Idempotent."""
import os, re
R = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
def edit(f, a, b, n=1):
    p = os.path.join(R, f); s = open(p, encoding='utf-8').read()
    if b in s: return
    assert s.count(a) == n, (f, s.count(a), a[:100]); open(p, 'w', encoding='utf-8').write(s.replace(a, b))
C, L, H, S = 'src/js/gm-course.js', 'src/js/gm-loop.js', 'src/js/gm-home.js', 'src/js/gm-scenery.js'
edit(C, "const hfpsOK = now => { if (!HOME_FPS) return true; if (now - hfpsOK.t < 1000 / HOME_FPS - 2) return false; hfpsOK.t = now; return true; };",
 "const HOME_NO_BLANK = { on: true, d: false, n: 0 }; /* HOME_NO_BLANK (Neil 23 Dec, a rare black frame behind the home screen): d: the canvas was touched since the last whole draw (a 1-px warm-up, a resolution step, a resize), so it would show empty on a refresh that draws nothing: that refresh draws too (n: how often). on: false = as v2.38 */\nconst cvTouched = () => { HOME_NO_BLANK.d = true; };\nconst hfpsOK = now => { if (!HOME_FPS) return true; const B = HOME_NO_BLANK, due = now - hfpsOK.t >= 1000 / HOME_FPS - 2; if (!due && !(B.on && B.d)) return false; if (!due) B.n++; B.d = false; hfpsOK.t = now; return true; };")
W = "renderer.setScissorTest(true); renderer.setScissor(0, 0, 1, 1); renderer.render(scene, camera);"
def allin(f, n):
    p = os.path.join(R, f); s = open(p, encoding='utf-8').read(); b = "cvTouched(); " + W
    if s.count(b): assert s.count(b) == s.count(W) == n, (f, s.count(b), s.count(W)); return
    assert s.count(W) == n, (f, s.count(W)); open(p, 'w', encoding='utf-8').write(s.replace(W, b))
allin(L, 4); allin(H, 1); allin(S, 1)
edit(S, "renderer.compile(sc, camera); renderer.setScissorTest(true);", "renderer.compile(sc, camera); cvTouched(); renderer.setScissorTest(true);")
edit(H, "updateCull(); renderer.setScissorTest(true); renderer.setScissor(0, 0, 1, 1); try { if (BOOT_WARM1)", "updateCull(); cvTouched(); renderer.setScissorTest(true); renderer.setScissor(0, 0, 1, 1); try { if (BOOT_WARM1)")
edit(L, "renderer.setPixelRatio(glPR); if (PR_REMEMBER", "renderer.setPixelRatio(glPR); cvTouched(); /* HOME_NO_BLANK */ if (PR_REMEMBER")
edit(L, "const r = RECT.app; renderer.setSize(r.width, r.height, false);", "const r = RECT.app; renderer.setSize(r.width, r.height, false); cvTouched(); /* HOME_NO_BLANK */")
p = os.path.join(R, 'src/index.html'); s = open(p, encoding='utf-8').read(); s2 = re.sub(r"BUILD = 'v[0-9.]+'", "BUILD = 'v2.39'", s, count=1)
if s2 != s: open(p, 'w', encoding='utf-8').write(s2)
print('HOME_NO_BLANK applied')
