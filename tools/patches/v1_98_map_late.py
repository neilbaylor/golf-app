"""MAPC_LATE (perf, 21 Dec; Neil's v1.86 slow-tablet ?prof log: "the boot's own map: painted (not read in time; 443+37 ms to write down + hash, read not done)": the device had kept that very painting,
but the start-up runs straight through, so the read couldn't come in, and it was painted again). The key is known without the pixels: when the kept painting is the right one and only its read is still
on the way, the first hole is built with a stand-in and the picture is taken in when the read is done, while the other courses' first holes build, or at the latest when they are done, before anything is
drawn. No wait is added: not read by then, or unreadable: painted then, as before. The first open on a device, and a kept painting with another key: exactly as before. MAPC_LATE = false: as v1.93."""
import sys
F = {}
def sub(p, a, b, n=1):
    s = F.get(p) or open(p, encoding='utf-8').read(); assert s.count(a) == n, (p, s.count(a), a[:100]); F[p] = s.replace(a, b)
C, L = 'src/js/gm-course.js', 'src/js/gm-loop.js'
if 'MAPC_LATE' in open(C, encoding='utf-8').read(): sys.exit('already in')
KEPT = "if (v && v.buf && v.w === W && v.h === H && v.buf.byteLength === W * H * 4 && !!v.pre === r.pre) {\n    const cv = new OffscreenCanvas(MAP.W, MAP.H); cv.width = MAP.W; cv.height = MAP.H; const g = cv.getContext('2d', COURSE_CPU ? { willReadFrequently: true } : undefined); if (COURSE_CPU) CPU_CV.add(cv); /* (as paintCourseSteps0 makes it: MAP_OFFSCREEN, COURSE_CPU) */\n    g.putImageData(new ImageData(new Uint8ClampedArray(v.buf), W, H), 0, 0); if (r.pre) mapCup(g); /* (opaque: put back exactly; MAPC_PRE: then the cup, as the painting ends) */\n    try { MAPW.post({ t: 'touch', key: r.key, size: v.buf.byteLength }); } catch (e) {} MAPW.st.sync = 'kept (' + tm + ')'; BMARK('map: kept'); return { cv }; }"
sub(C, KEPT, """const kc = mapcKept(v, r, W, H); if (kc) { MAPW.st.sync = 'kept (' + tm + ')'; BMARK('map: kept'); return { cv: kc }; }
  if (MAPC_LATE && BOOT_ASYNC && HS && HS.ud && P && P.k === r.key && P.c === CID && P.h === HOLE_N && !P.t1) { window.__mapcPF = P; return { late: { P, r, W, H, tm } }; } /* MAPC_LATE: the right one, still being read */""")
sub(C, "function mapcSync(chunk) { /* MAPC_SYNC:", """const MAPC_LATE = true; /* MAPC_LATE (Neil's v1.86 slow-tablet ?prof log, 21 Dec: the boot painted its own first hole's map again although the device had kept it: 'not read in time'): the kept painting's key is known before its pixels are in; if only the read is still on the way, the hole is built with a stand-in and the picture is taken in when it comes, while the other courses' first holes build, or painted when they're done if it hasn't come. Nothing is drawn before that; no wait is added. false = as v1.93 */
let MAPC_PC; /* MAPC_LATE: mapcSync's answer, asked ahead by mapAsideG (undefined: not asked) */
function mapcKept(v, r, W, H) { /* MAPC_SYNC: the kept pixels in the canvas the painting would have made; null: none, or not a whole one */
  if (!(v && v.buf && v.w === W && v.h === H && v.buf.byteLength === W * H * 4 && !!v.pre === r.pre)) return null;
  const cv = new OffscreenCanvas(MAP.W, MAP.H); cv.width = MAP.W; cv.height = MAP.H; const g = cv.getContext('2d', COURSE_CPU ? { willReadFrequently: true } : undefined); if (COURSE_CPU) CPU_CV.add(cv); /* (as paintCourseSteps0 makes it: MAP_OFFSCREEN, COURSE_CPU) */
  g.putImageData(new ImageData(new Uint8ClampedArray(v.buf), W, H), 0, 0); if (r.pre) mapCup(g); /* (opaque: put back exactly; MAPC_PRE: then the cup, as the painting ends) */
  try { MAPW.post({ t: 'touch', key: r.key, size: v.buf.byteLength }); } catch (e) {} return cv; }
function mapLateIn(force) { /* MAPC_LATE: the hole on screen's picture, if its read is done (force: now, painted if it isn't); the boot's own pass over it and its mini map as steps() makes them */
  const A = HS && HS.ud && HS.ud.mapLate; if (!A || (!A.P.t1 && !force)) return false; HS.ud.mapLate = null; if (window.__mapcPF === A.P) window.__mapcPF = null; const { P, r, W, H, tm } = A, bs = BUILD_SYNC, s4 = S4_BG, run = it => { let q; do q = it.next(); while (!q.done); return q.value; }; BUILD_SYNC = true; S4_BG = false;
  try { let kc = null; try { kc = mapcKept(P.t1 ? P.v : null, r, W, H); } catch (e) { console.error(e); } P.v = null; const why = kc ? 'kept (' + tm + '; taken in late, read in ' + Math.round(P.t1 - P.t0) + ' ms)' : 'painted (' + (P.t1 ? 'kept one unreadable' : 'not read in time') + '; ' + tm + ')'; BMARK(kc ? 'map: kept (late)' : 'map: painted late');
    let im = kc ? run(labPostPaintG(kc)) : null; if (!im) { MAPC_PC = !kc && P.t1 ? { st: { key: r.key, pre: r.pre, W, H } } : null; im = run(mapPostG(BUILD_CHUNK2)); } /* (unreadable: painted and kept again, as mapcSync has it) */ MAPW.st.sync = why; courseTex.image = im; courseTex.needsUpdate = true; /* (whatever was drawn meanwhile, this goes up) */ HS.mini = BUILD_CHUNK3 ? run(MINI.makeG(4)) : MINI.make(); MINI.use(HS.mini); } finally { MAPC_PC = undefined; BUILD_SYNC = bs; S4_BG = s4; } return true; }
function mapcSync(chunk) { /* MAPC_SYNC:""")
sub(C, "try { pc = mapcSync(chunk); } catch (e) { pc = null; }", "try { pc = MAPC_PC !== undefined ? MAPC_PC : mapcSync(chunk); } catch (e) { pc = null; } MAPC_PC = undefined; /* (MAPC_LATE: asked already) */")
sub(C, "  if (!MAP_ASIDE || !mapwOn() || !HS || !HS.ud) return yield* mapPostG(BUILD_CHUNK2);", "  if (MAPC_LATE && mapcSyncOn(BUILD_CHUNK2)) { let pc = null; try { pc = mapcSync(BUILD_CHUNK2); } catch (e) { pc = null; } if (pc && pc.late) { HS.ud.mapLate = pc.late; return { width: pc.late.W, height: pc.late.H }; } MAPC_PC = pc; } /* MAPC_LATE: a stand-in, the picture later */\n  if (!MAP_ASIDE || !mapwOn() || !HS || !HS.ud) return yield* mapPostG(BUILD_CHUNK2);")
sub(L, "HS.mini = BUILD_CHUNK3 ? yield* MINI.makeG(4) : MINI.make();", "HS.mini = HS.ud.mapLate ? { base: document.createElement('canvas'), bs: 384 / MAP.W } /* MAPC_LATE: made with the picture */ : BUILD_CHUNK3 ? yield* MINI.makeG(4) : MINI.make();")
sub(L, "  function bootPump0() { const A = BOOT_ASYNC, t0 = performance.now();\n", "  function bootPump0() { const A = BOOT_ASYNC, t0 = performance.now(); if (MAPC_LATE) mapLateIn(false); /* the first hole's kept map, if its read is done */\n")
sub(L, "  function bootDone() { BOOT_HOLD = false;", "  function bootDone() { if (MAPC_LATE) try { mapLateIn(true); } catch (e) { console.error(e); } /* (before anything is drawn) */ BOOT_HOLD = false;")
sub(L, "finally { try { window.__mapcPF = null; } catch (e) {} /* MAPC_SYNC: the early read let go */", "finally { if (MAPC_LATE && !BA.p) try { mapLateIn(true); } catch (e) { console.error(e); } try { if (!(HS && HS.ud && HS.ud.mapLate)) window.__mapcPF = null; } catch (e) {} /* MAPC_SYNC: the early read let go (MAPC_LATE: unless it's waited for) */")
sub(L, "  function* glPaint() {", "  function* glPaint() { if (MAPC_LATE) mapLateIn(true);")
sub(C, "if (HS.ud.mapAside) HS.ud.mapAside.tex = courseTex; /* MAP_ASIDE */", "if (HS.ud.mapAside) HS.ud.mapAside.tex = courseTex; /* MAP_ASIDE */ if (HS.ud.mapLate) courseTex.version = 0; /* MAPC_LATE: three sends nothing for it till its picture is in (as TEX_WORKER2's) */")
for p, s in F.items(): open(p, 'w', encoding='utf-8').write(s)
print('MAPC_LATE in')

import re  # (the label, for the ship)
q = 'src/index.html'; t = open(q, encoding='utf-8').read(); u = re.sub(r"BUILD = 'v[0-9.]+'", "BUILD = 'v1.98'", t, count=1)
if u != t: open(q, 'w', encoding='utf-8').write(u)
