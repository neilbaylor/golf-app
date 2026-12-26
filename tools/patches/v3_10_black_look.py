#!/usr/bin/env python3
"""v3.10 (?prof&black only): Neil 26 Dec, 'a few black frames on Coniferous 11 when playing it'. Not reproduced in headless
(perfect shots, maps on and off, 184 forced render-scale changes: no black picture, no resize left undrawn), so the report
can now look for them on his device: after the main draw of each frame, 9 points of the picture are read back; a frame with
7 or more of them black is listed with what was going on (view, glide / preview / fly-over, render scale and how long since
it changed, the camera's height over the ground, the build in hand, late map swaps). The read-back stalls the chip a little,
so only with &black. Nothing changes without the link. Idempotent."""
import re, os
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'src')
def rd(p): return open(os.path.join(R, p), encoding='utf-8').read()
def wr(p, s): open(os.path.join(R, p), 'w', encoding='utf-8').write(s)
def sub(s, a, b, mark=None):
    if (mark or b) in s: return s
    assert s.count(a) == 1, (a[:70], s.count(a))
    return s.replace(a, b)
p = rd('js/gm-prof.js')
a = "const r0 = renderer.render.bind(renderer); renderer.render = (s, c) => { const t = performance.now(); r0(s, c); P.s.rd += performance.now() - t; };"
b = "const r0 = renderer.render.bind(renderer); renderer.render = (s, c) => { const t = performance.now(); r0(s, c); P.s.rd += performance.now() - t; if (BLK) blkLook(s, c); /* (?prof&black) */ };"
p = sub(p, a, b)
a = "    try { if (AIM_STILL) L.push('', `aim touches (AIM_STILL)"
b = "    try { if (BLK) { L.push('', `black frames (?black: 9 points of the picture read back after each main draw; 7 or more black = listed): ${BLK.n} draws looked at, ${BLK.run} black, in ${BLK.L.length} runs${BLK.err ? ' · the look failed: ' + BLK.err : ''}`); for (const x of BLK.L) L.push('  ' + x.s + (x.n > 1 ? ` · ${x.n} frames in a row, ${Math.round(x.t1 - x.t0)} ms` : '')); } } catch (e) {}\n" + a
p = sub(p, a, b, "black frames (?black:")
a = "function pjLine(e) {"
b = ("const BLK = /[?&]black\\b/.test(location.search) ? { n: 0, run: 0, L: [], px: new Uint8Array(4), err: '' } : null; /* v3.10 (?prof&black): see tools/patches/v3_10_black_look.py */\n"
     "function blkLook(s, c) { const B = BLK; try { if (s !== scene || c !== camera) return; const gl = renderer.getContext(); if (gl.isEnabled(gl.SCISSOR_TEST)) return; const W = gl.drawingBufferWidth, H = gl.drawingBufferHeight, now = performance.now(); B.n++; let d = 0; for (let i = 0; i < 9; i++) { gl.readPixels(Math.floor(W * (.15 + .35 * (i % 3))), Math.floor(H * (.15 + .35 * ((i / 3) | 0))), 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, B.px); if (B.px[0] + B.px[1] + B.px[2] < 24) d++; }\n"
     "    if (d < 7) return; B.run++; const l = B.L[B.L.length - 1]; if (l && now - l.t1 < 80) { l.t1 = now; l.n++; return; } if (B.L.length >= 40) return; const q = camera.position; let pr = '', bd = '-', sw = 0; try { const g = SC.log && SC.log[SC.log.length - 1]; pr = ' · scale ' + glPR + (g ? ' (changed ' + Math.round(now / 1000 - g[0]) + ' s ago)' : ''); } catch (e) {} try { bd = PJL.k || '-'; } catch (e) {} try { sw = MSW.n; } catch (e) {}\n"
     "    B.L.push({ t0: now, t1: now, n: 1, s: `@${(now / 1000).toFixed(2)}s ${CID} ${HOLE.n} stroke ${G.stroke} · ${MENU.on ? 'home' : G.view}${G.camTween ? ' glide' : ''}${G.preview ? ' preview' : ''}${FLY.on ? ' fly-over' : ''}${!$('#result').hidden ? ' card' : ''} · ${d}/9 points black${pr} · camera ${(q.y - groundHeight(q.x, -q.z)).toFixed(1)} yd over the ground, fov ${camera.fov.toFixed(0)}, near ${camera.near} · build in hand ${bd} · late map swaps ${sw}` }); } catch (e) { B.err = String(e && e.message || e).slice(0, 120); } }\n")
p = sub(p, a, b + a, "function blkLook(s, c)")
wr('js/gm-prof.js', p)
c = rd('js/gm-course.js'); c = sub(c, "!/^(prof|maps|nomaps|", "!/^(prof|black|maps|nomaps|"); wr('js/gm-course.js', c)
h = rd('index.html'); m = re.search(r"BUILD = 'v([0-9.]+)'", h)
if float(m.group(1)) < 3.10 and m.group(1) != '3.10': wr('index.html', re.sub(r"BUILD = 'v[0-9.]+'", "BUILD = 'v3.10'", h, count=1))
print('ok')
