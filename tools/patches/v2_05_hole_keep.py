#!/usr/bin/env python3
"""HOLE_KEEP + MAPC_QUICK (Neil 22 Dec 09:21, "Yes that order works": saved holes, his slow tablet's 12 s loading screen).
A visit worked out again what the last one had: each first hole's ground heights, its green's relief weights, the green-reading grid, the azalea blossom picture, and the whole list of
drawing calls of the first hole's painted map, only to see that the kept picture is still the right one.
HOLE_KEEP: those numbers are kept on the device (IndexedDB tp-hole, one record a course: its first hole; written in idle moments after the boot) with the build they were made by, and read at the top of the page.
A kept part is only used if the build is the same and rows of it, worked out again there and then, match exactly; else it's all worked out as before.
MAPC_QUICK: the kept map's key is remembered with the build, screen size and pin it was made for: all the same: the picture is taken without writing the painting down first.
Same numbers, same picture. HOLE_KEEP = null, MAPC_QUICK = false: as v2.04. Idempotent."""
import os, re
R = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
def edit(f, a, b):
    p = os.path.join(R, f); s = open(p, encoding='utf-8').read()
    if b in s: return
    assert s.count(a) == 1, (f, s.count(a), a[:90]); open(p, 'w', encoding='utf-8').write(s.replace(a, b))
C, H, S, SH, L, I = 'src/js/gm-course.js', 'src/js/gm-holes.js', 'src/js/gm-scenery.js', 'src/js/gm-shot.js', 'src/js/gm-loop.js', 'src/index.html'
FL = 'src/js/gm-flags.js'; p = os.path.join(R, FL); s = open(p, encoding='utf-8').read()
if 'const HOLE_KEEP' not in s:
    s = s.rstrip('\n') + r"""
const HOLE_KEEP = { ms: 6000, gap: 1500 }; /* HOLE_KEEP (Neil 22 Dec, loading on slow devices): the first holes' worked-out numbers kept on the device (ht: the ground's heights, rw: the green's relief weights, rd: the green-reading grid; and the azalea blossom picture), one record a course, with the build that made them. ms: written this long after the last one was made, gap apart, each in an idle moment. null = worked out on every visit, as v2.04 */
const MAPC_QUICK = true; /* MAPC_QUICK (the same day): the boot's own kept map taken by its remembered key when the build, the screen's map size and the pin are the same, without writing the painting down to work the key out again. false = as v2.04 */
const HK = { s: '', w: new Map(), to: 0, st: { used: 0, made: 0, off: 0 } }; /* (used: parts taken as kept, made: worked out, off: kept but not matching) */
const hkSig = () => HK.s || (HK.s = BUILD + '|' + Object.values(window.__splitN || {}).join()); /* every script's name has its content's hash in it */
const hkHash = t => { let a = 0x811c9dc5 | 0, b = 0x9747b28c | 0; for (let i = 0; i < t.length; i++) { a = Math.imul(a ^ t.charCodeAt(i), 16777619); b = Math.imul(b ^ t.charCodeAt(i), 0x5bd1e995); b ^= b >>> 15; } return (a >>> 0).toString(36) + '.' + (b >>> 0).toString(36); };
function hkGet(cid, n, k) { if (!HOLE_KEEP) return null; const r = window.__hk && window.__hk[cid]; return r && r.n === n && r.sig === hkSig() ? r[k] || null : null; }
function hkPut(cid, n, k, v, made) { /* v: a copy of its own (kept till it's written); made: worked out now, so the record needs writing */
  if (!HOLE_KEEP || typeof indexedDB === 'undefined' || cid === 'tut' || cid === 'lab') return; HK.st[made ? 'made' : 'used']++; try { if (cid !== 'bush' && n !== NINE.first(cid)) return; } catch (e) {} /* (NINE isn't up yet for the page's very first numbers) */
  let w = HK.w.get(cid); if (!w || w.n !== n) HK.w.set(cid, w = { n, v: {}, d: false }); w.v[k] = v; if (made) w.d = true; clearTimeout(HK.to); HK.to = setTimeout(hkFlush, HOLE_KEEP.ms); }
function hkFlush() { const go = () => { const e = HK.w.entries().next(); if (e.done) { window.__hk = null; return; } const [cid, w] = e.value; HK.w.delete(cid); HK.to = setTimeout(hkFlush, w.d ? HOLE_KEEP.gap : 0); if (!w.d) return;
    try { if (cid === 'bush') { const c = w.v.cv, o = new OffscreenCanvas(c.width, c.height), x = o.getContext('2d', { willReadFrequently: true }); x.drawImage(c, 0, 0); w.v = { px: x.getImageData(0, 0, c.width, c.height).data }; } else if (!w.v.ht || !w.v.rw || !w.v.rd || w.n !== NINE.first(cid)) return;
      const rq = indexedDB.open('tp-hole', 1); rq.onupgradeneeded = () => { if (!rq.result.objectStoreNames.contains('h')) rq.result.createObjectStore('h'); }; rq.onsuccess = () => { const db = rq.result; try { const t = db.transaction(['h'], 'readwrite'); t.objectStore('h').put(Object.assign({ c: cid, n: w.n, sig: hkSig() }, w.v), cid); t.oncomplete = t.onabort = t.onerror = () => db.close(); } catch (x) { db.close(); } }; } catch (x) {} };
  if (window.requestIdleCallback) requestIdleCallback(go, { timeout: 4000 }); else go(); }
"""
    open(p, 'w', encoding='utf-8').write(s)
# the early read
edit(I, "if (window.__augBoot) document.write('<script src=\"' + __splitN.aug", """(function () { /* HOLE_KEEP: the first holes' kept numbers, read while the scripts load */ try { if (!window.indexedDB) return; var K = window.__hk = {}, rq = indexedDB.open('tp-hole', 1); rq.onupgradeneeded = function () { if (!rq.result.objectStoreNames.contains('h')) rq.result.createObjectStore('h'); };
    rq.onsuccess = function () { var db = rq.result; try { var g = db.transaction(['h'], 'readonly').objectStore('h').getAll(); g.onsuccess = function () { (g.result || []).forEach(function (r) { if (r && r.c) K[r.c] = r; }); K.at = performance.now(); db.close(); }; g.onerror = function () { db.close(); }; } catch (x) { db.close(); } }; } catch (x) {} })();
if (window.__augBoot) document.write('<script src=\"' + __splitN.aug""")
# (MAPC_SYNC: Clover Links' kept map read early too, on its own link and as the page's pick)
edit(I, "(/^#(augusta|osler|riviera|pinevalley)$/.exec(h) || [])[1]; if (!c || !window.indexedDB) return; var E", "(/^#(augusta|osler|riviera|pinevalley|countydown)$/.exec(h) || [])[1]; if (!c || !window.indexedDB) return; var E")
# ht: the ground's heights
A = "  for (let j = 0; j <= NV; j++) { if (hRow && TERR_COLS) { for (let i0 = 0; i0 <= NU; i0 += TERR_COLS) {"
edit(C, A, """  const hkH = hRow ? hkGet(CID, HOLE_N, 'ht') : null; let hkOk = !!hkH && hkH.length === hgt.length; if (hkOk) { for (const j of [NV >> 2, NV >> 1, Math.floor(NV * .8)]) { hRow(j); const k = j * (NU + 1); for (let i = 0; i <= NU; i++) if (hgt[k + i] !== hkH[k + i]) { hkOk = false; break; } } if (hkOk) hgt.set(hkH); else HK.st.off++; } /* HOLE_KEEP: kept, and three rows of it match the ground's own */
  if (!hkOk) for (let j = 0; j <= NV; j++) { if (hRow && TERR_COLS) { for (let i0 = 0; i0 <= NU; i0 += TERR_COLS) {""")
edit(C, "if (TERR_ROW1 || (BUILD_CHUNK2 ? j % 2 === 1 : j % 8 === 7)) yield; } /* TERR_ROW1 */ if (LAB_SAW_BULKHEAD", "if (TERR_ROW1 || (BUILD_CHUNK2 ? j % 2 === 1 : j % 8 === 7)) yield; } /* TERR_ROW1 */ if (hRow && AUGD) hkPut(CID, HOLE_N, 'ht', hkOk ? hkH : hgt.slice(), !hkOk); /* HOLE_KEEP */ if (LAB_SAW_BULKHEAD")
# rw: the green's relief weights
edit(H, "  for (let j = 0; j < RW.nv; j++) { if (j % BDH_ROWS === BDH_ROWS - 1) yield; if (rwRow) {", """  const hkW = rwRow && d.HOLE ? hkGet(d.course, d.HOLE.n, 'rw') : null; let hkOk = !!hkW && hkW.a.length === RW.a.length; if (hkOk) { for (const j of [Math.floor(RW.nv * .35), Math.floor(RW.nv * .6)]) { rwRow(j, 0); const k = j * RW.nu; for (let i = 0; i < RW.nu; i++) if (RW.a[k + i] !== hkW.a[k + i]) { hkOk = false; break; } } if (hkOk) { RW.a.set(hkW.a); hs = hkW.hs; hn = hkW.hn; } else { HK.st.off++; hs = hn = 0; } } /* HOLE_KEEP: kept, and two rows of it match */
  if (!hkOk) for (let j = 0; j < RW.nv; j++) { if (j % BDH_ROWS === BDH_ROWS - 1) yield; if (rwRow) {""")
edit(H, "  RW.hc = hn ? hs / hn : 0; RW.k = GREEN_K; yield;", "  if (rwRow && d.HOLE) hkPut(d.course, d.HOLE.n, 'rw', hkOk ? hkW : { a: RW.a.slice(), hs, hn }, !hkOk); /* HOLE_KEEP */ RW.hc = hn ? hs / hn : 0; RW.k = GREEN_K; yield;")
# rd: the green-reading grid
edit(SH, "  for (let j = 0; j < GH; j++) { if (SLICE_MORE && BUILD_CHUNK2) {", """  const hkR = hkGet(CID, HOLE_N, 'rd'), hkA = [gH, gU, gV, gIn]; let hkOk = !!hkR && hkR.a.length === 4 && hkR.a.every((a, i) => a.length === hkA[i].length); if (hkOk) { for (const j of [Math.floor(GH * .4), Math.floor(GH * .62)]) { rowRun(j, 0, GW); const k = j * GW; for (let i = 0; i < GW && hkOk; i++) for (let q = 0; q < 4; q++) if (hkA[q][k + i] !== hkR.a[q][k + i]) { hkOk = false; break; } } if (hkOk) hkA.forEach((a, i) => a.set(hkR.a[i])); else HK.st.off++; } /* HOLE_KEEP: kept, and two rows of it match */
  if (!hkOk) for (let j = 0; j < GH; j++) { if (SLICE_MORE && BUILD_CHUNK2) {""")
edit(SH, "  const mkGrid = function* (ok) { const segs = []; let n = 0;\n    for (let u = U0; u <= U1; u += step) {", "  const mkGrid = function* (ok, ks) { const segs = ks || []; let n = 0; /* (HOLE_KEEP: ks, its lines as kept) */\n    if (!ks) for (let u = U0; u <= U1; u += step) {")
edit(SH, "    for (let v = V0; v <= V1; v += step) { let c = 0, qk = NaN, qo = false, hk = NaN, hv = 0; for (let u = U0;", "    if (!ks) for (let v = V0; v <= V1; v += step) { let c = 0, qk = NaN, qo = false, hk = NaN, hv = 0; for (let u = U0;")
edit(SH, "gg.setAttribute('position', new THREE.Float32BufferAttribute(segs, 3));", "gg.setAttribute('position', ks ? new THREE.BufferAttribute(ks.slice(), 3) : new THREE.Float32BufferAttribute(segs, 3));")
edit(SH, "const grid = yield* mkGrid(inside); yield; const gridG = yield* mkGrid((u, v) => inEl(u, v, GREEN));", "const grid = yield* mkGrid(inside, hkOk ? hkR.s[0] : null); yield; const gridG = yield* mkGrid((u, v) => inEl(u, v, GREEN), hkOk ? hkR.s[1] : null); hkPut(CID, HOLE_N, 'rd', hkOk ? hkR : { a: hkA.map(a => a.slice()), s: [grid, gridG].map(m => m.geometry.attributes.position.array.slice()) }, !hkOk); /* HOLE_KEEP */")
# the azalea blossom picture
edit(S, "const BUSHTEX = {}; /* the azalea blossom + leaf textures, made by the first hole with bushes */\n", """const BUSHTEX = {}; /* the azalea blossom + leaf textures, made by the first hole with bushes */
function bushKept() { /* HOLE_KEEP: the blossom picture as kept, on a canvas like the one it was drawn on */ const px = hkGet('bush', 0, 'px'); if (BUSHTEX.f || !px || px.length !== 524288) return; try { const fc = document.createElement('canvas'); fc.width = 512; fc.height = 256; fc.getContext('2d').putImageData(new ImageData(new Uint8ClampedArray(px), 512, 256), 0, 0); const ft = new THREE.CanvasTexture(fc); ft.anisotropy = 4; ft.wrapS = ft.wrapT = THREE.RepeatWrapping; SHARED.add(ft); BUSHTEX.f = ft; HK.st.used++; } catch (e) {} }
""")
edit(S, "return ft; })(); BUSHTEX.f = made; }", "return ft; })(); BUSHTEX.f = made; hkPut('bush', 0, 'cv', made.image, true); /* HOLE_KEEP */ }")
edit(L, "if (BUSH_SLICE && fresh && BUSHES.length && !BUSHTEX.f) {", "if (HOLE_KEEP && BUSHES.length && !BUSHTEX.f) bushKept(); if (BUSH_SLICE && fresh && BUSHES.length && !BUSHTEX.f) {")
# the map's remembered key
edit(C, "function mapcSync(chunk) { /* MAPC_SYNC: the painting written down (the same draws), its key; { cv }: the kept pixels in the canvas it would have painted; { st }: paint it, then keep it; null: just paint */\n", """const mapcQSig = (W, H) => hkHash(hkSig() + '|' + mapcNS() + '|' + W + 'x' + H + '|' + (pinRot(CID) ? '' : PIN.u + ',' + PIN.v)); /* MAPC_QUICK: all the painting's key can depend on */
function mapcQSet(r, W, H) { if (!MAPC_QUICK) return; try { const o = JSON.parse(localStorage.getItem('tp_mapc_s') || 'null') || {}, e = o[CID], q = mapcQSig(W, H); if (!e || e.k !== r.key || e.h !== HOLE_N || (e.q === q && !!e.p === !!r.pre)) return; e.q = q; e.p = r.pre ? 1 : 0; localStorage.setItem('tp_mapc_s', JSON.stringify(o)); } catch (e) {} } /* (its key just worked out in full) */
function mapcQuick(W, H) { /* MAPC_QUICK: the kept map by its remembered key: { cv }, { late }, or null: work the key out */
  if (!MAPC_QUICK) return null; const P = window.__mapcPF; if (!P || P.c !== CID || P.h !== HOLE_N) return null; try { const o = JSON.parse(localStorage.getItem('tp_mapc_s') || 'null'), e = o && o[CID]; if (!e || e.k !== P.k || e.h !== HOLE_N || !e.q || e.q !== mapcQSig(W, H)) return null; const r = { key: e.k, pre: !!e.p };
    if (P.t1) { const cv = mapcKept(P.v, r, W, H); if (!cv) return null; window.__mapcPF = null; MAPW.st.sync = 'kept (known, read in ' + Math.round(P.t1 - P.t0) + ' ms)'; BMARK('map: kept (known)'); return { cv }; }
    return MAPC_LATE && BOOT_ASYNC && HS && HS.ud ? { late: { P, r, W, H, tm: 'known' } } : null; } catch (e) { return null; } }
function mapcSync(chunk) { /* MAPC_SYNC: the painting written down (the same draws), its key; { cv }: the kept pixels in the canvas it would have painted; { st }: paint it, then keep it; null: just paint */
  { const q = mapcQuick(Math.floor(MAP.W), Math.floor(MAP.H)); if (q) return q; } /* MAPC_QUICK */
""")
edit(C, "if (!r) { MAPW.st.sync = 'no key'; return null; }", "if (!r) { MAPW.st.sync = 'no key'; return null; } mapcQSet(r, W, H); /* MAPC_QUICK */")
edit(C, "o[CID] = { h: HOLE_N, k: st.key }; localStorage.setItem('tp_mapc_s', JSON.stringify(o)); } catch (e) {} }", "o[CID] = { h: HOLE_N, k: st.key }; localStorage.setItem('tp_mapc_s', JSON.stringify(o)); } catch (e) {} mapcQSet({ key: st.key, pre: st.pre }, st.W, st.H); /* MAPC_QUICK */ }")
edit('src/js/gm-prof.js', "try { if (MAP_ASTC) L.push('', `compressed maps:", "try { if (HOLE_KEEP) L.push('', `kept hole numbers: ${HK.st.used} used, ${HK.st.made} worked out, ${HK.st.off} didn't match`); } catch (e) {} /* HOLE_KEEP */ try { if (MAP_ASTC) L.push('', `compressed maps:")
# the course lists (each hole's number, par, yards, stroke index): every hole's data was gone through on every visit for them (Clover Links' unpacked too)
edit(H, "  list(cid) { const c = COURSE_DEF[cid] || COURSE_DEF.hunt; return c.list || (c.list = c.holes()); },", "  list(cid) { const c = COURSE_DEF[cid] || COURSE_DEF.hunt; return c.list || (c.list = listKept(c)); },")
edit(H, "HOLES = c.list || (c.list = c.holes()); COURSE_LOGO", "HOLES = c.list || (c.list = listKept(c)); COURSE_LOGO")
edit(H, "function setCourse(cid) {", """const LISTK = { o: null }; /* HOLE_KEEP: the courses' lists as kept (localStorage tp_lists), with the build that made them */
function listKept(c) { /* c.holes(), or the same list as kept by this build. Only plain numbers and names are in it; a list whose data isn't on the page yet (its card's stand-in) isn't kept */
  if (!HOLE_KEEP || c.id === 'tut' || c.id === 'lab') return c.holes(); const D = { osler: () => OSLER_HOLES, riviera: () => RIV_HOLES, pinevalley: () => PV_HOLES, countydown: () => CD_HOLES }[c.id]; let k = '', full = true; try { if (D) k = Object.keys(D()).join(); } catch (e) { full = false; } if (!full) return c.holes();
  const sg = hkHash(hkSig() + '|' + k + '|' + location.hash); if (!LISTK.o) { try { LISTK.o = JSON.parse(localStorage.getItem('tp_lists') || 'null'); } catch (e) {} if (!LISTK.o) LISTK.o = {}; }
  const e = LISTK.o[c.id]; if (e && e.g === sg && Array.isArray(e.l) && e.l.length) return e.l.map(h => ({ ...h })); const L = c.holes(); try { const t = JSON.stringify(L); if (JSON.stringify(JSON.parse(t)) === t) { LISTK.o[c.id] = { g: sg, l: JSON.parse(t) }; localStorage.setItem('tp_lists', JSON.stringify(LISTK.o)); } } catch (x) {} return L; }
function setCourse(cid) {""")
q = os.path.join(R, I); t = open(q, encoding='utf-8').read(); u = re.sub(r"BUILD = 'v[0-9.]+'", "BUILD = 'v2.05'", t, count=1)
if u != t: open(q, 'w', encoding='utf-8').write(u)
print('HOLE_KEEP applied')
