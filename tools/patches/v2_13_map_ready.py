#!/usr/bin/env python3
"""MAP_READY (Neil 22 Dec 13:40 "Could the compression work with like a build step and then they are just downloaded in the background?", 14:02 yes, 14:17): a hole's painted map made ahead (tools/maps, ASTC 6x6 with
its mip levels) and downloaded while the hole is built, straight to the GPU: no painting, no compressing on the phone, a ninth of the graphics memory. Clover Links only, and only with teeparty.fun/?maps (one tab) until
Neil has seen it. Not in within MAP_READY.wait ms, not usable, or no ASTC on the device: painted as today. The map two holes on is fetched ahead too. server.js: /maps/. Idempotent; tools/maps/make_maps.py fills the list."""
import os, re
R = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
def edit(f, a, b, mark=None):
    p = os.path.join(R, f); s = open(p, encoding='utf-8').read()
    if (mark or b) in s: return
    assert s.count(a) == 1, (f, s.count(a), a[:90]); open(p, 'w', encoding='utf-8').write(s.replace(a, b))
F, C, S = 'src/js/gm-flags.js', 'src/js/gm-course.js', 'src/js/gm-scenery.js'
edit(F, "const READ_APP = 0;", """const MAP_READY_ALL = false; /* MAP_READY for everyone: once Neil has seen it on his phone and tablet */
const MAP_READY = (() => { try { if (/[?&]nomaps\\b/.test(location.search)) { sessionStorage.removeItem('tp_maps'); return false; } if (/[?&]maps\\b/.test(location.search)) sessionStorage.setItem('tp_maps', '1'); return MAP_READY_ALL || sessionStorage.getItem('tp_maps') === '1'; } catch (e) { return MAP_READY_ALL; } })() ? { wait: 8000 } : null; /* MAP_READY (Neil 22 Dec): a hole's map downloaded ready made (tools/maps) instead of painted; teeparty.fun/?maps tries it in one tab, ?nomaps ends that. wait: ms before it's painted after all. null = painted, as v2.12 */
const MAP_READY_LIST = {}; /* MAP_READY: course -> hole -> its file's hash (tools/maps/make_maps.py writes this line) */
const READ_APP = 0;""", mark="const MAP_READY_ALL")
edit(S, "const ASTC_KEEP = !!MAP_ASTC;", """const MRD = { P: new Map(), used: 0, late: 0, bad: 0, off: false, log: [] }; /* MAP_READY */
const mrHas = (cid, n) => !!(MAP_READY && !MRD.off && MAP_READY_LIST[cid] && MAP_READY_LIST[cid][n] && MAP_DIRECT && MAP_STRIPS && akExt());
function mrGet(cid, n) { /* the file asked for, once: { t0, t1 (0: on its way), v: the map, or null } */
  const k = cid + '-' + n, o = MRD.P.get(k); if (o) return o; const P = { t0: performance.now(), t1: 0, v: null, mb: 0 }; MRD.P.set(k, P);
  (async () => { const q = await fetch('maps/' + k + '.' + MAP_READY_LIST[cid][n] + '.tpm'); if (!q.ok) throw new Error('HTTP ' + q.status); const b = await q.arrayBuffer(), d = new DataView(b); if (b.byteLength < 24 || d.getUint32(0) !== 0x54504d31) throw new Error('not a map');
    const [w, h, lv, mw, mh, B] = [4, 6, 8, 10, 12, 14].map(i => d.getUint16(i, true)), pn = d.getUint32(16, true), mn = d.getUint32(20, true); let z = 0; for (let l = 0; l < lv; l++) z += Math.ceil(Math.max(1, w >> l) / B) * Math.ceil(Math.max(1, h >> l) / B) * 16; if (z !== pn || 24 + pn + mn !== b.byteLength || (B !== 4 && B !== 6)) throw new Error('size');
    const bm = await createImageBitmap(new Blob([new Uint8Array(b, 24 + pn, mn)], { type: 'image/webp' })), c = document.createElement('canvas'); c.width = mw; c.height = mh; const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(bm, 0, 0); bm.close();
    P.v = { ready: true, c: cid, n, w, h, lv, B, px: new Uint8Array(b, 24, pn), mw, mh, mini: g.getImageData(0, 0, mw, mh).data }; P.mb = b.byteLength / 1e6; })().catch(e => { MRD.bad++; MRD.log.push(k + ' ' + (e && e.message)); console.warn('MAP_READY: ' + k + ': ' + (e && e.message)); }).finally(() => { P.t1 = performance.now(); if (P.v) MRD.log.push(k + ' ' + Math.round(P.t1 - P.t0) + ' ms'); else setTimeout(() => MRD.P.delete(k), 30000); }); return P; }
function* mrMap() { /* this hole's ready-made map as the texture's picture (akPic); null: paint it */
  const cid = CID, n = HOLE.n; if (!mrHas(cid, n)) return null; const P = mrGet(cid, n), t0 = performance.now(); while (!P.t1 && performance.now() - t0 < MAP_READY.wait) { MAPW.st.out = true; /* (MAP_ASIDE: the build goes on meanwhile) */ yield HATCH_WAIT; }
  if (!P.t1) MRD.late++; const r = P.v; if (!r || r.w !== Math.floor(MAP.W) || r.h !== Math.floor(MAP.H)) return null; MRD.P.delete(cid + '-' + n); if (!(MENU && MENU.on) && mrHas(cid, n + 1)) mrGet(cid, n + 1); /* (the one after, ahead) */ return akPic(r); }
const ASTC_KEEP = !!MAP_ASTC;""", mark="const MRD = {")
edit(S, "gl = renderer.getContext(), F = akExt().COMPRESSED_RGBA_ASTC_4x4_KHR, ph = document.createElement('canvas'); ph.width = ph.height = 1;\n  yield; t.image = ph;", "gl = renderer.getContext(), Bk = r.B || 4, F = Bk === 6 ? akExt().COMPRESSED_RGBA_ASTC_6x6_KHR : akExt().COMPRESSED_RGBA_ASTC_4x4_KHR, ph = document.createElement('canvas'); ph.width = ph.height = 1; /* (Bk: MAP_READY's blocks) */\n  yield; t.image = ph;")
edit(S, "bw = (lw + 3) >> 2, bh = (lh + 3) >> 2, SR = Math.max(4,", "bw = Math.ceil(lw / Bk), bh = Math.ceil(lh / Bk), SR = Math.max(4,")
edit(S, "gl.compressedTexSubImage2D(gl.TEXTURE_2D, l, 0, y * 4, lw, Math.min(n * 4, lh - y * 4), F, r.px.subarray(o, o + b));", "gl.compressedTexSubImage2D(gl.TEXTURE_2D, l, 0, y * Bk, lw, Math.min(n * Bk, lh - y * Bk), F, r.px.subarray(o, o + b));")
edit(S, "im.__direct = null; AKP.used++; if (window.__hkA)", "im.__direct = null; if (r.ready) MRD.used++; else AKP.used++; if (window.__hkA && !r.ready)")
edit(S, "catch (e) { AKP.bad++; console.warn('ASTC_KEEP: '", "catch (e) { if (r.ready) { MRD.bad++; MRD.off = true; console.warn('MAP_READY: ' + (e && e.message)); try { if (ct) gl.deleteTexture(ct); } catch (x) {} return false; } AKP.bad++; console.warn('ASTC_KEEP: '")
edit(C, "function* paintCourseSteps(chunk = false) { ", "function* paintCourseSteps(chunk = false) { if (MAP_READY && chunk && S4_BG && !BUILD_SYNC) { const r = yield* mrMap(); if (r) return r; } /* MAP_READY */ ")
edit(C, "H = Math.floor(MAP.H), q = mapcQuick(W, H); if (q && q.late) { HS.ud.mapLate = q.late; return { width: W, height: H }; } if (q) MAPC_PC = q; else {", "H = Math.floor(MAP.H), q = mrHas(CID, HOLE.n) ? null /* MAP_READY */ : mapcQuick(W, H); if (q && q.late) { HS.ud.mapLate = q.late; return { width: W, height: H }; } if (q) MAPC_PC = q; else {")
edit('src/js/gm-prof.js', "if (PROF_MAPW) try { const M = MAPW.st;", "try { if (MAP_READY) L.push('', `ready-made maps: ${MRD.used} used, ${MRD.late} too late, ${MRD.bad} failed${akExt() ? '' : ' (this device can\\'t use them)'}: ${MRD.log.join(', ') || '-'}`); } catch (e) {} /* MAP_READY */ if (PROF_MAPW) try { const M = MAPW.st;")
V = 'server.js'
edit(V, "/* BR_ASYNC (Neil 11-16 14:12,", """const MAPS_RX = /^\\/maps\\/[a-z]+-\\d+\\.[0-9a-f]{10}\\.tpm$/, MAPS = new Set(); /* MAP_READY: a hole's ready-made map (tools/maps), brotli on disk already: sent from there, cache forever */
if (fs.existsSync(path.join(__dirname, 'maps'))) for (const n of fs.readdirSync(path.join(__dirname, 'maps'))) if (MAPS_RX.test('/maps/' + n)) MAPS.add('/maps/' + n);
function sendMap(req, res, url) { const f = path.join(__dirname, url), br = /\\bbr\\b/.test(req.headers['accept-encoding'] || ''), h = { 'Content-Type': 'application/octet-stream', 'Cache-Control': 'public, max-age=31536000, immutable', Vary: 'Accept-Encoding' };
  if (br) { h['Content-Encoding'] = 'br'; h['Content-Length'] = fs.statSync(f).size; } res.writeHead(200, h); if (req.method === 'HEAD') return res.end(); const s = fs.createReadStream(f); s.on('error', () => res.destroy()); res.on('close', () => s.destroy()); if (br) s.pipe(res); else s.pipe(zlib.createBrotliDecompress()).on('error', () => res.destroy()).pipe(res); }
/* BR_ASYNC (Neil 11-16 14:12,""", mark="const MAPS_RX =")
edit(V, "  const f = cache[url]; if (!f) {", "  if (MAPS.has(url)) return sendMap(req, res, url); /* MAP_READY */\n  const f = cache[url]; if (!f) {")
p = os.path.join(R, 'src/index.html'); t = open(p, encoding='utf-8').read(); u = re.sub(r"BUILD = 'v[0-9.]+'", "BUILD = 'v2.13'", t, count=1)
if u != t: open(p, 'w', encoding='utf-8').write(u)
print('MAP_READY applied')
