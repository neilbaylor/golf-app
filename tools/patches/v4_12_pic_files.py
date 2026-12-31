#!/usr/bin/env python3
r"""v4.12 (Neil 31 Dec 09:55 "A"): ?picfiles, a test link (off for everyone else): the big painted pictures the chip holds uncompressed (backdrop cards, the clubhouse, the birds' sheet, the held
holes' flags and tee signs) swapped for ready-made compressed ones (ASTC 5x5, 6x smaller; tools/maps/dump_pics.js + make_pics.py -> maps/tx-<n>.<hash>.tpm), one at a time on a quiet home
screen. They are painted, sent and shown exactly as before first, so loading, building a hole and switching courses are untouched.
Never the wrong picture: just before a swap the one on the chip is drawn 64 x 64 and compared with the file's own 64 x 64 (made from the painting): another crest, number or yardage, and the
file isn't used (?prof says so: run the tools again). The compressed one is looked at the same way before it goes in. A repaint (late fonts, a restored context) just sends the painting again.
Also: the kept map files' limit 300 -> 360 MB, for everyone (all 99 maps and greens are 316 MB: a player of every hole would have downloaded some again). Idempotent."""
import os, re
H = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..')
def rd(f): return open(os.path.join(H, f), encoding='utf-8').read()
def wr(f, s): open(os.path.join(H, f), 'w', encoding='utf-8').write(s)
def r(s, a, b): assert s.count(a) == 1, (a[:90], s.count(a)); return s.replace(a, b)

f = 'src/js/gm-flags.js'; s = rd(f)
if 'PIC_LIST' not in s:
    s = r(s, "mb: 300, home: true", "mb: 360 /* (v4.12; was 300) */, home: true")
    s = r(s, "const GREEN_MAP_LIST = ", "const PIC_LIST = {}; /* PIC_FILES (v4.12; tools/maps/make_pics.py): a picture's key -> [its file's number, hash] */\nconst PIC_FILES = /[?&]picfiles\\b/.test(location.search) && !!MAP_READY; /* v4.12 test link (tools/patches/v4_12_pic_files.py) */\nconst GREEN_MAP_LIST = ")
    # (MAP_READY is defined further down in some orders: keep this pair after it, as GREEN_MAPS is)
    wr(f, s)

f = 'src/js/gm-scenery.js'; s = rd(f)
if 'PIC_FILES' not in s:
    s = r(s, "if (GREEN_MAPS) Object.assign(MAP_READY_LIST, GREEN_MAP_LIST);", "if (PIC_FILES) { MAP_READY_LIST.tx = {}; for (const k in PIC_LIST) MAP_READY_LIST.tx[PIC_LIST[k][0]] = PIC_LIST[k][1]; } /* v4.12 */\nif (GREEN_MAPS) Object.assign(MAP_READY_LIST, GREEN_MAP_LIST);")
    s = r(s, "tex.anisotropy = 4; memFree(tex, pc, true); /* (this hole's own picture: freed with it) */", "tex.anisotropy = 4; tex.__tk = 'north:' + d.HOLE.n; /* PIC_FILES */ memFree(tex, pc, true); /* (this hole's own picture: freed with it) */")
    s = r(s, "if (tj) MAPW.twOn(tex, tj); memFree(tex, () => { cvs.width", "if (tj) MAPW.twOn(tex, tj); tex.__tk = 'sign:' + CID + HOLE.n; /* PIC_FILES */ memFree(tex, () => { cvs.width")
    s = r(s, "memFree(t, fp(false), true); memFree(tB, fp(true), true); }", "t.__tk = 'flag:' + CID + HOLE.n; tB.__tk = 'flagb:' + CID + HOLE.n; /* PIC_FILES */ memFree(t, fp(false), true); memFree(tB, fp(true), true); }")
    s = r(s, "/* mipmapped: crisp up close, no shimmer far off */ memFree(tex, () => { c.width = FW * COLS;", "/* mipmapped: crisp up close, no shimmer far off */ tex.__tk = 'critters'; /* PIC_FILES */ memFree(tex, () => { c.width = FW * COLS;")
    s = r(s, "/* CLUB_SHARE */ memFree(t, () => { const k = LAB_CLUB_TEX;", "/* CLUB_SHARE */ t.__tk = 'club'; /* PIC_FILES */ memFree(t, () => { const k = LAB_CLUB_TEX;")
    s = r(s, "const AKP = { ext: undefined };", """const PCF = { off: false, n: 0, mb: 0, not: 0, log: [], it: null, at: 0, gl: null, prog: null, smp: null, vao: null, ut: null, ul: null, max: 0 }; /* PIC_FILES */
function pcItems(v, all) { /* PIC_FILES: the pictures with a key that hole v holds (all: the ones every hole shares and the page's too): [key, texture] */
  const L = [], add = (k, t) => { if (k && t && t.isTexture) L.push([k, t]); }; try { for (const t of (v && v.HS && v.HS.ud && v.HS.ud.memf) || []) add(t.__tk, t); if (all) { for (const [k, e] of MEMS) if (e && e.t) add('card:' + k, e.t); for (const t of MEMF.g) add(t.__tk, t); } } catch (e) {} return L; }
function pcOn(t) { /* its picture is on the chip, settled: its numbers there, or null */ try { const p = renderer.properties.get(t); return p.__webglTexture && p.__version === t.version && !t.__tw && !t.__twUp && !t.__glr ? p : null; } catch (e) { return null; } }
function pcGrid(gl, ct, l) { /* PIC_FILES: a texture drawn 64 x 64, colours times alpha: each point the average of 8 x 8 spots of its mip level l (its own sampling, so every device sees the same): 64 * 64 * 4 numbers */
  if (PCF.gl !== renderer.properties) { PCF.gl = renderer.properties; const sh = (k, s) => { const x = gl.createShader(k); gl.shaderSource(x, s); gl.compileShader(x); return x; }, p = PCF.prog = gl.createProgram(); gl.attachShader(p, sh(gl.VERTEX_SHADER, '#version 300 es\\nout vec2 v; void main() { vec2 q = vec2(float((gl_VertexID << 1) & 2), float(gl_VertexID & 2)); v = q; gl_Position = vec4(q * 2.0 - 1.0, 0.0, 1.0); }')); gl.attachShader(p, sh(gl.FRAGMENT_SHADER, '#version 300 es\\nprecision highp float; uniform highp sampler2D t; uniform float l; in vec2 v; out vec4 o; void main() { vec4 s = vec4(0.0); vec2 p = floor(v * 64.0); for (int i = 0; i < 64; i++) { vec4 c = textureLod(t, (p + (vec2(float(i & 7), float(i >> 3)) + 0.5) / 8.0) / 64.0, l); s += vec4(c.rgb * c.a, c.a); } o = s / 64.0; }')); gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) { PCF.gl = null; throw new Error('look: ' + gl.getProgramInfoLog(p)); } PCF.ut = gl.getUniformLocation(p, 't'); PCF.ul = gl.getUniformLocation(p, 'l'); PCF.vao = gl.createVertexArray(); const q = PCF.smp = gl.createSampler(); gl.samplerParameteri(q, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_NEAREST); gl.samplerParameteri(q, gl.TEXTURE_MAG_FILTER, gl.LINEAR); gl.samplerParameteri(q, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.samplerParameteri(q, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); }
  const N = 64, S = astcSave(gl), px = new Uint8Array(N * N * 4); let rt = null, fb = null, sm = null, on = false; try { for (const k of [gl.BLEND, gl.DEPTH_TEST, gl.CULL_FACE, gl.SCISSOR_TEST, gl.STENCIL_TEST, gl.SAMPLE_ALPHA_TO_COVERAGE]) gl.disable(k); gl.colorMask(true, true, true, true); gl.activeTexture(gl.TEXTURE0); rt = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, rt); gl.texStorage2D(gl.TEXTURE_2D, 1, gl.RGBA8, N, N); fb = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, fb); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, rt, 0); gl.viewport(0, 0, N, N); gl.useProgram(PCF.prog); gl.bindVertexArray(PCF.vao); gl.uniform1i(PCF.ut, 0); gl.uniform1f(PCF.ul, l); gl.bindTexture(gl.TEXTURE_2D, ct); sm = gl.getParameter(gl.SAMPLER_BINDING); gl.bindSampler(0, PCF.smp); on = true; gl.drawArrays(gl.TRIANGLES, 0, 3); gl.bindBuffer(gl.PIXEL_PACK_BUFFER, null); gl.readPixels(0, 0, N, N, gl.RGBA, gl.UNSIGNED_BYTE, px); } finally { if (on) { gl.activeTexture(gl.TEXTURE0); gl.bindSampler(0, sm); } astcBack(gl, S); if (fb) gl.deleteFramebuffer(fb); if (rt) gl.deleteTexture(rt); } return px; }
function pcOff(gl, ct, r, l) { /* PIC_FILES: how many of the 4096 points are not the file's own small picture's (its top half the colours, its bottom half the alpha) */
  const a = pcGrid(gl, ct, l), m = r.mini; let n = 0; for (let i = 0; i < 4096; i++) { const q = i * 4, z = (4096 + i) * 4; if (Math.abs(a[q] - m[q]) > 48 || Math.abs(a[q + 1] - m[q + 1]) > 48 || Math.abs(a[q + 2] - m[q + 2]) > 48 || Math.abs(a[q + 3] - m[z]) > 48) n++; } return n; }
function* pcSwapG(k, t, dead) { /* PIC_FILES: one picture's file read, checked against the one on the chip, sent beside it, looked at, put in its place */
  const gl = renderer.getContext(), Pr = pcOn(t), old = Pr && Pr.__webglTexture, n = PIC_LIST[k][0]; t.__pcG = GLR.gen + ':' + t.version; if (!old) return; let ct = null, ok = false; try { const P = mrGet('tx', n); while (!P.t1) yield; const r = P.v; MRD.P.delete('tx-' + n); if (!r || r.mw !== 64 || r.mh !== 128) { PCF.log.push(k + ' no file'); return; } yield;
    if (dead() || pcOn(t) !== Pr || Pr.__webglTexture !== old) return; const d = pcOff(gl, old, r, 0); PCF.max = Math.max(PCF.max, d); if (d > 12) { PCF.not++; PCF.log.push(k + ' NOT the picture in its file (' + d + ' points): left painted'); return; } yield;
    while (gl.getError()); ct = yield* mrSend(gl, r, akExt().COMPRESSED_RGBA_ASTC_5x5_KHR, r.w, r.h, 5, 2); yield; const e = Math.max(pcOff(gl, ct, r, 0), pcOff(gl, ct, r, 2)); if (e > 12) throw new Error('came out wrong (' + e + ' points)'); if (dead() || pcOn(t) !== Pr || Pr.__webglTexture !== old) return;
    const S0 = astcSave(gl); try { const an = renderer.extensions.get('EXT_texture_filter_anisotropic'), K = [gl.TEXTURE_MAG_FILTER, gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T, gl.TEXTURE_MIN_FILTER]; gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, old); const V = K.map(q => gl.getTexParameter(gl.TEXTURE_2D, q)), va = an ? gl.getTexParameter(gl.TEXTURE_2D, an.TEXTURE_MAX_ANISOTROPY_EXT) : 0; gl.bindTexture(gl.TEXTURE_2D, ct); K.forEach((q, i) => gl.texParameteri(gl.TEXTURE_2D, q, V[i])); if (an) gl.texParameterf(gl.TEXTURE_2D, an.TEXTURE_MAX_ANISOTROPY_EXT, va); } finally { astcBack(gl, S0); }
    const er = gl.getError(); if (er) throw new Error('GL ' + er); Pr.__webglTexture = ct; t.__astcTex = ct; Pr.__maxMipLevel = Math.log2(Math.max(r.w, r.h)); gl.deleteTexture(old); ok = true; PCF.n++; PCF.mb += (r.w * r.h * 16 / 3 - r.px.length) / 1e6;
  } catch (e) { PCF.off = true; PCF.log.push(k + ' not put in: ' + (e && e.message)); } finally { if (ct && !ok) try { gl.deleteTexture(ct); } catch (e) {} } }
const AKP = { ext: undefined };""")
    wr(f, s)

f = 'src/js/gm-loop.js'; s = rd(f)
if 'pcTick' not in s:
    s = r(s, "  function warmOne(HD) {", """  function pcTick(now) { /* PIC_FILES: on a quiet home screen (mrSwapTick's conditions), a step of the next picture's swap; true: something was done */
    if (PCF.off || GLR.lost || document.hidden || !MENU.on || INTRO.on || down || now - lastPtr <= 600 || now <= (INTRO.calm || 0) || now - homeSwapAt < 1500) return false;
    if (!PCF.it) { if (now < PCF.at || !mrHas('tx', 1)) return false; const H = [[cur, cur && holeVars(), true]]; for (const j of jobs.values()) if (j.ready && !j.err && j !== cur && j.v) H.push([j, j.v, false]); let g = null; for (const [J, v, all] of H) { for (const [k, t] of pcItems(v, all)) if (PIC_LIST[k] && t.__pcG !== GLR.gen + ':' + t.version && pcOn(t)) { g = [k, t, J, all]; break; } if (g) break; } if (!g) { PCF.at = now + 1500; return false; } const J = g[2], gen = GLR.gen; PCF.it = pcSwapG(g[0], g[1], () => GLR.lost || GLR.gen !== gen || (!g[3] && !!J.dead)); }
    try { if (PCF.it.next().done) PCF.it = null; } catch (e) { console.error(e); PCF.it = null; } return true; }
  function warmOne(HD) {""")
    s = r(s, "    if (SHAPES_OUT && !W && !HD && shTick(now)) return; /* v4.11 */\n", "    if (PIC_FILES && !W && !HD && pcTick(now)) return; /* v4.12 */\n    if (SHAPES_OUT && !W && !HD && shTick(now)) return; /* v4.11 */\n")
    wr(f, s)

f = 'src/js/gm-prof.js'; s = rd(f)
if 'PIC_FILES' not in s:
    s = r(s, "    try { if (SHAPES_OUT) L.push(", "    try { if (PIC_FILES) L.push('', `ready-made pictures (?picfiles): ${PCF.off ? 'OFF after a failure · ' : ''}${PCF.n} swapped on the home screen, ${PCF.mb.toFixed(1)} MB less on the chip · ${PCF.not} left painted (not their file's picture) · most points off ${PCF.max} of 4096 (12 allowed)${PCF.log.length ? ' · ' + PCF.log.slice(-12).join('; ') : ''}`); } catch (e) {} /* v4.12 */\n    try { if (SHAPES_OUT) L.push(")
    wr(f, s)

f = 'src/index.html'; s = rd(f); m = re.search(r"BUILD = 'v([0-9.]+)'", s)
if float(m.group(1)) < 4.12: wr(f, s.replace(m.group(0), "BUILD = 'v4.12'"))
