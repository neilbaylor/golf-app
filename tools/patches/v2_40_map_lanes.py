#!/usr/bin/env python3
"""MAP_LANES (Neil 23 Dec 16:17: his tablet's loading 12-16 s on 19-21 Dec, 30 s on v2.35): since v2.10 the opening hole's map is painted by the one map worker, behind or ahead of the other five courses' maps, so on a slow tablet six
paintings of 1-4 s each ran one after another while its other cores did nothing. Under the loading screen the maps now go to up to three workers (by the device's cores), each to the least busy; the extra ones end once the home screen is up.
The same paintings, the same store. 1 = as v2.38. Idempotent."""
import os, re
R = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
def edit(f, a, b, n=1):
    p = os.path.join(R, f); s = open(p, encoding='utf-8').read()
    if b in s: return
    assert s.count(a) == n, (f, s.count(a), a[:100]); open(p, 'w', encoding='utf-8').write(s.replace(a, b))
C = 'src/js/gm-course.js'
if 'const MAP_LANES = ' in open(os.path.join(R, C), encoding='utf-8').read(): print('MAP_LANES applied'); raise SystemExit  # (a later patch, v2.40, changes these lines: applied already)
edit(C, "__SP.MAPW = () => ((() => { /* MAP_WORKER: the worker and its jobs */", """const MAP_LANES = (() => { try { const n = navigator.hardwareConcurrency || 2; return n >= 8 ? 3 : n >= 4 ? 2 : 1; } catch (e) { return 1; } })(); /* MAP_LANES (Neil's tablet, 23 Dec): how many workers paint the opening maps side by side under the loading screen. 1 = one, as v2.38 */
const MWL = { L: [], tm: 0, n: 0 }; /* MAP_LANES: the extra workers, the timer that ends them, maps they painted (?prof) */
function mapwLane() { /* the painter for the next map: under the loading screen the least busy, else the usual one */
  if (MAP_LANES < 2 || !BOOT_HOLD || !MAPW.ok()) return MAPW; while (MWL.L.length < MAP_LANES - 1) MWL.L.push(__SP.MAPW(MAPW.st)); let b = MAPW; for (const l of MWL.L) if (l.busy < b.busy && !l.bad && l.ok()) b = l; if (b !== MAPW) MWL.n++;
  if (!MWL.tm) { const go = () => { if (BOOT_HOLD || MWL.L.some(l => l.busy)) { MWL.tm = setTimeout(go, 3000); return; } MWL.tm = 0; for (const l of MWL.L) l.end(); MWL.L = []; }; MWL.tm = setTimeout(go, 3000); } return b; }
__SP.MAPW = S0 => ((() => { /* MAP_WORKER: the worker and its jobs */ /* (MAP_LANES: S0, the first one's counts, shared) */""")
edit(C, "  const ST = { done: 0, fell: 0, why: '', restarts: 0, fails: 0, again: false, retried: 0 };", "  const ST = S0 || { done: 0, fell: 0, why: '', restarts: 0, fails: 0, again: false, retried: 0 };")
edit(C, "try { for (const S of [NEEDLES, FESCUE_TILE]) if (S.st === 0) S.st = null; } catch (e) {} }", "if (!S0) try { for (const S of [NEEDLES, FESCUE_TILE]) if (S.st === 0) S.st = null; } catch (e) {} }")
edit(C, "ok: () => !!get(), get bad() { return bad; }, st: ST,", "ok: () => !!get(), get bad() { return bad; }, get busy() { return jobs.size; }, end() { if (jobs.size) return; try { if (w) w.terminate(); } catch (e) {} w = null; bad = true; } /* MAP_LANES */, st: ST,")
edit(C, "const it = MAPW.paint(paintCourseSteps0, MAP.W, MAP.H, chunk);", "const it = mapwLane().paint(paintCourseSteps0, MAP.W, MAP.H, chunk); /* MAP_LANES */")
P = 'src/js/gm-prof.js'; edit(P, "maps painted there ${", "${MAP_LANES > 1 ? `${MAP_LANES} painters while loading (${MWL.n} maps by the extra ones) · ` : ''}maps painted there ${")
p = os.path.join(R, 'src/index.html'); t = open(p, encoding='utf-8').read(); u = re.sub(r"BUILD = 'v[0-9.]+'", "BUILD = 'v2.40'", t, count=1)
if u != t: open(p, 'w', encoding='utf-8').write(u)
print('MAP_LANES applied')
