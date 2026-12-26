#!/usr/bin/env python3
"""v3.09 AIM_STILL (Neil 26 Dec: 'when putting or chipping ... I mistakenly aim way offline and I have to fix it';
'Yes do both but make sure 2 isn't annoying or throwing away valid aims'):
 1. The aim view the short game opens by itself (putts, chips, pitches, sand) took any touch as an aim from 90% of its own
    blend, while the camera's glide to the new ball (G.camTween, 1.1-1.5 s) was still running. Now, as on a full swing (TAP_FF), a touch while the camera is still moving
    plays the rest of the move out in .25 s and does nothing else (in a multiplayer round it does nothing: MP_GLIDE_HOLD),
    and for 0.6 s after such a skip a touch does not aim.
 2. The FIRST touch of a shot in the aim view, if it is a quick tap (lifted within 0.3 s without moving) AND points way off the
    line (a putt: over 60 degrees from the current line; any other shot: behind the ball, over 100 degrees), is ignored.
    A drag, a held press, a tap anywhere nearer the line, and every touch after the first aim as before.
 Not on the practice hole (its own steps) or while placing a drop. ?prof lists what was skipped and ignored. null = as v3.08.
Idempotent."""
import re, os
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'src')
def rd(p): return open(os.path.join(R, p), encoding='utf-8').read()
def wr(p, s): open(os.path.join(R, p), 'w', encoding='utf-8').write(s)
def sub(s, a, b, mark=None):
    if (mark or b) in s: return s
    assert s.count(a) == 1, (a[:70], s.count(a))
    return s.replace(a, b)
s = rd('js/gm-shot.js')
s = sub(s, "let aimDrag = null, tap = null;", "let aimDrag = null, tap = null;\nconst AIM_STILL = { after: 600, tap: 300, putt: .5, other: -.17 }; /* AIM_STILL (v3.09, Neil 26 Dec): see tools/patches/v3_09_aim_still.py. after: ms after a skip tap in which a touch does not aim; tap: a touch lifted within this many ms without moving is a tap; putt / other: the cosine of the angle off the current line past which a shot's first tap is ignored (60 / 100 degrees). null = as v3.08 */\nconst AIM1 = { k: '', ff: 0, ig: [] }; /* (k: the shot whose first touch has been had; for ?prof: skips, and the taps ignored) */\nfunction aimStillOn() { return !!AIM_STILL && CID !== 'tut' && !G.drop; }\nfunction aimOff(x, y) { /* AIM_STILL 2: does a tap here point way off the current line? */ const g = groundAt(x, y); if (!g) return null; const du = g.u - G.ball.u, dv = g.v - G.ball.v, L = Math.hypot(du, dv); if (L < 1) return null; const c = (du * G.dir.u + dv * G.dir.v) / L; return c < (G.mode === 'putt' ? AIM_STILL.putt : AIM_STILL.other) ? Math.round(Math.acos(clamp(c, -1, 1)) * 180 / Math.PI) : null; }", "const AIM_STILL = {")
a = "  if (G.view === 'aim' && G.aimT > .9) {\n    try { canvas.setPointerCapture(e.pointerId); } catch (err) {}"
b = ("  if (aimStillOn() && G.view === 'aim') { const now = performance.now(); /* AIM_STILL 1: the camera still moving: the touch plays the move out and does nothing else; nor does one just after such a skip */\n"
     "    if (G.camTween && G.camTween.t < 1) { if (!(MP_GLIDE_HOLD && app.classList.contains('mp'))) camFF(); G.skipT = now; AIM1.ff++; ptrs.delete(e.pointerId); return; }\n"
     "    if (now - (G.skipT || 0) < AIM_STILL.after) { ptrs.delete(e.pointerId); return; } }\n" + a)
s = sub(s, a, b, "/* AIM_STILL 1: the camera still moving")
a = "    pend = { t: performance.now(), x: e.clientX, y: e.clientY, last: { clientX: e.clientX, clientY: e.clientY }, dir: { ...G.dir }, D: G.D };"
b = a + "\n    if (aimStillOn()) { const k = CID + '|' + HOLE_N + '|' + G.stroke + '|' + G.mode + '|' + G.ball.u.toFixed(2) + ',' + G.ball.v.toFixed(2); if (AIM1.k !== k) { AIM1.k = k; pend.off = aimOff(e.clientX, e.clientY); } } /* AIM_STILL 2: this shot's first touch: is it way off the line? (pend.off: its angle) */"
s = sub(s, a, b, "/* AIM_STILL 2: this shot's first touch")
a = "    pend.to = setTimeout(() => { if (aimDrag === 'pending' && ptrs.size === 1) { aimDrag = 'target'; dragTarget(pend.last); } }, 70);"
b = "    pend.to = setTimeout(() => { if (aimDrag === 'pending' && ptrs.size === 1) { if (pend.off != null) { pend.to = setTimeout(() => { if (aimDrag === 'pending' && ptrs.size === 1) { aimDrag = 'target'; dragTarget(pend.last); } }, AIM_STILL.tap - 70); return; } /* AIM_STILL 2: way off the line: only a held press or a drag places it */ aimDrag = 'target'; dragTarget(pend.last); } }, 70);"
s = sub(s, a, b, "/* AIM_STILL 2: way off the line: only a held press")
a = "if (aimDrag === 'pending' && pend) { clearTimeout(pend.to); if (ptrs.size === 0) { dragTarget(pend.last); aimDrag = null; } return; }"
b = "if (aimDrag === 'pending' && pend) { clearTimeout(pend.to); if (ptrs.size === 0) { if (pend.off != null) { if (AIM1.ig.length < 20) AIM1.ig.push(CID + ' ' + HOLE_N + ' ' + G.mode + ' ' + pend.off + ' deg'); } /* AIM_STILL 2: the shot's first tap, way off the line: ignored */ else dragTarget(pend.last); aimDrag = null; } return; }"
s = sub(s, a, b, "/* AIM_STILL 2: the shot's first tap, way off the line: ignored */")
wr('js/gm-shot.js', s)
p = rd('js/gm-prof.js')
a = "    if (typeof WHY"
assert p.count(a) == 1
p = sub(p, a, "    try { if (AIM_STILL) L.push('', `aim touches (AIM_STILL): ${AIM1.ff} while the camera was still moving (the move played out, no aim) · a shot's first tap ignored as way off the line: ${AIM1.ig.length}${AIM1.ig.length ? ' (' + AIM1.ig.join('; ') + ')' : ''}`); } catch (e) {}\n" + a, "aim touches (AIM_STILL)")
wr('js/gm-prof.js', p)
h = rd('index.html'); m = re.search(r"BUILD = 'v([0-9.]+)'", h)
if float(m.group(1)) < 3.09: wr('index.html', re.sub(r"BUILD = 'v[0-9.]+'", "BUILD = 'v3.09'", h, count=1))
print('ok')
