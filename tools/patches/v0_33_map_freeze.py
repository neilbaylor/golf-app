# v0.33 map freeze (Neil's v0.24 Android tablet ?prof log, 14 Dec: "weird really long pauses where it was unresponsive for like 10 s; fine on refresh";
# tools/perf/reports/prof_v024_tablet_1214.txt: 'map worker: off (switched off: timeout)', 'courseSteps worst slice 23098 ms', labWaste the top sample).
#
# Root cause: Coniferous's (pinevalley) native-sand pits (LAB_PV_LOOK sandTex: 0.5 pits per sq yd of a waste bed's box, each a ROTATED ellipse,
# all in one path, then their lit rims the same way). Chrome adds a rotated ellipse by transforming the whole path built so far to the ellipse's
# frame and back, so each call costs as much as the path is long: the loop is quadratic. Pine Valley 16 and 17 (62-67k sq yd beds, ~33k pits):
# 50 s of path building in the map worker at 1x on the test box (worst single call 108 ms), so the worker missed its 20 s answer and was switched
# off for the session; every later map was then painted on the main thread, where the same loop ran inside ONE build slice (12-43 s measured,
# the tablet's 23 s freeze). The pixels depend on exactly those calls (the round trips move earlier points by float rounding; any cheaper way
# of building the path, e.g. one Path2D per pit, changes up to ~0.1% of a map's channel values by 1-4 levels), so they are kept as they are.
#
# Fixes (pixels unchanged; proven by map hashes per hole on every course, worker and main-thread paths):
#  1. MAPW_LIVE: the map worker says it's alive while it paints ('prog' notes from its op loop, at most every prog ms, and after each batch, which
#     it now rasterizes as it goes so the final read isn't one long silent step). The page gives up on it only after stall ms of visible-page time
#     with no word at all (a hidden or frozen tab doesn't count), not 20 s after the request ended however busy it was.
#  2. A stall or worker error restarts the worker (terminate + a new one) instead of switching it off: only the jobs then in flight are dropped and
#     each is recorded again for the new worker (retry, once). The worker is switched off only after fails failures in a row. A late reply from the
#     old worker can't reach a later job (its handler checks it is still the current worker; job ids keep counting; pattern images are re-sent to
#     the new worker under new numbers).
#  3. MAP_FB_SLICE: a map painted on the main thread (no worker at all, or after the worker was switched off) paints the waste bed in slices of
#     about ms: the pits' and rims' paths are built across slices (the path lives in the canvas between slices), and the mottles, the straw under
#     the crowns, the scrub dabs and the terrace risers flush in runs sized to the slice (adaptive). The same draws in the same order. The pits'
#     loops also pause when they're only written down for the worker (up to 200 ms of numbers in one slice on Pine Valley 17; the same record).
#  4. ?prof's map worker line: restarts, retries and the longest job.
import re, pathlib
R = pathlib.Path(__file__).resolve().parents[2]
def edit(p, a, b):
    f = R / p; s = f.read_text()
    if b in s: return
    assert s.count(a) == 1, (p, a[:90], s.count(a)); f.write_text(s.replace(a, b))
C = 'src/js/gm-course.js'

# --- settings ---
edit(C, "const MAP_WORKER = true; /* sd626 phase 2",
     "const MAPW_LIVE = { stall: 20000, prog: 250, fails: 3, retry: 1 }; /* v0.33 (Neil's v0.24 tablet ?prof, 14 Dec: a 23 s freeze after 'map worker: off (switched off: timeout)'): the map worker sends a note at most every prog ms while it paints and after each batch (which it rasterizes as it goes); the page restarts it (a new worker, the jobs in flight recorded again for it, retry times) only after stall ms of visible-page time with no word from it, or on an error, and switches it off only after fails such failures in a row. Pine Valley's biggest maps take the worker 50 s at 1x (its pits: a rotated ellipse costs as much as the path built so far), so the old fixed 20 s timeout switched it off and pushed every later map onto the main thread. null = as v0.32 (20 s after the request ends: off for the session) */\n"
     "const MAP_FB_SLICE = { ms: 8 }; /* v0.33: a map painted on the main thread (no worker, or after it was switched off) paints a waste bed (LAB_WASTE) in slices of about ms: the pits' and rims' paths are built across slices, and the mottles, the straw, the dabs and the terrace risers flush in runs sized to fit (adaptive). The same draws in the same order. null = as v0.32 (Pine Valley 16's pits in one 30-43 s slice) */\n"
     "const MAP_WORKER = true; /* sd626 phase 2")
edit(C, "let S4_BG = true; /* BUILD_SLICE4:", "let STEP_T0 = 0; /* MAP_FB_SLICE: when HOLESYS's current build step began */\nlet S4_BG = true; /* BUILD_SLICE4:")

# --- the worker's side ---
edit(C, "  const J = new Map(), IMG = new Map();\n",
     "  const J = new Map(), IMG = new Map();\n"
     "  const PG = { t: 0, k: 0, ms: typeof MAPW_PROG !== 'undefined' ? MAPW_PROG : 0 }, mwProg = (j, now) => { if (!PG.ms || !j) return; const t = performance.now(); if (now || t - PG.t >= PG.ms) { PG.t = t; postMessage({ t: 'prog', id: j.id }); } }, mwFlush = j => { if (!PG.ms) return; j.g.getImageData(0, 0, 1, 1); mwProg(j, true); }, runF = (j, n) => { run(j, n); mwFlush(j); }; /* MAPW_LIVE: notes while painting; each batch rasterized as it goes (the same pixels) */\n")
edit(C, "J.set(d.id, { cv, g, S: [], O: new Map(), ck: !!d.ck && !MC.bad, Q: [] }); return; }",
        "J.set(d.id, { id: d.id, cv, g, S: [], O: new Map(), ck: !!d.ck && !MC.bad, Q: [] }); return; }")
edit(C, "if (d.t === 'ops') { for (const x of d.s) j.S.push(x); if (j.ck) { j.Q.push(d.n); return; } run(j, d.n); return; }",
        "if (d.t === 'ops') { for (const x of d.s) j.S.push(x); if (j.ck) { j.Q.push(d.n); mwProg(j, true); return; } runF(j, d.n); return; } /* (MAPW_LIVE: runF) */")
edit(C, "const runPre = () => { for (let q = 0; q < r.mq; q++) run(j, j.Q[q]); run(j, j.Q[r.mq].subarray(0, r.mi)); }, runSuf = () => { run(j, j.Q[r.mq].subarray(r.mi + 2)); for (let q = r.mq + 1; q < j.Q.length; q++) run(j, j.Q[q]); };",
        "const runPre = () => { for (let q = 0; q < r.mq; q++) runF(j, j.Q[q]); runF(j, j.Q[r.mq].subarray(0, r.mi)); }, runSuf = () => { runF(j, j.Q[r.mq].subarray(r.mi + 2)); for (let q = r.mq + 1; q < j.Q.length; q++) runF(j, j.Q[q]); }; /* (MAPW_LIVE: runF) */")
edit(C, "        for (const n of j.Q) run(j, n); j.Q = null; j.ck = false; endJob(j, d, key); }",
        "        for (const n of j.Q) runF(j, n); j.Q = null; j.ck = false; endJob(j, d, key); } /* (MAPW_LIVE: runF) */")
edit(C, "    while (i < L) { const op = n[i++];\n      switch (op) {",
        "    while (i < L) { const op = n[i++]; if (PG.ms && (++PG.k & 127) === 0) mwProg(j, false); /* MAPW_LIVE */\n      switch (op) {")

# --- the page's side ---
edit(C, "  let w = null, bad = !MAP_WORKER, seq = 0; const jobs = new Map(), IMK = new WeakMap(), IMW = new Map(); let imk = 0; /* (IMW: MAPW_IMG_WAIT, the jobs waiting on an image still on its way) */",
        "  let w = null, bad = !MAP_WORKER, seq = 0, gen = 0, IMK = new WeakMap(); const jobs = new Map(), IMW = new Map(); let imk = 0; /* (IMW: MAPW_IMG_WAIT, the jobs waiting on an image still on its way) (MAPW_LIVE: gen, the worker's generation; IMK starts again with each worker) */\n"
        "  let fgT = 0, fgL = 0, seen = 0; const fgNow = () => { const t = performance.now(); if (fgL) { const d = t - fgL; if (d > 0 && d < 1000 && !document.hidden) fgT += d; } fgL = t; return fgT; }; /* MAPW_LIVE: visible-page time (a hidden or frozen tab's gap doesn't count); seen: the worker's last word */\n"
        "  function restart(why) { if (bad) return; ST.fails++; ST.restarts++; ST.rs = String(why).slice(0, 60); if (ST.fails >= MAPW_LIVE.fails) { fail(why + ' (' + ST.fails + ' in a row)'); return; } console.warn('MAP_WORKER restarted:', why); /* MAPW_LIVE: a new worker; the jobs in flight are dropped (each recorded again: ST.again) */\n"
        "    for (const j of jobs.values()) { j.state = 2; j.again = true; } jobs.clear(); try { if (w) w.terminate(); } catch (e) {} w = null; gen++; IMK = new WeakMap(); try { for (const S of [NEEDLES, FESCUE_TILE]) if (S.st === 0) S.st = null; } catch (e) {} } /* (a tile asked of the old worker: drawn here, or asked again) */")
edit(C, "() => { j.pending--; IMK.delete(img); j.rc.fail('bitmap'); rel(true); }", "() => { j.pending--; if (gen === g0) IMK.delete(img); j.rc.fail('bitmap'); rel(true); }")
edit(C, "      w.onmessage = e => { const d = e.data; if (d && d.t === 'tile') { tileGot(d); return; } /* TILE_WORKER */ const j = jobs.get(d.id); if (d.err) { if (j) j.state = 2; fail(d.err); return; } if (!j) return; jobs.delete(d.id); j.buf = d.buf; j.mini = d.mini || null; j.state = 1;",
        "      const me = w; w.onmessage = e => { if (MAPW_LIVE && w !== me) return; seen = fgNow(); const d = e.data; if (d && d.t === 'prog') return; /* MAPW_LIVE: only the current worker is heard; any word counts as alive */ if (d && d.t === 'tile') { tileGot(d); return; } /* TILE_WORKER */ const j = jobs.get(d.id); if (d.err) { if (MAPW_LIVE) { restart('error: ' + d.err); return; } if (j) j.state = 2; fail(d.err); return; } if (!j) return; jobs.delete(d.id); j.buf = d.buf; j.mini = d.mini || null; j.state = 1; ST.fails = 0; ST.wmax = Math.max(ST.wmax || 0, performance.now() - j.t0); /* (MAPW_LIVE: a job done: the failures in a row start again; the longest job, for ?prof) */")
edit(C, "      w.onerror = e => fail('error ' + (e && e.message)); } catch (e) {",
        "      w.onerror = e => { if (MAPW_LIVE && w !== me) return; if (MAPW_LIVE) restart('error ' + (e && e.message)); else fail('error ' + (e && e.message)); }; } catch (e) {")
edit(C, "    const j = { id, state: 0, buf: null, pending: 0, ended: false };",
        "    const j = { id, state: 0, buf: null, pending: 0, ended: false, wk, gen, t0: performance.now() }; /* (MAPW_LIVE: the worker it was opened on) */")
edit(C, "      createImageBitmap(img).then(bm => { j.pending--; try { if (w) w.postMessage({ t: 'img', k, bm }, [bm]); else IMK.delete(img); } catch (e) { fail('img'); } rel(false); }",
        "      const g0 = gen; createImageBitmap(img).then(bm => { j.pending--; try { if (w && gen === g0) w.postMessage({ t: 'img', k, bm }, [bm]); else { try { bm.close(); } catch (e) {} if (gen === g0) IMK.delete(img); } } catch (e) { if (MAPW_LIVE) restart('img'); else fail('img'); } rel(false); } /* (MAPW_LIVE: an image for a worker since replaced isn't sent to the new one) */")
edit(C, "    j.ship = () => { const rc = j.rc; if (!rc.n.length || !w) return;",
        "    j.ship = () => { const rc = j.rc; if (!rc.n.length || !w || j.wk !== w) return; /* (MAPW_LIVE: only to the worker it was opened on) */")
edit(C, "try { w.postMessage({ t: 'ops', id, n, s }, [n.buffer]); } catch (e) { fail('post'); } };",
        "try { w.postMessage({ t: 'ops', id, n, s }, [n.buffer]); } catch (e) { if (MAPW_LIVE) restart('post'); else fail('post'); } };")
edit(C, "    j.drop = () => { if (j.state === 0) { j.state = 2; jobs.delete(id); try { if (w) w.postMessage({ t: 'drop', id }); } catch (e) {} } j.buf = null; };",
        "    j.drop = () => { if (j.state === 0) { j.state = 2; jobs.delete(id); try { if (w && j.wk === w) w.postMessage({ t: 'drop', id }); } catch (e) {} } j.buf = null; };")
edit(C, "  const ST = { done: 0, fell: 0, why: '' }; /* (counts: test hook) */",
        "  const ST = { done: 0, fell: 0, why: '', restarts: 0, fails: 0, again: false, retried: 0 }; /* (counts: test hook) (MAPW_LIVE: restarts, failures in a row, again: the last job was dropped by a restart, retried) */")
edit(C, "  function* paint(make, W, H, chunk, po) { if (po && po.direct",
        "  function* paint(make, W, H, chunk, po) { ST.again = false; if (po && po.direct")
edit(C, "if (j.rc.bad || j.state === 2) break; while (j.pending) yield HATCH_WAIT; if (!SHIP_BATCH",
        "if (j.rc.bad || j.state === 2) break; while (j.pending && j.state !== 2) yield HATCH_WAIT; if (j.state === 2) break; if (!SHIP_BATCH")
edit(C, "      while (j.pending) yield HATCH_WAIT; j.ship(); try { w.postMessage({ t: 'end', id: j.id, mini: direct && !(po && po.noMini) ? { w: mw, h: mh, nb: 4 } : null }); } catch (e) { fail('end'); return null; }\n"
        "      const t0 = performance.now(); while (j.state === 0) { yield HATCH_WAIT; if (j.state === 0 && performance.now() - t0 > 20000) { fail('timeout'); return null; } } if (j.state !== 1) return null;",
        "      while (j.pending && j.state !== 2) yield HATCH_WAIT; if (j.state === 2 || j.wk !== w) return null; j.ship(); try { w.postMessage({ t: 'end', id: j.id, mini: direct && !(po && po.noMini) ? { w: mw, h: mh, nb: 4 } : null }); } catch (e) { if (MAPW_LIVE) restart('end'); else fail('end'); return null; }\n"
        "      const t0 = performance.now(), f0 = fgNow(); while (j.state === 0) { yield HATCH_WAIT; if (j.state !== 0) break; if (MAPW_LIVE) { const q = fgNow() - Math.max(seen, f0); if (q > MAPW_LIVE.stall) restart('no word for ' + Math.round(q / 1000) + ' s'); } else if (performance.now() - t0 > 20000) { fail('timeout'); return null; } } if (j.state !== 1) return null; /* MAPW_LIVE: given up on only after stall ms of visible time with no word from the worker (it sends them while it paints) */")
edit(C, "    finally { if (!done) { j.drop(); ST.fell++; ST.why = j.rc.bad || (bad ? 'worker off' : 'dropped'); } } }",
        "    finally { if (!done) { j.drop(); ST.fell++; ST.again = !!(MAPW_LIVE && j.again && !j.rc.bad && !bad); ST.why = j.rc.bad || (bad ? 'worker off' : j.again ? 'worker restarted (' + ST.rs + ')' : 'dropped'); } } }")
edit(C, "+ `const MAPC_CFG = ${JSON.stringify(MAP_CACHE || null)};\\n${mapcKeyOf}\\n` +",
        "+ `const MAPC_CFG = ${JSON.stringify(MAP_CACHE || null)};\\nconst MAPW_PROG = ${MAPW_LIVE ? +MAPW_LIVE.prog : 0};\\n${mapcKeyOf}\\n` + /* (MAPW_LIVE: how often it sends a note) */")

# --- retry once in a new worker ---
edit(C, "function* paintCourseSteps(chunk = false) { if (chunk && mapwOn()) { const it = MAPW.paint(paintCourseSteps0, MAP.W, MAP.H, chunk); const cv = yield* it; if (cv) return cv; }",
        "function* paintCourseSteps(chunk = false) { if (chunk && mapwOn()) for (let k = 0; ; k++) { const it = MAPW.paint(paintCourseSteps0, MAP.W, MAP.H, chunk); const cv = yield* it; if (cv) return cv; if (!(MAPW_LIVE && MAPW.st.again && k < MAPW_LIVE.retry && mapwOn())) break; MAPW.st.retried++; } /* (MAPW_LIVE: a job dropped by a worker restart is recorded again for the new worker) */")
edit(C, "  const ph = yield* MAPW.paint((chunk, wcv, wg) => greenTexG0(chunk, wcv, wg), W, H, true, { direct: true, noMini: true }); if (!ph",
        "  let ph = null; for (let k = 0; ; k++) { ph = yield* MAPW.paint((chunk, wcv, wg) => greenTexG0(chunk, wcv, wg), W, H, true, { direct: true, noMini: true }); if (ph || !(MAPW_LIVE && MAPW.st.again && k < MAPW_LIVE.retry && mapwOn())) break; MAPW.st.retried++; } /* (MAPW_LIVE: retried in a new worker) */ if (!ph")

# --- main-thread painting of a waste bed in slices ---
edit(C, "const brk = n => chunk && ++brkN % n === 0, S4 = BUILD_SLICE4 && chunk && S4_BG; /* (BUILD_SLICE4) */",
        "const brk = n => chunk && ++brkN % n === 0, S4 = BUILD_SLICE4 && chunk && S4_BG; /* (BUILD_SLICE4) */ const fbOn = !!(MAP_FB_SLICE && S4 && !wg), fbT = () => fbOn && performance.now() - STEP_T0 > MAP_FB_SLICE.ms, slT = () => !!(MAP_FB_SLICE && S4) && performance.now() - STEP_T0 > MAP_FB_SLICE.ms, fbA = a => fbOn && (++a.c >= a.n || fbT()), fbE = a => { flushCv(cv); const dt = performance.now() - STEP_T0; a.n = Math.max(1, Math.min(a.max, Math.round(a.c * MAP_FB_SLICE.ms / Math.max(.25, dt)) || 1)); a.c = 0; }; /* MAP_FB_SLICE (painted here, sliced): fbT, this step is over its time (slT: also when written down for the worker); fbA / fbE, a run of draws sized so the step with its flush fits */")
edit(C, "    for (let i = 0, n = A / 30; i < n; i++) { const r = (1.5 + Rw() * 4.5) * yd; g.fillStyle = labHexA(mot[(Rw() * mot.length) | 0], .28 + Rw() * .2); g.beginPath(); g.ellipse(rx(), ry(), r, r * (.55 + Rw() * .45), Rw() * 3, 0, 7); g.fill(); if (brk(120)) yield flushCv(cv); }",
        "    const fa = { n: 8, c: 0, max: 120 }, fd = { n: 4, c: 0, max: 60 }, fs = { n: 2, c: 0, max: 30 }, ft = { n: 2, c: 0, max: 1e9 }; for (let i = 0, n = A / 30; i < n; i++) { const r = (1.5 + Rw() * 4.5) * yd; g.fillStyle = labHexA(mot[(Rw() * mot.length) | 0], .28 + Rw() * .2); g.beginPath(); g.ellipse(rx(), ry(), r, r * (.55 + Rw() * .45), Rw() * 3, 0, 7); g.fill(); if (fbOn) { if (fbA(fa)) { fbE(fa); yield; } } else if (brk(120)) yield flushCv(cv); } /* (MAP_FB_SLICE: fa, and fd / fs / ft for the dabs, the straw and the risers below) */")
edit(C, "g.arc(x, y, .16 * yd, 0, 7); } g.fill(); if (brk(60)) yield flushCv(cv); }",
        "g.arc(x, y, .16 * yd, 0, 7); } g.fill(); if (fbOn) { if (fbA(fd)) { fbE(fd); yield; } } else if (brk(60)) yield flushCv(cv); } /* (MAP_FB_SLICE) */")
edit(C, "g.strokeStyle = 'rgba(112,58,22,.5)'; g.lineWidth = 1; g.stroke(); if (brk(30)) yield flushCv(cv); }",
        "g.strokeStyle = 'rgba(112,58,22,.5)'; g.lineWidth = 1; g.stroke(); if (fbOn) { if (fbA(fs)) { fbE(fs); yield; } } else if (brk(30)) yield flushCv(cv); } /* (MAP_FB_SLICE) */")
edit(C, "g.moveTo(x + r, y); g.ellipse(x, y, r, r * .62, an, 0, 7); H2.push(x - .1 * yd, y - .09 * yd, r * .7, an); } g.fill(); g.fillStyle = T.hi; g.beginPath(); for (let i = 0; i < H2.length; i += 4) { g.moveTo(H2[i] + H2[i + 2], H2[i + 1]); g.ellipse(H2[i], H2[i + 1], H2[i + 2], H2[i + 2] * .5, H2[i + 3], 0, 7); } g.fill();",
        "g.moveTo(x + r, y); g.ellipse(x, y, r, r * .62, an, 0, 7); H2.push(x - .1 * yd, y - .09 * yd, r * .7, an); if (slT()) yield; } g.fill(); g.fillStyle = T.hi; g.beginPath(); for (let i = 0; i < H2.length; i += 4) { g.moveTo(H2[i] + H2[i + 2], H2[i + 1]); g.ellipse(H2[i], H2[i + 1], H2[i + 2], H2[i + 2] * .5, H2[i + 3], 0, 7); if (slT()) yield; } g.fill(); /* (MAP_FB_SLICE: the paths built across slices (painted here: a rotated ellipse costs as much as the path so far; written down for the worker: up to 200 ms of numbers on Pine Valley 17)) */")
edit(C, "g.moveTo(px + r, py); g.arc(px, py, r, 0, 7); } g.fill(); }\n      if (S4) yield flushCv(cv); }",
        "g.moveTo(px + r, py); g.arc(px, py, r, 0, 7); } g.fill(); if (fbOn && fbA(ft)) { fbE(ft); yield; } } /* (MAP_FB_SLICE) */\n      if (S4) yield flushCv(cv); }")

# --- HOLESYS: when the step began ---
edit('src/js/gm-loop.js', "  function step(HD) { const t0 = performance.now(); BOOT_JOB",
     "  function step(HD) { const t0 = performance.now(); STEP_T0 = t0; /* (MAP_FB_SLICE) */ BOOT_JOB")

# --- ?prof ---
edit('src/js/gm-prof.js', "· fell back ${M.fell}${M.why ? ' (last: ' + M.why + ')' : ''}",
     "· fell back ${M.fell}${M.why ? ' (last: ' + M.why + ')' : ''}${M.restarts ? ' · restarted ' + M.restarts + (M.rs ? ' (last: ' + M.rs + ')' : '') + (M.retried ? ' · retried ' + M.retried : '') : ''}${M.wmax ? ' · longest job ' + (M.wmax / 1000).toFixed(1) + ' s' : ''}")

f = R / 'src/index.html'; s = f.read_text(); s2 = re.sub(r"BUILD = 'v[0-9.]+'", "BUILD = 'v0.33'", s, count=1)
if s2 != s: f.write_text(s2)
