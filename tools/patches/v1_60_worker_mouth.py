"""v1.60 worker paint and mouth swap (perf agent; Neil approved: "paint the remaining heavy canvas textures in the worker", "the talking mouth"; and the
GL-restore pin-cam report). Two flags, each false = as v1.59. Nothing drawn changes: the same pixels reach the GPU (texture readbacks hashed identical).

TEX_WORKER2 (gm-course, gm-scenery, gm-loop): the canvases v1.56 left painting on the main thread at their first upload (Chrome records canvas calls
and rasterizes them when the texture is sent): the bridges' atlases (Peach National 12's rubble face 2048x512, 13's 512x256), the Hunt's pond
fountain (512x672, sent at its first draw on Hunt 5), the tee sign (512x512) and the hole's pair of flag faces (512x320). In a background build step
(TW_STEP: a sliced build nobody waits for; never the boot's straight-through builds, a waited hole or a GL restore's repaint) the painting is
written down (TexRec: RecCtx plus clearRect, scale, lettering and pictures) and the map worker draws it on an OffscreenCanvas made as the page
makes its canvases, then hands back an ImageBitmap flipped and not premultiplied (createImageBitmap imageOrientation flipY, premultiplyAlpha none:
what WebGL makes of the canvas with three's flipY / premultiplyAlpha). upload() sends that to the GPU a band of rows a step (twStripG, as TEX_STRIP
sends a canvas: no raster, no read-back on the page; 2048x512 from a bitmap: ~1 ms a band at 4x, vs ~50 ms for its first canvas band), mipmaps after.
A let-go texture (MEM_FREE: tee sign, flags) then gets its emptied canvas back (repaints on a GL restore come from its painter, here, as before);
a kept one (bridges, fountain) keeps the bitmap as its image (three's own re-send after a restore takes it as is). The texture keeps version 0
till its picture is in (three never sends a blank canvas). The bridges' reflection now samples the bridge's own texture (it was a copy made by
UniformsUtils.merge from the canvas before any picture was in: same pixels, one upload less). The fountain, a shared texture, goes up in the
build that made it, not at its first draw.
Once a page a probe (twProbePaint: shapes, clips, the course crest shrunk, the sign and flag lettering, 64-row bands) is painted here and sent to
the GPU as three sends a canvas, and painted by the worker and sent as its pictures are; read back and compared band by band. Shapes differ: the
worker paints no textures. A band that differs keeps every texture using it on the page, whole. In Chrome (desktop headless, and Android's shares
the code) clips in a worker are not anti-aliased (rect, arc and path clips: 28-603 pixels off by up to 255) and a picture drawn from an
ImageBitmap resamples differently from the same <img> (14-16k pixels off by up to 120), so the tee sign (a clip) and flag faces (a clip, the
crest) stay on the page there; lettering matched (the worker loads Luckiest Guy from the page's own Google Fonts sheet, fetched force-cache, as
FontFace). Safari decides by its own probe. A job that couldn't be written down, or the worker can't draw exactly, is drawn here at once from
the record (the very calls the page would have made); one lost on the way (worker restart, error, not sent in time) is drawn here at upload.

MOUTH_SWAP (gm-scenery, gm-home, season via AV.mouthSet / mouthCopy): AV_MOUTH_FIXED's stacked mouth paths switched shape by setting `d` (an SVG
layout of the path each change). Now each mouth state has its own path, built once with its own d and fill, shown or hidden by its visibility
attribute; a state change sets two visibilities (the old path's, the new one's). No d and no fill ever changes at runtime. Chrome measured: a d
change, an opacity change on an SVG <g> (attribute or style) and display all re-lay the SVG out each change; visibility doesn't (60 swaps: d 62
layouts, opacity 63, visibility 5-11, idle 8). No fill reference changes, so AV_PAINT / AV_MOUTH_FIXED's Safari fix holds (the style change is
the same kind a d change already made in WebKit, where d is a style property). Shapes shared by several states share one path. The art as
markup (picker, Season photos) shows its own first mouth as before.

GL restore report (no flag, no game change): `rotate(NaN 15 15)` / `i.toArray is not a function` came from the test harness, not the game: a
pin-cam approach finished inside gimme range (hole over, ball in the cup at the pin) and the harness's PUTT_IN then divided by the ball-to-pin
distance (0) and wrote NaN into G.ball. Reproduced without any context loss. Fixed in /home/claude/mpchk/lib.js and perf3's libx.js.

Run from the repo root: python3 tools/patches/v1_60_worker_mouth.py"""
import re, pathlib
R = pathlib.Path(__file__).resolve().parents[2]
def edit(p, a, b):
    f = R / p; s = f.read_text()
    if b in s: return
    assert s.count(a) == 1, (p, a[:100], s.count(a)); f.write_text(s.replace(a, b))

CO, SC, LO, HO, H = 'src/js/gm-course.js', 'src/js/gm-scenery.js', 'src/js/gm-loop.js', 'src/js/gm-home.js', 'src/index.html'

# ======================= TEX_WORKER2 =======================
# ---- the build-step switch ----
a = "let BUILD_SYNC = false;"
edit(CO, a, "let TW_STEP = false; /* TEX_WORKER2 (v1.60): true only inside a background build step (HOLESYS.step, a sliced build nobody waits for): its textures may be painted by the worker */\n" + a)

# ---- the worker's side: lettering fonts, texture jobs ----
a = "  onmessage = e => { const d = e.data; if (d.t === 'tile')"
edit(CO, a, r"""  function txFont(d) { /* TEX_WORKER2: the page's @font-face rules for the lettering, loaded here */
    try { if (typeof FontFace === 'undefined' || !self.fonts) throw new Error('no FontFace here'); const L = d.faces.map(f => { const ff = new FontFace(f.f, f.s, f.d); self.fonts.add(ff); return ff.load(); });
      Promise.all(L).then(() => postMessage({ t: 'fontok', ok: true }), err => postMessage({ t: 'fontok', ok: false, err: String(err && err.message || err) })); } catch (err) { postMessage({ t: 'fontok', ok: false, err: String(err && err.message || err) }); } }
  function txJob(d) { /* TEX_WORKER2: a texture's recorded painting on an OffscreenCanvas made as the page makes its canvases; back as an ImageBitmap flipped and not premultiplied (what WebGL makes of the canvas with three's flipY / premultiplyAlpha), sent straight to the GPU. terr: drawn on the page instead */
    const no = err => postMessage({ id: d.id, terr: String(err && err.message || err) });
    try { if (d.fonts) for (const f of d.fonts) if (!self.fonts || !self.fonts.check(f)) throw new Error('font not in: ' + f); const cv = new OffscreenCanvas(d.w, d.h), g = cv.getContext('2d'); if (!g) throw new Error('no 2d'); texRun(g, d.s, new Map(), IMG, d.n, 0, d.n.length, false);
      createImageBitmap(cv, { imageOrientation: 'flipY', premultiplyAlpha: 'none' }).then(bm => { cv.width = cv.height = 1; postMessage({ id: d.id, bm }, [bm]); }, no); } catch (err) { no(err); } }
""" + a)
a = "    if (d.t === 'pv') { pvPass(d); return; } /* PV_FLOOR_WORKER */\n"
edit(CO, a, a + "    if (d.t === 'tx') { txJob(d); return; } if (d.t === 'font') { txFont(d); return; } /* TEX_WORKER2 */\n")
a = "const MAPW_PROG = ${MAPW_LIVE ? +MAPW_LIVE.prog : 0};\\n${mapcKeyOf}\\n` +"
edit(CO, a, "const MAPW_PROG = ${MAPW_LIVE ? +MAPW_LIVE.prog : 0};\\n${mapcKeyOf}\\n${texRun}\\n` + /* (TEX_WORKER2: texRun) */")

# ---- the page's side of the worker's answers ----
a = "if (d && d.t === 'tile') { tileGot(d); return; } /* TILE_WORKER */"
edit(CO, a, a + " if (d && d.t === 'fontok') { twFontAns(d); return; } if (d && d.terr !== undefined) { const j = jobs.get(d.id); if (j) { jobs.delete(d.id); j.terr = d.terr; j.state = 2; if (j.cb) try { j.cb(); } catch (er) {} } return; } /* TEX_WORKER2: a texture job it couldn't draw (drawn here; the worker carries on) */")
a = "jobs.delete(d.id); j.buf = d.buf; j.mini = d.mini || null; j.state = 1;"
edit(CO, a, "jobs.delete(d.id); j.buf = d.buf; j.bm = d.bm || null; j.mini = d.mini || null; j.state = 1; if (j.cb) try { j.cb(); } catch (er) {} /* (TEX_WORKER2: bm, a texture's picture; cb, the probe's) */")

# ---- texRun (the worker's and the page's player of a TexRec record) and TexRec ----
a = "__SP.MAPW = () => ((() => { /* MAP_WORKER: the worker and its jobs */"
edit(CO, a, r"""function texRun(g, S, O, IMG, n, i0, i1, nd) { /* TEX_WORKER2: plays a TexRec record (ops i0..i1) on g: the worker's canvas, or the page's (what stayed here, or all of it if the worker's picture never came); nd: no pixels drawn, only the state (paths, clips, transforms, styles) brought up to that point */
  let i = i0; while (i < i1) { const op = n[i++];
    switch (op) {
      case 0: g.save(); break; case 1: g.restore(); break; case 2: g.beginPath(); break; case 3: g.closePath(); break;
      case 4: g.moveTo(n[i], n[i + 1]); i += 2; break; case 5: g.lineTo(n[i], n[i + 1]); i += 2; break;
      case 6: g.quadraticCurveTo(n[i], n[i + 1], n[i + 2], n[i + 3]); i += 4; break;
      case 7: g.arc(n[i], n[i + 1], n[i + 2], n[i + 3], n[i + 4], !!n[i + 5]); i += 6; break;
      case 8: g.ellipse(n[i], n[i + 1], n[i + 2], n[i + 3], n[i + 4], n[i + 5], n[i + 6], !!n[i + 7]); i += 8; break;
      case 9: g.rect(n[i], n[i + 1], n[i + 2], n[i + 3]); i += 4; break;
      case 10: if (!nd) g.fill(); break; case 11: if (!nd) g.fill(O.get(n[i])); i++; break; case 12: if (!nd) g.stroke(); break; case 13: if (!nd) g.stroke(O.get(n[i])); i++; break;
      case 14: g.clip(); break; case 15: g.clip(O.get(n[i++])); break;
      case 16: if (!nd) g.fillRect(n[i], n[i + 1], n[i + 2], n[i + 3]); i += 4; break;
      case 17: g.translate(n[i], n[i + 1]); i += 2; break; case 18: g.rotate(n[i++]); break;
      case 19: g.setTransform(n[i], n[i + 1], n[i + 2], n[i + 3], n[i + 4], n[i + 5]); i += 6; break;
      case 20: { const k = n[i++], a = []; for (let q = 0; q < k; q++) a.push(n[i++]); g.setLineDash(a); break; }
      case 21: g.bezierCurveTo(n[i], n[i + 1], n[i + 2], n[i + 3], n[i + 4], n[i + 5]); i += 6; break;
      case 30: g.fillStyle = S[n[i++]]; break; case 31: g.fillStyle = O.get(n[i++]); break;
      case 32: g.strokeStyle = S[n[i++]]; break; case 33: g.strokeStyle = O.get(n[i++]); break;
      case 34: g.lineWidth = n[i++]; break; case 35: g.lineCap = S[n[i++]]; break; case 36: g.lineJoin = S[n[i++]]; break; case 37: g.miterLimit = n[i++]; break;
      case 38: g.globalAlpha = n[i++]; break; case 39: g.globalCompositeOperation = S[n[i++]]; break; case 40: g.imageSmoothingEnabled = !!n[i++]; break; case 41: g.lineDashOffset = n[i++]; break;
      case 50: O.set(n[i], g.createRadialGradient(n[i + 1], n[i + 2], n[i + 3], n[i + 4], n[i + 5], n[i + 6])); i += 7; break;
      case 51: O.set(n[i], g.createLinearGradient(n[i + 1], n[i + 2], n[i + 3], n[i + 4])); i += 5; break;
      case 52: O.get(n[i]).addColorStop(n[i + 1], S[n[i + 2]]); i += 3; break;
      case 53: O.set(n[i], g.createPattern(IMG.get(n[i + 1]), S[n[i + 2]])); i += 3; break;
      case 54: O.set(n[i++], new Path2D()); break;
      case 55: O.get(n[i]).moveTo(n[i + 1], n[i + 2]); i += 3; break; case 56: O.get(n[i]).lineTo(n[i + 1], n[i + 2]); i += 3; break; case 57: O.get(n[i++]).closePath(); break;
      case 58: { const p = new Path2D(); p.moveTo(n[i + 1], n[i + 2]); p.ellipse(n[i + 3], n[i + 4], n[i + 5], n[i + 6], n[i + 7], 0, 7); O.get(n[i]).addPath(p); i += 8; break; }
      case 60: i++; break;
      case 70: if (!nd) g.clearRect(n[i], n[i + 1], n[i + 2], n[i + 3]); i += 4; break; case 71: g.scale(n[i], n[i + 1]); i += 2; break;
      case 72: g.font = S[n[i++]]; break; case 73: g.textAlign = S[n[i++]]; break; case 74: g.textBaseline = S[n[i++]]; break;
      case 75: if (!nd) g.fillText(S[n[i]], n[i + 1], n[i + 2]); i += 3; break; case 76: if (!nd) g.strokeText(S[n[i]], n[i + 1], n[i + 2]); i += 3; break;
      case 77: if (!nd) g.drawImage(IMG.get(n[i]), n[i + 1], n[i + 2], n[i + 3], n[i + 4]); i += 5; break; case 78: if (!nd) g.drawImage(IMG.get(n[i]), n[i + 1], n[i + 2]); i += 3; break;
      default: throw new Error('op ' + op); } } }
class TexRec extends RecCtx { /* TEX_WORKER2: RecCtx with what the textures' painting also uses (clearRect, scale, lettering, pictures). tx / im / cl: where the first lettering / picture / clip call is (the page may keep what follows); fonts: the lettering's fonts */
  constructor(job) { super(job); Object.assign(this.st, { font: '10px sans-serif', textAlign: 'start', textBaseline: 'alphabetic' }); this.tx = -1; this.im = -1; this.cl = -1; this.fonts = new Set(); }
  clip(p) { if (this.cl < 0) this.cl = this.n.length; super.clip(p); }
  clearRect(x, y, w, h) { this.n.push(70, x, y, w, h); } scale(x, y) { this.n.push(71, x, y); }
  set font(v) { this.st.font = String(v); this.n.push(72, this.s(v)); } get font() { return this.st.font; }
  set textAlign(v) { this.st.textAlign = String(v); this.n.push(73, this.s(v)); } get textAlign() { return this.st.textAlign; }
  set textBaseline(v) { this.st.textBaseline = String(v); this.n.push(74, this.s(v)); } get textBaseline() { return this.st.textBaseline; }
  txt(op, t, x, y, mw) { if (mw !== undefined) { this.fail('maxWidth'); return; } if (this.tx < 0) this.tx = this.n.length; this.fonts.add(this.st.font); this.n.push(op, this.s(t), x, y); }
  fillText(t, x, y, mw) { this.txt(75, t, x, y, mw); } strokeText(t, x, y, mw) { this.txt(76, t, x, y, mw); }
  drawImage(im, a, b, c, d) { const L = arguments.length; if (L !== 3 && L !== 5) { this.fail('drawImage ' + L); return; } const k = this.job.img(im); if (k == null) { this.fail('picture'); return; } if (this.im < 0) this.im = this.n.length; if (L === 3) this.n.push(78, k, a, b); else this.n.push(77, k, a, b, c, d); } }
""" + a)

# ---- the page's side: jobs, fonts, probe, apply (inside MAPW, beside pv) ----
a = "  return { paint, pv, ok: () => !!get(), get bad() { return bad; }, st: ST,"
edit(CO, a, r"""  /* TEX_WORKER2: texture jobs. TW.v: the probe's verdict (null: not yet; false: worker not used for textures; { clip, img, text }: textures with clips / pictures / lettering may be drawn there too: a texture goes to the worker whole or not at all). fs: the lettering's fonts (0 not asked, 1 asking, 2 sent, 3 none) */
  const TW = { v: null, q: [], fs: 0, faces: null, fGen: -1, fOk: false, ik: 0, IK: new WeakMap(), pr: 0, why: '', n: 0, here: 0, probeMs: 0 };
  const twDesc = b => { const o = {}; let i = 0; while (i < b.length) { const c = b.indexOf(':', i); if (c < 0) break; let j = c + 1, dp = 0, q = ''; for (; j < b.length; j++) { const h = b[j]; if (q) { if (h === q) q = ''; } else if (h === '"' || h === "'") q = h; else if (h === '(') dp++; else if (h === ')') dp--; else if (h === ';' && !dp) break; } o[b.slice(i, c).trim().toLowerCase()] = b.slice(c + 1, j).trim(); i = j + 1; } return o; }; /* (an @font-face body's descriptors; a data: url's ';' stays inside its url()) */
  function twKick() { if (TW.fs) return; TW.fs = 1; /* the lettering's fonts for the worker: the page's own Google Fonts sheet (from the cache), its @font-face rules for TEX_WORKER2.fonts */
    (async () => { const ln = [...document.querySelectorAll('link[rel="stylesheet"]')].find(l => /fonts\.googleapis\.com/.test(l.href)); if (!ln) throw new Error('no font sheet'); const css = await (await fetch(ln.href, { cache: 'force-cache' })).text(), F = [];
      for (const m of css.matchAll(/@font-face\s*\{([^}]*)\}/g)) { const o = twDesc(m[1]), fam = (o['font-family'] || '').replace(/^\s*["']|["']\s*$/g, ''); if (!TEX_WORKER2.fonts.includes(fam) || !o.src) continue; const d = {}; for (const [k, v] of [['font-style', 'style'], ['font-weight', 'weight'], ['font-stretch', 'stretch'], ['unicode-range', 'unicodeRange'], ['font-display', 'display']]) if (o[k]) d[v] = o[k]; F.push({ f: fam, s: o.src, d }); }
      if (!F.length) throw new Error('no faces'); TW.faces = F; TW.fs = 2; twFontsSend(); })().catch(e => { TW.fs = 3; TW.why = 'fonts: ' + String(e && e.message || e).slice(0, 60); twProbe(); }); }
  function twFontsSend() { const wk = get(); if (!wk || !TW.faces) return; TW.fGen = gen; TW.fOk = false; try { wk.postMessage({ t: 'font', faces: TW.faces }); } catch (e) {} }
  function twFontAns(d) { if (TW.fGen !== gen) return; TW.fOk = !!d.ok; if (!d.ok) TW.why = 'worker fonts: ' + String(d.err || '').slice(0, 60); twProbe(); }
  function twVerdict(v, why) { TW.v = v; if (why) TW.why = why; if (!v) console.warn('TEX_WORKER2: textures painted here (' + why + ')'); const Q = TW.q; TW.q = []; for (const j of Q) twShip(j); }
  function twGL(src, flip) { /* the probe: src sent to a 256 x 256 GL texture as three sends a canvas (flip, no premultiply) or as twStripG sends the worker's picture (no flip), and read back */
    const gl = renderer.getContext(), t = gl.createTexture(), fb = gl.createFramebuffer(), rb = gl.getParameter(gl.READ_FRAMEBUFFER_BINDING), px = new Uint8Array(262144);
    try { renderer.state.activeTexture(gl.TEXTURE0); renderer.state.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, flip); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); gl.pixelStorei(gl.UNPACK_ALIGNMENT, 4); gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, 256, 256, 0, gl.RGBA, gl.UNSIGNED_BYTE, null); gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, 256, 256, gl.RGBA, gl.UNSIGNED_BYTE, src);
      gl.bindFramebuffer(gl.READ_FRAMEBUFFER, fb); gl.framebufferTexture2D(gl.READ_FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0); if (gl.checkFramebufferStatus(gl.READ_FRAMEBUFFER) !== gl.FRAMEBUFFER_COMPLETE) return null; gl.readPixels(0, 0, 256, 256, gl.RGBA, gl.UNSIGNED_BYTE, px); return gl.getError() === gl.NO_ERROR ? px : null; }
    finally { gl.bindFramebuffer(gl.READ_FRAMEBUFFER, rb); gl.deleteFramebuffer(fb); gl.deleteTexture(t); renderer.state.bindTexture(gl.TEXTURE_2D, null); } }
  function twProbe() { if (TW.pr) return; TW.pr = 1; /* once a page: the probe painted here and sent to the GPU as three sends a canvas, and painted in the worker and sent as its pictures are, read back, compared band by band */
    const go = () => { try { const t0 = performance.now(), I = FLAG_ART && FLAG_ART.img, im = I && I.complete && I.naturalWidth ? I : null, fl = !!(document.fonts && document.fonts.check('40px "Luckiest Guy"'));
        const A = document.createElement('canvas'); A.width = A.height = 256; twProbePaint(A.getContext('2d'), im); const a = twGL(A, true); A.width = A.height = 0; TW.probeMs = performance.now() - t0; if (!a) { twVerdict(false, 'probe: no GL read'); return; }
        const j = tex(null, g => twProbePaint(g, im), 256, 256, true); if (!j) { twVerdict(false, 'probe not recorded'); return; }
        j.cb = () => twIdle(() => { try { if (j.state !== 1 || !j.bm || j.bm.width !== 256 || j.bm.height !== 256) { twVerdict(false, 'probe: ' + (j.terr || 'lost')); return; } const t1 = performance.now(), u = twGL(j.bm, false); try { j.bm.close(); } catch (e) {} if (!u) { twVerdict(false, 'probe: no GL read'); return; }
            const eq = (y0, y1) => { for (let i = y0 * 1024; i < y1 * 1024; i++) if (a[i] !== u[i]) return false; return true; }, G = [0, 1, 2, 3].map(k => eq(192 - k * 64, 256 - k * 64)); /* (canvas rows 64k..64k+63: GL rows bottom up) */ TW.probeMs += performance.now() - t1; TW.probe = [G.map(Number).join(''), !!im, fl, TW.fOk];
            twVerdict(G[0] ? { clip: G[1], img: !!im && G[2], text: G[3] && fl && TW.fOk } : false, G[0] ? '' : 'probe: shapes differ'); } catch (e) { twVerdict(false, 'probe ' + (e && e.message)); } });
        twShip(j, true); } catch (e) { twVerdict(false, 'probe ' + (e && e.message)); } };
    const f = document.fonts, idle = () => twIdle(go); if (f && f.ready) f.ready.then(idle, idle); else idle(); } /* (each half in an idle moment, once the page's fonts are in) */
  const twIdle = (fn, n = 0) => { if (window.requestIdleCallback) requestIdleCallback(d => { if (d.timeRemaining() < 30 && n < 40) twIdle(fn, n + 1); else fn(); }); else setTimeout(fn, 0); }; /* (an idle period with room in it: the probe's first canvas and GL use cost 15-30 ms once) */
  function twImg(j, im) { /* a picture a texture draws (the course crest): an ImageBitmap of it sent to this worker once; its number */
    if (!im || !((im instanceof HTMLImageElement && im.complete && im.naturalWidth) || im instanceof HTMLCanvasElement)) return null; let e = TW.IK.get(im);
    if (!e || e.gen !== gen) { const g0 = gen; e = { k: 1e6 + (++TW.ik), gen }; TW.IK.set(im, e); e.p = createImageBitmap(im).then(bm => { if (w && gen === g0) { w.postMessage({ t: 'img', k: e.k, bm }, [bm]); return true; } try { bm.close(); } catch (x) {} return false; }, () => false); }
    j.imgs.set(e.k, im); j.ip.push(e.p); return e.k; }
  function texOpen(c, W, H) { if (!TEX_WORKER2 || !renderer.capabilities.isWebGL2 || !get()) return null; twKick(); const j = { id: ++seq, state: 0, tw: true, c, W: c ? c.width : W, H: c ? c.height : H, wk: w, gen, t0: 0, sent: false, iw: false, imgs: new Map(), ip: [], bm: null, cb: null }; j.rc = new TexRec(j); j.img = im => twImg(j, im); return j; } /* the recorder (j.rc) of canvas c's painting; texEnd sends it */
  function texEnd(j, probe) { if (j.rc.bad) { console.warn('TEX_WORKER2: painted here (' + j.rc.bad + ')'); return false; } if (!probe) twShip(j); return j.state === 3 ? 0 : true; } /* true: on its way (twOn); 0: painted on its canvas here already; false: paint it here (it couldn't be written down) */
  function tex(c, paint, W, H, probe) { const j = texOpen(c, W, H); if (!j) return null; try { paint(j.rc); } catch (e) { j.rc.fail('throw ' + (e && e.message)); } const r = texEnd(j, probe); return r ? j : r === 0 ? 0 : null; } /* paint(g) written down for the worker: the job; 0: drawn on c here; null: paint it on c yourself */
  const twNo = (j, why) => { j.state = 2; j.terr = why; if (j.cb) try { j.cb(); } catch (e) {} };
  const twHere = j => { const rc = j.rc; texRun(j.c.getContext('2d'), rc.S, new Map(), j.imgs, rc.n, 0, rc.n.length, false); j.rc = null; TW.here++; }; /* (the very calls the page would have made, on its canvas) */
  function twShip(j, probe) { if (j.state !== 0 || j.sent || !j.rc) return; const V = TW.v, rc = j.rc, fo = [...rc.fonts]; if (!probe && V === null) { if (TW.q.indexOf(j) < 0) { TW.q.push(j); j.queued = true; } return; } /* (waits for the probe's verdict) */
    if (TW.faces && TW.fGen !== gen) twFontsSend(); /* (a new worker: the fonts again; lettering waits for them) */
    if (!probe && (!V || (rc.tx >= 0 && !(V.text && TW.fOk && TW.fGen === gen && fo.every(f => document.fonts.check(f)))) || (rc.im >= 0 && !V.img) || (rc.cl >= 0 && !V.clip))) { if (j.c && !j.queued) { j.state = 3; twHere(j); } else twNo(j, !V ? 'off' : 'here'); return; } /* (a texture the worker can't draw exactly: drawn here now, or at upload if it waited for the verdict) */
    const send = () => { if (j.state !== 0 || j.sent) return; const wk = get(); if (!wk) { twNo(j, 'no worker'); return; } const n = rc.n, nb = new Float64Array(n.length); for (let i = 0; i < n.length; i++) nb[i] = n[i];
      j.sent = true; j.iw = false; j.wk = wk; j.gen = gen; j.t0 = performance.now(); jobs.set(j.id, j); try { wk.postMessage({ t: 'tx', id: j.id, w: j.W, h: j.H, n: nb, s: rc.S.slice(), fonts: !probe && rc.tx >= 0 ? fo : null }, [nb.buffer]); } catch (e) { jobs.delete(j.id); twNo(j, 'post'); } };
    if (rc.im >= 0) { const g0 = gen; j.iw = true; Promise.all(j.ip).then(ok => { if (j.state !== 0) return; if (gen !== g0 || !ok.every(Boolean)) { j.iw = false; twNo(j, 'picture'); return; } send(); }); } else send(); } /* (its pictures are in the worker before it) */
  function* twApply(t) { /* upload(): the worker's picture becomes the texture's image (twStripG sends it), or, if it never came, the calls are made here on the texture's own canvas */
    const j = t.__tw, c = t.image; t.__tw = null; if (!j || !c || !c.getContext) return; const f0 = fgNow();
    while (j.state === 0) { if (!j.sent && !(j.iw && fgNow() - f0 < 500)) { j.state = 2; j.terr = j.iw ? 'picture late' : 'not sent'; break; } yield HATCH_WAIT; if (j.state !== 0 || !j.sent) continue;
      if (MAPW_LIVE) { const q = fgNow() - Math.max(seen, f0); if (q > MAPW_LIVE.stall) restart('no word for ' + Math.round(q / 1000) + ' s'); } else if (performance.now() - j.t0 > 20000) fail('timeout'); }
    if (j.state === 0) { j.state = 2; jobs.delete(j.id); }
    if (j.state === 1 && j.bm && j.bm.width === c.width && j.bm.height === c.height) { t.__twC = c; t.image = j.bm; t.__twBm = true; j.rc = null; TW.n++; }
    else { if (j.bm) try { j.bm.close(); } catch (e) {} TW.why2 = j.terr || 'size'; if (j.rc) twHere(j); }
    j.bm = null; t.version++; }
  const twOn = (t, j) => { if (j) { t.__tw = j; t.version = 0; } return t; }; /* the texture waits for its picture (version 0: three sends nothing till twApply) */
  const twDrop = t => { if (t && t.__tw) t.__tw = null; }; /* (painted again here meanwhile: the worker's picture isn't wanted) */
""" + a.replace("return { paint, pv,", "return { paint, pv, tex, texOpen, texEnd, twApply, twOn, twDrop, get tw() { return TW; },"))

# ---- gm-loop: the build-step switch, upload() ----
a = "within(HD, () => { let r; try { r = HD.it.next(); } catch (e) { console.error(e); HD.err = e; HD.ready = true; return; }"
edit(LO, a, "within(HD, () => { let r; TW_STEP = !!TEX_WORKER2 && S4_BG && !BUILD_SYNC && !(want && want.HD === HD); /* TEX_WORKER2: a background step nobody waits for */ try { r = HD.it.next(); } catch (e) { console.error(e); HD.err = e; HD.ready = true; return; } finally { TW_STEP = false; }")
a = "const T = new Set(), add = t => { if (t && t.isTexture && (!SHARED.has(t) || (t.__upOnce && renderer.properties.get(t).__version !== t.version))) T.add(t); };"
edit(LO, a, "const T = new Set(), add = t => { if (t && t.isTexture && (!SHARED.has(t) || (t.__upOnce && renderer.properties.get(t).__version !== t.version) || t.__tw || t.__twUp)) T.add(t); }; /* (TEX_WORKER2: a shared texture painted for this build goes up with it) */")
a = "for (const t of T) { if (MAP_DIRECT && t.image && t.image.__direct) { yield* mapStripsD(t); continue; } /* MAP_DIRECT */"
edit(LO, a, "for (const t of T) { if (t.__tw) yield* MAPW.twApply(t); t.__twUp = false; if (t.__twBm) { t.__twBm = false; yield* twStripG(t); continue; } /* TEX_WORKER2: its picture in first (a whole one straight to the GPU) */ if (MAP_DIRECT && t.image && t.image.__direct) { yield* mapStripsD(t); continue; } /* MAP_DIRECT */")

# ---- gm-scenery: the flag, the helpers ----
a = "const TEX_STRIP = { px: 65536, min: 131072 };"
edit(SC, a, r"""const TEX_WORKER2 = { fonts: ['Luckiest Guy'] }; /* v1.60 (Neil 20 Dec, approved: 'paint the remaining heavy canvas textures in the worker'): the bridges' atlases, the pond fountain, the tee sign and the flag faces, painted in a background build step, are drawn by the map worker (TexRec / texRun) and come back as a GPU-ready ImageBitmap that upload() sends in bands (twStripG): no raster on the page. A texture whose clips / pictures / lettering the once-a-page probe found drawn differently in the worker is drawn here, whole (Chrome: the tee sign and flags). fonts: the families the worker loads from the page's font sheet. Texture readbacks identical. null = as v1.59 */
const twCv = (g, w, h) => ({ width: w, height: h, getContext: () => g }); /* TEX_WORKER2: a canvas-like for a painter that takes a canvas (paintFlag) */
function twPaint(c, paint) { const j = TW_STEP ? MAPW.tex(c, paint) : null; if (j === null) paint(c.getContext('2d')); return j || null; } /* TEX_WORKER2: paint(g) for the worker in a background build step (the job, for twOn), else on c itself (null) */
function* twPaintG(c, paintG) { const j = TW_STEP ? MAPW.texOpen(c) : null; if (j) { yield* paintG(j.rc); const r = MAPW.texEnd(j); if (r) return j; if (r === 0) return null; } yield* paintG(c.getContext('2d')); return null; } /* (a painter with pauses) */
function twBack(t, bad) { const c = t.__twC; t.__twC = null; if (!c || !t.__rp) return; const bm = t.image; t.image = c; if (bad) c.width = c.height = 0; try { bm.close(); } catch (e) {} } /* TEX_WORKER2: a let-go texture (MEM_FREE) gets its canvas back once on the GPU (memGone empties it; bad: emptied now, so it is painted again here); a kept one (the bridges, the fountain) keeps the worker's picture as its image (three's own re-send after a GL restore takes it as is) */
function* twStripG(t) { /* TEX_WORKER2: the worker's picture (flipped, not premultiplied: what WebGL makes of the canvas with three's settings) to the GPU a band of rows a build step, as TEX_STRIP sends a canvas; its mipmaps after the last band, then its onUpdate */
  const bm = t.image, gl = renderer.getContext(), w = bm.width, h = bm.height, onU = t.onUpdate, ph = document.createElement('canvas'); ph.width = ph.height = 1;
  yield; t.onUpdate = null; t.image = ph; try { renderer.initTexture(t); } catch (e) {} finally { t.image = bm; t.onUpdate = onU; } /* three makes the GL texture and its sampling state (a 1-px stand-in marks it sent) */
  const P = renderer.properties.get(t), tex = P.__webglTexture; if (!tex) { twBack(t, true); t.needsUpdate = true; return; }
  const mips = t.generateMipmaps && t.minFilter !== THREE.NearestFilter && t.minFilter !== THREE.LinearFilter;
  const bind = () => { renderer.state.activeTexture(gl.TEXTURE0); renderer.state.bindTexture(gl.TEXTURE_2D, tex); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); gl.pixelStorei(gl.UNPACK_ALIGNMENT, t.unpackAlignment); gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE); };
  try { bind(); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null); const SR = Math.max(8, Math.floor((TEX_STRIP ? TEX_STRIP.px : 1e9) / w));
    for (let y = 0; y < h; y += SR) { yield; const n = Math.min(SR, h - y); bind(); gl.pixelStorei(gl.UNPACK_SKIP_ROWS, y); try { gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, y, w, n, gl.RGBA, gl.UNSIGNED_BYTE, bm); } finally { gl.pixelStorei(gl.UNPACK_SKIP_ROWS, 0); } } /* (already flipped: its row y is the texture's row y) */
    yield; if (mips) { bind(); gl.generateMipmap(gl.TEXTURE_2D); P.__maxMipLevel = Math.log2(Math.max(w, h)); } else P.__maxMipLevel = 0; twBack(t); if (t.onUpdate) t.onUpdate(t);
  } catch (e) { console.error(e); twBack(t, true); t.needsUpdate = true; } } /* (anything odd: three sends it whole at its first use: the canvas painted again here, or the picture as is) */
function twProbePaint(g, im) { /* TEX_WORKER2's probe (256 x 256), in bands of 64 rows: shapes (paths, arcs, curves, a gradient, transforms), clips, the crest shrunk, the sign and flag lettering */
  g.clearRect(0, 0, 256, 256); g.lineJoin = g.lineCap = 'round';
  g.beginPath(); g.arc(36, 32, 22, 0, 7); g.fillStyle = '#1f6b3a'; g.fill(); g.lineWidth = 9; g.strokeStyle = '#1d2a1a'; g.stroke(); g.fillStyle = 'rgba(255,255,255,.16)'; g.beginPath(); g.ellipse(30, 24, 18, 7, -.5, 0, 7); g.fill();
  g.beginPath(); g.moveTo(80, 10); g.quadraticCurveTo(130, 4, 178, 12); g.bezierCurveTo(184, 30, 176, 44, 178, 54); g.quadraticCurveTo(130, 58, 82, 52); g.closePath(); g.fillStyle = '#ffd23f'; g.fill(); g.lineWidth = 6; g.stroke();
  const lg = g.createLinearGradient(192, 0, 250, 0); lg.addColorStop(0, 'rgba(205,140,0,0)'); lg.addColorStop(.5, 'rgba(205,140,0,.3)'); lg.addColorStop(1, 'rgba(205,140,0,0)'); g.fillStyle = lg; g.fillRect(192, 6, 58, 50);
  g.save(); g.translate(256, 0); g.scale(-1, 1); g.fillStyle = 'rgba(60,48,32,.25)'; g.fillRect(8.5, 58.5, 30.3, 1.5); g.restore();
  g.save(); g.beginPath(); g.arc(44, 96, 28, 0, 7); g.clip(); g.fillStyle = 'rgba(255,255,255,.4)'; g.beginPath(); g.ellipse(34, 86, 26, 10, -.5, 0, 7); g.fill(); g.fillStyle = '#ff4f9a'; g.fillRect(40, 100, 40, 30); g.restore();
  g.save(); g.beginPath(); g.moveTo(100, 70); g.quadraticCurveTo(160, 64, 220, 72); g.lineTo(214, 122); g.closePath(); g.clip(); g.fillStyle = 'rgba(150,20,70,.28)'; g.fillRect(90.5, 80.5, 140, 30); g.restore();
  if (im) { g.drawImage(im, 10.3, 130.6, 117.4, 58); g.beginPath(); g.ellipse(190, 160, 50, 28, 0, 0, 7); g.fillStyle = '#fffaf0'; g.fill(); g.drawImage(im, 150.5, 134.2, 80, 52); }
  g.font = '34px "Luckiest Guy", sans-serif'; g.textAlign = 'center'; g.lineWidth = 10; g.strokeStyle = '#1d2a1a'; g.strokeText('HOLE 18', 128, 232); g.fillStyle = '#fffaf0'; g.fillText('HOLE 18', 128, 232);
  g.font = '13px "Luckiest Guy", Impact, sans-serif'; g.textBaseline = 'middle'; g.lineWidth = 5; g.strokeText('PRACTICE PAR 4 · 2350', 128, 247); g.fillStyle = '#0b5a2a'; g.fillText('PRACTICE PAR 4 · 2350', 128, 247); }
""" + a)

a = "    const a = document.createElement('canvas'), b = document.createElement('canvas'); a.width = b.width = 512; a.height = b.height = 320; paintFlag(a); paintFlag(b, true);\n    const t = new THREE.CanvasTexture(a); t.anisotropy = 4; const tB = new THREE.CanvasTexture(b); tB.anisotropy = 4; tB.wrapS = THREE.RepeatWrapping; tB.repeat.x = -1; tB.offset.x = 1;\n"
edit(SC, a, "    const a = document.createElement('canvas'), b = document.createElement('canvas'); a.width = b.width = 512; a.height = b.height = 320; const ja = twPaint(a, g => paintFlag(twCv(g, 512, 320))), jb = twPaint(b, g => paintFlag(twCv(g, 512, 320), true)); /* TEX_WORKER2 (in a background build step: the worker paints them) */\n    const t = new THREE.CanvasTexture(a); t.anisotropy = 4; const tB = new THREE.CanvasTexture(b); tB.anisotropy = 4; tB.wrapS = THREE.RepeatWrapping; tB.repeat.x = -1; tB.offset.x = 1; if (TEX_WORKER2) { MAPW.twOn(t, ja); MAPW.twOn(tB, jb); }\n")

# ---- the tee sign ----
a = "if (BUILD_TSLICE && bsDue()) yield; const cvs = document.createElement('canvas'); cvs.width = cvs.height = 512; const g = cvs.getContext('2d'), R = 236, X = 256;"
edit(SC, a, "if (BUILD_TSLICE && bsDue()) yield; const cvs = document.createElement('canvas'); cvs.width = cvs.height = 512; let g = cvs.getContext('2d'); const R = 236, X = 256; /* (TEX_WORKER2: g, the recorder while the worker's copy is written down) */")
a = "  paint(); if (BUILD_TSLICE && bsDue()) yield; const tex = new THREE.CanvasTexture(cvs); tex.anisotropy = Math.min(4, maxAniso || 1);"
edit(SC, a, "  const tj = TEX_WORKER2 ? twPaint(cvs, gg => { const g0 = g; g = gg; try { paint(); } finally { g = g0; } }) : (paint(), null); /* TEX_WORKER2 */ if (BUILD_TSLICE && bsDue()) yield; const tex = new THREE.CanvasTexture(cvs); tex.anisotropy = Math.min(4, maxAniso || 1); if (tj) MAPW.twOn(tex, tj);")
a = "document.fonts.ready.then(() => { paint(); tex.needsUpdate = true; })"
edit(SC, a, "document.fonts.ready.then(() => { if (TEX_WORKER2) MAPW.twDrop(tex); paint(); tex.needsUpdate = true; })")

# ---- the bridges' atlas ----
a = "const g = c.getContext('2d'), Rs = rng(31), FH = 160; if (B.rubble) g.setTransform(RX, 0, 0, RY, 0, 0);"
edit(SC, a, "const FH = 160, face = function* (g) { const Rs = rng(31); if (B.rubble) g.setTransform(RX, 0, 0, RY, 0, 0); /* (TEX_WORKER2: the atlas's painting, on c or written down for the worker) */")
a = "/* LAB_BRIDGE: a pale plank deck (B.deck) over the turf */\n  if (sl) yield; const tex = new THREE.CanvasTexture(c); tex.anisotropy = 4;"
edit(SC, a, "/* LAB_BRIDGE: a pale plank deck (B.deck) over the turf */\n  }; const tj = TEX_WORKER2 ? yield* twPaintG(c, face) : (yield* face(c.getContext('2d')), null); /* TEX_WORKER2 */\n  if (sl) yield; const tex = new THREE.CanvasTexture(c); tex.anisotropy = 4; if (tj) MAPW.twOn(tex, tj);")

# ---- the bridges' reflection: the bridge's own texture, not a copy made from its canvas before the picture is in ----
a = "  return new THREE.ShaderMaterial({ uniforms: THREE.UniformsUtils.merge([THREE.UniformsLib.fog, { map: { value: tex }, mask: { value: mask }, box: { value: box }, yw: { value: yw }, axis: { value: axis } }]),"
edit(SC, a, "  const m = new THREE.ShaderMaterial({ uniforms: THREE.UniformsUtils.merge([THREE.UniformsLib.fog, { map: { value: TEX_WORKER2 ? null : tex }, mask: { value: mask }, box: { value: box }, yw: { value: yw }, axis: { value: axis } }]), /* (TEX_WORKER2: the map put in after the merge, which copies textures: the reflection samples the bridge's own texture, the same pixels, one upload, not a copy of its canvas made before the worker's picture is in) */")
a = "        }`, fog: true, side: THREE.BackSide, depthTest: false, depthWrite: false }); }"
edit(SC, a, "        }`, fog: true, side: THREE.BackSide, depthTest: false, depthWrite: false }); if (TEX_WORKER2) m.uniforms.map.value = tex; return m; }")

# ---- the pond fountain ----
a = "const c = document.createElement('canvas'); c.width = 512; c.height = 672; const x = c.getContext(\"2d\"), B = 660, cx = 256, T = 52, R = rng(31); x.lineCap = 'round'; x.lineJoin = 'round';"
edit(SC, a, "const c = document.createElement('canvas'); c.width = 512; c.height = 672; const B = 660, cx = 256, T = 52, art = x => { const R = rng(31); x.lineCap = 'round'; x.lineJoin = 'round'; /* (TEX_WORKER2: the art, on c or written down for the worker) */")
a = "/* the foam at its foot */\n  const t = new THREE.CanvasTexture(c); t.anisotropy = 2; SHARED.add(t); return t; }"
edit(SC, a, "/* the foam at its foot */\n  }; const tj = TEX_WORKER2 ? twPaint(c, art) : (art(c.getContext('2d')), null); /* TEX_WORKER2 */\n  const t = new THREE.CanvasTexture(c); t.anisotropy = 2; SHARED.add(t); if (tj) MAPW.twOn(t, tj); if (TEX_WORKER2 && TW_STEP) t.__twUp = true; /* (TEX_WORKER2: sent with the build that made it, not at its first draw) */ return t; }")

# ======================= MOUTH_SWAP =======================
# ---- the switch ----
a = "const AV_MOUTH_FIXED = true;"
edit('src/js/gm-flags.js', a, "const MOUTH_SWAP = true; /* v1.60 (Neil 20 Dec, approved: 'the talking mouth'): each mouth state its own path (its own d and fill, both set once) shown or hidden by its visibility attribute; a state change sets two visibilities, never d or fill: no SVG layout per mouth change (a new d re-lays the path out; opacity on an SVG group does too; visibility doesn't: measured). No fill reference ever changes (AV_PAINT / AV_MOUTH_FIXED's Safari fix holds). Pixel-identical. false = as v1.59 (AV_MOUTH_FIXED's d swaps) */\n" + a)
# ---- the art's mouth: a group per state ----
a = "      return '<g id=\"avMouth\">' + fs.map(f => `<path data-ms=\" ${Object.keys(T).filter(k => T[k][1] === f).join(' ')} \" d=\"${f === f0 ? d0 : ''}\" fill=\"${f}\"${rest}/>`).join('') + '</g>'; }); }"
edit(SC, a, "      if (MOUTH_SWAP) { const E = [{ d: d0, f: f0, k: [] }]; for (const k in T) { const [d, f] = T[k]; let e = E.find(x => x.d === d && x.f === f); if (!e) E.push(e = { d, f, k: [] }); e.k.push(k); } /* MOUTH_SWAP: one path per shape and fill (the art's own first, shown), shown by its visibility attribute */\n        return '<g id=\"avMouth\">' + E.map((e, i) => `<path data-ms=\" ${e.k.join(' ')} \" visibility=\"${i ? 'hidden' : 'inherit'}\" d=\"${e.d}\" fill=\"${e.f}\"${rest}/>`).join('') + '</g>'; }\n" + a)
a = "  function mouthSet(g, T, key) { const m = T && T[key]; if (!g || !m || g.tagName.toLowerCase() !== 'g') return false; const k = ' ' + key + ' ';"
edit(SC, a, a + "\n    if (MOUTH_SWAP && g.firstElementChild && g.firstElementChild.hasAttribute('visibility')) { for (const p of g.children) { const v = (p.getAttribute('data-ms') || '').indexOf(k) >= 0 ? 'inherit' : 'hidden'; if (p.getAttribute('visibility') !== v) p.setAttribute('visibility', v); } return true; } /* MOUTH_SWAP: the state's path shown (inherit: still hidden wherever the face is, as the HUD at home), the shown one hidden (two attributes; no d, no fill) */")
a = "[...a.children].forEach((c, j) => { const v = c.getAttribute('d'), t = b.children[j]; if (t.getAttribute('d') !== v) t.setAttribute('d', v); }); return true; }"
edit(SC, a, "[...a.children].forEach((c, j) => { const t = b.children[j]; for (const n of ['d', 'visibility']) { const v = c.getAttribute(n); if (v != null && t.getAttribute(n) !== v) t.setAttribute(n, v); } }); return true; } /* (MOUTH_SWAP: the paths' visibility; AV_MOUTH_FIXED: their shapes) */")

# ---------- the build label ----------
s = (R / H).read_text(); s2 = re.sub(r"BUILD = 'v[0-9.]+'", "BUILD = 'v1.60'", s, count=1)
if s2 != s: (R / H).write_text(s2)
print('v1.60 worker paint and mouth swap: applied')
