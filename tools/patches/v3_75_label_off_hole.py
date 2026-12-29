#!/usr/bin/env python3
r"""v3.75: the aim view's distance pill keeps off the hole (Neil 29 Dec 11:20, "20ft is covering the hole. Could we have it
move to the other side of the tracer if it will cover the hole? Any edge cases there?"). The pill sits right of the target
(left near the screen's right edge). When that spot would cover the hole it goes to the other side; when the other side has
no room it stays on its side and moves just above or below the hole, whichever is nearer and on screen. Once it has moved it
goes back only when its usual spot is clear by a little more, so it doesn't flicker as the target is dragged. The up / down
chip under the pill counts the hole as something to keep off too. Sizes are the ones placeElevChip already read (no new
layout reads). LBL_HOLE = null = as v3.74. Idempotent."""
import re, os
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'src')
def rd(p): return open(os.path.join(R, p), encoding='utf-8').read()
def wr(p, s): open(os.path.join(R, p), 'w', encoding='utf-8').write(s)
def one(s, a, b):
    if b in s: return s
    assert s.count(a) == 1, (s.count(a), a[:70]); return s.replace(a, b)
s = rd('js/gm-shot.js'); o = s
if 'const LBL_HOLE' not in s:
    s = one(s, "function updateOverlays() {\n", r"""const LBL_HOLE = { pad: 12, keep: 8 }; /* LBL_HOLE (v3.75, Neil 29 Dec 11:20; tools/patches/v3_75_label_off_hole.py): the distance pill never covers the hole. pad: px kept clear round the hole's middle; keep: px more before a moved pill goes back. null = as v3.74 */
function lblHole(lp, k, tagW, edge) { /* LBL_HOLE: [left side?, px moved down]. edge: the side it takes anyway (true = left, near the right edge) */
  const h = project(_w.set(PIN.u, groundHeight(PIN.u, PIN.v), -PIN.v)), r = RECT.canvas; OV.hp = h.z < 1 ? h : null; if (!OV.hp) { OV.lh = false; return [edge, 0]; }
  const W = Math.max(OV.pw || 92, tagW ? 17 + tagW / k : 0) * k, H = (OV.ph || 40) * k, T = tagW ? 26 * k : 0, g = 30 * k, m = (LBL_HOLE.pad + (OV.lh ? LBL_HOLE.keep : 0)) * k;
  const x0 = l => l ? lp.x - g - W : lp.x + g, hit = l => h.x > x0(l) - m && h.x < x0(l) + W + m && h.y > lp.y - H / 2 - T - m && h.y < lp.y + H / 2 + m;
  if (!hit(edge)) { OV.lh = false; return [edge, 0]; } OV.lh = true; if (edge ? x0(false) + W < r.width - 4 : x0(true) > 4) return [!edge, 0]; /* the other side of the line, if it fits there */
  const top = (RECT.hudB || 140) - r.top + 4 * k, bot = (RECT.ctrlT || r.height * .65) - r.top - 4 * k, c = LBL_HOLE.pad * k, up = h.y - c - H / 2 - lp.y, dn = h.y + c + H / 2 + T - lp.y, upOk = lp.y + up - H / 2 - T > top, dnOk = lp.y + dn + H / 2 < bot; return [edge, dnOk && (!upOk || Math.abs(dn) <= Math.abs(up)) ? dn : upOk ? up : 0]; } /* else above or below the hole */
function updateOverlays() {
""")
s = one(s, "  const lt = `translate(${lp.x.toFixed(1)}px,${lp.y.toFixed(1)}px)`; if (lt !== OV.lt)", "  let lftH = lp.x > RECT.canvas.width - Math.max(190 * k, tagW + 64 * k); /* flip left early enough that a wide lie tag stays on screen */ if (LBL_HOLE && on) { const q = lblHole(lp, k, tagW, lftH); lftH = q[0]; lp.y += q[1]; } /* LBL_HOLE */\n  const lt = `translate(${lp.x.toFixed(1)}px,${lp.y.toFixed(1)}px)`; if (lt !== OV.lt)")
s = one(s, "{ const lft = lp.x > RECT.canvas.width - Math.max(190 * k, tagW + 64 * k); /* flip left early enough that a wide lie tag stays on screen */ if (lft !== OV.lft)", "{ const lft = lftH; if (lft !== OV.lft)")
s = one(s, "hudY: (RECT.hudB || 140) - RECT.canvas.top + 4 }; }", "hudY: (RECT.hudB || 140) - RECT.canvas.top + 4, h: LBL_HOLE ? OV.hp : null /* LBL_HOLE */ }; }")
s = one(s, "  const tagW = E.tagW, Wc = E.Wc, hudY = E.hudY; if (tagW)", "  if (E.h) ob.push([E.h.x - 9, E.h.y - 9, E.h.x + 9, E.h.y + 9]); /* LBL_HOLE: the chip keeps off the hole too */\n  const tagW = E.tagW, Wc = E.Wc, hudY = E.hudY; if (tagW)")
if s != o: wr('js/gm-shot.js', s)
h = rd('index.html'); m = re.search(r"BUILD = 'v([0-9.]+)'", h)
if float(m.group(1)) < 3.75: wr('index.html', re.sub(r"BUILD = 'v[0-9.]+'", "BUILD = 'v3.75'", h, count=1))
