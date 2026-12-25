#!/usr/bin/env python3
"""TUFT_KEEP (ON; ?notuftkeep = worked out on every visit, as v2.75; ?tuftcheck = work out anyway and compare with what is kept): the scenery's worked-out tuft placements kept on the device.
Neil's tablets: the next hole 'NOT built' at the swap; buildSceneryG 700-1160 ms a session in their ?prof tables. On this machine the dear number-crunching in it is the seeded
sampling of where the tufts stand (thousands of random spots, each asked its lie): the fescue tufts (FESCUE_FX.buildG: Clover Links, OslerBrook, Palisade, Coniferous), the pine straw
needles (every course with straw beds), the rough's tufts (kept only where the pins never move: Peach National, since their count follows the pin's distance) and Coniferous's marram.
Kept: only the spots (u, v as the 64-bit numbers they were, in order) and how many random numbers the sampling drew; a later visit puts the spots back, winds the same seeded
generator on by that many draws and carries on exactly as today (heights, sizes, turns, colours and the instanced meshes are made as ever from them). So the arrays that go to the
graphics chip are the same numbers, made by the same code, sent at the same step: no GPU path changes.
Store: IndexedDB 'tp-tuft' (d: a record a hole; i: its bytes and when last used), asked for when a hole's build starts (async; nothing waits: not back in time = worked out as
today), written in an idle moment, the least recently used holes dropped over TUFT_KEEP.mb MB. No store / an error / another fingerprint = worked out as today.
Fingerprint (a kind's): this release (every script's content hash + the late data files' names), the link's switches (location.search, but for ?tuftcheck), the browser, the hole's own shapes that
the sampling reads (hole line, the beds' outlines, the numbers above) and 48 seeded probes of the lie and the ground's height across the hole's map.
?prof: 'tuft placements kept (TUFT_KEEP ...)' line."""
import os
R = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))


def edit(rel, a, b, n=1):
    p = os.path.join(R, rel); s = open(p, encoding='utf-8').read()
    if b in s: return
    assert s.count(a) == n, (rel, a[:60], s.count(a)); s = s.replace(a, b); open(p, 'w', encoding='utf-8').write(s)


# the switch (its own new statement, before FESC_WARM's)
edit('src/js/gm-flags.js', "const FESC_WARM = true;",
     "const TUFT_KEEP = /[?&]notuftkeep\\b/.test(location.search) ? null : { mb: 12, wait: 1500, check: /[?&]tuftcheck\\b/.test(location.search) }; /* TUFT_KEEP (v2.76; Neil's tablets: the next hole 'NOT built', buildSceneryG 700-1160 ms a session): where the scenery's tufts stand (the fescue, the pine straw needles, Peach's rough tufts, Coniferous's marram: seeded sampling, thousands of lie look-ups a hole) kept on the device (IndexedDB 'tp-tuft') and put back on a later visit; everything after the spots is made as ever, so the same numbers go to the graphics chip. mb: the most kept, the least recently used holes dropped; wait: ms after a hole's spots are worked out before they are written, in an idle moment; check (?tuftcheck): worked out anyway and compared with what is kept (the ?prof line counts same / different). null (?notuftkeep) = worked out on every visit, as v2.75 */\n"
     "const FESC_WARM = true;")

# the store and its helpers (top level, before the fescue tile)
JS = r"""const TUFTK = { db: null, bad: false, full: false, open: 0, q: [], got: new Map(), w: new Map(), touch: new Set(), wt: 0, rel: '', pk: '', p: '', why: '', sum: -1, cnt: 0, st: { ask: 0, hit: 0, hitMs: 0, was: 0, hitB: 0, made: 0, madeMs: 0, late: 0, miss: 0, old: 0, off: 0, bad: 0, put: 0, putB: 0, cut: 0, same: 0, diff: 0, diffK: [], read: [], lateK: [], kinds: {} } }; /* TUFT_KEEP: got, the holes asked for (key: course|hole; st 0 asked, 1 here, 2 none kept, -1 failed); w, worked-out spots waiting to be written; touch, reused holes whose 'last used' is to be written; st, for ?prof (hit: put back, was: the ms working them out took on this device; made: worked out; late: asked for but not back in time; old: kept with another fingerprint; cut: holes dropped to stay under mb) */
function tuftKeepDb(then) { /* the store, opened once; then(null) where there is none (a private window, no IndexedDB) */
  const K = TUFTK; if (K.db || K.bad) return then(K.db); K.q.push(then); if (K.open) return; K.open = 1; const end = (db, why) => { K.db = db; if (!db) { K.bad = true; K.why = why || 'no store'; } const q = K.q; K.q = []; for (const f of q) try { f(db); } catch (e) {} };
  try { const rq = indexedDB.open('tp-tuft', 1); rq.onupgradeneeded = () => { const db = rq.result; for (const s of ['d', 'i']) if (!db.objectStoreNames.contains(s)) db.createObjectStore(s); }; /* d: a hole's kept spots; i: its bytes and when it was last used */
    rq.onsuccess = () => { const db = rq.result; db.onversionchange = () => { try { db.close(); } catch (e) {} K.db = null; K.bad = true; K.why = 'the store was changed by another tab'; }; end(db); }; rq.onerror = rq.onblocked = () => end(null, 'the store did not open' + (rq.error ? ' (' + rq.error.name + ')' : '')); } catch (e) { end(null, 'no store (' + (e && e.name) + ')'); } }
function tuftKeepAsk() { /* a hole's build has started: its kept spots asked for (async; nothing waits for them) */
  const K = TUFTK; try { if (!TUFT_KEEP || K.bad || !AUGD || !HOLE || typeof indexedDB === 'undefined') return; const key = CID + '|' + HOLE.n, e = { st: 0, rec: null, t0: performance.now() }; K.got.delete(key); K.got.set(key, e); while (K.got.size > 4) K.got.delete(K.got.keys().next().value); /* (the last few holes asked for: the builds in hand) */ K.st.ask++;
    tuftKeepDb(db => { if (!db) { e.st = -1; return; } try { const g = db.transaction(['d'], 'readonly').objectStore('d').get(key); g.onerror = () => { e.st = -1; };
      g.onsuccess = () => { const r = g.result, w = K.w.get(key), v = Object.assign({}, r && r.v, w); /* (w: worked out a moment ago, not written yet) */ if ((r && r.v) || w) { e.rec = { v }; e.st = 1; } else e.st = 2; if (K.st.read.length < 60) K.st.read.push(Math.round(performance.now() - e.t0)); }; } catch (x) { e.st = -1; } }); } catch (x) {} }
function tuftProbe() { /* 48 seeded spots across the hole's map: the lie and the ground's height at each (part of every fingerprint: whatever shapes this hole has today) */
  const K = TUFTK, pk = CID + '|' + HOLE.n + '|' + PIN.u + ',' + PIN.v + '|' + (HS && HS.group ? HS.group.uuid : ''); if (K.pk === pk) return K.p; const Rq = rng(977), o = [MAP.U0, MAP.U1, MAP.V0, MAP.V1, GREEN && GREEN.c ? GREEN.c : [PIN.u, PIN.v]]; /* (the collar's middle is the green's; the pin only where a green has none) */
  for (let i = 0; i < 48; i++) { const u = MAP.U0 + Rq() * (MAP.U1 - MAP.U0), v = MAP.V0 + Rq() * (MAP.V1 - MAP.V0); o.push(lieAt(u, v), groundHeight(u, v)); } K.pk = pk; return K.p = hkHash(JSON.stringify(o)); }
function tuftKeepSig(kind, d) { /* a kind's fingerprint: the release, the link's switches, the browser, the shapes the sampling reads (d) and the probes */
  const K = TUFTK; if (!K.rel) K.rel = hkHash(hkSig() + '|' + Object.keys(window.__laterN || {}).join() + '|' + location.search.slice(1).split('&').filter(q => q && !/^tuftcheck\b/.test(q)).join('&') /* (every switch on the link but ?tuftcheck itself) */ + '|' + navigator.userAgent); return 'tk1|' + kind + '|' + K.rel + '|' + hkHash(JSON.stringify(d)) + '|' + tuftProbe(); }
function tuftTick(R) { const t = performance.now(); R.ms += t - Math.max(R.t, Math.min(STEP_T0, t)); R.t = t; } /* the sampling's own ms: a build step that began since the last look counts from its start (the pause before it was not ours) */
function tuftRng(seed, kind) { /* the sampling's seeded generator, counting its draws (and timing the sampling, a look every 64 draws) */
  const r = rng(seed), R = { f: null, r, n: 0, ms: 0, t: 0, on: false, kind, key: '', sig: '', chk: null }; R.f = () => { if ((++R.n & 63) === 0 && R.on) tuftTick(R); return r(); }; return R; }
function tuftKeepTake(R, dg) { /* a kind's kept spots for the hole being built: its rows ([u, v] or [u, v, x]; .k its count of the first sort), the generator wound on as the sampling left it; or null: sample as today */
  const K = TUFTK, S = K.st, t0 = performance.now(), kd = S.kinds[R.kind] || (S.kinds[R.kind] = [0, 0, 0, 0, 0]); /* per kind: reused, worked out, ms it took when worked out, ms to put back, ms working out */
  try { R.key = CID + '|' + HOLE.n; R.sig = tuftKeepSig(R.kind, dg()); const e = K.got.get(R.key), r = e && e.st === 1 && e.rec && e.rec.v ? e.rec.v[R.kind] : null;
    if (!e) S.off++; else if (e.st === 0) { S.late++; if (S.lateK.length < 12) S.lateK.push(R.key + ' ' + R.kind); } else if (e.st < 0) S.bad++; else if (!r) S.miss++; else if (r.g !== R.sig) S.old++;
    else if (!(r.a instanceof Float64Array) || (r.s !== 2 && r.s !== 3) || r.a.length % r.s || !Number.isInteger(r.d) || r.d < 0 || r.d > 2e7 || !Number.isInteger(r.k)) S.bad++;
    else if (TUFT_KEEP.check) R.chk = r;
    else { const a = r.a, n = a.length / r.s, L = new Array(n); if (r.s === 2) for (let i = 0; i < n; i++) L[i] = [a[i * 2], a[i * 2 + 1]]; else for (let i = 0; i < n; i++) L[i] = [a[i * 3], a[i * 3 + 1], a[i * 3 + 2]]; L.k = r.k;
      const g = R.r; for (let i = 0; i < r.d; i++) g(); R.n = r.d; /* the generator, where the sampling left it */ const ms = performance.now() - t0; S.hit++; S.hitMs += ms; S.was += r.ms || 0; S.hitB += a.byteLength; kd[0]++; kd[2] += r.ms || 0; kd[3] += ms; K.touch.add(R.key); tuftKeepLater(); return L; }
  } catch (x) { S.bad++; R.sig = ''; } R.on = true; R.t = performance.now(); return null; }
function tuftKeepMade(R, list, s, k) { /* the spots just sampled (rows of s numbers; k: how many of the first sort): noted for keeping; returns list */
  const K = TUFTK, S = K.st; try { if (!R || !R.on) return list; tuftTick(R); R.on = false; if (!R.sig) return list; const n = list.length, a = new Float64Array(n * s); for (let i = 0; i < n; i++) for (let j = 0; j < s; j++) a[i * s + j] = list[i][j];
    const rec = { g: R.sig, s, k, d: R.n, a, ms: R.ms }, kd = S.kinds[R.kind]; S.made++; S.madeMs += R.ms; if (kd) { kd[1]++; kd[4] += R.ms; }
    if (R.chk) { const c = R.chk, x = new Uint8Array(a.buffer), y = new Uint8Array(c.a.buffer, c.a.byteOffset, c.a.byteLength); let same = c.s === s && c.k === k && c.d === R.n && x.length === y.length; for (let i = 0; same && i < x.length; i++) same = x[i] === y[i]; if (same) S.same++; else { S.diff++; if (S.diffK.length < 12) S.diffK.push(R.key + ' ' + R.kind); } R.chk = null; if (same) return list; } /* ?tuftcheck: the same bytes as kept (not written again) */
    const w = K.w.get(R.key) || {}; w[R.kind] = rec; K.w.set(R.key, w); tuftKeepLater(); } catch (x) { S.bad++; } return list; }
function tuftKeepLater() { const K = TUFTK; if (K.wt) clearTimeout(K.wt); K.wt = setTimeout(() => { K.wt = 0; try { if (typeof requestIdleCallback === 'function') return requestIdleCallback(tuftKeepWrite, { timeout: 4000 }); } catch (e) {} setTimeout(tuftKeepWrite, 60); }, TUFT_KEEP.wait); } /* written once the builds have been quiet for wait ms, in an idle moment */
function tuftKeepWrite() { /* what was worked out goes into its hole's record (the other kinds in it stay); reused holes get their 'last used'; then the least recently used holes dropped while over TUFT_KEEP.mb */
  const K = TUFTK, S = K.st; if (K.bad || (!K.w.size && !K.touch.size)) return; const W = K.w, T = K.touch; K.w = new Map(); K.touch = new Set();
  tuftKeepDb(db => { if (!db) return; try { const tx = db.transaction(['d', 'i'], 'readwrite'), D = tx.objectStore('d'), I = tx.objectStore('i'), now = Date.now(); let nw = 0, nb = 0;
    for (const [key, w] of W) { T.delete(key); const g = D.get(key); g.onsuccess = () => { const o = g.result, v = Object.assign({}, o && o.v, w); let n = 0; for (const k in v) n += (v[k] && v[k].a && v[k].a.byteLength) || 0; D.put({ v }, key); I.put({ n, t: now }, key); nw++; for (const k in w) nb += w[k].a.byteLength; }; }
    for (const key of T) { const g = I.get(key); g.onsuccess = () => { if (g.result) I.put({ n: g.result.n, t: now }, key); }; }
    tx.onabort = tx.onerror = () => { S.bad++; const er = tx.error; if (er && er.name === 'QuotaExceededError') { K.full = true; K.why = 'the device has no room (' + er.name + ')'; } else K.why = 'a write failed' + (er ? ' (' + er.name + ')' : ''); };
    tx.oncomplete = () => { S.put += nw; S.putB += nb; tuftKeepTrim(db); }; } catch (x) { S.bad++; } }); }
function tuftKeepTrim(db) { try { const K = TUFTK, tx = db.transaction(['d', 'i'], 'readwrite'), I = tx.objectStore('i'), a = I.getAll(), b = I.getAllKeys(); b.onsuccess = () => { const L = b.result.map((k, i) => ({ k, n: a.result[i] && a.result[i].n || 0, t: a.result[i] && a.result[i].t || 0 })).sort((x, y) => x.t - y.t); let sum = L.reduce((s, r) => s + r.n, 0), cnt = L.length; for (const r of L) { if (sum <= TUFT_KEEP.mb * 1048576) break; tx.objectStore('d').delete(r.k); I.delete(r.k); sum -= r.n; cnt--; K.st.cut++; } K.sum = sum; K.cnt = cnt; }; } catch (e) {} }
function tuftKeepWhy() { /* the ?prof line */
  const K = TUFTK, S = K.st, r = x => Math.round(x), rd = S.read.slice().sort((a, b) => a - b), kb = x => (x / 1024).toFixed(0) + ' KB', kn = { fes: 'fescue', pin: 'pine straw', ruf: 'rough', str: 'marram' };
  return `\ntuft placements kept (TUFT_KEEP${TUFT_KEEP.check ? ', ?tuftcheck: worked out anyway and compared' : ''}; ?notuftkeep = off): ${S.hit} reused in ${r(S.hitMs)} ms (working them out took ${r(S.was)} ms on this device: ${r(S.was - S.hitMs)} ms saved; ${kb(S.hitB)} read), ${S.made} worked out in ${r(S.madeMs)} ms · by kind (reused / worked out / ms saved / ms worked out): ${Object.keys(S.kinds).map(k => `${kn[k] || k} ${S.kinds[k][0]} / ${S.kinds[k][1]} / ${r(S.kinds[k][2] - S.kinds[k][3])} / ${r(S.kinds[k][4])}`).join(', ') || '-'} · holes asked for ${S.ask}${rd.length ? `, read in ${rd[0]}-${rd[rd.length - 1]} ms` : ''} · not reused: ${S.miss} none kept, ${S.late} not back in time${S.lateK.length ? ' (' + S.lateK.join('; ') + ')' : ''}, ${S.old} another fingerprint (mismatched: worked out again and kept), ${S.off} built without asking, ${S.bad} errors${TUFT_KEEP.check ? ` · compared with what was kept: ${S.same} the same, ${S.diff} DIFFERENT${S.diffK.length ? ' (' + S.diffK.join('; ') + ')' : ''}` : ''} · written ${S.put} holes (${kb(S.putB)}), kept now ${K.sum < 0 ? '?' : K.cnt + ' holes, ' + kb(K.sum)} of ${TUFT_KEEP.mb} MB, dropped for room ${S.cut}${K.bad ? ' · STORE OFF: ' + K.why : K.full ? ' · STORE FULL: ' + K.why : K.why ? ' · ' + K.why : ''}`; }
"""
edit('src/js/gm-course.js', "const FESCUE_TILE = {};", JS + "const FESCUE_TILE = {};")

# a hole's build starts: its kept spots asked for
edit('src/js/gm-loop.js', "HS = newHS(); holeMap();", "if (TUFT_KEEP) tuftKeepAsk(); /* TUFT_KEEP */ HS = newHS(); holeMap();")

# the fescue tufts (FESCUE_FX.buildG)
edit('src/js/gm-course.js', "const Rf = rng(26), C = AUGD.CL", "const RfK = TUFT_KEEP ? tuftRng(26, 'fes') : null, Rf = RfK ? RfK.f : rng(26), C = AUGD.CL")
edit('src/js/gm-course.js', "for (const q of F) { const P = q.P;",
     "const KP = RfK ? tuftKeepTake(RfK, () => [C, F.map(q => [q.b, q.P]), MAX, DEN]) : null; /* TUFT_KEEP: the kept spots, or null */ if (!KP) for (const q of F) { const P = q.P;")
edit('src/js/gm-course.js', "for (const q of F) { const [u0, u1, v0, v1] = q.b, want", "if (!KP) for (const q of F) { const [u0, u1, v0, v1] = q.b, want")
edit('src/js/gm-course.js', "const all = E.concat(fill).slice(0, MAX),",
     "const all = KP ? KP.map((p, i) => [p[0], p[1], i < KP.k ? 1 : 0]) : tuftKeepMade(RfK, E.concat(fill).slice(0, MAX), 2, Math.min(E.length, MAX)), /* (TUFT_KEEP) */")

# Coniferous's marram (FESCUE_FX.strawG)
edit('src/js/gm-course.js', "const Rf = rng(2626), C", "const RfK = TUFT_KEEP ? tuftRng(2626, 'str') : null, Rf = RfK ? RfK.f : rng(2626), C")
edit('src/js/gm-course.js', "for (const P of PB) { yield; const b = lipBox(P),",
     "const KS = RfK ? tuftKeepTake(RfK, () => [C, PB, K, FW, BK, SG]) : null; /* TUFT_KEEP */ if (KS) for (const p of KS) pts.push(p); else for (const P of PB) { yield; const b = lipBox(P),")
edit('src/js/gm-course.js', "if (!pts.length) return; yield; const g0 = geo(), m0 = material(true)", "if (RfK && !KS) tuftKeepMade(RfK, pts, 3, 0); /* TUFT_KEEP */ if (!pts.length) return; yield; const g0 = geo(), m0 = material(true)")

# the rough's tufts (buildSceneryG): only where the pins never move (their count and reach follow the pin's distance)
edit('src/js/gm-scenery.js', "const list = []; const Rt = rng(21);", "const list = []; const RtK = TUFT_KEEP && AUGD && !pinRot(CID) ? tuftRng(21, 'ruf') : null, Rt = RtK ? RtK.f : rng(21); /* TUFT_KEEP */")
edit('src/js/gm-scenery.js', "for (let i = 0; i < TN * 4.1 && list.length < TN; i++) {",
     "const KR = RtK ? tuftKeepTake(RtK, () => [PIN.v, TN, TVL, TVC, FW_V0, FW_V1, Array.from({ length: 49 }, (_, i) => { const v = -20 + i * TVL / 48; return [centerU(clamp(v, 0, TVC)), fwHalf(v)]; })]) : null; /* TUFT_KEEP */ if (KR) for (const p of KR) list.push(p); else\n  for (let i = 0; i < TN * 4.1 && list.length < TN; i++) {")
edit('src/js/gm-scenery.js', "for (const [tu, tv] of TUFTED)", "if (RtK && !KR) tuftKeepMade(RtK, list, 2, 0); /* TUFT_KEEP */ for (const [tu, tv] of TUFTED)")

# the pine straw's needles (buildSceneryG)
edit('src/js/gm-scenery.js', "Rp = rng(23), sets = [[], []];",
     "RpK = TUFT_KEEP && AUGD ? tuftRng(23, 'pin') : null, Rp = RpK ? RpK.f : rng(23), sets = [[], []]; const KN = RpK ? tuftKeepTake(RpK, () => [PINE]) : null; if (KN) KN.forEach((p, i) => sets[i < KN.k ? 0 : 1].push(p)); /* TUFT_KEEP */")
edit('src/js/gm-scenery.js', "for (const P of PINE) { if (BUILD_CHUNK2) yield;", "if (!KN) for (const P of PINE) { if (BUILD_CHUNK2) yield;")
edit('src/js/gm-scenery.js', "const qq = new THREE.Quaternion(), ee = new THREE.Euler();", "if (RpK && !KN) tuftKeepMade(RpK, sets[0].concat(sets[1]), 2, sets[0].length); /* TUFT_KEEP */ const qq = new THREE.Quaternion(), ee = new THREE.Euler();")

# ?prof
edit('src/js/gm-prof.js', "try { if (HOLE_KEEP) L.push(keepWhy()); } catch (e) {} /* KEEP_WHY */",
     "try { if (TUFT_KEEP) L.push(tuftKeepWhy()); } catch (e) {} /* TUFT_KEEP */ try { if (HOLE_KEEP) L.push(keepWhy()); } catch (e) {} /* KEEP_WHY */")
print('TUFT_KEEP on')
