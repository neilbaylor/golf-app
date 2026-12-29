#!/usr/bin/env python3
r"""v3.77, the aim view's distance pill (Neil 29 Dec 12:29): (1) "when putting lets try to put the distance label on the right
side (when not blocking the hole) so it doesnt get in the way of the player speech bubble": it went left as soon as the
target was within 190 px of the right edge (right of the middle on a phone, to leave room for a wide lie tag); on a putt it
now stays right while the pill itself fits. (2) "right as i hit a putt i saw the distance label quickly reposition itself as
it was fading out": v3.75 only kept off the hole while the label was on, so in the frame it was turned off it went back to
its usual side (and its up / down chip to its first spot). The label now stays exactly where it was while it fades.
Idempotent."""
import re, os
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'src')
def rd(p): return open(os.path.join(R, p), encoding='utf-8').read()
def wr(p, s): open(os.path.join(R, p), 'w', encoding='utf-8').write(s)
def one(s, a, b):
    if b in s: return s
    assert s.count(a) == 1, (s.count(a), a[:70]); return s.replace(a, b)
s = rd('js/gm-shot.js'); o = s
s = one(s, "let lftH = lp.x > RECT.canvas.width - Math.max(190 * k, tagW + 64 * k); /* flip left early enough that a wide lie tag stays on screen */ if (LBL_HOLE && on)", "let lftH = lp.x > RECT.canvas.width - (LBL_PUTT_R && G.mode === 'putt' ? Math.max(38 * k + (OV.pw || 92) * k, tagW + 64 * k) : Math.max(190 * k, tagW + 64 * k)); /* flip left early enough that a wide lie tag stays on screen (LBL_PUTT_R: on a putt only when the pill itself doesn't fit) */ if (LBL_HOLE && on)")
s = one(s, "if (lt !== OV.lt) { OV.lbl.style.transform = lt; OV.lt = lt; }", "if (on && lt !== OV.lt) { OV.lbl.style.transform = lt; OV.lt = lt; } /* (v3.77: off = it fades where it is) */")
s = one(s, "{ const lft = lftH; if (lft !== OV.lft)", "{ const lft = lftH; if (on && lft !== OV.lft)")
s = one(s, "if (ELEV_HUD.includes('b')) placeElevChip(lp, mp);", "if (on && ELEV_HUD.includes('b')) placeElevChip(lp, mp);")
s = one(s, "function lblHole(lp, k, tagW, edge) {", "const LBL_PUTT_R = true; /* v3.77 (Neil 29 Dec 12:29; tools/patches/v3_77_label_putt_right.py): on a putt the distance pill stays right of the target while it fits, clear of the golfer's speech bubble on the left. false = as v3.75 */\nfunction lblHole(lp, k, tagW, edge) {")
if s != o: wr('js/gm-shot.js', s)
h = rd('index.html'); m = re.search(r"BUILD = 'v([0-9.]+)'", h)
if float(m.group(1)) < 3.77: wr('index.html', re.sub(r"BUILD = 'v[0-9.]+'", "BUILD = 'v3.77'", h, count=1))
