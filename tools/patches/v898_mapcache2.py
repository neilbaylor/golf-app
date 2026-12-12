# v898 (Neil 12 Dec, "Save the first-hole builds between launches", stage 2): MAP_CACHE v2.
# 1) A race fixed (seen in about half the headless boots, cold or warm): two background builds that paint with the same pattern image (the
#    pine-straw tile from the tile worker is one canvas for every hole) gave it one number; the second build didn't wait for the first's
#    bitmap to reach the worker, its painting got there first, createPattern failed and the map worker switched itself off for the session
#    (every map after that painted on the main thread). Now a build waits for any of its pattern images still on the way (MAPW_IMG_WAIT).
# 2) The key: the same request is the same key in any session: a pattern image's number (the order images were first seen in the session)
#    is replaced by its order in this painting, and the request's batches are hashed as one stream. v897's entries are dropped.
# 3) Hunt and OslerBrook (their pins are dealt at random each round, gameplay: left as they are): the pin's cup is the last thing painted on
#    the map, so every painting of their first hole was new and never kept. The map is now kept as it stands just before the cup (MAPC_PRE: a
#    mark in the record; the key covers only what's before it) and the cup is painted on top of the kept pixels, which is exactly the same
#    canvas (the map is opaque, checked before it's kept; the cup is a plain fill at the canvas's default state, checked from the record).
# 4) MAPC_SYNC: the page's own first hole (built straight through at boot, on the main thread) was always painted there. Its painting is now
#    first written down (RecCtx, the same draws, ~25-140 ms) and hashed; at page start the device's kept map for the course it opens on is
#    read from IndexedDB (localStorage remembers that course's last key) and, if the keys match, the kept pixels are put into the canvas the
#    painting would have made (byte for byte what it paints: the kept pixels are its own, kept the last time it painted that hole at boot).
#    Otherwise it paints exactly as before and then keeps the result (handed to the worker to store). A boot build's map is not the same as
#    a background build's (they draw in different slices: a few pixels differ), so the two are kept apart.
# 5) TILE_SYNC_HERE: a straight-through (boot) build no longer asks the worker for its pine-straw / fescue tile and spins 40 ms waiting for an
#    answer that can't come in; it draws it at once, as it did after the wait (same tile, same state after).
# 6) ?prof's map worker line shows the store's hits (and the cup ones) and how the boot's own map was made (kept / painted, timings).
# MAP_CACHE.mb 160 -> 256 (both kinds for 5 courses ~200 MB). MAPC_SYNC / MAPC_PRE / MAPW_IMG_WAIT / TILE_SYNC_HERE false = as v897
from pathlib import Path
R = Path(__file__).resolve().parents[2] / 'src'
f = R / 'js/gm-course.js'; s = f.read_text()

def rep(old, new, n=1):
    global s
    assert s.count(old) == n, (s.count(old), old[:120])
    s = s.replace(old, new)

# --- flags
rep("const MAP_CACHE = { mb: 160, ms: 2500 };", "const MAP_CACHE = { mb: 256, ms: 2500 };")
rep("const MAP_WORKER = true;",
    "const MAPC_PRE = true; /* MAPC_PRE (v898): a course whose pins are dealt at random (the Hunt, OslerBrook) keeps its first hole's map as it stands before the cup, which is painted on top of the kept pixels. false = as v897 (never kept: every painting new) */\n"
    "const MAPC_SYNC = true; /* MAPC_SYNC (v898): the boot's own first hole (painted on the main thread) is written down and hashed first; if the device kept that very painting, its pixels are used, else it's painted as before and kept. false = always painted, as v897 */\n"
    "const MAPW_IMG_WAIT = true; /* MAPW_IMG_WAIT (v898): a build waits for a pattern image another build is still sending to the map worker (the race that switched the worker off). false = as v897 */\n"
    "const MAP_WORKER = true;")

# --- the shared key (worker and page): a top-level function, its source also put into the worker
i = s.index("function mapwWorker() {")
s = s[:i] + r"""function mapcKeyOf(ns, W, H, M, Q, S, imgH) { /* MAP_CACHE v2 (v898): a recorded painting's key (Q: its batches of opcodes, S: its strings, imgH(k): a pattern image's own hash). A pattern image's number is replaced by its order in this painting; the batches are one stream. With a valid mark (op 60, MAPC_PRE) only what comes before it is hashed (pre): the rest must be plain fills at the default state. null: no key */
  const OL = new Int8Array(64).fill(-1), OPL = { 0: 0, 1: 0, 2: 0, 3: 0, 4: 2, 5: 2, 6: 4, 7: 6, 8: 8, 9: 4, 10: 0, 11: 1, 12: 0, 13: 1, 14: 0, 15: 1, 16: 4, 17: 2, 18: 1, 19: 6, 21: 6, 30: 1, 31: 1, 32: 1, 33: 1, 34: 1, 35: 1, 36: 1, 37: 1, 38: 1, 39: 1, 40: 1, 41: 1, 50: 7, 51: 5, 52: 3, 53: 3, 54: 1, 55: 3, 56: 3, 57: 1, 60: 1 }; for (const k in OPL) OL[k] = 1 + OPL[k]; /* (each op's length, itself included) */
  const len = (n, i) => { const op = n[i]; return op === 20 ? 2 + n[i + 1] : op >= 0 && op < 64 && op === (op | 0) ? OL[op] : -1; };
  let mq = -1, mi = -1, nS = 0, pre = false, depth = 0, dirty = false, styled = true, after = false;
  for (let q = 0; q < Q.length; q++) { const n = Q[q], L = n.length; let i = 0;
    while (i < L) { const op = n[i], l = len(n, i); if (l < 0) return null;
      if (!after) { if (op === 60) { after = true; mq = q; mi = i; nS = n[i + 1]; pre = depth === 0 && !dirty; styled = false; } else if (op === 0) depth++; else if (op === 1) depth--; else if (depth === 0 && (op === 14 || op === 15 || op === 17 || op === 18 || op === 19 || op === 38 || op === 39)) dirty = true; }
      else if (op === 30) styled = true; else if (op === 10 || op === 16) { if (!styled) pre = false; } else if (!(op >= 2 && op <= 9) && op !== 21) pre = false;
      i += l; }
    if (i !== L) return null; }
  let a = 0x811c9dc5 | 0, b = 0x9747b28c | 0; /* (two 32-bit hashes, mixed inline: the hot loop keeps them in locals) */
  const hd = [W, H]; if (!pre) hd.push(M ? M.w : -1, M ? M.h : -1, M ? M.nb : -1);
  for (const v of hd) { a = Math.imul(a ^ v, 16777619); b = Math.imul(b ^ v, 0x5bd1e995); b ^= b >>> 15; }
  const IK = new Map(), IL = []; let tot = 0;
  for (let q = 0; q < Q.length; q++) { const n = Q[q], u = new Uint32Array(n.buffer, n.byteOffset, n.length * 2), L = pre && q === mq ? mi : n.length; let i = 0;
    while (i < L) { const op = n[i], l = op === 20 ? 2 + n[i + 1] : OL[op];
      if (op === 53) { const k = n[i + 2]; let c = IK.get(k); if (c === undefined) { c = IL.length; IK.set(k, c); IL.push(k); } for (const v of [53, u[2 * i + 2], u[2 * i + 3], c, u[2 * i + 6], u[2 * i + 7]]) { a = Math.imul(a ^ v, 16777619); b = Math.imul(b ^ v, 0x5bd1e995); b ^= b >>> 15; } } /* (the image as its order here) */
      else if (op !== 60) for (let x = 2 * i, e = 2 * (i + l); x < e; x++) { const v = u[x]; a = Math.imul(a ^ v, 16777619); b = Math.imul(b ^ v, 0x5bd1e995); b ^= b >>> 15; }
      i += l; }
    tot += L; if (pre && q === mq) break; }
  const ns2 = pre ? nS : S.length, T = [String(tot), String(ns2)]; for (let t = 0; t < ns2; t++) T.push(String(S[t])); for (const k of IL) { const v = imgH(k); if (v == null) return null; T.push(v); }
  for (const t of T) { let v = t.length; a = Math.imul(a ^ v, 16777619); b = Math.imul(b ^ v, 0x5bd1e995); b ^= b >>> 15; for (let i = 0; i < t.length; i++) { v = t.charCodeAt(i); a = Math.imul(a ^ v, 16777619); b = Math.imul(b ^ v, 0x5bd1e995); b ^= b >>> 15; } }
  return { key: ns + (pre ? 'p.' : 'f.') + (a >>> 0).toString(36) + '.' + (b >>> 0).toString(36), pre, mq, mi }; }
""" + s[i:]

# --- the worker's side: v897's block replaced
a = s.index("  const MC = { db: null, bad: typeof MAPC_CFG === 'undefined'")
e = s.index("  onmessage = e => {", a)
blk = s[a:e]
assert "function endCached(j, d)" in blk and "function mcKey(j, d)" in blk and blk.count("function ") >= 9, blk.count("function ")
s = s[:a] + r"""  const MC = { db: null, bad: typeof MAPC_CFG === 'undefined' || !MAPC_CFG || typeof indexedDB === 'undefined', IH: new Map(), ver: 0, w: [] }; /* MAP_CACHE (v897; v2 v898) */
  const mcFlush = () => { const L = MC.w; MC.w = []; for (const f of L) f(); }, mcWhen = fn => { if (MC.db || MC.bad) { fn(); return; } let done = false; const go = () => { if (!done) { done = true; fn(); } }; MC.w.push(go); setTimeout(go, MAPC_CFG.ms); }; /* (v898: what comes before the store is open waits for it, at most MAPC_CFG.ms) */
  const mcH = () => { let a = 0x811c9dc5 | 0, b = 0x9747b28c | 0; return { m(x) { a = Math.imul(a ^ x, 16777619); b = Math.imul(b ^ x, 0x5bd1e995); b ^= b >>> 15; }, s(t) { this.m(t.length); for (let i = 0; i < t.length; i++) this.m(t.charCodeAt(i)); }, k() { return (a >>> 0).toString(36) + '.' + (b >>> 0).toString(36); } }; };
  if (!MC.bad) try { const h = mcH(); h.s(String(run)); h.s(String(mapcKeyOf)); h.s(String(navigator.userAgent || '')); MC.ver = h.k();
    const rq = indexedDB.open('tp-mapc', 1); rq.onupgradeneeded = () => { const db = rq.result; if (!db.objectStoreNames.contains('m')) db.createObjectStore('m'); if (!db.objectStoreNames.contains('i')) db.createObjectStore('i'); };
    rq.onsuccess = () => { MC.db = rq.result; mcFlush(); }; rq.onerror = rq.onblocked = () => { MC.bad = true; mcFlush(); }; } catch (err) { MC.bad = true; }
  function mcImgH(k) { if (MC.IH.has(k)) return MC.IH.get(k); const bm = IMG.get(k); if (!bm) return null; const c = new OffscreenCanvas(bm.width, bm.height), x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(bm, 0, 0); const px = x.getImageData(0, 0, bm.width, bm.height).data, u = new Uint32Array(px.buffer, 0, px.length >> 2), h = mcH(); h.m(bm.width); h.m(bm.height); for (let i = 0; i < u.length; i++) h.m(u[i]); const v = h.k(); MC.IH.set(k, v); return v; }
  const mcOpaque = buf => { const u = new Uint8Array(buf); for (let i = 3; i < u.length; i += 4) if (u[i] !== 255) return false; return true; }; /* (MAPC_PRE / MAPC_SYNC: only an opaque map is kept: put back exactly) */
  function mcPut(key, buf, mini, w, h, pre) { const db = MC.db; if (!db) return; try { const size = buf.byteLength + (mini ? mini.byteLength : 0), t = db.transaction(['m', 'i'], 'readwrite'); t.objectStore('m').put({ buf, mini, w, h, pre: pre ? 1 : 0 }, key); t.objectStore('i').put({ t: Date.now(), size }, key); t.oncomplete = () => mcTrim(); t.onerror = t.onabort = () => {}; } catch (err) {} } /* (put copies the pixels now: they can be handed back after) */
  function mcTouch(key, size) { const db = MC.db; if (!db) return; try { db.transaction(['i'], 'readwrite').objectStore('i').put({ t: Date.now(), size }, key); } catch (err) {} }
  function mcTrim() { const db = MC.db; if (!db) return; try { const t = db.transaction(['i', 'm'], 'readwrite'), I = t.objectStore('i'), L = [], c = I.openCursor(); c.onsuccess = () => { const q = c.result; if (q) { L.push([q.key, q.value.t || 0, q.value.size || 0]); q.continue(); return; } let tot = 0; for (const x of L) { if (/^v1\./.test(x[0])) { I.delete(x[0]); t.objectStore('m').delete(x[0]); x[2] = -1; } else tot += x[2]; } L.sort((p, r) => p[1] - r[1]); for (const [k, , sz] of L) { if (tot <= MAPC_CFG.mb * 1e6) break; if (sz < 0) continue; I.delete(k); t.objectStore('m').delete(k); tot -= sz; } }; } catch (err) {} } /* (oldest used first out; v897's keys always) */
  function mcGet(key, cb) { const db = MC.db; if (!db) { cb(null); return; } let done = false; const to = setTimeout(() => { if (!done) { done = true; cb(null); } }, MAPC_CFG.ms);
    try { const r = db.transaction(['m'], 'readonly').objectStore('m').get(key); r.onsuccess = () => { if (!done) { done = true; clearTimeout(to); cb(r.result || null); } }; r.onerror = () => { if (!done) { done = true; clearTimeout(to); cb(null); } }; } catch (err) { if (!done) { done = true; clearTimeout(to); cb(null); } } }
  function endJob(j, d, key, hit) { const im = j.g.getImageData(0, 0, j.cv.width, j.cv.height); let mini = null; if (d.mini) { const M = d.mini, mb = new OffscreenCanvas(M.w, M.h), mg = mb.getContext('2d', { willReadFrequently: true }); for (let k = 0; k < M.nb; k++) { const y0 = Math.floor(M.h * k / M.nb), y1 = Math.floor(M.h * (k + 1) / M.nb); mg.save(); mg.beginPath(); mg.rect(0, y0, M.w, y1 - y0); mg.clip(); mg.drawImage(j.cv, 0, 0, M.w, M.h); mg.restore(); } mini = mg.getImageData(0, 0, M.w, M.h).data.buffer; mb.width = mb.height = 1; }
    if (key) mcPut(key, im.data.buffer, mini, j.cv.width, j.cv.height, 0); /* MAP_CACHE */
    j.cv.width = j.cv.height = 1; J.delete(d.id); postMessage({ id: d.id, buf: im.data.buffer, mini, hit }, mini ? [im.data.buffer, mini] : [im.data.buffer]); } /* (as the 'end' message below did, MAP_CACHE's put first) */
  function endCached(j, d) { /* MAP_CACHE: the whole request is in: its key, then the store, or paint it */
    let r = null; try { r = mapcKeyOf('v2.' + MC.ver + '.', j.cv.width, j.cv.height, d.mini, j.Q, j.S, mcImgH); } catch (err) { r = null; } const key = r && r.key, W = j.cv.width, H = j.cv.height;
    const runPre = () => { for (let q = 0; q < r.mq; q++) run(j, j.Q[q]); run(j, j.Q[r.mq].subarray(0, r.mi)); }, runSuf = () => { run(j, j.Q[r.mq].subarray(r.mi + 2)); for (let q = r.mq + 1; q < j.Q.length; q++) run(j, j.Q[q]); }; /* (MAPC_PRE: before the mark, after it) */
    const paint = () => { if (J.get(d.id) !== j) return; try { if (r && r.pre) { runPre(); const im = j.g.getImageData(0, 0, W, H); if (mcOpaque(im.data.buffer)) mcPut(key, im.data.buffer, null, W, H, 1); runSuf(); j.Q = null; j.ck = false; endJob(j, d, null); return; } /* MAPC_PRE: kept as it stands at the mark */
        for (const n of j.Q) run(j, n); j.Q = null; j.ck = false; endJob(j, d, key); } catch (err) { postMessage({ id: d.id, err: String(err && err.message || err) }); J.delete(d.id); } };
    if (!key || MC.bad) { paint(); return; }
    mcWhen(() => mcGet(key, v => { if (J.get(d.id) !== j) return; const M = d.mini;
      if (r.pre) { if (v && v.pre && v.buf && v.w === W && v.h === H && v.buf.byteLength === W * H * 4) { try { j.g.putImageData(new ImageData(new Uint8ClampedArray(v.buf), W, H), 0, 0); runSuf(); j.Q = null; j.ck = false; mcTouch(key, v.buf.byteLength); endJob(j, d, null, 2); } catch (err) { postMessage({ id: d.id, err: String(err && err.message || err) }); J.delete(d.id); } return; } paint(); return; } /* MAPC_PRE: the kept map, then the cup on top */
      if (v && !v.pre && v.buf && v.w === W && v.h === H && v.buf.byteLength === v.w * v.h * 4 && (!M || (v.mini && v.mini.byteLength === M.w * M.h * 4))) { const mini = M ? v.mini : null; mcTouch(key, v.buf.byteLength + (v.mini ? v.mini.byteLength : 0)); j.cv.width = j.cv.height = 1; J.delete(d.id); postMessage({ id: d.id, buf: v.buf, mini, hit: 1 }, mini ? [v.buf, mini] : [v.buf]); return; }
      paint(); })); }
  function mcSyncPut(d) { const bm = d.bm; try { if (!MC.db || !bm || bm.width !== d.w || bm.height !== d.h) return; const c = new OffscreenCanvas(d.w, d.h), x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(bm, 0, 0); const buf = x.getImageData(0, 0, d.w, d.h).data.buffer; c.width = c.height = 1; if (mcOpaque(buf)) mcPut(d.key, buf, null, d.w, d.h, d.pre); } catch (err) {} finally { try { bm.close(); } catch (err) {} } } /* MAPC_SYNC: the page's own painting (a copy of its canvas, 1:1), read back and kept here, off the page's thread */
""" + s[e:]

rep("    if (d.t === 'img') { IMG.set(d.k, d.bm); return; }",
    "    if (d.t === 'img') { IMG.set(d.k, d.bm); return; }\n    if (d.t === 'put') { mcWhen(() => mcSyncPut(d)); return; } if (d.t === 'touch') { mcWhen(() => mcTouch(d.key, d.size)); return; } /* MAPC_SYNC */")
rep("        default: throw new Error('op ' + op); } } }", "        case 60: i++; break; /* MAPC_PRE: the mark (nothing drawn) */\n        default: throw new Error('op ' + op); } } }")

# the worker gets the key function and the MAPC_PRE switch
rep("+ `const MAPC_CFG = ${JSON.stringify(MAP_CACHE || null)};\\n` + `(${mapwWorker})();`",
    "+ `const MAPC_CFG = ${JSON.stringify(MAP_CACHE || null)};\\n${mapcKeyOf}\\n` + `(${mapwWorker})();`")

# --- the image race (MAPW_IMG_WAIT)
rep("  let w = null, bad = !MAP_WORKER, seq = 0; const jobs = new Map(), IMK = new WeakMap(); let imk = 0;",
    "  let w = null, bad = !MAP_WORKER, seq = 0; const jobs = new Map(), IMK = new WeakMap(), IMW = new Map(); let imk = 0; /* (IMW: MAPW_IMG_WAIT, the jobs waiting on an image still on its way) */")
rep("    j.img = img => { if (!img || !(img instanceof HTMLCanvasElement || img instanceof OffscreenCanvas)) return null; let k = IMK.get(img); if (k != null) return k; k = ++imk; IMK.set(img, k); j.pending++;\n"
    "      createImageBitmap(img).then(bm => { j.pending--; try { if (w) w.postMessage({ t: 'img', k, bm }, [bm]); else IMK.delete(img); } catch (e) { fail('img'); } }, () => { j.pending--; IMK.delete(img); j.rc.fail('bitmap'); }); return k; };",
    "    j.img = img => { if (!img || !(img instanceof HTMLCanvasElement || img instanceof OffscreenCanvas)) return null; let k = IMK.get(img); if (k != null) { const wl = MAPW_IMG_WAIT && IMW.get(k); if (wl) { j.pending++; wl.push(j); } return k; } k = ++imk; IMK.set(img, k); j.pending++; IMW.set(k, []); /* MAPW_IMG_WAIT: another job's image not yet sent: wait for it too */\n"
    "      const rel = bad1 => { const wl = IMW.get(k) || []; IMW.delete(k); for (const o of wl) { o.pending--; if (bad1) o.rc.fail('bitmap'); } };\n"
    "      createImageBitmap(img).then(bm => { j.pending--; try { if (w) w.postMessage({ t: 'img', k, bm }, [bm]); else IMK.delete(img); } catch (e) { fail('img'); } rel(false); }, () => { j.pending--; IMK.delete(img); j.rc.fail('bitmap'); rel(true); }); return k; };")
rep("if (!j) return; jobs.delete(d.id); j.buf = d.buf; j.mini = d.mini || null; j.state = 1; if (d.hit) ST.hit = (ST.hit || 0) + 1; };",
    "if (!j) return; jobs.delete(d.id); j.buf = d.buf; j.mini = d.mini || null; j.state = 1; if (d.hit) ST.hit = (ST.hit || 0) + 1; if (d.hit === 2) ST.phit = (ST.phit || 0) + 1; }; /* (MAP_CACHE: hits counted; MAPC_PRE's too) */")
rep("post(m) { const wk = get(); if (!wk) throw new Error('no worker'); wk.postMessage(m); } }; })());",
    "post(m, tr) { const wk = get(); if (!wk) throw new Error('no worker'); wk.postMessage(m, tr || []); } }; })()); /* (MAPC_SYNC: tr, what it hands over) */")

# --- the mark: RecCtx writes it; the painting marks the cup on the courses whose pins are dealt at random
rep("  drawImage() { this.fail('drawImage'); } putImageData() { this.fail('putImageData'); } }",
    "  mark() { this.n.push(60, this.S.length); } /* MAPC_PRE: the kept map ends here (with how many strings it uses) */\n"
    "  drawImage() { this.fail('drawImage'); } putImageData() { this.fail('putImageData'); } }")
rep("  // cup\n  g.beginPath(); g.arc(X(PIN.u), Y(PIN.v), .42 * ppy, 0, 7); g.fillStyle = 'rgba(60,140,40,.28)'; g.fill();\n  return cv;\n}",
    "  // cup\n  if (MAPC_PRE && wg && pinRot(CID)) wg.mark(); /* MAPC_PRE: the map is kept as it stands here (the pin is dealt at random) */ if (MAPC_SNAP && !wg) { const f = MAPC_SNAP; MAPC_SNAP = null; try { f(cv, g); } catch (e) {} } /* MAPC_SYNC: the boot's own painting, kept as it stands here */\n"
    "  mapCup(g);\n  return cv;\n}\n"
    "function mapCup(g) { const ppy = MAP.ppy, X = u => (u - MAP.U0) * ppy, Y = v => (MAP.V1 - v) * ppy; g.beginPath(); g.arc(X(PIN.u), Y(PIN.v), .42 * ppy, 0, 7); g.fillStyle = 'rgba(60,140,40,.28)'; g.fill(); } /* the cup (MAPC_PRE: painted on top of a kept map too); paintCourseSteps0's own X, Y */")

# --- MAPC_SYNC: the boot's own first hole
rep("function* paintCourseSteps(chunk = false) { if (chunk && mapwOn()) { const it = MAPW.paint(paintCourseSteps0, MAP.W, MAP.H, chunk); const cv = yield* it; if (cv) return cv; } /* MAP_WORKER (null: painted here instead) */ const it0 = paintCourseSteps0(chunk); if (MAPFB) return yield* mapFbTag(it0,",
    "function* paintCourseSteps(chunk = false) { if (chunk && mapwOn()) { const it = MAPW.paint(paintCourseSteps0, MAP.W, MAP.H, chunk); const cv = yield* it; if (cv) return cv; } /* MAP_WORKER (null: painted here instead) */ let pc = null; if (mapcSyncOn(chunk)) { try { pc = mapcSync(chunk); } catch (e) { pc = null; } if (pc && pc.cv) return pc.cv; if (pc && pc.st) { if (pc.st.pre) MAPC_SNAP = c => mapcKeep(pc.st, c); try { const cv = yield* paintCourseSteps1(chunk); if (!pc.st.pre) mapcKeep(pc.st, cv); return cv; } finally { MAPC_SNAP = null; } } } /* MAPC_SYNC: the kept painting, or painted and kept */ return yield* paintCourseSteps1(chunk); }\n"
    "function* paintCourseSteps1(chunk) { const it0 = paintCourseSteps0(chunk); if (MAPFB) return yield* mapFbTag(it0,")
i = s.index("function mapCup(g) {")
i = s.index("\n", i) + 1
s = s[:i] + r"""let MAPC_SNAP = null; /* MAPC_SYNC: told the boot's canvas as it stands at the cup (MAPC_PRE's courses) */
const mapcSyncOn = chunk => !!(MAPC_SYNC && MAP_CACHE && MAP_WORKER && chunk && BUILD_SYNC && !S4_BG && CID !== 'tut' && COURSE_DEF[CID] && !COURSE_DEF[CID].dev && HOLE_N === NINE.first(CID) && offMapOK() && !MAPW.bad && typeof indexedDB !== 'undefined'); /* MAPC_SYNC: the boot's own first hole, painted straight through (boot0) */
function mapcNS() { let a = 0x811c9dc5 | 0; const t = 'sync|' + (navigator.userAgent || '') + '|' + (COURSE_CPU ? 1 : 0); for (let i = 0; i < t.length; i++) a = Math.imul(a ^ t.charCodeAt(i), 16777619); return 's2.' + (a >>> 0).toString(36) + '.'; } /* (MAPC_SYNC: its own keys: a boot painting isn't a background one's) */
function mapcSync(chunk) { /* MAPC_SYNC: the painting written down (the same draws), its key; { cv }: the kept pixels in the canvas it would have painted; { st }: paint it, then keep it; null: just paint */
  const t0 = performance.now(), IM = [], job = { img(c) { if (!c || !(c instanceof HTMLCanvasElement || c instanceof OffscreenCanvas)) return null; let k = IM.indexOf(c); if (k < 0) { IM.push(c); k = IM.length - 1; } return k + 1; } };
  const rc = new RecCtx(job), W = Math.floor(MAP.W), H = Math.floor(MAP.H), wcv = { width: W, height: H, __rec: true, getContext: () => rc }, it = paintCourseSteps0(chunk, wcv, rc);
  for (;;) { const r = it.next(); if (r.done || rc.bad) break; } if (rc.bad) { MAPW.st.sync = 'not written down: ' + rc.bad; return null; }
  const imgH = k => { const c = IM[k - 1]; if (!c) return null; const o = new OffscreenCanvas(c.width, c.height), x = o.getContext('2d', { willReadFrequently: true }); x.drawImage(c, 0, 0); const u = new Uint32Array(x.getImageData(0, 0, c.width, c.height).data.buffer); let a = 0x811c9dc5 | 0, b = 0x9747b28c | 0; a = Math.imul(a ^ c.width, 16777619); a = Math.imul(a ^ c.height, 16777619); for (let i = 0; i < u.length; i++) { a = Math.imul(a ^ u[i], 16777619); b = Math.imul(b ^ u[i], 0x5bd1e995); b ^= b >>> 15; } return (a >>> 0).toString(36) + '.' + (b >>> 0).toString(36); };
  const tr = performance.now(), r = mapcKeyOf(mapcNS(), W, H, null, [new Float64Array(rc.n)], rc.S, imgH); rc.n = []; if (!r) { MAPW.st.sync = 'no key'; return null; }
  const P = window.__mapcPF; window.__mapcPF = null; const v = P && P.k === r.key && P.c === CID && P.h === HOLE_N ? P.v : null, t1 = performance.now(), tm = Math.round(tr - t0) + '+' + Math.round(t1 - tr) + ' ms to write down + hash' + (P ? ', read ' + (P.t1 ? 'in ' + Math.round(P.t1 - P.t0) + ' ms' : 'not done') : ''); /* (?prof: the timings) */
  if (v && v.buf && v.w === W && v.h === H && v.buf.byteLength === W * H * 4 && !!v.pre === r.pre) {
    const cv = new OffscreenCanvas(MAP.W, MAP.H); cv.width = MAP.W; cv.height = MAP.H; const g = cv.getContext('2d', COURSE_CPU ? { willReadFrequently: true } : undefined); if (COURSE_CPU) CPU_CV.add(cv); /* (as paintCourseSteps0 makes it: MAP_OFFSCREEN, COURSE_CPU) */
    g.putImageData(new ImageData(new Uint8ClampedArray(v.buf), W, H), 0, 0); if (r.pre) mapCup(g); /* (opaque: put back exactly; MAPC_PRE: then the cup, as the painting ends) */
    try { MAPW.post({ t: 'touch', key: r.key, size: v.buf.byteLength }); } catch (e) {} MAPW.st.sync = 'kept (' + tm + ')'; BMARK('map: kept'); return { cv }; }
  MAPW.st.sync = 'painted (' + (P ? (P.k === r.key ? (P.t1 ? 'kept one unreadable' : 'not read in time') : 'changed') : 'none kept') + '; ' + tm + ')'; return P && P.k === r.key && !P.t1 ? null : { st: { key: r.key, pre: r.pre, W, H } }; } /* (kept but not read in time: painted, not kept again) */
function mapcKeep(st, cv) { /* MAPC_SYNC: the boot's painting (as it stands at the cup, or whole) handed to the map worker to keep; its key remembered for the next launch's early read */
  try { if (!cv || cv.width !== st.W || cv.height !== st.H) return; const oc = new OffscreenCanvas(st.W, st.H); oc.getContext('2d', { willReadFrequently: true }).drawImage(cv, 0, 0); const bm = oc.transferToImageBitmap(); /* (a 1:1 copy as it stands now: the read-back is the worker's) */
    MAPW.post({ t: 'put', key: st.key, bm, w: st.W, h: st.H, pre: st.pre ? 1 : 0 }, [bm]); } catch (e) { return; }
  try { const o = JSON.parse(localStorage.getItem('tp_mapc_s') || 'null') || {}; o[CID] = { h: HOLE_N, k: st.key }; localStorage.setItem('tp_mapc_s', JSON.stringify(o)); } catch (e) {} }
""" + s[i:]
# --- the boot's tiles: a straight-through build can't get the tile worker's answer: drawn here at once (as after the 40 ms wait), not asked for
rep("function* tileW(k, S) { if (!S.t && tileAsk(k, S))", "function* tileW(k, S) { if (TILE_SYNC_HERE && BUILD_SYNC && !S.t && S.st == null) S.st = 2; /* TILE_SYNC_HERE */ if (!S.t && tileAsk(k, S))")
rep("const TILE_NOSPIN = true;", "const TILE_SYNC_HERE = true; /* TILE_SYNC_HERE (v898): a build driven straight through (the boot's) asked the map worker for its pine-straw / fescue tile, spun 40 ms waiting (TILE_NOSPIN: no answer can come in), then drew it here anyway, while the worker drew one nobody used. Now it's drawn here at once and the worker isn't asked: the same tile, the same state after (S.st 2). false = as v897 */\nconst TILE_NOSPIN = true;")
f.write_text(s)

# --- ?prof: the device store's counts and the boot map's way
f = R / 'js/gm-prof.js'; s = f.read_text()
rep("maps painted there ${M.done}${M.direct != null ? ' (straight to the GPU ' + M.direct + ')' : ''} · fell back ${M.fell}${M.why ? ' (last: ' + M.why + ')' : ''}`",
    "maps painted there ${M.done}${M.direct != null ? ' (straight to the GPU ' + M.direct + ')' : ''} · fell back ${M.fell}${M.why ? ' (last: ' + M.why + ')' : ''}${M.hit ? ' · from the device ' + M.hit + (M.phit ? ' (' + M.phit + ' with the cup painted on)' : '') : ''}${M.sync ? ' · the boot\\'s own map: ' + M.sync : ''}` /* (MAP_CACHE / MAPC_PRE / MAPC_SYNC) */")
f.write_text(s)

# --- gm-loop: the early read is let go once the boot's first hole is built
f = R / 'js/gm-loop.js'; s = f.read_text()
old = "  function boot() { try { if (!ROUGH_WORKER) return boot0(); BUILD_SYNC = true; try { return boot0(); } finally { BUILD_SYNC = false; } } finally {"
assert s.count(old) == 1
s = s.replace(old, "  function boot() { try { if (!ROUGH_WORKER) return boot0(); BUILD_SYNC = true; try { return boot0(); } finally { BUILD_SYNC = false; } } finally { try { window.__mapcPF = null; } catch (e) {} /* MAPC_SYNC: the early read let go */")
f.write_text(s)

# --- index.html: the early read (as soon as the page knows which course it opens on)
f = R / 'index.html'; s = f.read_text()
old = "  window.__augBoot = true; /* BOOT_ALL: every course's data in the boot */ })();"
assert s.count(old) == 1
s = s.replace(old, old + "\n" + r"""(function () { /* MAPC_SYNC (v898): the device's kept map for the first hole of the course this page opens on, read now (localStorage has its last key), so it's in memory when the boot builds that hole; the boot checks the key against its own painting's */
  try { var h = location.hash, c = !h ? window.__openPick : h === '#hole-1' ? 'hunt' : (/^#(augusta|osler|riviera|pinevalley)$/.exec(h) || [])[1]; if (!c || !window.indexedDB) return; var E = JSON.parse(localStorage.getItem('tp_mapc_s') || 'null'), e = E && E[c]; if (!e || typeof e.k !== 'string') return;
    var P = window.__mapcPF = { c: c, h: e.h, k: e.k, v: null, t0: performance.now(), t1: 0 }, rq = indexedDB.open('tp-mapc', 1);
    rq.onupgradeneeded = function () { var db = rq.result; if (!db.objectStoreNames.contains('m')) db.createObjectStore('m'); if (!db.objectStoreNames.contains('i')) db.createObjectStore('i'); };
    rq.onsuccess = function () { var db = rq.result; try { var g = db.transaction(['m'], 'readonly').objectStore('m').get(e.k); g.onsuccess = function () { if (window.__mapcPF === P) { P.v = g.result || null; P.t1 = performance.now(); } db.close(); }; g.onerror = function () { P.t1 = performance.now(); db.close(); }; } catch (x) { db.close(); } }; } catch (x) {} })();""")
assert "BUILD = 'v897'" in s
s = s.replace("BUILD = 'v897'", "BUILD = 'v898'")
f.write_text(s)
print('map cache v2 in')
