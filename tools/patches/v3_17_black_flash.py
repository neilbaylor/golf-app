#!/usr/bin/env python3
"""v3.17 (?prof&black only): Neil's flicker comes as the opening fly-over lands back at the tee (two SAW IT taps, both ~1 s after
it; v3.16 report), and FLICK_FIX did not end it. The watch now looks at the picture itself in that window only (from the
fly-over's turn for home till 1.5 s after it lands): 16 points read back after each main draw, and a frame where half of them
or more jump by over 50 in brightness from the frame before is listed with both frames' average colours, whether the next
frame went back (a one-frame flash), and what the frame did. So the report says whether the flash is in the game's own picture
(and what colour) or only on the screen after it. Nothing changes without the link. Idempotent."""
import re, os
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'src')
def rd(p): return open(os.path.join(R, p), encoding='utf-8').read()
def wr(p, s): open(os.path.join(R, p), 'w', encoding='utf-8').write(s)
def sub(s, a, b, mark=None):
    if (mark or b) in s: return s
    assert s.count(a) == 1, (a[:70], s.count(a))
    return s.replace(a, b)
p = rd('js/gm-prof.js')
a = "function blkDraw(s, c) { const B = BLK; try { if (s === scene && c === camera && !B.sc) B.full = true; } catch (e) {} }"
b = ("function blkDraw(s, c) { const B = BLK; try { if (s === scene && c === camera && !B.sc) { B.full = true; blkFlash(); } } catch (e) {} }\n"
     "function blkFlash() { /* v3.17: the picture, frame to frame, while the opening fly-over comes home and just after */ const B = BLK, X = B.X || (B.X = { n: 0, L: [], pv: null, pend: null, end: 0, ui: document.getElementById('flyUI'), px: new Uint8Array(4), err: '' }); try { const now = performance.now(), home = FLY.on && X.ui && X.ui.hidden; if (home) X.end = now + 1500; if (!(home || now < X.end)) { X.pv = null; return; }\n"
     "    const gl = renderer.getContext(), W = gl.drawingBufferWidth, H = gl.drawingBufferHeight, S = new Float32Array(16); let r = 0, g = 0, bl = 0; for (let i = 0; i < 16; i++) { gl.readPixels(Math.floor(W * (.14 + .24 * (i % 4))), Math.floor(H * (.14 + .24 * (i >> 2))), 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, X.px); S[i] = .3 * X.px[0] + .6 * X.px[1] + .1 * X.px[2]; r += X.px[0]; g += X.px[1]; bl += X.px[2]; } X.n++;\n"
     "    const cur = { S, c: [r >> 4, g >> 4, bl >> 4], t: now }; if (X.pend) { let k = 0; for (let i = 0; i < 16; i++) if (Math.abs(S[i] - X.pend.b.S[i]) <= 50) k++; X.pend.e.s += ` · the frame after: rgb ${cur.c.join(',')}, ${k >= 8 ? 'BACK as before (a one-frame flash)' : 'stayed changed (a cut)'}`; X.pend = null; }\n"
     "    if (X.pv) { let k = 0; for (let i = 0; i < 16; i++) if (Math.abs(S[i] - X.pv.S[i]) > 50) k++; if (k >= 8 && X.L.length < 12) { const q = camera.position, e = { s: `@${(now / 1000).toFixed(2)}s ${FLY.on ? 'fly-over coming home' : G.view} · ${k}/16 points jumped · rgb ${X.pv.c.join(',')} -> ${cur.c.join(',')} · ${Math.round(now - X.pv.t)} ms after the frame before · camera ${(q.y - groundHeight(q.x, -q.z)).toFixed(1)} yd up · app classes: ${app.className.split(' ').filter(x => /^(droning|settling|flyHud|notrans|flying|talking)$/.test(x)).join(' ') || '-'} · build in hand ${(typeof PJL !== 'undefined' && PJL.k) || '-'}` }; X.L.push(e); X.pend = { e, b: X.pv }; } } X.pv = cur; } catch (e) { X.err = String(e && e.message || e).slice(0, 120); } }")
p = sub(p, a, b, "function blkFlash()")
a = "      L.push(`  big page elements changed (class / hidden / style; 80% of the window or more):"
b = "      { const X = B.X; L.push(`  the picture as the opening fly-over comes home (16 points read back each frame, from its turn for home till 1.5 s after it lands): ${X ? X.n : 0} frames looked at, ${X ? X.L.length : 0} sudden changes${X && X.err ? ' · the look failed: ' + X.err : ''}${X && X.n && !X.L.length ? ' (none: if a flicker was seen then, it was not in the game\\'s own picture)' : ''}`); if (X) for (const e of X.L) L.push('    ' + e.s); }\n" + a
p = sub(p, a, b, "the picture as the opening fly-over comes home")
wr('js/gm-prof.js', p)
h = rd('index.html'); m = re.search(r"BUILD = 'v([0-9.]+)'", h)
if float(m.group(1)) < 3.17: wr('index.html', re.sub(r"BUILD = 'v[0-9.]+'", "BUILD = 'v3.17'", h, count=1))
print('ok')
