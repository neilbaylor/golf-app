#!/usr/bin/env python3
"""UP_CAP (perf, 21 Dec; Neil's v1.86 slow-tablet ?prof log: a 56 ms frame under the result card on Coniferous 14, the frame after it sending 11.5 MB of textures).
A prebuilt hole's textures go up a band (up to 0.5 MB) a build step, but a frame with room for many quick steps sent 20 bands and more at once: cheap for the page, not for the GPU
process, which pays a frame or two later. A background build now stops for the frame once it has sent UP_CAP.mb; making a big texture's mipmaps ends its frame too. The same bytes in the
same order, a few frames later (a ~30 MB hole: about 15 frames). A hole being waited for (the pill, the sky dip), anything built behind the home screen, and the boot are not held. UP_CAP = null: as before."""
import os, sys
os.chdir(os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))))
F = {}
def sub(p, a, b, n=1):
    s = F.get(p) or open(p, encoding='utf-8').read(); assert s.count(a) == n, (p, s.count(a), a[:90]); F[p] = s.replace(a, b)
S, L = 'src/js/gm-scenery.js', 'src/js/gm-loop.js'
if 'UP_CAP' in open(L, encoding='utf-8').read(): (print('UP_CAP already in'), sys.exit(0))
sub(L, "const BOOT_AHEAD_HOLD = true;\n", "const UP_CAP = { mb: 2 }; /* UP_CAP (Neil's v1.86 slow-tablet ?prof log, 21 Dec: 11.5 MB of a next hole's textures sent in one frame under the result card, beside a 56 ms frame): a background build sends at most mb MB of texture a frame, and making a big texture's mipmaps ends its frame. The same bytes in the same order, a few frames later. In a round only: not the boot, nor behind the home screen, nor a hole being waited for. null = as v1.93 */\nconst UPC = { b: 0, last: 0 }; /* UP_CAP: bytes sent in this frame's build steps, the last step's */\nconst upSent = n => { UPC.b += n; UPC.last = n; }, upFull = () => !!UP_CAP && UPC.b > 0 && UPC.b + UPC.last > UP_CAP.mb * 1048576;\nconst BOOT_AHEAD_HOLD = true;\n")
sub(L, "do { const s0 = performance.now(); step(HD); ls = performance.now() - s0; } while (!HD.ready && !HD.idle && !one && performance.now() - t0 + ls < budget); }", "UPC.b = 0; do { const s0 = performance.now(); step(HD); ls = performance.now() - s0; } while (!HD.ready && !HD.idle && !one && (hm || !upFull()) /* UP_CAP (not behind the home screen: every course's first hole there as soon as it can be) */ && performance.now() - t0 + ls < budget); }")
sub(L, "yield; try { renderer.initTexture(t); } catch (e) {} }\n", "yield; try { renderer.initTexture(t); const im = t.image; if (im && im.width) upSent(im.width * im.height * 4); /* UP_CAP */ } catch (e) {} }\n")
s = open(S, encoding='utf-8').read(); s0 = s
# every band sender: mapStrips, twStripG, texStripG, mapStripsD
for a, b in [
 ("bind(); gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, h - y - n, w, n, gl.RGBA, gl.UNSIGNED_BYTE, d); if (MAP_TRANSFER", "bind(); gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, h - y - n, w, n, gl.RGBA, gl.UNSIGNED_BYTE, d); upSent(w * n * 4); if (MAP_TRANSFER"),
 ("bind(); gl.pixelStorei(gl.UNPACK_SKIP_ROWS, y); try { gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, y, w, n, gl.RGBA, gl.UNSIGNED_BYTE, bm); }", "upSent(w * n * 4); bind(); gl.pixelStorei(gl.UNPACK_SKIP_ROWS, y); try { gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, y, w, n, gl.RGBA, gl.UNSIGNED_BYTE, bm); }"),
 ("bind(); gl.pixelStorei(gl.UNPACK_SKIP_ROWS, y); try { gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, y, w, n, gl.RGBA, gl.UNSIGNED_BYTE, c); }", "upSent(w * n * 4); bind(); gl.pixelStorei(gl.UNPACK_SKIP_ROWS, y); try { gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, y, w, n, gl.RGBA, gl.UNSIGNED_BYTE, c); }"),
 ("d = D.buf.subarray(y * w * 4, (y + n) * w * 4); bind(); gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, h - y - n, w, n, gl.RGBA, gl.UNSIGNED_BYTE, d); }", "d = D.buf.subarray(y * w * 4, (y + n) * w * 4); bind(); gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, h - y - n, w, n, gl.RGBA, gl.UNSIGNED_BYTE, d); upSent(w * n * 4); }")]:
    assert s.count(a) == 1, (s.count(a), a[:80]); s = s.replace(a, b)
import re
k = s.count("gl.generateMipmap(gl.TEXTURE_2D);"); print('mipmap calls', k); assert k >= 3
s = s.replace("gl.generateMipmap(gl.TEXTURE_2D);", "gl.generateMipmap(gl.TEXTURE_2D); upSent(w * h * 4);")
F[S] = s
for p, t in F.items(): open(p, 'w', encoding='utf-8').write(t)
I = 'src/index.html'; t = open(I, encoding='utf-8').read(); open(I, 'w', encoding='utf-8').write(re.sub(r"BUILD = 'v[0-9.]+'", "BUILD = 'v2.04'", t, count=1))
print('UP_CAP in')
