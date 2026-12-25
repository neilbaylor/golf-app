#!/usr/bin/env python3
"""?cardkeep test switch (OFF by default: without it nothing changes): Clover Links' painted backdrop cards kept on the device between visits.
Neil's Mali tablet, v2.71 (24 Dec 23:36): the next hole 'NOT built' on Clover Links 12, 13, 14; the biggest build step was buildOuterG (1184 ms, 784 slices), which on Clover paints the
farmland card (cdNorthG, 3072x256, one a hole on 10-14) and the mountain card (cdMourneG, ~2300x320, its own on most holes) on the page's thread.
CARD_KEEP: after a card is painted its pixels are read back (in bands, a band a build step) and written to IndexedDB ('tp-card') in an idle moment; a later visit asks for the hole's
cards when its build starts (async) and, if they are back when buildOuterG gets to the card and their fingerprint is the same, puts the pixels on the same kind of canvas (in bands)
instead of painting. Only in background builds (the next holes of a round, the other courses' opening holes): the page's own hole is built straight through and painted as today. Not back in time, no store, a read error, another fingerprint: painted as today. The texture is the same CanvasTexture of the same ordinary-memory canvas, so what
goes to the graphics chip, and when, is as today. Fingerprint: the painters' own source, the browser, the card's size and every number the painter reads.
Bounded: CARD_KEEP.mb MB, the least recently used cards dropped. ?prof gets a 'backdrop cards kept' line.
Confirms (tablet, ?prof&cardkeep, second visit): 'backdrop cards kept (CARD_KEEP, ?cardkeep): N reused ...' with N > 0, buildOuterG's total ms well down, and 'hole swaps' built for Clover 12-14.
Kills: 'chip stalls' / long frame gaps that the same round without the switch doesn't have, or N stays 0 ('not back in time')."""
import os
R = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))


def edit(rel, a, b, n=1):
    p = os.path.join(R, rel); s = open(p, encoding='utf-8').read()
    if b in s: return
    assert s.count(a) == n, (rel, a[:60], s.count(a)); s = s.replace(a, b); open(p, 'w', encoding='utf-8').write(s)


# the switch
edit('src/js/gm-flags.js', "const CARD_CPU = true;",
     "const CARD_KEEP = /[?&]cardkeep\\b/.test(location.search) ? { mb: 80, px: 131072, wait: 400 } : null; /* CARD_KEEP (?cardkeep, v2.73, a test switch, OFF without it; Neil's Mali tablet, v2.71: buildOuterG 1184 ms, Clover Links 12-14 'NOT built'): Clover's painted backdrop cards kept on the device (IndexedDB 'tp-card') and put back on a later visit instead of painted: the same pixels on the same kind of canvas. mb: the most kept, the least recently used dropped; px: pixels read or put back a build step; wait: ms after a card is painted before it is written, in an idle moment. null = painted on every visit, as v2.72 */\nconst CARD_CPU = true;")

# the store
JS = r"""const CARDK = { db: null, bad: false, full: false, open: 0, q: [], got: new Map(), src: '', w: [], wt: 0, why: '', st: { ask: 0, hit: 0, hitMs: 0, was: 0, paint: 0, paintMs: 0, takeMs: 0, late: 0, miss: 0, old: 0, off: 0, bad: 0, put: 0, putB: 0, cut: 0, read: [], lateK: [] } }; /* CARD_KEEP: got, the cards asked for (key: course|hole|kind; st 0 asked, 1 here, 2 none kept, -1 failed); w, cards waiting to be written; st, for ?prof (hit: put back, was: the ms their painting took on this device; paint: painted; late: asked for but not back in time; old: kept with another fingerprint; cut: dropped to stay under mb) */
function cardKeepDb(then) { /* the store, opened once; then(null) where there is none (a private window, no IndexedDB) */
  const K = CARDK; if (K.db || K.bad) return then(K.db); K.q.push(then); if (K.open) return; K.open = 1; const end = (db, why) => { K.db = db; if (!db) { K.bad = true; K.why = why || 'no store'; } const q = K.q; K.q = []; for (const f of q) try { f(db); } catch (e) {} };
  try { const rq = indexedDB.open('tp-card', 1); rq.onupgradeneeded = () => { const db = rq.result; for (const s of ['p', 'd', 'i']) if (!db.objectStoreNames.contains(s)) db.createObjectStore(s); }; /* p: a hole's card -> its picture's key; d: the pictures; i: each picture's bytes and when it was last used */
    rq.onsuccess = () => { const db = rq.result; db.onversionchange = () => { try { db.close(); } catch (e) {} K.db = null; K.bad = true; K.why = 'the store was changed by another tab'; }; end(db); }; rq.onerror = rq.onblocked = () => end(null, 'the store did not open' + (rq.error ? ' (' + rq.error.name + ')' : '')); } catch (e) { end(null, 'no store (' + (e && e.name) + ')'); } }
function cardKeepAsk(cid, n) { /* a hole's build has started: its kept cards asked for (async; nothing waits for them) */
  const K = CARDK; if (!CARD_KEEP || K.bad || typeof indexedDB === 'undefined') return; const pre = cid + '|' + n + '|'; for (const k of [...K.got.keys()]) if (k.indexOf(pre) !== 0) K.got.delete(k); /* (another hole's, never taken: let go) */
  for (const kind of ['mtn', 'north']) { const key = pre + kind, e = { st: 0, rec: null, t0: performance.now() }; K.got.set(key, e); K.st.ask++;
    cardKeepDb(db => { if (!db) { e.st = -1; return; } try { const tx = db.transaction(['p', 'd'], 'readonly'), g = tx.objectStore('p').get(key); tx.onabort = tx.onerror = () => { if (e.st === 0) e.st = -1; };
      g.onsuccess = () => { const p = g.result; if (!p || K.got.get(key) !== e || (p.mk && MEM_SHARE && MEMS.get(p.mk))) { e.st = 2; return; } /* (a shared picture already in memory: not read) */ const h = tx.objectStore('d').get(p.s); h.onsuccess = () => { const r = h.result; if (r && r.b && K.got.get(key) === e) { e.rec = r; e.dk = p.s; e.st = 1; if (K.st.read.length < 40) K.st.read.push(Math.round(performance.now() - e.t0)); } else e.st = 2; }; }; } catch (x) { e.st = -1; } }); } }
function cardKeepFor() { try { if (CD_ON && AUGD && AUGD.course === 'countydown' && HOLE && AUGD.LAB && (AUGD.LAB.mourne || AUGD.LAB.north)) cardKeepAsk(AUGD.course, HOLE.n); } catch (e) {} } /* the hole whose build is starting, if it has cards */
function cardKeepSig(kk, W, H) { /* a card's fingerprint: everything its pixels depend on (the painters' source as served, the browser, the size, the painter's numbers) */
  const K = CARDK; if (!K.src) K.src = hkHash([cdCardG, cdNorthG, cdMourneG, cdBldPaint, cardKeepG].map(f => f.toString()).join('|')); return 'ck1|' + kk.k + '|' + W + 'x' + H + '|' + K.src + '|' + navigator.userAgent + '|' + JSON.stringify(kk.d); }
function cardKeepIdle(f) { try { if (typeof requestIdleCallback === 'function') return requestIdleCallback(f, { timeout: 4000 }); } catch (e) {} return setTimeout(f, 60); }
function cardKeepPut(key, sig, kk, W, H, buf, ms) { /* a painted card, written in an idle moment, one at a time; then the oldest dropped while over CARD_KEEP.mb */
  const K = CARDK; if (K.bad || K.full) return; K.w.push({ key, sig, mk: kk.mk || '', W, H, buf, ms }); if (K.wt) return;
  const next = () => { K.wt = 0; const w = K.w.shift(); if (!w || K.bad || K.full) { K.w.length = 0; return; } const dk = hkHash(w.sig) + '.' + w.sig.length, more = () => { if (K.w.length) K.wt = setTimeout(() => cardKeepIdle(next), 200); };
    cardKeepDb(db => { if (!db) return; try { const tx = db.transaction(['p', 'd', 'i'], 'readwrite'), now = Date.now(); tx.objectStore('d').put({ s: w.sig, w: w.W, h: w.H, b: w.buf, ms: w.ms, t: now }, dk); tx.objectStore('i').put({ n: w.buf.byteLength, t: now }, dk); tx.objectStore('p').put({ s: dk, mk: w.mk, t: now }, w.key);
      tx.oncomplete = () => { K.st.put++; K.st.putB += w.buf.byteLength; cardKeepTrim(db, dk); more(); }; tx.onabort = tx.onerror = () => { K.st.bad++; const er = tx.error && tx.error.name; K.why = 'a card was not written' + (er ? ' (' + er + ')' : ''); if (er === 'QuotaExceededError') K.full = true; more(); }; } catch (x) { K.st.bad++; K.why = 'a card was not written (' + (x && x.name) + ')'; more(); } }); };
  K.wt = setTimeout(() => cardKeepIdle(next), CARD_KEEP.wait); }
function cardKeepTrim(db, keep) { try { const tx = db.transaction(['d', 'i'], 'readwrite'), I = tx.objectStore('i'), a = I.getAll(), b = I.getAllKeys(); b.onsuccess = () => { const L = b.result.map((k, i) => ({ k, n: a.result[i] && a.result[i].n || 0, t: a.result[i] && a.result[i].t || 0 })).sort((x, y) => x.t - y.t); let sum = L.reduce((s, r) => s + r.n, 0); for (const r of L) { if (sum <= CARD_KEEP.mb * 1048576) break; if (r.k === keep) continue; tx.objectStore('d').delete(r.k); I.delete(r.k); sum -= r.n; CARDK.st.cut++; } }; } catch (e) {} } /* (a hole's pointer to a dropped picture finds nothing: painted) */
function cardKeepUsed(dk, n) { cardKeepIdle(() => cardKeepDb(db => { if (!db) return; try { db.transaction(['i'], 'readwrite').objectStore('i').put({ n, t: Date.now() }, dk); } catch (e) {} })); }
function* cardKeepG(W, H, pcG, ck, kk) { /* CARD_KEEP: a card's canvas: its kept pixels put back, or painted as ever and then kept */
  const K = CARDK, S = K.st, now = () => performance.now(), sl = !!(ck && CD_BACK_SLICE), B = Math.max(16, Math.floor(CARD_KEEP.px / W)), key = AUGD.course + '|' + AUGD.HOLE.n + '|' + kk.k, e = K.got.get(key); K.got.delete(key);
  if (!ck || !CARD_CPU || K.bad) { S.off++; return yield* pcG(); } /* (only a background build's cards: the page's own hole is built straight through, with no time for the store's answer, and so is painted as ever; only the ordinary-memory canvas, as another kind may paint other pixels) */
  const sig = cardKeepSig(kk, W, H), r = e && e.st === 1 ? e.rec : null; let t = now(), ms = 0; if (!e || e.st === 0) { S.late++; if (S.lateK.length < 12) S.lateK.push(key.replace('countydown|', '') + (e ? ' ' + Math.round(now() - e.t0) + ' ms after asking' : ' never asked')); } else if (e.st === 2) S.miss++; else if (e.st < 0) S.bad++;
  if (r && !(r.s === sig && r.w === W && r.h === H && r.b.byteLength === W * H * 4)) S.old++;
  else if (r) { let c = null; try { c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d', { willReadFrequently: true }), im = new ImageData(new Uint8ClampedArray(r.b), W, H);
      for (let y = 0; y < H; y += B) { x.putImageData(im, 0, 0, 0, y, W, Math.min(B, H - y)); if (sl) { flushCv(c); ms += now() - t; yield; t = now(); } } /* a band of rows a build step */
      S.hit++; S.hitMs += ms + now() - t; S.was += r.ms || 0; cardKeepUsed(e.dk, r.b.byteLength); return c; } catch (x) { S.bad++; K.why = 'a kept card could not be put back (' + (x && x.name) + ')'; if (c) c.width = c.height = 0; t = now(); ms = 0; } }
  const it = pcG(); let q; for (;;) { t = now(); q = it.next(); ms += now() - t; if (q.done) break; yield q.value; } const c = q.value; S.paint++; S.paintMs += ms;
  if (!K.full && c && c.width === W && c.height === H) { let buf = null, tk = 0; try { const x = c.getContext('2d'); buf = new Uint8ClampedArray(W * H * 4);
      for (let y = 0; y < H; y += B) { t = now(); const h = Math.min(B, H - y); buf.set(x.getImageData(0, y, W, h).data, y * W * 4); tk += now() - t; if (sl && y + B < H) yield; } } catch (x) { buf = null; S.bad++; K.why = 'a painted card could not be read (' + (x && x.name) + ')'; }
    S.takeMs += tk; if (buf) cardKeepPut(key, sig, kk, W, H, buf.buffer, ms); }
  return c; }
function cardKeepWhy() { /* ?prof's line */
  const K = CARDK, S = K.st, r = v => Math.round(v), rd = S.read.slice().sort((a, b) => a - b);
  return `\nbackdrop cards kept (CARD_KEEP, ?cardkeep): ${S.hit} reused in ${r(S.hitMs)} ms (painting them took ${r(S.was)} ms: ${r(S.was - S.hitMs)} ms saved), ${S.paint} painted in ${r(S.paintMs)} ms + ${r(S.takeMs)} ms to read them back for keeping · asked for ${S.ask}${rd.length ? `, read in ${rd[0]}-${rd[rd.length - 1]} ms` : ''} · not reused: ${S.miss} none kept, ${S.late} not back in time${S.lateK.length ? ' (' + S.lateK.join('; ') + ')' : ''}, ${S.old} another fingerprint, ${S.off} painted without asking (the page's own hole, built straight through; or the store is off), ${S.bad} errors · written ${S.put} (${(S.putB / 1048576).toFixed(1)} MB), dropped for room ${S.cut}${K.bad ? ' · STORE OFF: ' + K.why : K.full ? ' · STORE FULL: ' + K.why : K.why ? ' · ' + K.why : ''}`; }
"""
edit('src/js/gm-scenery.js', "function* cdCardG(W, H, pcG, ck) {", JS + "function* cdCardG(W, H, pcG, ck, kk) {")
edit('src/js/gm-scenery.js', "return MAPW.twOn(new THREE.CanvasTexture(c), j); } return new THREE.CanvasTexture(yield* pcG()); }",
     "return MAPW.twOn(new THREE.CanvasTexture(c), j); } if (CARD_KEEP && kk) return new THREE.CanvasTexture(yield* cardKeepG(W, H, pcG, ck, kk)); /* CARD_KEEP */ return new THREE.CanvasTexture(yield* pcG()); }")
# the two cards say what their pixels depend on
edit('src/js/gm-scenery.js', "const tex = yield* cdCardG(W, H, pcG, ck); tex.anisotropy = 4; memFree(tex, pc, true);",
     "const tex = yield* cdCardG(W, H, pcG, ck, CARD_KEEP ? { k: 'north', d: [d.HOLE.n, Q, brg, d.hFar ?? null, R, eT, eye] } : null); /* CARD_KEEP */ tex.anisotropy = 4; memFree(tex, pc, true);")
edit('src/js/gm-scenery.js', "const tex = MS ? MS.t : yield* cdCardG(ZW ? ZW.CW : W, H, pcG, ck);",
     "const tex = MS ? MS.t : yield* cdCardG(ZW ? ZW.CW : W, H, pcG, ck, CARD_KEEP ? { k: 'mtn', mk: MK, d: [M, DEM, CV, CD_BLD9, CD_BLD9_K, CV && CD_BLD9 ? CD_BLD9S[CD_BLD9] || CD_BLD9S.A : 0, CD_MTN_H, CD_LOOK2, W, ZW ? ZW.segs : 0] } : null); /* CARD_KEEP */")
# asked for when the hole's build starts
edit('src/js/gm-loop.js', "AUGD = BDH_CHUNK ? yield* holeAUGDg(CID, HOLE.n) : holeAUGD(CID, HOLE.n); yield;",
     "AUGD = BDH_CHUNK ? yield* holeAUGDg(CID, HOLE.n) : holeAUGD(CID, HOLE.n); if (CARD_KEEP) cardKeepFor(); /* CARD_KEEP */ yield;")
# ?prof
edit('src/js/gm-prof.js', "try { if (HOLE_KEEP) L.push(keepWhy()); } catch (e) {} /* KEEP_WHY */",
     "try { if (HOLE_KEEP) L.push(keepWhy()); } catch (e) {} /* KEEP_WHY */ try { if (CARD_KEEP) L.push(cardKeepWhy()); } catch (e) {} /* CARD_KEEP */")
print('CARD_KEEP applied')
