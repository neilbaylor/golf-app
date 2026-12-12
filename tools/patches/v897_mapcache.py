# v897 (Neil 12 Dec, "Save the first-hole builds between launches" ... "Do the first holes thing"): MAP_CACHE.
# Measured (v896, headless): under the start-up cover every course's first hole is built, two at a time, and most of that time is spent
# waiting on the one map worker painting each hole's big map and green map (about 5 s of the 9 s before the cover lifts there).
# Now the worker keeps what it painted for a course's first hole (and the practice hole) in IndexedDB on the device, under a key that is
# a hash of everything it was asked to draw (every recorded drawing op and string, the size, the pattern images' own pixels, the worker's
# replay code and the browser): any change to a hole, its pins, the art or the code is a different key and is painted fresh. Next launch
# the same request is answered from the store (the exact pixels it painted), not painted again. At most MAP_CACHE.mb MB kept (oldest
# first out); a store that's missing, slow (over MAP_CACHE.ms) or failing just paints, as before. Holes past the first are not kept.
# MAP_CACHE null = as v896
from pathlib import Path
R = Path(__file__).resolve().parents[2] / 'src'
f = R / 'js/gm-course.js'; s = f.read_text()

# 1) the flag
old = "const MAP_WORKER = true;"
assert s.count(old) == 1
s = s.replace(old, "const MAP_CACHE = { mb: 160, ms: 2500 }; /* MAP_CACHE (v897): the map worker keeps a course's first-hole paintings on the device (IndexedDB), keyed by a hash of the whole drawing request; mb: the most it keeps, ms: how long it waits on the store before painting anyway. null = as v896 */\n" + old)

# 2) the worker's side
old = "  const J = new Map(), IMG = new Map();\n  onmessage = e => {"
assert s.count(old) == 1
new = r"""  const J = new Map(), IMG = new Map();
  const MC = { db: null, bad: typeof MAPC_CFG === 'undefined' || !MAPC_CFG || typeof indexedDB === 'undefined', IH: new Map(), ver: 0 }; /* MAP_CACHE (v897) */
  const mcH = () => { let a = 0x811c9dc5 | 0, b = 0x9747b28c | 0; return { m(x) { a = Math.imul(a ^ x, 16777619); b = Math.imul(b ^ x, 0x5bd1e995); b ^= b >>> 15; }, s(t) { this.m(t.length); for (let i = 0; i < t.length; i++) this.m(t.charCodeAt(i)); }, k() { return (a >>> 0).toString(36) + '.' + (b >>> 0).toString(36); } }; };
  if (!MC.bad) try { const h = mcH(); h.s(String(run)); h.s(String(navigator.userAgent || '')); MC.ver = h.k();
    const rq = indexedDB.open('tp-mapc', 1); rq.onupgradeneeded = () => { const db = rq.result; if (!db.objectStoreNames.contains('m')) db.createObjectStore('m'); if (!db.objectStoreNames.contains('i')) db.createObjectStore('i'); };
    rq.onsuccess = () => { MC.db = rq.result; }; rq.onerror = rq.onblocked = () => { MC.bad = true; }; } catch (err) { MC.bad = true; }
  const OPL = { 0: 0, 1: 0, 2: 0, 3: 0, 4: 2, 5: 2, 6: 4, 7: 6, 8: 8, 9: 4, 10: 0, 11: 1, 12: 0, 13: 1, 14: 0, 15: 1, 16: 4, 17: 2, 18: 1, 19: 6, 21: 6, 30: 1, 31: 1, 32: 1, 33: 1, 34: 1, 35: 1, 36: 1, 37: 1, 38: 1, 39: 1, 40: 1, 41: 1, 50: 7, 51: 5, 52: 3, 53: 3, 54: 1, 55: 3, 56: 3, 57: 1 };
  function mcImgs(n, out) { let i = 0; const L = n.length; while (i < L) { const op = n[i++]; if (op === 20) { i += 1 + n[i]; continue; } const l = OPL[op]; if (l === undefined) return false; if (op === 53) out.add(n[i + 1]); i += l; } return i === L; } /* (the pattern images a batch draws with; false: an op it doesn't know, so no key) */
  function mcImgH(k) { if (MC.IH.has(k)) return MC.IH.get(k); const bm = IMG.get(k); if (!bm) return null; const c = new OffscreenCanvas(bm.width, bm.height), x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(bm, 0, 0); const px = x.getImageData(0, 0, bm.width, bm.height).data, u = new Uint32Array(px.buffer, 0, px.length >> 2), h = mcH(); h.m(bm.width); h.m(bm.height); for (let i = 0; i < u.length; i++) h.m(u[i]); const v = h.k(); MC.IH.set(k, v); return v; }
  function mcKey(j, d) { try { const h = mcH(), I = new Set(), M = d.mini; h.m(j.cv.width); h.m(j.cv.height); h.m(M ? M.w : -1); h.m(M ? M.h : -1); h.m(M ? M.nb : -1);
      for (const n of j.Q) { if (!mcImgs(n, I)) return null; const u = new Uint32Array(n.buffer, n.byteOffset, n.length * 2); h.m(u.length); for (let i = 0; i < u.length; i++) h.m(u[i]); }
      h.m(j.S.length); for (const t of j.S) h.s(t); for (const k of [...I].sort((p, q) => p - q)) { const v = mcImgH(k); if (v === null) return null; h.s(v); }
      return 'v1.' + MC.ver + '.' + h.k(); } catch (err) { return null; } }
  function mcPut(key, buf, mini, w, h) { const db = MC.db; if (!db) return; try { const size = buf.byteLength + (mini ? mini.byteLength : 0), t = db.transaction(['m', 'i'], 'readwrite'); t.objectStore('m').put({ buf, mini, w, h }, key); t.objectStore('i').put({ t: Date.now(), size }, key); t.oncomplete = () => mcTrim(); t.onerror = t.onabort = () => {}; } catch (err) {} } /* (put copies the pixels now: they can be handed back after) */
  function mcTouch(key, size) { const db = MC.db; if (!db) return; try { db.transaction(['i'], 'readwrite').objectStore('i').put({ t: Date.now(), size }, key); } catch (err) {} }
  function mcTrim() { const db = MC.db; if (!db) return; try { const t = db.transaction(['i', 'm'], 'readwrite'), I = t.objectStore('i'), L = [], c = I.openCursor(); c.onsuccess = () => { const q = c.result; if (q) { L.push([q.key, q.value.t || 0, q.value.size || 0]); q.continue(); return; } let tot = L.reduce((a, x) => a + x[2], 0); L.sort((p, r) => p[1] - r[1]); for (const [k, , sz] of L) { if (tot <= MAPC_CFG.mb * 1e6) break; I.delete(k); t.objectStore('m').delete(k); tot -= sz; } }; } catch (err) {} } /* (oldest used first out) */
  function mcGet(key, cb) { const db = MC.db; if (!db) { cb(null); return; } let done = false; const to = setTimeout(() => { if (!done) { done = true; cb(null); } }, MAPC_CFG.ms);
    try { const r = db.transaction(['m'], 'readonly').objectStore('m').get(key); r.onsuccess = () => { if (!done) { done = true; clearTimeout(to); cb(r.result || null); } }; r.onerror = () => { if (!done) { done = true; clearTimeout(to); cb(null); } }; } catch (err) { if (!done) { done = true; clearTimeout(to); cb(null); } } }
  function endJob(j, d, key) { const im = j.g.getImageData(0, 0, j.cv.width, j.cv.height); let mini = null; if (d.mini) { const M = d.mini, mb = new OffscreenCanvas(M.w, M.h), mg = mb.getContext('2d', { willReadFrequently: true }); for (let k = 0; k < M.nb; k++) { const y0 = Math.floor(M.h * k / M.nb), y1 = Math.floor(M.h * (k + 1) / M.nb); mg.save(); mg.beginPath(); mg.rect(0, y0, M.w, y1 - y0); mg.clip(); mg.drawImage(j.cv, 0, 0, M.w, M.h); mg.restore(); } mini = mg.getImageData(0, 0, M.w, M.h).data.buffer; mb.width = mb.height = 1; }
    if (key) mcPut(key, im.data.buffer, mini, j.cv.width, j.cv.height); /* MAP_CACHE */
    j.cv.width = j.cv.height = 1; J.delete(d.id); postMessage({ id: d.id, buf: im.data.buffer, mini }, mini ? [im.data.buffer, mini] : [im.data.buffer]); } /* (as the 'end' message below did, MAP_CACHE's put first) */
  function endCached(j, d) { /* MAP_CACHE: the whole request is in: its key, then the store, or paint it */
    const key = mcKey(j, d), paint = () => { if (J.get(d.id) !== j) return; try { for (const n of j.Q) run(j, n); j.Q = null; j.ck = false; endJob(j, d, key); } catch (err) { postMessage({ id: d.id, err: String(err && err.message || err) }); J.delete(d.id); } };
    if (!key || !MC.db) { paint(); return; }
    mcGet(key, v => { if (J.get(d.id) !== j) return; const M = d.mini;
      if (v && v.buf && v.w === j.cv.width && v.h === j.cv.height && v.buf.byteLength === v.w * v.h * 4 && (!M || (v.mini && v.mini.byteLength === M.w * M.h * 4))) { const mini = M ? v.mini : null; mcTouch(key, v.buf.byteLength + (v.mini ? v.mini.byteLength : 0)); j.cv.width = j.cv.height = 1; J.delete(d.id); postMessage({ id: d.id, buf: v.buf, mini, hit: 1 }, mini ? [v.buf, mini] : [v.buf]); return; }
      paint(); }); }
  onmessage = e => {"""
s = s.replace(old, new)

old = "    if (d.t === 'open') { const cv = new OffscreenCanvas(d.w, d.h), g = cv.getContext('2d', { willReadFrequently: true }); if (!g) throw new Error('no 2d'); J.set(d.id, { cv, g, S: [], O: new Map() }); return; }"
assert s.count(old) == 1
s = s.replace(old, "    if (d.t === 'open') { const cv = new OffscreenCanvas(d.w, d.h), g = cv.getContext('2d', { willReadFrequently: true }); if (!g) throw new Error('no 2d'); J.set(d.id, { cv, g, S: [], O: new Map(), ck: !!d.ck && !MC.bad, Q: [] }); return; } /* (ck: MAP_CACHE, the ops are kept till the end, not drawn as they come) */")
old = "    if (d.t === 'ops') { for (const x of d.s) j.S.push(x); run(j, d.n); return; }"
assert s.count(old) == 1
s = s.replace(old, "    if (d.t === 'ops') { for (const x of d.s) j.S.push(x); if (j.ck) { j.Q.push(d.n); return; } run(j, d.n); return; }")
i = s.index("    if (d.t === 'end') { const im = j.g.getImageData(")
e = s.index("\n", s.index("\n", i) + 1)
assert s[s.index("\n", i) + 1:e].strip().startswith("j.cv.width = j.cv.height = 1; J.delete(d.id); postMessage({ id: d.id, buf: im.data.buffer, mini }")
s = s[:i] + "    if (d.t === 'end') { if (j.ck) { endCached(j, d); return; } endJob(j, d, null); return; } /* (MAP_CACHE: endJob is the old end) */" + s[e:]

# 3) the worker is told the config; open asks for caching on a course's first hole
old = "+ `(${mapwWorker})();`"
assert s.count(old) == 1
s = s.replace(old, "+ `const MAPC_CFG = ${JSON.stringify(MAP_CACHE || null)};\\n` + `(${mapwWorker})();` /* (MAP_CACHE: its settings) */")
old = "    jobs.set(id, j); try { wk.postMessage({ t: 'open', id, w: W, h: H }); } catch (e) { fail('open'); return null; } return j; }"
assert s.count(old) == 1
s = s.replace(old, "    let ck = false; if (MAP_CACHE) try { ck = CID === 'tut' || HOLE_N === NINE.first(CID); } catch (e) {} /* MAP_CACHE: a course's first hole (and the practice hole) */\n    jobs.set(id, j); try { wk.postMessage({ t: 'open', id, w: W, h: H, ck }); } catch (e) { fail('open'); return null; } return j; }")
old = "if (!j) return; jobs.delete(d.id); j.buf = d.buf; j.mini = d.mini || null; j.state = 1; };"
assert s.count(old) == 1
s = s.replace(old, "if (!j) return; jobs.delete(d.id); j.buf = d.buf; j.mini = d.mini || null; j.state = 1; if (d.hit) ST.hit = (ST.hit || 0) + 1; }; /* (MAP_CACHE: hits counted) */")
f.write_text(s)

f = R / 'index.html'; s = f.read_text(); assert "BUILD = 'v896'" in s; f.write_text(s.replace("BUILD = 'v896'", "BUILD = 'v897'"))
print('map cache in')
