#!/usr/bin/env python3
"""READ_KEEP (ON; ?noreadkeep = as v2.75): the putt-read grid (READ.make) of EVERY hole kept on the device and reused on later visits.
Neil's tablets (25 Dec): the next hole 'NOT built' at the swap on Clover 11-14, Peach 13-14, Osler 10-11; READ.make is 700-1000 ms of their 'hole-build steps'.
HOLE_KEEP keeps the grid only for a course's opening hole. READ_KEEP keeps it for every hole of every course in its own small store (IndexedDB 'tp-read', one record a
hole, key course|hole: at most 99 records, about 0.4 MB each), with the same record shape ({ a: [gH, gU, gV, gIn], s: [the band's lines, the green's lines] }) and through the
same code path in READ.make (each record carries a check sum of its bytes, checked when it is read): the kept arrays are copied in after two of its rows have been worked out again and compared (as HOLE_KEEP does), else it is worked out as ever.
What the grid depends on: the hole's data and ground (groundHeight / gradUV, the green's and fringe's outlines, lieAt's sand / deep / fescue) and READ.make's own code. NOT the
pin (tools check: every hole made with two sets of pins gives the same bytes). So the fingerprint is: the build label + every script's content hash (hkSig, as HOLE_KEEP signs
without a release fingerprint) + the later-holes data files' names (their hashes: those holes' data is not in a script) + the browser (its Math functions). A release that
changes anything works every grid out again (never wrong, only slower). If tools/hk_sig.js ever writes an 'r' fingerprint for a hole, hkSigOf uses it instead.
The read is asked for when the hole's build starts (async) and READ.make never waits: not back, none kept, another fingerprint, an unreadable record or no store = worked out.
Writes: one at a time in an idle moment. ?prof: 'putt-read grids kept (READ_KEEP)'.
Numbers only: nothing goes to the graphics chip differently (the same Float32 line positions into the same LineSegments)."""
import os
R = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))


def edit(rel, a, b, n=1):
    p = os.path.join(R, rel); s = open(p, encoding='utf-8').read()
    if b in s: return
    assert s.count(a) == n, (rel, a[:60], s.count(a)); s = s.replace(a, b); open(p, 'w', encoding='utf-8').write(s)


# the switch, the store
JS = r"""const READ_KEEP = /[?&]noreadkeep\b/.test(location.search) ? null : { wait: 2500, max: 3e6 }; /* READ_KEEP (v2.76, Neil's tablets 25 Dec: the next hole 'NOT built' at the swap; READ.make 700-1000 ms of their hole-build steps): the putt-read grid of every hole (HOLE_KEEP: only a course's opening hole) kept on the device (IndexedDB 'tp-read', one record a hole) and copied in on a later visit after two of its rows are checked against a fresh working-out, exactly as HOLE_KEEP's. The grid doesn't depend on the pin. Signed by the build, the later-holes data files and the browser. Asked for when the hole's build starts; READ.make never waits for it. wait: ms before a grid made is written (in an idle moment, one at a time); max: bytes, the biggest record kept. ?noreadkeep (null) = worked out every time, as v2.75 */
const RDK = { db: null, bad: false, full: false, open: 0, q: [], got: new Map(), w: [], wt: 0, cur: null, ua: '', why: '', log: [], st: { ask: 0, hit: 0, hitMs: 0, was: 0, made: 0, madeMs: 0, hk: 0, off: 0, late: 0, none: 0, old: 0, bad: 0, put: 0, by: 0, err: 0 } }; /* READ_KEEP: got, the holes asked for (key course|hole -> { s: 'wait' | 'ok' | 'none' | 'old' | 'bad', rec }); w, grids waiting to be written; cur, the READ.make that is running; st, for ?prof (hit: copied in, was: the ms working those out took on this device, made: worked out, hk: the opening hole's from HOLE_KEEP, off: kept but its rows didn't match) */
function rdkSig(cid, n) { const s = hkSigOf(cid, n, 'r'); return (s === hkSig() ? s + '|' + Object.values(window.__later || {}).join() : s) + '|' + (RDK.ua || (RDK.ua = hkHash(navigator.userAgent))); } /* (the later holes' data is in files of their own, named by their content) */
function rdkOk(r) { return !!r && Array.isArray(r.a) && r.a.length === 4 && r.a[0] instanceof Float32Array && r.a[1] instanceof Float32Array && r.a[2] instanceof Float32Array && r.a[3] instanceof Uint8Array && Array.isArray(r.s) && r.s.length === 2 && r.s.every(x => x instanceof Float32Array && x.length % 6 === 0); }
function rdkSum(r) { let h = 0x811c9dc5 | 0; for (const x of r.a.concat(r.s)) { const u = x instanceof Uint8Array ? x : new Uint32Array(x.buffer, x.byteOffset, x.length); for (let i = 0; i < u.length; i++) h = Math.imul(h ^ u[i], 16777619); h = Math.imul(h ^ u.length, 16777619); } return h >>> 0; } /* a record's check sum (about 105 thousand numbers: under a ms), made as it is written and checked as it is read, both outside the builds */
function rdkDb(then) { /* the store, opened once; then(null) where there is none */
  const K = RDK; if (K.db || K.bad) { then(K.db); return; } K.q.push(then); if (K.open) return; K.open = 1; const end = (db, why) => { K.db = db; if (!db) { K.bad = true; K.why = why || 'no store'; } const q = K.q; K.q = []; for (const f of q) try { f(db); } catch (e) {} };
  try { const rq = indexedDB.open('tp-read', 1); rq.onupgradeneeded = () => { if (!rq.result.objectStoreNames.contains('r')) rq.result.createObjectStore('r'); }; rq.onsuccess = () => { const db = rq.result; db.onversionchange = () => { try { db.close(); } catch (e) {} K.db = null; K.bad = true; K.why = 'store closed'; }; end(db); }; rq.onerror = () => end(null, 'store error'); rq.onblocked = () => end(null, 'store blocked'); } catch (e) { end(null, 'no store'); } }
function rdkAsk(cid, n) { /* the hole whose build is starting: its kept grid asked for (async); READ.make takes it only if it is back */
  const K = RDK; try { if (!READ_KEEP || K.bad || typeof indexedDB === 'undefined' || !cid || cid === 'tut' || cid === 'lab') return; const key = cid + '|' + n; const was = K.got.get(key); if (!was) for (const k of [...K.got.keys()]) { if (K.got.size < 8) break; K.got.delete(k); } /* (the six opening holes build side by side: a few at once; ones never taken go, oldest first) */ if (was && was.s !== 'none') return;
    const w = K.w.find(x => x.key === key), sig = rdkSig(cid, n); if (w && w.rec.sig === sig) { K.got.set(key, { s: 'ok', rec: w.rec }); return; } /* made this visit, not written yet */ const e = { s: 'wait', rec: null }; K.got.set(key, e); K.st.ask++;
    rdkDb(db => { if (!db) { e.s = 'none'; return; } try { const g = db.transaction(['r'], 'readonly').objectStore('r').get(key); g.onsuccess = () => { const r = g.result; if (!r) e.s = 'none'; else if (r.sig !== sig) e.s = 'old'; else if (!rdkOk(r) || r.sum !== rdkSum(r)) e.s = 'bad'; else { e.rec = r; e.s = 'ok'; } }; g.onerror = () => { e.s = 'bad'; }; } catch (x) { e.s = 'bad'; } }); } catch (x) {} }
function rdkTake(cid, n) { /* READ.make: the kept grid if it is here now, else null (and why not, for ?prof) */
  const K = RDK, key = cid + '|' + n, e = K.got.get(key); if (!e) return null; K.got.delete(key); if (e.s !== 'ok') { K.st[e.s === 'wait' ? 'late' : e.s]++; if (K.cur) K.cur.why = e.s === 'wait' ? 'late' : e.s; return null; } if (K.cur) K.cur.took = e.rec; return e.rec; }
function* rdkRun(g) { /* READ.make's steps passed through one for one, with their own time added up; then the count, and a grid worked out is queued for the store */
  const K = RDK, S = K.st, cid = CID, n = HOLE_N, me = { took: null, last: null, why: '' }; let ms = 0, r; for (;;) { K.cur = me; const t = performance.now(); try { r = g.next(); } finally { K.cur = null; } ms += performance.now() - t; if (r.done) break; yield r.value; }
  try { if (cid && cid !== 'tut' && cid !== 'lab') { const m1 = Math.round(ms * 10) / 10; let how; if (me.took && !me.last) { how = 'reused'; S.hit++; S.hitMs += ms; S.was += me.took.ms || 0; } else if (!me.last) { how = 'opening'; S.hk++; } else { how = me.took ? 'no match' : me.why || 'new'; if (me.took) S.off++; S.made++; S.madeMs += ms; rdkPut(cid, n, me.last, m1); }
      if (K.log.length < 120) K.log.push(cid + ' ' + n + ' ' + how + ' ' + m1 + (how === 'reused' ? ' (was ' + (me.took.ms || '?') + ')' : '')); } } catch (e) {} return r.value; }
function rdkPut(cid, n, rec, ms) { /* a grid just worked out (hkPut's own copy of it), written in an idle moment, one at a time */
  const K = RDK; if (K.bad || K.full || typeof indexedDB === 'undefined' || !rdkOk(rec)) return; const by = rec.a.reduce((s, x) => s + x.byteLength, 0) + rec.s.reduce((s, x) => s + x.byteLength, 0); if (by > READ_KEEP.max) return;
  const key = cid + '|' + n; K.w = K.w.filter(x => x.key !== key); K.w.push({ key, by, rec: { sig: rdkSig(cid, n), a: rec.a, s: rec.s, ms, t: Date.now() } }); if (!K.wt) K.wt = setTimeout(rdkIdle, READ_KEEP.wait); }
function rdkIdle() { const K = RDK, go = () => { K.wt = 0; const w = K.w[0]; if (!w) return; const next = () => { const i = K.w.indexOf(w); if (i >= 0) K.w.splice(i, 1); if (K.w.length && !K.wt) K.wt = setTimeout(rdkIdle, 400); }, no = why => { K.wt = 0; K.st.err++; K.full = true; K.why = why; K.w = []; }; K.wt = -1; /* (-1: one is being written) */
    rdkDb(db => { if (!db) { K.wt = 0; K.w = []; return; } try { w.rec.sum = rdkSum(w.rec); const tx = db.transaction(['r'], 'readwrite'); tx.objectStore('r').put(w.rec, w.key); tx.oncomplete = () => { K.wt = 0; K.st.put++; K.st.by += w.by; next(); }; tx.onabort = tx.onerror = () => no('write refused (storage full?)'); } catch (x) { no('write failed'); } }); };
  if (window.requestIdleCallback) requestIdleCallback(go, { timeout: 4000 }); else setTimeout(go, 0); }
function rdkWhy() { const S = RDK.st, r = Math.round; /* READ_KEEP for ?prof */
  return `\nputt-read grids kept (READ_KEEP; ?noreadkeep = off): ${S.hit} reused in ${r(S.hitMs)} ms (working them out took ${r(S.was)} ms here: ${r(S.was - S.hitMs)} ms saved), ${S.made} worked out in ${r(S.madeMs)} ms, ${S.off} didn't match, ${S.hk} opening holes' from the hole numbers · not reused: ${S.none} not on the device, ${S.old} from another release or browser, ${S.late} not back in time, ${S.bad} unreadable · written now: ${S.put} (${r(S.by / 1024)} KB)${RDK.w.length ? ', ' + RDK.w.length + ' waiting' : ''}${RDK.why ? ' · store: ' + RDK.why : ''}${RDK.log.length ? '\n  each (ms of script): ' + RDK.log.join(' · ') : ''}`; }
"""
edit('src/js/gm-flags.js', "const MAP_READY_ALL = false;", JS + "const MAP_READY_ALL = false;")

# hkPut: the grid just worked out, noted for the READ.make that is running
edit('src/js/gm-flags.js', "if (window.__hkP) window.__hkP(cid, n, k, v); /* (tools/hk_sig.js) */",
     "if (window.__hkP) window.__hkP(cid, n, k, v); /* (tools/hk_sig.js) */ if (READ_KEEP && made && k === 'rd' && RDK.cur) RDK.cur.last = v; /* READ_KEEP */")

# READ.make: the opening hole's from HOLE_KEEP, else this hole's own kept grid (the check and the copy that follow are HOLE_KEEP's)
edit('src/js/gm-shot.js', "const hkR = hkGet(CID, HOLE_N, 'rd')", "const hkR = hkGet(CID, HOLE_N, 'rd') || (READ_KEEP ? rdkTake(CID, HOLE_N) : null) /* READ_KEEP */")
edit('src/js/gm-shot.js', "return { update, make, use };", "return { update, make: READ_KEEP ? function* () { return yield* rdkRun(make()); } : make /* READ_KEEP */, use };")

# asked for as the hole's build starts
edit('src/js/gm-loop.js', "HOLE = HOLES[HD.i - 1];", "HOLE = HOLES[HD.i - 1]; if (READ_KEEP) rdkAsk(CID, HOLE_N); /* READ_KEEP */")

# ?prof
edit('src/js/gm-prof.js', "try { if (HOLE_KEEP) L.push('', `kept hole numbers:", "try { if (READ_KEEP) L.push(rdkWhy()); } catch (e) {} /* READ_KEEP */ try { if (HOLE_KEEP) L.push('', `kept hole numbers:")
print('v2_76_readkeep: ok')
