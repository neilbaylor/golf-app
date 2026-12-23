#!/usr/bin/env python3
"""BOOT_WIDE (Neil 23 Dec: his tablet's loading 30 s on v2.35; 12 s on v1.86): under the loading screen (1) the opening hole's map was written down for the map worker 60 ms at a time, once per 400 ms run of the other courses' builds, and only after
the first frames, so the worker started on it late (his log: asked at 5.4 s, in at 18.3 s); it's now written down straight after the opening hole is built, in one go. (2) Only the first two unfinished courses were worked on; when both waited
for the worker the page slept, and the other courses' greens and maps hadn't been asked for yet. Every course now moves whenever it can, in the same order. (3) With more than one painter (MAP_LANES) the greens and Coniferous's floor pass go to a free painter too (they queued behind the opening map on the first one, and each course's build waits
for its green), and a tile being drawn counts as work. The same builds, paintings and pictures. false = as v2.39. Idempotent."""
import os, re
R = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
def edit(f, a, b, n=1):
    p = os.path.join(R, f); s = open(p, encoding='utf-8').read()
    if b in s: return
    assert s.count(a) == n, (f, s.count(a), a[:100]); open(p, 'w', encoding='utf-8').write(s.replace(a, b))
L, C = 'src/js/gm-loop.js', 'src/js/gm-course.js'
edit(L, "const BOOT_ASYNC = { ms: 400, idle: 4, par: 2, green: true };", "const BOOT_ASYNC = { ms: 400, idle: 4, par: 2, green: true };\nconst BOOT_WIDE = true; /* BOOT_WIDE (Neil's tablet, 23 Dec): under the loading screen the opening hole's map is written down for the worker at once, and every course's build moves whenever it can (not only the first par of them). The same builds in the same order. false = as v2.39 */")
edit(L, "for (const J of L.slice(0, A.par)) { do step(J);", "for (const J of (BOOT_WIDE ? L : L.slice(0, A.par))) { do step(J);")
edit(L, "try { if (!(HS && HS.ud && HS.ud.mapLate)) window.__mapcPF = null; } catch (e) {} /* MAPC_SYNC: the early read let go (MAPC_LATE: unless it's waited for) */", "if (BOOT_WIDE && MAPC_LATE && BA.p) try { mapLateIn(false); } catch (e) { console.error(e); } /* BOOT_WIDE: the opening hole's map on its way to the worker now, not after the first frames */ try { if (!(HS && HS.ud && HS.ud.mapLate)) window.__mapcPF = null; } catch (e) {} /* MAPC_SYNC: the early read let go (MAPC_LATE: unless it's waited for) */")
edit(C, "if (!r.done && r.value === HATCH_WAIT) return false; } while (!r.done && performance.now() - t0 < 60); if (!r.done) return false;", "if (!r.done && r.value === HATCH_WAIT) return false; } while (!r.done && performance.now() - t0 < (BOOT_WIDE && BOOT_HOLD ? BOOT_ASYNC.ms : 60)); /* (BOOT_WIDE: under the loading screen, in one go) */ if (!r.done) return false;")
edit(C, "let b = MAPW; for (const l of MWL.L) if (l.busy < b.busy && !l.bad && l.ok()) b = l; if (b !== MAPW) MWL.n++;", "let b = MAPW, bn = MAPW.busy; if (BOOT_WIDE) try { for (const S of [NEEDLES, FESCUE_TILE]) if (S && S.st === 0) bn++; } catch (e) {} /* (BOOT_WIDE: a tile it's drawing counts) */ for (const l of MWL.L) if (l.busy < bn && !l.bad && l.ok()) { b = l; bn = l.busy; } if (b !== MAPW) MWL.n++;")
edit(C, "ph = yield* MAPW.paint((chunk, wcv, wg) => greenTexG0(chunk, wcv, wg), W, H, true, { direct: true, noMini: true });", "ph = yield* (BOOT_WIDE ? mapwLane() : MAPW).paint((chunk, wcv, wg) => greenTexG0(chunk, wcv, wg), W, H, true, { direct: true, noMini: true }); /* (BOOT_WIDE: a green goes to a free painter too) */")
edit('src/js/gm-scenery.js', "const nb = yield* MAPW.pv({ w: W, h: H,", "const nb = yield* (BOOT_WIDE ? mapwLane() : MAPW).pv({ w: W, h: H,")
p = os.path.join(R, 'src/index.html'); s = open(p, encoding='utf-8').read(); s2 = re.sub(r"BUILD = 'v[0-9.]+'", "BUILD = 'v2.41'", s, count=1)
if s2 != s: open(p, 'w', encoding='utf-8').write(s2)
print('BOOT_WIDE applied')
