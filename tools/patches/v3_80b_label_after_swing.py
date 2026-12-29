#!/usr/bin/env python3
r"""v3.80 (with v3_80_putt_steady_on.py): the aim view's distance pill waits until the camera has swung round (Neil 29 Dec
13:38 "if you putt all the way past the hole the camera has to swing around 180deg, our distance indicator fades in mid swing
around and it sort of moves a bit to avoid the hole - to avoid this lets just not show it until that swing around has
happened"). Only for a glide that arcs round the ball (CAM_ORBIT, over 50 degrees): held off from its first frame until it
has landed and the picture has stopped turning (CAM_UP may still be catching up for a moment). LBL_SWING = false = as v3.79.
Idempotent."""
import re, os
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'src')
def rd(p): return open(os.path.join(R, p), encoding='utf-8').read()
def wr(p, s): open(os.path.join(R, p), 'w', encoding='utf-8').write(s)
def one(s, a, b):
    if b in s: return s
    assert s.count(a) == 1, (s.count(a), a[:80]); return s.replace(a, b)
s = rd('js/gm-shot.js'); o = s
s = one(s, "function updateOverlays() {\n", """const LBL_SWING = true; /* v3.80 (Neil 29 Dec 13:38; tools/patches/v3_80b_label_after_swing.py): no distance pill while the camera swings round to the next putt. false = as v3.79 */
function lblSwing() { /* LBL_SWING: true while a glide arcs round the ball, and till the picture has stopped turning after it */
  if (!LBL_SWING) return false; if (G.camTween && G.camTween.orb) { OV.sw = 1; OV.sq = null; return true; } if (!OV.sw) return false; const q = camera.quaternion, p = OV.sq; OV.sq = q.clone(); if (p && !G.camTween && Math.abs(p.dot(q)) > .9999995) { OV.sw = 0; OV.sq = null; return false; } return true; }
function updateOverlays() {
""")
s = one(s, "const lq = LBL_LINE && on && G.mode === 'putt'", "const lon = on && !lblSwing(); /* LBL_SWING: the pill's own on */ const lq = LBL_LINE && lon && G.mode === 'putt'")
s = one(s, "if (on && lt !== OV.lt) { OV.lbl.style.transform", "if (lon && lt !== OV.lt) { OV.lbl.style.transform")
s = one(s, "OV.lbl.classList.toggle('on', on && lp.z < 1);", "OV.lbl.classList.toggle('on', lon && lp.z < 1);")
s = one(s, "if (on && lft !== OV.lft)", "if (lon && lft !== OV.lft)")
s = one(s, "if (on && ELEV_HUD.includes('b')) placeElevChip", "if (lon && ELEV_HUD.includes('b')) placeElevChip")
if s != o: wr('js/gm-shot.js', s)
