#!/usr/bin/env python3
r"""v3.61 (Neil 28 Dec 19:02: "sometimes, especially when putting, im trying to pullback on the shot control but im just
barely above it and it moves my aim like 180 degrees as if im trying to aim backwards - could we guard against that,
its very unlikely a user would want to do that").
In the overhead (aim) view every touch on the course moved the target, right down to the control strip's edge: the
swing view already ignored touches on and just above the strip, the overhead view (where putts are played) did not.
AIM_BACK: in the overhead view a touch does not aim when
  1 it starts on or just above the control strip (28 px above its top, or within 22 px of a control): a missed grab;
  2 on a putt, it points behind the ball (more than 90 degrees off the current line), anywhere;
  3 on any other shot, it points more than 120 degrees off the line and starts within 110 px above the strip
    (aiming back out of trees from higher up the screen still works).
Taps and drags alike, every touch (v3.09's AIM_STILL only held back a shot's first quick tap). ?prof counts them.
null = as v3.60.
Idempotent."""
import re, os
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'src')
def rd(p): return open(os.path.join(R, p), encoding='utf-8').read()
def wr(p, s): open(os.path.join(R, p), 'w', encoding='utf-8').write(s)
s = rd('js/gm-shot.js'); o = s
A = "const AIM1 = { k: '', ff: 0, ig: [] };"
N = ("const AIM_BACK = { near: 28, pad: 22, putt: 0, other: -.5, band: 110 }; /* AIM_BACK (v3.61, Neil 28 Dec 19:02; tools/patches/v3_61_aim_back.py): in the overhead view a touch on / just above the control strip never aims (near px above its top, pad px round a control), nor one pointing behind the ball: on a putt past 90 degrees off the line (cosine putt), on other shots past 120 (cosine other) when it starts within band px above the strip. null = as v3.60 */\n"
     "function aimBack(x, y) { /* AIM_BACK: 1 = a missed grab at the controls, 2 = points backwards, 0 = aim as usual */ if (!AIM_BACK) return 0; const T = RECT.ctrlT || 1e9; if (y > T - AIM_BACK.near || (RECT.ctrls || []).some(r => r.height > 0 && x > r.left - AIM_BACK.pad && x < r.right + AIM_BACK.pad && y > r.top - AIM_BACK.pad && y < r.bottom + AIM_BACK.pad)) return 1; const g = groundAt(x, y); if (!g) return 0; const du = g.u - G.ball.u, dv = g.v - G.ball.v, L = Math.hypot(du, dv); if (L < .5) return 0; const c = (du * G.dir.u + dv * G.dir.v) / L; return G.mode === 'putt' ? (c < AIM_BACK.putt ? 2 : 0) : (c < AIM_BACK.other && y > T - AIM_BACK.band ? 2 : 0); }\n")
if 'const AIM_BACK' not in s:
    assert s.count(A) == 1; s = s.replace(A, N + "const AIM1 = { k: '', ff: 0, ig: [], bk: [0, 0, 0] };")
A = "  if (G.view === 'aim' && G.aimT > .9) {\n    try { canvas.setPointerCapture(e.pointerId); } catch (err) {}\n    if (ptrs.size >= 2) { startPinch(); return; }\n"
N = "  if (G.view === 'aim' && G.aimT > .9) {\n    if (AIM_BACK && ptrs.size === 1) { const bk = aimBack(e.clientX, e.clientY); if (bk) { AIM1.bk[bk]++; ptrs.delete(e.pointerId); return; } } /* AIM_BACK (v3.61): a missed grab at the controls, or a touch pointing backwards, does not aim */\n    try { canvas.setPointerCapture(e.pointerId); } catch (err) {}\n    if (ptrs.size >= 2) { startPinch(); return; }\n"
if 'const bk = aimBack(' not in s:
    assert s.count(A) == 1, s.count(A); s = s.replace(A, N)
if s != o: wr('js/gm-shot.js', s)
s = rd('js/gm-prof.js')
A = "a shot's first tap ignored as way off the line: ${AIM1.ig.length}"
N = "touches that did not aim (AIM_BACK): ${AIM1.bk ? AIM1.bk[1] : 0} at the controls' edge, ${AIM1.bk ? AIM1.bk[2] : 0} pointing backwards · a shot's first tap ignored as way off the line: ${AIM1.ig.length}"
if 'touches that did not aim (AIM_BACK)' not in s:
    assert s.count(A) == 1; wr('js/gm-prof.js', s.replace(A, N))
h = rd('index.html'); m = re.search(r"BUILD = 'v([0-9.]+)'", h)
if float(m.group(1)) < 3.61: wr('index.html', re.sub(r"BUILD = 'v[0-9.]+'", "BUILD = 'v3.61'", h, count=1))
print('ok')
