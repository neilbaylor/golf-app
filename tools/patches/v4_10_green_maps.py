#!/usr/bin/env python3
r"""v4.10 (Neil 31 Dec 07:42 "A"): ?greenmaps, a test link (off for everyone else): a hole's green painting (up to 1024 px, RGBA + mips: 3-5 MB on the chip) comes ready-made and
compressed (ASTC 5x5, ~0.6 MB; tools/maps/dump_greens.js + make_greens.py), loaded, kept and sent to the chip by the ground maps' own code (MAP_READY). It is painted as before if the file
isn't in within a moment, its size doesn't match, or the device has no ASTC; an opening hole's green is painted until its file is on the device (as its map), fetched from a quiet home screen.
A failure turns off the greens' files only (GRD.off), never the maps'. ?prof has a line. Idempotent."""
import os, re
H = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..')
def rd(f): return open(os.path.join(H, f), encoding='utf-8').read()
def wr(f, s): open(os.path.join(H, f), 'w', encoding='utf-8').write(s)
def r(s, a, b): assert s.count(a) == 1, (a[:90], s.count(a)); return s.replace(a, b)

f = 'src/js/gm-flags.js'; s = rd(f)
if 'GREEN_MAP_LIST' not in s:
    m = re.search(r'const MAP_READY_LIST = \{.*?\}; /\* MAP_READY', s); assert m
    s = s[:m.start()] + "const GREEN_MAP_LIST = {}; /* GREEN_MAPS (v4.10; tools/maps/make_greens.py): '<course>g' -> hole -> its green's file */\nconst GREEN_MAPS = /[?&]greenmaps\\b/.test(location.search) && !!MAP_READY; /* v4.10 test link (tools/patches/v4_10_green_maps.py) */\n" + s[m.start():]
    wr(f, s)

f = 'src/js/gm-scenery.js'; s = rd(f)
if 'GREEN_MAPS' not in s:
    s = r(s, "const mrHas = (cid, n) =>", "if (GREEN_MAPS) Object.assign(MAP_READY_LIST, GREEN_MAP_LIST); /* GREEN_MAPS: kept, fetched and read as the maps are, under '<course>g' */\nconst mrHas = (cid, n) =>")
    # the opening holes' greens too, from a quiet home screen
    s = r(s, "for (const id of [c, ...Object.keys(MAP_READY_LIST)]) { const D = COURSE_DEF[id];", "for (const id of [c, ...Object.keys(MAP_READY_LIST)]) { const D = COURSE_DEF[GREEN_MAPS && GREEN_MAP_LIST[id] ? id.slice(0, -1) : id];")
    s = r(s, "h = H[NINE.first(id) - 1], n = h && h.n, k = id + '-' + n; if (!n || no.has(k)", "h = H[NINE.first(GREEN_MAPS && GREEN_MAP_LIST[id] ? id.slice(0, -1) : id) - 1], n = h && h.n, k = id + '-' + n; if (!n || no.has(k)")
    s = r(s, "(B !== 4 && B !== 6)) throw new Error('size');", "(B !== 4 && B !== 5 && B !== 6)) throw new Error('size');")
    s = r(s, "if (!MENU.on && !BOOT_HOLD && mrHas(cid, n + 1)) mrGet(cid, n + 1); }", "if (!MENU.on && !BOOT_HOLD && mrHas(cid, n + 1)) mrGet(cid, n + 1); if (GREEN_MAPS && !MENU.on && !BOOT_HOLD && grHas(cid, n + 1)) mrGet(cid + 'g', n + 1); }")
    s = r(s, "const akPic = r =>", """const GRD = { off: false, used: 0, painted: 0, looked: 0, ms: 0, log: [] }, grHas = (cid, n) => GREEN_MAPS && !GRD.off && mrHas(cid + 'g', n); /* GREEN_MAPS */
function* grMap() { /* GREEN_MAPS: this hole's ready-made green as greenTexG's result; null: paint it (always under the loading screen, which waits for nothing: put in later) */
  const cid = CID, n = HOLE.n, g = cid + 'g', k = g + '-' + n; if (BUILD_SYNC || BOOT_HOLD || !grHas(cid, n) || (mrFirst(cid, n) && !mrOwn(g, n))) { GRD.painted++; return null; }
  const P = mrGet(g, n), t0 = performance.now(), hurry = () => { try { return HOLESYS.busy; } catch (e) { return true; } };
  while (!P.t1 && performance.now() - t0 < (hurry() ? 400 : 1500)) { let on = false; try { yield HATCH_WAIT; on = true; } finally { if (!on) { P.gone = true; if (P.t1) MRD.P.delete(k); } } }
  GRD.ms = Math.max(GRD.ms, performance.now() - t0); const no = why => { GRD.painted++; GRD.log.push(k + ' painted: ' + why); return null; }; if (!P.t1) { P.gone = true; return no('its file was late'); }
  const r = P.v; MRD.P.delete(k); if (!r) return no('no file'); const fp = elPts(FRINGE, 128, 1.04); let u0 = 1e9, u1 = -1e9, v0 = 1e9, v1 = -1e9; for (const [u, v] of fp) { u0 = Math.min(u0, u); u1 = Math.max(u1, u); v0 = Math.min(v0, v); v1 = Math.max(v1, v); } /* (the box and size: greenTexG0's) */
  const q = 1024 / Math.max(u1 - u0, v1 - v0); if (r.w !== Math.ceil((u1 - u0) * q) || r.h !== Math.ceil((v1 - v0) * q)) return no('another size'); r.gr = true;
  const tex = new THREE.CanvasTexture(akPic(r)); tex.anisotropy = Math.min(4, maxAniso); return { tex, box: new THREE.Vector4(u0, -v1, u1 - u0, v1 - v0) }; }
function* grPut(gl, r, F, w, h, Bk) { /* GREEN_MAPS: sent the way the maps go here, the first three looked at; wrong: thrown (akUp), the maps' own record left alone */
  const ct = yield* mrSend(gl, r, F, w, h, Bk, Math.min(2, mrHow())); if (GRD.looked < 3) { yield; GRD.looked++; const d = mrLook(gl, ct, r); GRD.log.push(r.c + '-' + r.n + ' looked at: off by ' + Math.round(d)); if (d > 40) { try { gl.deleteTexture(ct); } catch (e) {} throw new Error('a green came out wrong (' + Math.round(d) + ')'); } } return ct; }
const akPic = r =>""")
    s = r(s, "gl = renderer.getContext(), Bk = r.B || 4, F = Bk === 6 ? akExt().COMPRESSED_RGBA_ASTC_6x6_KHR : akExt().COMPRESSED_RGBA_ASTC_4x4_KHR, ph =", "gl = renderer.getContext(), Bk = r.B || 4, F = Bk === 6 ? akExt().COMPRESSED_RGBA_ASTC_6x6_KHR : Bk === 5 ? akExt().COMPRESSED_RGBA_ASTC_5x5_KHR : akExt().COMPRESSED_RGBA_ASTC_4x4_KHR, ph =")
    s = r(s, "if (LK) ct = yield* mrPut(gl, r, F, w, h, Bk);", "if (LK) ct = yield* (r.gr ? grPut : mrPut)(gl, r, F, w, h, Bk);")
    s = r(s, "im.__direct = null; MRD.used++; return true; }", "im.__direct = null; if (r.gr) GRD.used++; else MRD.used++; return true; }")
    s = r(s, "  catch (e) { MRD.bad++; MRD.off = true; console.warn('MAP_READY: ' + (e && e.message));", "  catch (e) { if (r.gr) { GRD.off = true; GRD.log.push(r.c + '-' + r.n + ' not sent: ' + (e && e.message)); } else { MRD.bad++; MRD.off = true; } console.warn('MAP_READY: ' + (e && e.message));")
    s = r(s, "if (yield* akUp(t)) return; t.image = yield* mapPostG(BUILD_CHUNK2);", "const gr = t.image.__direct.astc.gr; if (yield* akUp(t)) return; if (gr) { const q = greenTexG0(false); let x; do x = q.next(); while (!x.done); t.image = x.value.tex.image; GRD.painted++; yield; t.needsUpdate = true; try { renderer.initTexture(t); } catch (e) {} return; } /* GREEN_MAPS: painted after all */ t.image = yield* mapPostG(BUILD_CHUNK2);")
    # a held hole's painted green (every hole built under the loading screen) gets its file on a quiet home screen, by the maps' own late swap
    s = r(s, "function mrSwapFor(v) {", "function grSize(F) { /* GREEN_MAPS: greenTexG0's size for a green with this fringe */ const fp = elPts(F, 128, 1.04); let u0 = 1e9, u1 = -1e9, v0 = 1e9, v1 = -1e9; for (const [u, v] of fp) { u0 = Math.min(u0, u); u1 = Math.max(u1, u); v0 = Math.min(v0, v); v1 = Math.max(v1, v); } const q = 1024 / Math.max(u1 - u0, v1 - v0); return [Math.ceil((u1 - u0) * q), Math.ceil((v1 - v0) * q)]; }\nfunction grSwapFor(v) { /* GREEN_MAPS: mrSwapFor for the hole's green */\n  try { const t = v && v.GREENTEX && v.GREENTEX.tex, n = v && v.HOLE && v.HOLE.n; if (!t || !n || !v.FRINGE || t.__mrNo || t.__glr || !grHas(v.CID, n) || !mrOwn(v.CID + 'g', n)) return false; const p = renderer.properties.get(t), im = t.image; if (!im || !(im.__direct === null || (!im.data && (im.width === 0 || im.height === 0)))) return false; return !!(p.__webglTexture && p.__webglTexture !== t.__astcTex && p.__version === t.version); } catch (e) { return false; } }\nfunction mrSwapFor(v) {")
    s = r(s, "function* mrSwapG(v, dead) {", "function* mrSwapG(v, dead, gr) { /* (gr, GREEN_MAPS: the hole's green) */")
    s = r(s, "const t = v.courseTex, cid = v.CID, n = v.HOLE.n, k = cid + '-' + n, gl = renderer.getContext(), Pr", "const t = gr ? v.GREENTEX.tex : v.courseTex, cid = gr ? v.CID + 'g' : v.CID, n = v.HOLE.n, k = cid + '-' + n, gl = renderer.getContext(), Pr")
    s = r(s, "if (!r || r.w !== Math.floor(v.MAP.W) || r.h !== Math.floor(v.MAP.H)) return; const w = r.w", "const sz = gr ? grSize(v.FRINGE) : [Math.floor(v.MAP.W), Math.floor(v.MAP.H)]; if (!r || r.w !== sz[0] || r.h !== sz[1]) return; if (gr) r.gr = true; const w = r.w")
    s = r(s, "F = Bk === 6 ? akExt().COMPRESSED_RGBA_ASTC_6x6_KHR : akExt().COMPRESSED_RGBA_ASTC_4x4_KHR; yield;", "F = Bk === 6 ? akExt().COMPRESSED_RGBA_ASTC_6x6_KHR : Bk === 5 ? akExt().COMPRESSED_RGBA_ASTC_5x5_KHR : akExt().COMPRESSED_RGBA_ASTC_4x4_KHR; yield;")
    s = r(s, "ct = yield* mrPut(gl, r, F, w, h, Bk); yield; if (dead()", "ct = yield* (gr ? grPut : mrPut)(gl, r, F, w, h, Bk); yield; if (dead()")
    s = r(s, "ok = true; MRD.used++; MSW.n++; MRD.log.push(k + ' put in later');", "ok = true; if (gr) { GRD.late++; GRD.log.push(k + ' put in later'); } else { MRD.used++; MSW.n++; MRD.log.push(k + ' put in later'); }")
    s = r(s, "  } catch (e) { MRD.log.push(k + ' not put in later: ' + (e && e.message)); }", "  } catch (e) { if (gr) GRD.off = true; (gr ? GRD : MRD).log.push(k + ' not put in later: ' + (e && e.message)); }")
    s = r(s, "const GRD = { off: false, used: 0,", "const GRD = { off: false, used: 0, late: 0,")
    i = s.index("const fp = elPts(FRINGE, 128, 1.04); let u0", s.index("function* grMap()")) # one size sum for both
    s = s[:i] + s[i:].replace("const q = 1024 / Math.max(u1 - u0, v1 - v0); if (r.w !== Math.ceil((u1 - u0) * q) || r.h !== Math.ceil((v1 - v0) * q)) return no('another size');", "const sz = grSize(FRINGE); if (r.w !== sz[0] || r.h !== sz[1]) return no('another size');", 1)
    wr(f, s)

f = 'src/js/gm-loop.js'; s = rd(f)
if 'grSwapFor' not in s:
    s = r(s, "J = j; v = j.v; break; } } if (!J) return false; MSW.v = v; MSW.p = renderer.properties; MSW.it = mrSwapG(v, () => !!J.dead); }", "J = j; v = j.v; break; } } let gr = false; if (!J && GREEN_MAPS) { /* v4.10: no map left to put in: a green */ if (cur && grSwapFor(v = holeVars())) J = cur; else for (const j of jobs.values()) if (j.ready && !j.err && j !== cur && j.v && grSwapFor(j.v)) { J = j; v = j.v; break; } gr = !!J; } if (!J) return false; MSW.v = v; MSW.p = renderer.properties; MSW.it = mrSwapG(v, () => !!J.dead, gr); }")
    s = r(s, "if (v && v.courseTex) v.courseTex.__mrNo = false; return false; }", "if (v && v.courseTex) v.courseTex.__mrNo = false; if (GREEN_MAPS && v && v.GREENTEX) v.GREENTEX.tex.__mrNo = false; return false; }")
    wr(f, s)

f = 'src/js/gm-course.js'; s = rd(f)
if 'grMap()' not in s:
    s = r(s, "function* greenTexG(ck) { if (GREEN_WORKER", "function* greenTexG(ck) { if (GREEN_MAPS && ck) { const r = yield* grMap(); if (r) return r; } /* v4.10 */ if (GREEN_WORKER")
    wr(f, s)

f = 'src/js/gm-prof.js'; s = rd(f)
if 'GREEN_MAPS' not in s:
    s = r(s, "    try { if (PRB) prbReport(L, P.t0); }", "    try { if (GREEN_MAPS) L.push('', `ready-made greens (?greenmaps): ${GRD.off ? 'OFF after a failure · ' : ''}${GRD.used} sent compressed · ${GRD.late} put in later, on the home screen · ${GRD.painted} painted (holes built under the loading screen; put in later) · longest wait ${Math.round(GRD.ms)} ms${GRD.log.length ? ' · ' + GRD.log.slice(-12).join('; ') : ''}`); } catch (e) {} /* v4.10 */\n    try { if (PRB) prbReport(L, P.t0); }")
    wr(f, s)

f = 'src/index.html'; s = rd(f); m = re.search(r"BUILD = 'v([0-9.]+)'", s)
if float(m.group(1)) < 4.10: wr(f, s.replace(m.group(0), "BUILD = 'v4.10'"))
