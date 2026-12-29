#!/usr/bin/env python3
r"""v3.78, putting only: the distance pill sits beside the line, a little down it from the target (Neil 29 Dec 12:38 "i wonder
if the distance badge should be closer to the tracer too (maybe not all the way beside the target too, could be 'down')",
12:52 "closer to the tracer a bit", 12:53 "actually B is probably good for down the line"; B was 28% of the way back from the
target to the ball). LBL_LINE: at = the share of the line from the ball (1 = the target), gap = px from the line's middle to the pill.
When that would cover the hole it slides further down the line (eased) instead of going to the other side, where the golfer's
speech bubble is; it goes left only when the pill doesn't fit on the right. A line too short or too flat on screen for this
(under min px of height) keeps v3.77's spot beside the target. LBL_LINE = null = as v3.77. Idempotent."""
import re, os
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'src')
def rd(p): return open(os.path.join(R, p), encoding='utf-8').read()
def wr(p, s): open(os.path.join(R, p), 'w', encoding='utf-8').write(s)
def one(s, a, b):
    if b in s: return s
    assert s.count(a) == 1, (s.count(a), a[:70]); return s.replace(a, b)
s = rd('js/gm-shot.js'); o = s
if 'const LBL_LINE' not in s:
    s = one(s, "function updateOverlays() {\n", r"""const LBL_LINE = { at: .72, gap: 9, pad: 8, low: .25, min: 60, tau: .07 }; /* LBL_LINE (v3.78, Neil 29 Dec 12:53; tools/patches/v3_78_label_on_line.py): on a putt the distance pill sits beside the line, at of the way from the ball to the target, gap px off it; it slides down the line (to low at most, eased over tau s) to keep pad px off the hole's edge; left of the line only when it doesn't fit on the right. null = as v3.77 */

function lblLine(lp, k, tagW) { /* LBL_LINE: { l: left?, x, y } for the label's anchor (the pill's near end is 30 px from it), or null: beside the target as before */
  const t = targetUV(), B = project(_w.set(t.u, groundHeight(t.u, t.v), -t.v)), A = project(_w.set(G.ball.u, groundHeight(G.ball.u, G.ball.v), -G.ball.v)), h = project(_w.set(PIN.u, groundHeight(PIN.u, PIN.v), -PIN.v)); if (A.z >= 1 || B.z >= 1 || A.y - B.y < LBL_LINE.min * k) return null; OV.hp = h.z < 1 ? h : null; const hr = Math.abs(project(_w.set(PIN.u, groundHeight(PIN.u, PIN.v), -PIN.v).addScaledVector((OV.vr || (OV.vr = new THREE.Vector3())).setFromMatrixColumn(camera.matrixWorld, 0), CUP.R)).x - h.x); /* hr: the cup's radius on screen (a short putt's is big) */
  const Wd = RECT.canvas.width, W = Math.max(OV.pw || 92, tagW ? 17 + tagW / k : 0) * k, H = (OV.ph || 40) * k, up = tagW ? 26 * k : 0, ch = OV.elev.firstChild ? 17 * k : 0, cw = (OV.cw || 44) * k, g = LBL_LINE.gap * k, m = LBL_LINE.pad * k + hr, sl = (B.x - A.x) / (B.y - A.y), X = y => A.x + sl * (clamp(y, B.y, A.y) - A.y), top = lp.y; /* X: the line's x at a height; top: lp.y is already kept under the HUD cards */
  const spot = f => { const y = Math.max(A.y + (B.y - A.y) * f, top), a = X(y - H * .3), b = X(y + H * .3), c = X(y + H / 2 + ch); let x0 = Math.max(a, b, ch ? c - (W - 15 * k - cw) - 5 * k : -1e9) + g, l = x0 + W > Wd - (OV.ll ? 14 : 5) * k; if (l) x0 = Math.min(a, b, c) - g - W; return { l, x0, y }; }; /* clear of the line over the pill's height (its ends are round) and of the chip under it */
  const hit = q => OV.hp && h.x > q.x0 - m && h.x < q.x0 + W + m && h.y > q.y - H / 2 - up - m && h.y < q.y + H / 2 + ch + m; let f = LBL_LINE.at; while (f > LBL_LINE.low && hit(spot(f))) f -= .01; if (f <= LBL_LINE.low) f = LBL_LINE.at;
  const n = performance.now(), d = (n - (OV.lfT || 0)) / 1000; OV.lf = d > .25 || OV.lf == null ? f : OV.lf + (f - OV.lf) * (1 - Math.exp(-d / LBL_LINE.tau)); OV.lfT = n; const q = spot(OV.lf); OV.ll = q.l; return { l: q.l, x: q.l ? q.x0 + W + 30 * k : q.x0 - 30 * k, y: q.y }; }
function updateOverlays() {
""")
s = one(s, "if (LBL_HOLE && on) { const q = lblHole(lp, k, tagW, lftH); lftH = q[0]; lp.y += q[1]; } /* LBL_HOLE */", "const lq = LBL_LINE && on && G.mode === 'putt' ? lblLine(lp, k, tagW) : null; if (lq) { lftH = lq.l; lp.x = lq.x; lp.y = lq.y; } /* LBL_LINE */ else if (LBL_HOLE && on) { const q = lblHole(lp, k, tagW, lftH); lftH = q[0]; lp.y += q[1]; } /* LBL_HOLE */")
if s != o: wr('js/gm-shot.js', s)
h = rd('index.html'); m = re.search(r"BUILD = 'v([0-9.]+)'", h)
if float(m.group(1)) < 3.78: wr('index.html', re.sub(r"BUILD = 'v[0-9.]+'", "BUILD = 'v3.78'", h, count=1))
