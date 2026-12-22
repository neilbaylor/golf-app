#!/usr/bin/env python3
"""OWN_WORKER + ASTC_WARM (Neil's v2.08 iPhone ?prof log, 22 Dec 11:41: cover up 13.4 s, 7.1 s of it a standstill right after his page's own first hole, Coniferous 1, was built with its map painted on the page;
and a 224 ms frame in a putt).
OWN_WORKER: the page's own first hole is built with a stand-in for its painted map, and the map worker paints it while the other courses' first holes build, as it paints theirs (the same painting, the same pixels,
kept on the device the same way); the picture is in before anything is drawn. A kept map of the boot's own (its key known) is still taken first. If the worker can't, it's painted on the page as before.
ASTC_WARM (?astc only): the compressor's first draw (the phone sets its shader up then) only happens on the home screen. Idempotent."""
import os, re
R = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
def edit(f, a, b):
    p = os.path.join(R, f); s = open(p, encoding='utf-8').read()
    if b in s: return
    assert s.count(a) == 1, (f, s.count(a), a[:90]); open(p, 'w', encoding='utf-8').write(s.replace(a, b))
C, L, I = 'src/js/gm-course.js', 'src/js/gm-loop.js', 'src/index.html'
edit(C, "  if (MAPC_LATE && mapcSyncOn(BUILD_CHUNK2)) { let pc = null; try { pc = mapcSync", """  if (OWN_WORKER && MAPC_LATE && BOOT_ASYNC && HS && HS.ud && mapcSyncOn(BUILD_CHUNK2) && MAPW.ok()) { const W = Math.floor(MAP.W), H = Math.floor(MAP.H), q = mapcQuick(W, H); if (q && q.late) { HS.ud.mapLate = q.late; return { width: W, height: H }; } if (q) MAPC_PC = q; else { window.__mapcPF = null; HS.ud.mapLate = { own: true, it: null, t0: performance.now(), W, H }; return { width: W, height: H }; } } else /* OWN_WORKER: painted by the worker meanwhile */
  if (MAPC_LATE && mapcSyncOn(BUILD_CHUNK2)) { let pc = null; try { pc = mapcSync""")
edit(C, "function mapLateIn(force) {", """const OWN_WORKER = true; /* OWN_WORKER (Neil's v2.08 iPhone log, 22 Dec): the page's own first hole's map painted by the map worker during the loading screen, as the other courses' are; painted on the page it held everything up (7 s for Coniferous 1 on his iPhone). false = as v2.09 */
const ownWait = () => { const A = HS && HS.ud && HS.ud.mapLate; return !!(A && A.own && !A.bad && performance.now() - A.t0 < 25000); }; /* (the boot isn't done till it's in) */
function ownKeep(A) { const r = MAPW.st.kept; MAPW.st.kept = null; if (!r) return; try { const o = JSON.parse(localStorage.getItem('tp_mapc_s') || 'null') || {}; o[CID] = { h: HOLE_N, k: r.key }; localStorage.setItem('tp_mapc_s', JSON.stringify(o)); } catch (e) {} mapcQSet(r, A.W, A.H); } /* (its key remembered for the next launch's early read, as mapcKeep does) */
function ownMapStep(A) { /* some of the painting's steps (written down here, painted in the worker): true once the picture is on the GPU */
  const bs = BUILD_SYNC, s4 = S4_BG, t0 = performance.now(), run = it => { let q; do q = it.next(); while (!q.done); return q.value; }; BUILD_SYNC = false; S4_BG = true;
  try { if (!A.it) A.it = mapPostG(BUILD_CHUNK2); let r; do { STEP_T0 = performance.now(); r = A.it.next(); if (!r.done && r.value === HATCH_WAIT) return false; } while (!r.done && performance.now() - t0 < 60); if (!r.done) return false;
    HS.ud.mapLate = null; courseTex.image = r.value; courseTex.needsUpdate = true; HS.mini = BUILD_CHUNK3 ? run(MINI.makeG(4)) : MINI.make(); if (courseTex.image.__direct) run(mapStripsD(courseTex)); MINI.use(HS.mini); ownKeep(A); MAPW.st.sync = 'painted by the worker (' + Math.round(performance.now() - A.t0) + ' ms)'; BMARK('map: from the worker'); return true; }
  catch (e) { console.error(e); A.bad = true; HS.ud.mapLate = A; return false; } finally { BUILD_SYNC = bs; S4_BG = s4; } }
function mapLateIn(force) {""")
edit(C, "if (!A || (!A.P.t1 && !force)) return false; HS.ud.mapLate = null;", "if (!A) return false; if (A.own) { if (!A.bad && ownMapStep(A)) return true; if (!force) return false; try { if (A.it) A.it.return(); } catch (e) {} A.P = { t0: 0, t1: 0, v: null }; A.r = { key: '', pre: false }; A.tm = 'the worker did not'; } /* OWN_WORKER (force: it never came: painted here) */ if (!A.P.t1 && !force) return false; HS.ud.mapLate = null;")
edit(C, "endJob(j, d, null); return; } /* MAPC_PRE: kept as it stands at the mark */", "endJob(j, d, null, 0, key); return; } /* MAPC_PRE: kept as it stands at the mark */")
edit(C, "mcTouch(key, v.buf.byteLength); endJob(j, d, null, 2); }", "mcTouch(key, v.buf.byteLength); endJob(j, d, null, 2, key); }")
edit(C, "function endJob(j, d, key, hit) {", "function endJob(j, d, key, hit, pk) { /* (pk: OWN_WORKER: the key it's kept under as it stands at the mark) */")
edit(C, "postMessage({ id: d.id, buf: im.data.buffer, mini, hit, key: key || null }", "postMessage({ id: d.id, buf: im.data.buffer, mini, hit, key: key || null, pk: pk || null }")
edit(C, "      if (j.same && akr) { done = true;", "      ST.kept = j.key ? { key: j.key, pre: false } : j.pk ? { key: j.pk, pre: true } : null; /* OWN_WORKER: what the worker keeps it under */\n      if (j.same && akr) { done = true;")
edit(C, "j.key = d.key || null; j.same = !!d.same;", "j.key = d.key || null; j.pk = d.pk || null; j.same = !!d.same;")
edit(L, "if (!L.length) return bootDone(); let moved = false;", "if (!L.length) { if (ownWait()) { setTimeout(bootPump, A.idle); return; } return bootDone(); } /* OWN_WORKER */ let moved = false;")
edit(L, "    if (!ASTCM.it) { const J = [...jobs.values()].find(j => {", "    if (!ASTCM.warm && !MENU.on) return false; /* ASTC_WARM: its first draw on the home screen, never in a round */\n    if (!ASTCM.it) { const J = [...jobs.values()].find(j => {")
edit(L, "let r; try { r = ASTCM.it.next(); } catch (e) { console.error(e); ASTCM.off = 'error';", "let r; try { r = ASTCM.it.next(); ASTCM.warm = true; } catch (e) { console.error(e); ASTCM.off = 'error';")
q = os.path.join(R, I); t = open(q, encoding='utf-8').read(); u = re.sub(r"BUILD = 'v[0-9.]+'", "BUILD = 'v2.10'", t, count=1)
if u != t: open(q, 'w', encoding='utf-8').write(u)
print('OWN_WORKER applied')
