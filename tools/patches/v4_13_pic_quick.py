#!/usr/bin/env python3
r"""v4.13 (Neil's iPhone ?prof, v4.12, 31 Dec 12:06): ?picfiles' first check stopped the home screen once for 313 ms (its shader averaged 64 spots a point, and the page waited for the chip's answer).
Now: a plain shader, 256 x 256 spots averaged 4 x 4 by the page; its set-up, its link and its answer are asked for between frames and never waited for. ?prof gives the longest step.
And the biggest pictures go first (cards, clubhouse, birds), then the greens, the spare shapes (?freeshapes), then flags and signs: a short stay on the home screen now frees the most. Idempotent."""
import os, re
H = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..')
def rd(f): return open(os.path.join(H, f), encoding='utf-8').read()
def wr(f, s): open(os.path.join(H, f), 'w', encoding='utf-8').write(s)
def r(s, a, b): assert s.count(a) == 1, (a[:90], s.count(a)); return s.replace(a, b)

f = 'src/js/gm-scenery.js'; s = rd(f)
if 'function* pcGrid(' not in s:
    i = s.index('function pcGrid(gl, ct, l)'); j = s.index('function* pcSwapG(')
    s = s[:i] + r"""function pcProg(gl) { /* PIC_FILES (v4.13): the check's small program made, linked and drawn with once on a 1 x 1 picture, nothing asked: under the loading screen (pcWarm), so its set-up is long done when the first picture is looked at */
  const S = astcSave(gl); let rt = null, tx = null, fb = null; PCF.pr = renderer.properties; PCF.pt = performance.now();
  try { const sh = (k, s) => { const x = gl.createShader(k); gl.shaderSource(x, s); gl.compileShader(x); return x; }, p = PCF.prog = gl.createProgram(); gl.attachShader(p, sh(gl.VERTEX_SHADER, '#version 300 es\nout vec2 v; void main() { vec2 q = vec2(float((gl_VertexID << 1) & 2), float(gl_VertexID & 2)); v = q; gl_Position = vec4(q * 2.0 - 1.0, 0.0, 1.0); }')); gl.attachShader(p, sh(gl.FRAGMENT_SHADER, '#version 300 es\nprecision highp float; uniform highp sampler2D t; uniform float l; in vec2 v; out vec4 o; void main() { vec4 c = textureLod(t, v, l); o = vec4(c.rgb * c.a, c.a); }')); gl.linkProgram(p);
    PCF.vao = gl.createVertexArray(); const q = PCF.smp = gl.createSampler(); gl.samplerParameteri(q, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_NEAREST); gl.samplerParameteri(q, gl.TEXTURE_MAG_FILTER, gl.LINEAR); gl.samplerParameteri(q, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.samplerParameteri(q, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    for (const k of [gl.BLEND, gl.DEPTH_TEST, gl.CULL_FACE, gl.SCISSOR_TEST, gl.STENCIL_TEST, gl.SAMPLE_ALPHA_TO_COVERAGE]) gl.disable(k); gl.colorMask(true, true, true, true); gl.activeTexture(gl.TEXTURE0); rt = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, rt); gl.texStorage2D(gl.TEXTURE_2D, 1, gl.RGBA8, 1, 1); fb = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, fb); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, rt, 0); tx = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, tx); gl.texStorage2D(gl.TEXTURE_2D, 1, gl.RGBA8, 1, 1); gl.viewport(0, 0, 1, 1); gl.useProgram(p); gl.bindVertexArray(PCF.vao); gl.drawArrays(gl.TRIANGLES, 0, 3); gl.flush();
  } finally { astcBack(gl, S); if (fb) gl.deleteFramebuffer(fb); if (rt) gl.deleteTexture(rt); if (tx) gl.deleteTexture(tx); } }
function pcWarm() { try { if (PIC_FILES && akExt() && PCF.pr !== renderer.properties) pcProg(renderer.getContext()); } catch (e) { PCF.off = true; } }
function* pcGrid(gl, ct, l) { /* PIC_FILES (v4.13): a texture's mip level l drawn 256 x 256, colours times alpha (its own sampling, so every device sees the same), averaged to 64 x 64 here: 64 * 64 * 4 numbers. Nothing waits for the chip: the link and the pixels are asked after between frames */
  if (PCF.gl !== renderer.properties) { if (PCF.pr !== renderer.properties) pcProg(gl); while (performance.now() - PCF.pt < 700) yield; const p = PCF.prog, X = gl.getExtension('KHR_parallel_shader_compile'); if (X) for (let i = 0; i < 300 && !gl.getProgramParameter(p, X.COMPLETION_STATUS_KHR); i++) yield; if (gl.isContextLost() || PCF.pr !== renderer.properties) throw new Error('gone'); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error('look: ' + gl.getProgramInfoLog(p)); PCF.ut = gl.getUniformLocation(p, 't'); PCF.ul = gl.getUniformLocation(p, 'l'); PCF.gl = PCF.pr; yield; }
  if (!gl.isTexture(ct)) throw new Error('gone'); const N = 256, S = astcSave(gl); let rt = null, fb = null, sm = null, on = false, pb = null, fe = null;
  try { try { for (const k of [gl.BLEND, gl.DEPTH_TEST, gl.CULL_FACE, gl.SCISSOR_TEST, gl.STENCIL_TEST, gl.SAMPLE_ALPHA_TO_COVERAGE]) gl.disable(k); gl.colorMask(true, true, true, true); gl.activeTexture(gl.TEXTURE0); rt = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, rt); gl.texStorage2D(gl.TEXTURE_2D, 1, gl.RGBA8, N, N); fb = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, fb); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, rt, 0); gl.viewport(0, 0, N, N); gl.useProgram(PCF.prog); gl.bindVertexArray(PCF.vao); gl.uniform1i(PCF.ut, 0); gl.uniform1f(PCF.ul, l); gl.bindTexture(gl.TEXTURE_2D, ct); sm = gl.getParameter(gl.SAMPLER_BINDING); gl.bindSampler(0, PCF.smp); on = true; gl.drawArrays(gl.TRIANGLES, 0, 3);
      pb = gl.createBuffer(); gl.bindBuffer(gl.PIXEL_PACK_BUFFER, pb); gl.bufferData(gl.PIXEL_PACK_BUFFER, N * N * 4, gl.STREAM_READ); gl.readPixels(0, 0, N, N, gl.RGBA, gl.UNSIGNED_BYTE, 0); gl.bindBuffer(gl.PIXEL_PACK_BUFFER, null); fe = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0); gl.flush(); } finally { if (on) { gl.activeTexture(gl.TEXTURE0); gl.bindSampler(0, sm); } astcBack(gl, S); }
    let ok = false; for (let i = 0, t0 = performance.now(); i < 20 || performance.now() - t0 < 4000; i++) { yield; if (gl.isContextLost()) throw new Error('lost'); if (gl.getSyncParameter(fe, gl.SYNC_STATUS) === gl.SIGNALED) { ok = true; break; } } if (!ok) throw new Error('no answer'); yield;
    const px = new Uint8Array(N * N * 4), o = new Uint8Array(16384); gl.bindBuffer(gl.PIXEL_PACK_BUFFER, pb); try { gl.getBufferSubData(gl.PIXEL_PACK_BUFFER, 0, px); } finally { gl.bindBuffer(gl.PIXEL_PACK_BUFFER, null); } yield;
    for (let y = 0; y < 64; y++) for (let x = 0; x < 64; x++) for (let c = 0; c < 4; c++) { let a = 0; for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) a += px[((y * 4 + j) * N + x * 4 + i) * 4 + c]; o[(y * 64 + x) * 4 + c] = (a + 8) >> 4; } return o;
  } finally { if (!gl.isContextLost()) { if (fe) gl.deleteSync(fe); if (pb) gl.deleteBuffer(pb); if (fb) gl.deleteFramebuffer(fb); if (rt) gl.deleteTexture(rt); } } }
function pcOff(a, m, file) { /* PIC_FILES: how many of the 4096 points of one small picture are not the other's (file: the one in the file, its top half the colours, its bottom half the alpha) */
  let n = 0; for (let i = 0; i < 4096; i++) { const q = i * 4, z = file ? (4096 + i) * 4 : q + 3; if (Math.abs(a[q] - m[q]) > 48 || Math.abs(a[q + 1] - m[q + 1]) > 48 || Math.abs(a[q + 2] - m[q + 2]) > 48 || Math.abs(a[q + 3] - m[z]) > 48) n++; } return n; }
""" + s[j:]
    s = r(s, "const d = pcOff(gl, old, r, 0); PCF.max = Math.max(PCF.max, d);", "const a0 = yield* pcGrid(gl, old, 0), d = pcOff(a0, r.mini, true); if (dead() || pcOn(t) !== Pr || Pr.__webglTexture !== old) return; PCF.max = Math.max(PCF.max, d);")
    s = r(s, "yield; const e = Math.max(pcOff(gl, ct, r, 0), pcOff(gl, ct, r, 2)); if", "yield; /* (each size against the painted one's, seen the same way on this device) */ const a2 = yield* pcGrid(gl, old, 2), b0 = yield* pcGrid(gl, ct, 0), b2 = yield* pcGrid(gl, ct, 2), e = Math.max(pcOff(b0, a0), pcOff(b2, a2)); if")
    s = r(s, "const PCF = { off: false,", "const PCF = { slow: 0, pr: null, pt: 0, st: 0, slowAt: '', off: false,")
    s = r(s, "} catch (e) { PCF.off = true; PCF.log.push(k + ' not put in: '", "} catch (e) { if (gl.isContextLost() || GLR.lost) return; if (e && e.message === 'gone') return; PCF.off = true; PCF.log.push(k + ' not put in: '")
    wr(f, s)

f = 'src/js/gm-loop.js'; s = rd(f)
if 'pcTick(now, true)' not in s:
    s = r(s, "function pcTick(now) {", "function pcTick(now, big) { /* (big, v4.13: only the pictures all holes share, the largest) */")
    s = r(s, "if (!PCF.it) { if (now < PCF.at ||", "if (!PCF.it) { if (now < (big ? PCF.atB : PCF.at) ||")
    s = r(s, "of pcItems(v, all)) if (PIC_LIST[k] &&", "of pcItems(v, all)) if (PIC_LIST[k] && (!big || !/^(sign|flag)/.test(k)) &&")
    s = r(s, "if (!g) { PCF.at = now + 1500; return false; }", "if (!g) { PCF[big ? 'atB' : 'at'] = now + 1500; return false; }")
    s = r(s, "try { if (PCF.it.next().done) PCF.it = null; } catch (e) { console.error(e); PCF.it = null; } return true; }", "const t0 = performance.now(); try { if (PCF.it.next().done) PCF.it = null; } catch (e) { console.error(e); PCF.it = null; } PCF.st = PCF.it ? PCF.st + 1 : 0; const d = performance.now() - t0; if (d > PCF.slow) { PCF.slow = d; PCF.slowAt = (PCF.n + 1) + '. picture, step ' + (PCF.st || 'last'); } return true; }")
    s = r(s, "    if (MR_SWAP && !W && !HD && mrSwapTick(now)) return;", "    if (PIC_FILES && !W && !HD && pcTick(now, true)) return; /* v4.13: the biggest first */\n    if (MR_SWAP && !W && !HD && mrSwapTick(now)) return;")
    s = r(s, "    if (PIC_FILES && !W && !HD && pcTick(now)) return; /* v4.12 */\n    if (SHAPES_OUT && !W && !HD && shTick(now)) return; /* v4.11 */\n", "    if (SHAPES_OUT && !W && !HD && shTick(now)) return; /* v4.11 */\n    if (PIC_FILES && !W && !HD && pcTick(now)) return; /* v4.13 */\n")
    s = r(s, 'mrLookWarm();', 'mrLookWarm(); pcWarm(); /* v4.13 */')
    wr(f, s)
f = 'src/js/gm-scenery.js'; s = rd(f)
if 'atB: 0' not in s: s = r(s, "const PCF = { slow: 0, pr: null, pt: 0, st: 0, slowAt: '', off: false,", "const PCF = { slow: 0, atB: 0, pr: null, pt: 0, st: 0, slowAt: '', off: false,"); wr(f, s)

f = 'src/js/gm-prof.js'; s = rd(f)
if 'PCF.slow' not in s: s = r(s, "most points off ${PCF.max} of 4096 (12 allowed)", "most points off ${PCF.max} of 4096 (12 allowed) · longest step ${PCF.slow.toFixed(0)} ms (${PCF.slowAt})"); wr(f, s)
f = 'src/index.html'; s = rd(f); m = re.search(r"BUILD = 'v([0-9.]+)'", s)
if float(m.group(1)) < 4.13: wr(f, s.replace(m.group(0), "BUILD = 'v4.13'"))
