#!/usr/bin/env python3
"""v2.96 (Neil 25 Dec 20:56, "Yes").
1. TILE_KEEP: the pine needle and fescue tiles (384 px, the same on every visit) were drawn again each visit by the first map painter, holding it 0.6-1.4 s of the loading (Neil's iPhone and Adreno reports). Now their
pixels are kept on the device (IndexedDB tp-tile, 1.2 MB, written once, idle, after loading) and read from the page's head; used only if made by the very same drawing code in the same browser and whole, else drawn as
before. Same pixels. ?notilekeep = as v2.95.
2. TUFT_KEEP's fingerprint (his reports: nearly nothing reused): links' test switches that can't move a tuft and script files that hold no course code (crew, season, gm-prof, gm-mp) no longer count, and ?prof says which
part changed where a kept hole doesn't match."""
import os, re
R = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
C, I = 'src/js/gm-course.js', 'src/index.html'
def edit(f, a, b, n=1):
    p = os.path.join(R, f); s = open(p, encoding='utf-8').read()
    if b in s: return
    assert s.count(a) == n, (f, s.count(a), a[:80]); open(p, 'w', encoding='utf-8').write(s.replace(a, b))
edit(I, "  window.__lateGo = function () {", """  ;(function () { /* TILE_KEEP (v2.96): the kept pine needle and fescue tiles, read now (gm-course: tileKept) */ try { if (/[?&]notilekeep\\b/.test(location.search) || !window.indexedDB) return; var P = window.__tile = { v: {}, t0: performance.now(), t1: 0 }, rq = indexedDB.open('tp-tile', 1); rq.onupgradeneeded = function () { if (!rq.result.objectStoreNames.contains('t')) rq.result.createObjectStore('t'); }; rq.onerror = rq.onblocked = function () { P.t1 = performance.now(); };
    rq.onsuccess = function () { var db = rq.result; try { var g = db.transaction(['t'], 'readonly').objectStore('t').getAll(); g.onsuccess = function () { (g.result || []).forEach(function (r) { if (r && r.k) P.v[r.k] = r; }); P.t1 = performance.now(); db.close(); }; g.onerror = function () { P.t1 = performance.now(); db.close(); }; } catch (x) { P.t1 = performance.now(); db.close(); } }; } catch (x) {} })();
  window.__lateGo = function () {""")
edit(C, "function tileAsk(k, S) {", """const TILE_KEEP = !/[?&]notilekeep\\b/.test(location.search) && typeof indexedDB !== 'undefined'; /* TILE_KEEP (v2.96): the two tiles' pixels kept on the device. false (?notilekeep) = drawn each visit, as v2.95 */
const TLK = { used: [], made: [], saved: [], why: '', at: 0 };
const tileSig = k => hkHash('t1|' + String(rng) + String(k === 'fescue' ? fescueDraw : needleDraw) + '|' + !!FESCUE_THICK + '|' + navigator.userAgent), tileSum = px => { const u = new Uint32Array(px.buffer, px.byteOffset, px.length >> 2); let a = 1, b = 0; for (let i = 0; i < u.length; i++) { a = (a + u[i]) >>> 0; b = (b + a) >>> 0; } return a + '.' + b; };
function tileKept(k, S) { /* the kept tile taken into S, if it's here and right; true: S.t is there */
  if (S.t) return true; const P = TILE_KEEP && window.__tile, r = P && P.v[k]; if (!r) return false; P.v[k] = null; try { const T = 384, px = r.px; if (r.g !== tileSig(k)) { TLK.why = 'made by another drawing or browser'; return false; } if (!(px instanceof Uint8ClampedArray) || px.length !== T * T * 4 || tileSum(px) !== r.s) { TLK.why = 'not whole'; return false; }
    const c = document.createElement('canvas'); c.width = c.height = T; const x = c.getContext('2d', { willReadFrequently: true }); x.putImageData(new ImageData(px, T, T), 0, 0); S.t = { c, x }; S.st = 1; S.kept = true; TLK.used.push(k + ' @' + Math.round(performance.now())); return true; } catch (e) { TLK.why = String(e && e.message || e).slice(0, 60); return false; } }
function tileKeepLater(n = 0) { /* once loading is over, in idle moments, one tile at a time: what was drawn this visit is kept */
  if (!TILE_KEEP) return; setTimeout(() => { const go = () => { const e = [['needle', NEEDLES], ['fescue', FESCUE_TILE]].find(q => q[1].t && !q[1].kept); if (BOOT_HOLD || !e) { if (n < 6) tileKeepLater(n + 1); return; } const [k, S] = e; S.kept = true;
    try { const T = 384, im = S.t.x.getImageData(0, 0, T, T), c = document.createElement('canvas'); c.width = c.height = T; const x = c.getContext('2d', { willReadFrequently: true }); x.putImageData(im, 0, 0); const s = tileSum(im.data), s2 = tileSum(x.getImageData(0, 0, T, T).data); c.width = c.height = 0; if (s !== s2) { TLK.why = k + ' does not come back the same here'; tileKeepLater(n); return; }
      const rq = indexedDB.open('tp-tile', 1); rq.onupgradeneeded = () => { if (!rq.result.objectStoreNames.contains('t')) rq.result.createObjectStore('t'); }; rq.onsuccess = () => { const db = rq.result; try { const t = db.transaction(['t'], 'readwrite'); t.objectStore('t').put({ k, g: tileSig(k), s, px: im.data }, k); t.oncomplete = () => { TLK.saved.push(k); db.close(); tileKeepLater(n); }; t.onabort = t.onerror = () => { TLK.why = 'not saved'; db.close(); }; } catch (x) { db.close(); } }; } catch (x) { TLK.why = String(x && x.message || x).slice(0, 60); } };
    if (window.requestIdleCallback) requestIdleCallback(go, { timeout: 8000 }); else go(); }, 5000); }
tileKeepLater();
function tileAsk(k, S) {""")
edit(C, "function* tileW(k, S) { if (TILE_SYNC_HERE", "function* tileW(k, S) { if (TILE_KEEP && !S.t && !BUILD_SYNC) { const P = window.__tile; while (P && !P.t1 && performance.now() - P.t0 < 600) yield HATCH_WAIT; } tileKept(k, S); /* TILE_KEEP (its read is given a moment: it saves the painter the drawing) */ if (TILE_SYNC_HERE")
edit(C, "function tileAsk(k, S) { if (!TILE_WORKER || S.t", "function tileAsk(k, S) { tileKept(k, S); /* TILE_KEEP */ if (!TILE_WORKER || S.t")
edit('src/js/gm-loop.js', "if (TILE_WORKER) try { tileAsk('needle', NEEDLES); if (FESCUE) tileAsk('fescue', FESCUE_TILE); } catch (e) {} } }", "if (TILE_WORKER) { const ask = () => { try { const P = TILE_KEEP && window.__tile; if (P && !P.t1 && performance.now() - P.t0 < 600) { setTimeout(ask, 20); return; } /* TILE_KEEP: the kept ones' read first */ tileAsk('needle', NEEDLES); if (FESCUE) tileAsk('fescue', FESCUE_TILE); } catch (e) {} }; ask(); } } }")
edit(C, "{ const el = performance.now() - S.t0; if (MAPW.bad ||", "{ if (tileKept(k, S)) break; /* TILE_KEEP: its read came back meanwhile */ const el = performance.now() - S.t0; if (MAPW.bad ||")
edit(C, "  const had = NEEDLES.t; if (had && !(had.x.isContextLost && had.x.isContextLost())) return g.createPattern(had.c, 'repeat');\n  const T = 384, c = document.createElement('canvas'); c.width = c.height = T; const x = c.getContext('2d', { willReadFrequently: true }); NEEDLES.t =", "  tileKept('needle', NEEDLES); const had = NEEDLES.t; if (had && !(had.x.isContextLost && had.x.isContextLost())) return g.createPattern(had.c, 'repeat');\n  const T = 384, c = document.createElement('canvas'); c.width = c.height = T; const x = c.getContext('2d', { willReadFrequently: true }); NEEDLES.t =")
edit(C, "  const had = FESCUE_TILE.t; if", "  tileKept('fescue', FESCUE_TILE); const had = FESCUE_TILE.t; if")
# 2. the tufts' fingerprint
edit(C, "K.rel = hkHash(hkSig() + '|' + Object.keys(window.__laterN || {}).join() + '|' + location.search.slice(1).split('&').filter(q => q && !/^tuftcheck\\b/.test(q)).join('&') /* (every switch on the link but ?tuftcheck itself) */ + '|' + navigator.userAgent); return 'tk1|'",
 "K.rel = [Object.entries(window.__splitN || {}).filter(e => !/^(crew|season|gm-prof|gm-mp)$/.test(e[0])).map(e => e.join()).join() + '|' + Object.keys(window.__laterN || {}).join() /* (v2.96: the files a hole is made by) */, location.search.slice(1).split('&').filter(q => q && !/^(prof|maps|nomaps|busyfloor|cardkeep|swipe|catchup|nine|kickfirst|lean|lanes|pumphop|nolaneaware|nomapswap|nomapfirst|notilekeep|tuftcheck)\\b/.test(q)).sort().join('&') /* (every switch on the link but those that can't move a tuft) */, navigator.userAgent].map(q => hkHash(q)).join('|'); return 'tk2|'")
edit(C, "else if (r.g !== R.sig) S.old++;", "else if (r.g !== R.sig) { S.old++; const a = String(r.g).split('|'), b = R.sig.split('|'), o = S.oldBy || (S.oldBy = {}), w = a[0] !== b[0] ? 'from before v2.96' : ['', '', 'files', 'link', 'browser', 'shapes', 'ground'].filter((n, i) => n && a[i] !== b[i]).join('+'); o[w] = (o[w] || 0) + 1; }")
edit(C, "${S.old} another fingerprint (mismatched: worked out again and kept)", "${S.old} another fingerprint (mismatched: worked out again and kept${S.oldBy ? '; what changed: ' + Object.entries(S.oldBy).map(e => e[0] + ' ' + e[1]).join(', ') : ''})")
p = os.path.join(R, 'src/js/gm-prof.js'); s = open(p, encoding='utf-8').read(); a = "    try { if (UNPACK) L.push(unpWhy()); } catch (e) {} /* UNPACK */"
if 'TILE_KEEP' not in s:
    assert s.count(a) == 1; s = s.replace(a, a + " try { const P = window.__tile; L.push('ground textures kept (TILE_KEEP; ?notilekeep = off): ' + (TILE_KEEP ? 'read back in ' + (P && P.t1 ? Math.round(P.t1 - P.t0) + ' ms, at ' + Math.round(P.t1) : '?') + ' · used: ' + (TLK.used.join(', ') || 'none') + ' · saved now: ' + (TLK.saved.join(', ') || 'none') + (TLK.why ? ' · ' + TLK.why : '') : 'off')); } catch (e) {} /* TILE_KEEP */"); open(p, 'w', encoding='utf-8').write(s)
p = os.path.join(R, I); t = open(p, encoding='utf-8').read(); m = re.search(r"BUILD = 'v([0-9.]+)'", t)
if float(m[1]) < 2.96: open(p, 'w', encoding='utf-8').write(t.replace(m[0], "BUILD = 'v2.96'"))
print('TILE_KEEP applied')
