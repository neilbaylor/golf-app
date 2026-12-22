#!/usr/bin/env python3
"""MAP_STORE (Neil's v2.10 iPhone ?prof logs, 22 Dec 12:27 and 12:44: 20.5 s and 6.3 s to the home screen, no map from the device either time, longest jobs 5.4 and 3.0 s against 0.9 s of painting in his v2.04 log:
the painter waited out its 2.5 s for the device's store, course after course; and 2.7 s of standstill where the page painted its own map, spinning on a tile only the worker's message could bring).
1. The store's key list is read once when it opens: a map that isn't kept is painted at once, no read, no wait (a read also queued behind the last map's 20 MB write).
2. A read is waited for about as long as a painting takes on this device (kept in the store as '#pm', .5 to 2.5 s; 2.5 s until known), and after one that didn't come in time the rest of the visit doesn't wait again where painting is quick.
3. The opening hole's kept map unreadable, or not in OWN_READ ms after the page began to need it: the worker paints it (OWN_WORKER), never the page.
4. That hole's key is remembered with its own hole (another map finishing meanwhile could overwrite it).
5. ?prof: a 'map store' line. The painting itself is untouched. Idempotent; needs v2_10_own_worker.py first."""
import os, re
R = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
def edit(f, a, b, n=1):
    p = os.path.join(R, f); s = open(p, encoding='utf-8').read()
    if b in s: return
    assert s.count(a) == n, (f, s.count(a), a[:90]); open(p, 'w', encoding='utf-8').write(s.replace(a, b))
C = 'src/js/gm-course.js'
edit(C, "IH: new Map(), ver: 0, w: [] }; /* MAP_CACHE (v897; v2 v898) */", "IH: new Map(), ver: 0, w: [], keys: null, pm: 0, late: 0, t0: performance.now(), S: { open: -1, had: -1, read: [], late: 0, skip: 0, put: 0, bad: 0, paint: [] } }; /* MAP_CACHE (v897; v2 v898) (MAP_STORE: keys, what's kept; pm, a painting's usual ms here; S: for ?prof) */")
edit(C, "rq.onsuccess = () => { MC.db = rq.result; mcFlush(); }; rq.onerror = rq.onblocked = () => { MC.bad = true; mcFlush(); }; } catch (err) { MC.bad = true; }\n  function mcImgH", """rq.onsuccess = () => { const db = rq.result, go = () => { if (MC.db) return; MC.db = db; MC.S.open = Math.round(performance.now() - MC.t0); mcFlush(); }; /* MAP_STORE: its keys first */
      try { const I = db.transaction(['i'], 'readonly').objectStore('i'), a = I.get('#pm'), b = I.getAllKeys(); a.onsuccess = () => { MC.pm = a.result && a.result.pm || 0; }; b.onsuccess = () => { MC.keys = new Set(b.result); MC.S.had = b.result.filter(k => k !== '#pm').length; go(); }; b.onerror = go; } catch (err) { go(); } }; rq.onerror = rq.onblocked = () => { MC.bad = true; mcFlush(); }; } catch (err) { MC.bad = true; }
  const mcSpd = ms => { MC.S.paint.push(Math.round(ms)); MC.pm = MC.pm ? MC.pm * .6 + ms * .4 : ms; const db = MC.db; if (db) try { db.transaction(['i'], 'readwrite').objectStore('i').put({ t: Date.now(), size: 0, pm: Math.round(MC.pm) }, '#pm'); } catch (err) {} }; /* MAP_STORE: how long a painting takes here */
  function mcImgH""")
edit(C, "t.oncomplete = () => mcTrim(); t.onerror = t.onabort = () => {}; } catch (err) {} }", "t.oncomplete = () => { MC.S.put++; if (MC.keys) MC.keys.add(key); mcTrim(); }; t.onerror = t.onabort = () => { MC.S.bad++; }; } catch (err) { MC.S.bad++; } }")
edit(C, "for (const x of L) { if (/^v1\\./.test(x[0])", "for (const x of L) { if (x[0] === '#pm') { x[2] = -1; continue; } /* MAP_STORE */ if (/^v1\\./.test(x[0])")
edit(C, "if (sz < 0) continue; I.delete(k); t.objectStore('m').delete(k); tot -= sz; }", "if (sz < 0) continue; I.delete(k); t.objectStore('m').delete(k); if (MC.keys) MC.keys.delete(k); tot -= sz; }")
edit(C, "function mcGet(key, cb) { const db = MC.db; if (!db) { cb(null); return; } let done = false; const to = setTimeout(() => { if (!done) { done = true; cb(null); } }, MAPC_CFG.ms);",
  "function mcGet(key, cb) { const db = MC.db; if (!db) { cb(null); return; } if ((MC.keys && !MC.keys.has(key)) || (MC.late && MC.pm && MC.pm < 1500)) { MC.S.skip++; cb(null); return; } /* MAP_STORE: not kept, or the store is slow today and painting isn't */ let done = false; const g0 = performance.now(), to = setTimeout(() => { if (!done) { done = true; MC.late++; MC.S.late++; cb(null); } }, MC.pm ? Math.max(500, Math.min(MAPC_CFG.ms, MC.pm * 1.2)) : MAPC_CFG.ms);")
edit(C, "r.onsuccess = () => { if (!done) { done = true; clearTimeout(to); cb(r.result || null); } };", "r.onsuccess = () => { MC.S.read.push(Math.round(performance.now() - g0)); if (!done) { done = true; clearTimeout(to); cb(r.result || null); } };")
edit(C, "const paint = () => { if (J.get(d.id) !== j) return; try { if (r && r.pre) { runPre(); const im = j.g.getImageData(0, 0, W, H);", "const paint = () => { if (J.get(d.id) !== j) return; const p0 = performance.now(), big = W * H > 2.5e6; /* (MAP_STORE: a course map, not a green) */ try { if (r && r.pre) { runPre(); const im = j.g.getImageData(0, 0, W, H); if (big) mcSpd(performance.now() - p0);")
edit(C, "for (const n of j.Q) runF(j, n); j.Q = null; j.ck = false; endJob(j, d, key); }", "for (const n of j.Q) runF(j, n); j.Q = null; j.ck = false; if (big) mcSpd(performance.now() - p0); endJob(j, d, key); }")
edit(C, "hit, key: key || null, pk: pk || null }", "hit, key: key || null, pk: pk || null, ms: MC.S }")
edit(C, "j.pk = d.pk || null; j.same", "j.pk = d.pk || null; if (d.ms) ST.store = d.ms; j.same")
edit(C, "      ST.kept = j.key ? { key: j.key, pre: false } : j.pk ? { key: j.pk, pre: true } : null; /* OWN_WORKER", "      if (!po && HS && HS.ud && HS.ud.mapLate && HS.ud.mapLate.own) HS.ud.mapLate.kept = j.key ? { key: j.key, pre: false } : j.pk ? { key: j.pk, pre: true } : null; /* OWN_WORKER")
edit(C, "const r = MAPW.st.kept; MAPW.st.kept = null; if (!r) return;", "const r = A.kept; if (!r) return;")
edit(C, "function mapLateIn(force) {", """const OWN_READ = 1200; /* MAP_STORE: ms the opening hole's kept map is waited for before the worker paints it */
function ownInstead(A, why) { if (!OWN_WORKER || !BOOT_HOLD || A.ak || !MAPW.ok()) return false; const W = A.W, H = A.H; if (window.__mapcPF === A.P) window.__mapcPF = null; HS.ud.mapLate = { own: true, it: null, t0: performance.now(), W, H }; BMARK('map: ' + why + ', to the worker'); return true; }
function mapLateIn(force) {""")
edit(C, "if (!A.P.t1 && !force) return false; HS.ud.mapLate = null;", "if (!A.P.t1 && !A.own && !A.ak) { if (A.w0 == null) A.w0 = performance.now(); if (performance.now() - A.w0 > OWN_READ && ownInstead(A, 'read late')) return false; } else if (!A.own && !A.ak && A.P.t1 && !(A.P.v && A.P.v.buf && A.P.v.w === A.W && A.P.v.h === A.H) && ownInstead(A, 'not kept after all')) return false; /* MAP_STORE */ if (!A.P.t1 && !force) return false; HS.ud.mapLate = null;")
edit(C, "const go = () => { if (!done) { done = true; fn(); } }; MC.w.push(go); setTimeout(go, MAPC_CFG.ms); };", "const go = () => { if (!done) { done = true; fn(); } }; MC.w.push(go); setTimeout(go, Math.max(0, MAPC_CFG.ms - (performance.now() - MC.t0))); }; /* (MAP_STORE: one wait for it to open, not one a map) */")
edit(C, "return !!(A && A.own && !A.bad && performance.now() - A.t0 < 25000); };", "return !!(A && !A.ak && (A.own ? !A.bad && performance.now() - A.t0 < 25000 : !A.P.t1 && OWN_WORKER && MAPW.ok())); }; /* (MAP_STORE: also while its read may still come) */")
edit(C, "function mcPut(key, buf, mini, w, h, pre) { const db = MC.db; if (!db) return; try {", "function mcPut(key, buf, mini, w, h, pre) { const db = MC.db; if (!db) return; if (MC.keys && MC.keys.has(key)) { mcTouch(key, buf.byteLength + (mini ? mini.byteLength : 0)); return; } /* (MAP_STORE: kept already, painted only because the read was late) */ try {")
edit(C, "t.objectStore('m').delete(d.key); }", "t.objectStore('m').delete(d.key); if (MC.keys) MC.keys.delete(d.key); }")
edit('src/js/gm-prof.js', "${M.sync ? ' · the boot\\'s own map: '", "${M.store ? ` · map store: open ${M.store.open} ms, ${M.store.had} kept, reads ${M.store.read.join(' ') || '-'} ms, ${M.store.late} too late, ${M.store.skip} not asked, saved ${M.store.put}, failed ${M.store.bad}; painting ${M.store.paint.join(' ') || '-'} ms` : ''}${M.sync ? ' · the boot\\'s own map: '")
p = os.path.join(R, 'src/index.html'); t = open(p, encoding='utf-8').read(); u = re.sub(r"BUILD = 'v[0-9.]+'", "BUILD = 'v2.11'", t, count=1)
if u != t: open(p, 'w', encoding='utf-8').write(u)
print('MAP_STORE applied')
