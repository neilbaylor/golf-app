"""v1.56 paint and upload (perf agent; Neil approved both fixes: "Coniferous woods-floor paint off the main thread" and "big texture uploads spread out").
Two flags, each false = as v1.55. Nothing drawn changes: the same pixels reach the GPU (texture readbacks hashed identical, see below).

PV_FLOOR_WORKER (gm-scenery): Coniferous's woods-floor / turf pass on the painted map (labPVPaintG, LAB_PV_LOOK) ran on the main thread after the
map worker had sent its pixels back (MAP_DIRECT): the pixels put into a new page canvas, a second canvas filled with every tree's disc and cut
by the fairways and pine beds, that drawn over the first, then the whole map read back, its green pixels deepened and kept. v1.55 cut it into row
bands, but three single canvas calls stayed long (4x CPU): the first band's put (the new canvas), the tree fill (drawn with the first band's
copy), the first band's read. Now the map worker does the pass itself (worker message 'pv'): the page sends the map's pixel buffer (handed over,
not copied) with the tree discs and the polygons as numbers worked out on the page (the very same numbers the canvas calls got), and the worker
makes the same canvas calls in the same order on OffscreenCanvases (as its map painting does) and hands the buffer back. The mini map's base was
made in the worker before the pass, as before. While the worker works the build step waits (HATCH_WAIT, as for the map). If the worker fails
while it holds the pixels (a restart, an error, no word for MAPW_LIVE.stall ms) the map is painted again and the pass is done here, as v1.55 did
(mapPostG). Only for a sliced build (S4_BG) with the map worker's direct pixels (WebGL2) and no St Andrews pass on the hole; anything else as v1.55.

TEX_STRIP (gm-scenery, used by HOLESYS's upload()): a prebuilt hole's big canvas textures that aren't painted maps (Peach National 12's rubble
bridge 2048x512 and 13's bridge faces 512x256, OslerBrook's 1024x512, the 512x512 / 512x320 tee-sign and flag faces ...) went to the GPU in one
texImage2D each. Now, like MAP_STRIPS, three makes the GL texture from a 1-px stand-in (so it counts as uploaded and never sends it again), its
storage is made at full size (texImage2D with null), and the canvas goes up a band of rows per build step (texSubImage2D from the canvas itself,
WebGL2's UNPACK_SKIP_ROWS picking the band: no read-back, the browser's own conversion of the same canvas, so the same texels), then its mipmaps
are made once (generateMipmap, as three does) and its onUpdate runs (TEX_FREE / MEM_FREE let the canvas go only after the last band). The
browser's handling of a canvas band is checked once a page against a one-call upload of a small test canvas (texStripProbe; any difference:
one call, as before). Only in upload() (prebuilt holes, and GL_RESTORE's re-upload of them), only in a sliced build (S4_BG), never for a texture
drawn now (three's own uploads at first use are untouched). Maps and greens keep MAP_STRIPS / MAP_DIRECT.

Run from the repo root: python3 tools/patches/v1_56_paint_upload.py"""
import re, pathlib
R = pathlib.Path(__file__).resolve().parents[2]
def edit(p, a, b):
    f = R / p; s = f.read_text()
    if b in s: return
    assert s.count(a) == 1, (p, a[:100], s.count(a)); f.write_text(s.replace(a, b))

CO, SC, LO, H = 'src/js/gm-course.js', 'src/js/gm-scenery.js', 'src/js/gm-loop.js', 'src/index.html'

# ---------- PV_FLOOR_WORKER: the worker's side (inside mapwWorker: its source is the worker's) ----------
a = "  onmessage = e => { const d = e.data; if (d.t === 'tile')"
edit(CO, a, r"""  function pvPass(d) { /* PV_FLOOR_WORKER (v1.56): Coniferous's woods floor and turf (labPVPaintG) on the map's pixels, the same canvas calls in the same order (the numbers worked out on the page) */
    try { const W = d.w, H = d.h, c0 = new OffscreenCanvas(W, H), g = c0.getContext('2d', { willReadFrequently: true }); g.putImageData(new ImageData(new Uint8ClampedArray(d.buf), W, H), 0, 0); d.buf = null;
      if (d.wf) { const c = new OffscreenCanvas(W, H), x = c.getContext('2d', { willReadFrequently: true }), T = d.tr, P = d.pp, N = d.pn; x.fillStyle = d.col; x.beginPath(); for (let i = 0; i < T.length; i += 3) { x.moveTo(T[i] + T[i + 2], T[i + 1]); x.arc(T[i], T[i + 1], T[i + 2], 0, 7); } x.fill();
        x.globalCompositeOperation = 'destination-out'; x.fillStyle = '#000'; for (let q = 0, k = 0; q < N.length; q++) { x.beginPath(); for (let i = 0; i < N[q]; i++, k += 2) { if (i) x.lineTo(P[k], P[k + 1]); else x.moveTo(P[k], P[k + 1]); } x.closePath(); x.fill(); }
        g.drawImage(c, 0, 0); c.width = c.height = 1; }
      let a = g.getImageData(0, 0, W, H).data;
      if (d.tm) { const [mr, mg, mb] = d.tm; let op = true; for (let i = 0; i < a.length; i += 4) { if (a[i + 3] !== 255) op = false; const r = a[i], gg = a[i + 1], b = a[i + 2], w = Math.max(0, Math.min(1, (gg - Math.max(r, b) - 4) / 30)); if (w <= 0) continue; a[i] = r * (1 + (mr - 1) * w); a[i + 1] = gg * (1 + (mg - 1) * w); a[i + 2] = b * (1 + (mb - 1) * w); }
        if (!op) { g.putImageData(new ImageData(a, W, H), 0, 0); a = g.getImageData(0, 0, W, H).data; } } /* (not all opaque: put back and read again, as the page does) */
      c0.width = c0.height = 1; postMessage({ id: d.id, buf: a.buffer }, [a.buffer]); } catch (err) { postMessage({ id: d.id, err: 'pv: ' + String(err && err.message || err) }); } }
""" + a)
a = "    const j = J.get(d.id); if (!j) return;\n"
edit(CO, a, "    if (d.t === 'pv') { pvPass(d); return; } /* PV_FLOOR_WORKER */\n" + a)

# ---------- PV_FLOOR_WORKER: the page's side of a 'pv' job (in MAPW, beside paint) ----------
a = "  return { paint, ok: () => !!get(), get bad() { return bad; }, st: ST,"
edit(CO, a, r"""  function* pv(o, buf) { /* PV_FLOOR_WORKER: the map's pixels (buf, handed over) through the worker's pass. The new pixel buffer; null if it never came back (buf may be gone then: buf.byteLength 0) */
    const wk = get(); if (!wk) return null; const id = ++seq, j = { id, state: 0, buf: null, pending: 0, wk, gen, t0: performance.now(), pv: true }; jobs.set(id, j);
    try { wk.postMessage(Object.assign({ t: 'pv', id, buf: buf.buffer }, o), [buf.buffer]); } catch (e) { jobs.delete(id); if (buf.byteLength) return null; if (MAPW_LIVE) restart('post'); else fail('post'); return null; }
    let ok = false; try { const f0 = fgNow(); while (j.state === 0) { yield HATCH_WAIT; if (j.state !== 0) break; if (MAPW_LIVE) { const q = fgNow() - Math.max(seen, f0); if (q > MAPW_LIVE.stall) restart('no word for ' + Math.round(q / 1000) + ' s'); } else if (performance.now() - j.t0 > 20000) fail('timeout'); }
      ok = j.state === 1 && !!j.buf; return ok ? j.buf : null; } finally { if (j.state === 0) jobs.delete(id); j.buf = null; } } /* (a build dropped while it waits: the answer, when it comes, finds no job) */
""" + a.replace("return { paint,", "return { paint, pv,"))

# ---------- PV_FLOOR_WORKER: the switch, the hand-over, the repaint if it's lost (gm-scenery, by labPostPaintG) ----------
a = "function* labPostPaintG(cv) { /* LAB_POST_SLICE: labPostPaint with Pine Valley's pass sliced (labSAPaint, St Andrews 18's, runs whole as before) */\n  const L = AUGD && AUGD.LAB; if (!L || !cv) return cv;\n  if (cv.getContext) { cv = labSAPaint(cv); return yield* labPVPaintG(cv, null); }\n"
edit(SC, a, r"""const PV_FLOOR_WORKER = true; /* v1.56 (Neil 20 Dec, approved): Coniferous's woods-floor / turf pass on the map (labPVPaintG) done by the map worker on the map's own pixels (handed over and back), the same canvas calls in the same order; v1.55 left three single page-canvas calls of 40-75 ms at 4x CPU in it (the first band's put, the tree fill, the first band's read). Only with MAP_DIRECT's pixels in a sliced build, no St Andrews pass; lost on the way: painted again and done here. Map texture readback identical on all 18 holes. false = as v1.55 */
const pvwOK = (cv, L) => !!(PV_FLOOR_WORKER && LAB_PV_LOOK && LAB_SA_DIRECT && BUILD_TSLICE && S4_BG && !BUILD_SYNC && (L.woodsFloor || L.turfMul) && !(L.shade || L.gold || L.burnRim) && cv.__direct && cv.__direct.buf && cv.__direct.buf.byteOffset === 0 && cv.__direct.buf.buffer.byteLength === cv.width * cv.height * 4 && MAPW.ok());
function* pvFloorW(cv, L) { /* PV_FLOOR_WORKER: cv when done, false if not sent (done here instead), null if the pixels were lost (paint again) */
  const W = cv.width, H = cv.height, F = L.woodsFloor || { col: 'rgba(0,0,0,0)', k: 0 }, ppy = W / (MAP.U1 - MAP.U0), X = u => (u - MAP.U0) * ppy, Y = v => (MAP.V1 - v) * ppy; let tr = null, pp = null, pn = null;
  if (L.woodsFloor) { const TR = AUGD.TREE || [], P = [...(AUGD.fwy || []), ...(AUGD.pine || [])]; let n = 0, m = 0; tr = new Float64Array(TR.length * 3);
    for (let i = 0; i < TR.length; i++) { const t = TR[i]; if ((i & 511) === 511 && bsDue()) yield; if (t[7] === 'bk') continue; const r = t[2] * (F.k || 1) * ppy, px = X(t[0]), py = Y(t[1]); tr[n++] = px; tr[n++] = py; tr[n++] = r; } tr = tr.slice(0, n); /* (labPVPaintG's numbers: moveTo(px + r, py), arc(px, py, r, 0, 7)) */
    for (const { P: Q } of P) m += Q.length; pp = new Float64Array(m * 2); pn = new Int32Array(P.length); m = 0;
    for (let q = 0; q < P.length; q++) { const Q = P[q].P; pn[q] = Q.length; for (let i = 0; i < Q.length; i++) { const [u, v] = Q[i]; pp[m++] = X(u); pp[m++] = Y(v); } if (bsDue()) yield; } }
  yield; const D = cv.__direct; if (!D || !D.buf || !D.buf.byteLength) return false; const buf = D.buf;
  const nb = yield* MAPW.pv({ w: W, h: H, wf: !!L.woodsFloor, col: F.col, tr, pp, pn, tm: L.turfMul ? L.turfMul.slice(0, 3) : null }, buf);
  if (nb && nb.byteLength === W * H * 4) { D.buf = new Uint8ClampedArray(nb); return cv; }
  if (buf.byteLength) return false; console.warn('PV_FLOOR_WORKER: the map is painted again'); D.buf = null; return null; }
function* mapPostG(chunk) { const r = yield* labPostPaintG(yield* paintCourseSteps(chunk)); if (r !== null) return r; return yield* labPostPaintG(yield* paintCourseSteps(chunk), true); } /* PV_FLOOR_WORKER: the painted map and its lab passes (null: its pixels were lost in the worker: once more, the pass here) */
function* labPostPaintG(cv, noW) { /* LAB_POST_SLICE: labPostPaint with Pine Valley's pass sliced (labSAPaint, St Andrews 18's, runs whole as before) */
  const L = AUGD && AUGD.LAB; if (!L || !cv) return cv;
  if (cv.getContext) { cv = labSAPaint(cv); return yield* labPVPaintG(cv, null); }
  if (!noW && pvwOK(cv, L)) { const r = yield* pvFloorW(cv, L); if (r !== false) return r; } /* PV_FLOOR_WORKER (noW: the second try, done here) */
""")
for p in (CO, LO):
    edit(p, "LAB_POST_SLICE ? yield* labPostPaintG(yield* paintCourseSteps(BUILD_CHUNK2)) :", "LAB_POST_SLICE ? yield* mapPostG(BUILD_CHUNK2) /* (PV_FLOOR_WORKER: labPostPaintG of paintCourseSteps, painted again if lost) */ :")

# ---------- TEX_STRIP (gm-scenery, beside MAP_STRIPS) ----------
a = "const mapSrc = () => {"
edit(SC, a, r"""const TEX_STRIP = { px: 65536, min: 131072 }; /* v1.56 (Neil 20 Dec, approved: 'big texture uploads spread out'): a prebuilt hole's canvas textures of min pixels or more (not the painted maps: MAP_STRIPS) go to the GPU a band of about px pixels per build step: three makes the texture from a 1-px stand-in, its storage is made at full size, each band is sent from the canvas itself (texSubImage2D, UNPACK_SKIP_ROWS: no read-back, the same texels; checked once a page by texStripProbe), its mipmaps are made after the last band and only then its onUpdate (TEX_FREE / MEM_FREE) lets the canvas go. Peach National 12's bridge (2048x512) was one call of 50-77 ms at 4x CPU. Only in upload() (prebuilt holes, GL_RESTORE's re-upload of them) in a sliced build; never a texture drawn now. null = as v1.55 */
let TSP = null; /* TEX_STRIP: this browser's canvas bands land where a one-call upload puts them (null: not asked yet) */
function texStripProbe() { if (TSP !== null) return TSP; TSP = false; const gl = renderer.getContext(); let fb = null, tA = null, tB = null, rb = null;
  try { const c = document.createElement('canvas'); c.width = 2; c.height = 4; const x = c.getContext('2d'); ['#ff0000', '#00ff00', '#0000ff', '#ffffff'].forEach((f, i) => { x.fillStyle = f; x.fillRect(0, i, 1, 1); x.fillStyle = 'rgba(40,80,120,.5)'; x.fillRect(1, i, 1, 1); });
    rb = gl.getParameter(gl.READ_FRAMEBUFFER_BINDING); fb = gl.createFramebuffer(); const px = [];
    for (const strip of [false, true]) { const t = gl.createTexture(); if (strip) tB = t; else tA = t; renderer.state.activeTexture(gl.TEXTURE0); renderer.state.bindTexture(gl.TEXTURE_2D, t);
      gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); gl.pixelStorei(gl.UNPACK_ALIGNMENT, 4); gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE);
      if (!strip) gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, c);
      else { gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, 2, 4, 0, gl.RGBA, gl.UNSIGNED_BYTE, null); for (const [y, n] of [[0, 1], [1, 2], [3, 1]]) { gl.pixelStorei(gl.UNPACK_SKIP_ROWS, y); try { gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, y, 2, n, gl.RGBA, gl.UNSIGNED_BYTE, c); } finally { gl.pixelStorei(gl.UNPACK_SKIP_ROWS, 0); } } }
      gl.bindFramebuffer(gl.READ_FRAMEBUFFER, fb); gl.framebufferTexture2D(gl.READ_FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0); const p = new Uint8Array(32); if (gl.checkFramebufferStatus(gl.READ_FRAMEBUFFER) !== gl.FRAMEBUFFER_COMPLETE) throw 0; gl.readPixels(0, 0, 2, 4, gl.RGBA, gl.UNSIGNED_BYTE, p); px.push(p); }
    const [A, B] = px; TSP = A[0] === 255 && A[1] === 255 && A[24] === 255 && A[25] === 0 && A.every((v, i) => v === B[i]) && gl.getError() === gl.NO_ERROR; } /* (one call: GL row 0 is the canvas's bottom row, white; then the bands must match it byte for byte) */
  catch (e) { TSP = false; } finally { try { gl.bindFramebuffer(gl.READ_FRAMEBUFFER, rb); if (fb) gl.deleteFramebuffer(fb); if (tA) gl.deleteTexture(tA); if (tB) gl.deleteTexture(tB); renderer.state.bindTexture(gl.TEXTURE_2D, null); } catch (e) {} }
  return TSP; }
const texStripOK = t => { if (!TEX_STRIP || !renderer.capabilities.isWebGL2) return false; const c = t && t.image; if (!c || !c.getContext || !(c instanceof HTMLCanvasElement || (typeof OffscreenCanvas !== 'undefined' && c instanceof OffscreenCanvas))) return false; const w = c.width, h = c.height, M = renderer.capabilities.maxTextureSize;
  return w * h >= TEX_STRIP.min && w <= M && h <= M && t.format === THREE.RGBAFormat && t.type === THREE.UnsignedByteType && t.internalFormat === null && t.flipY === true && t.unpackAlignment === 4 && !t.isVideoTexture && !t.isDataTexture && !t.isCompressedTexture && !t.isDepthTexture && !(t.mipmaps && t.mipmaps.length) && texStripProbe(); };
function* texStripG(t) { /* TEX_STRIP: one canvas texture onto the GPU a band of rows a step (as three would send it: its flip, premultiply, alignment; then its mipmaps) */
  const c = t.image, gl = renderer.getContext(), w = c.width, h = c.height, onU = t.onUpdate, ph = document.createElement('canvas'); ph.width = ph.height = 1;
  yield; t.onUpdate = null; t.image = ph; try { renderer.initTexture(t); } catch (e) {} finally { t.image = c; t.onUpdate = onU; } /* three makes the GL texture and its sampling state (a 1-px stand-in marks it uploaded) */
  const P = renderer.properties.get(t), tex = P.__webglTexture; if (!tex) { t.needsUpdate = true; return; }
  const mips = t.generateMipmaps && t.minFilter !== THREE.NearestFilter && t.minFilter !== THREE.LinearFilter; /* (three's textureNeedsGenerateMipmaps, WebGL2) */
  const bind = () => { renderer.state.activeTexture(gl.TEXTURE0); renderer.state.bindTexture(gl.TEXTURE_2D, tex); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, t.flipY); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, t.premultiplyAlpha); gl.pixelStorei(gl.UNPACK_ALIGNMENT, t.unpackAlignment); gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE); };
  try { bind(); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
    const SR = Math.max(8, Math.floor(TEX_STRIP.px / w));
    for (let y = 0; y < h; y += SR) { yield; if (c.width !== w || c.height !== h) throw new Error('TEX_STRIP: canvas changed'); const n = Math.min(SR, h - y); bind(); gl.pixelStorei(gl.UNPACK_SKIP_ROWS, y); try { gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, y, w, n, gl.RGBA, gl.UNSIGNED_BYTE, c); } finally { gl.pixelStorei(gl.UNPACK_SKIP_ROWS, 0); } } /* (with the flip, the band of canvas rows from y lands at texture row y: texStripProbe) */
    yield; if (mips) { bind(); gl.generateMipmap(gl.TEXTURE_2D); P.__maxMipLevel = Math.log2(Math.max(w, h)); } else P.__maxMipLevel = 0; if (t.onUpdate) t.onUpdate(t); /* (TEX_FREE / MEM_FREE: the canvas goes now, as after three's upload) */
  } catch (e) { console.error(e); t.needsUpdate = true; } } /* anything odd: three uploads it whole at its first use, as before */
""" + a)
a = "if (MAP_STRIPS && stripsOK(t)) { yield* mapStrips(t); continue; } /* MAP_STRIPS */ yield; try { renderer.initTexture(t); } catch (e) {} }"
edit(LO, a, a.replace("/* MAP_STRIPS */ yield;", "/* MAP_STRIPS */ if (TEX_STRIP && S4_BG && !BUILD_SYNC && texStripOK(t)) { yield* texStripG(t); continue; } /* TEX_STRIP */ yield;"))

# ---------- the build label ----------
s = (R / H).read_text(); s2 = re.sub(r"BUILD = 'v[0-9.]+'", "BUILD = 'v1.56'", s, count=1)
if s2 != s: (R / H).write_text(s2)
print('v1.56 paint and upload: applied')
