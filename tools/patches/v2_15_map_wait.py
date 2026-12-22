#!/usr/bin/env python3
"""MAP_READY.boot (Neil 22 Dec 15:11, yes): a slow connection never holds up the loading screen, nor a hole someone is waiting for: a ready-made map is then waited for at most `boot` ms from when it was asked for, and
painted after that (the download still finishes, so the browser has it for next time). The first holes' maps are asked for as the boot starts building, all at once, not each when its turn comes. Between holes, with
nobody waiting: `wait`, as v2.13. Still only with ?maps. Idempotent; needs v2_13_map_ready.py first."""
import os, re
R = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
def edit(f, a, b):
    p = os.path.join(R, f); s = open(p, encoding='utf-8').read()
    if b in s: return
    assert s.count(a) == 1, (f, s.count(a), a[:90]); open(p, 'w', encoding='utf-8').write(s.replace(a, b))
S = 'src/js/gm-scenery.js'
edit('src/js/gm-flags.js', "? { wait: 8000 } : null; /* MAP_READY", "? { wait: 8000, boot: 2000 } : null; /* (boot: ms from asking, under the loading screen or with someone waiting for the hole) */ /* MAP_READY")
edit(S, "else setTimeout(() => MRD.P.delete(k), 30000); }); return P; }", "else setTimeout(() => MRD.P.delete(k), 30000); if (P.v && P.gone) { P.v = null; MRD.P.delete(k); } /* (painted meanwhile) */ }); return P; }\nfunction mrBoot() { if (!MAP_READY || MRD.boot) return; MRD.boot = true; try { for (const id in MAP_READY_LIST) if (COURSE_DEF[id] && !COURSE_DEF[id].dev && COURSE_DEF[id].holes) { const f = NINE.first(id), H = COURSE_DEF[id].list || (COURSE_DEF[id].list = COURSE_DEF[id].holes()), n = H[f - 1] && H[f - 1].n; if (n && mrHas(id, n)) mrGet(id, n); } } catch (e) { console.warn('MAP_READY: ' + (e && e.message)); } } /* the first holes' maps asked for at once */")
edit(S, "const P = mrGet(cid, n), t0 = performance.now(); while (!P.t1 && performance.now() - t0 < MAP_READY.wait) {", "const P = mrGet(cid, n), t0 = performance.now(), hurry = () => { try { return BOOT_HOLD || HOLESYS.busy; } catch (e) { return true; } }; while (!P.t1 && (hurry() ? performance.now() - P.t0 < MAP_READY.boot : performance.now() - t0 < MAP_READY.wait)) {")
edit(S, "if (!P.t1) MRD.late++; const r = P.v; if (!r ||", "if (!P.t1) { MRD.late++; P.gone = true; MRD.log.push(cid + '-' + n + ' painted instead'); return null; } const r = P.v; if (!r ||")
edit(S, "MAPW.st.out = true; /* (MAP_ASIDE: the build goes on meanwhile) */ yield HATCH_WAIT; }", "MAPW.st.out = true; /* (MAP_ASIDE: the build goes on meanwhile) */ let on = false; try { yield HATCH_WAIT; on = true; } finally { if (!on) { P.gone = true; if (P.t1) MRD.P.delete(cid + '-' + n); } } } /* (dropped while waiting: not kept in memory) */")
edit(S, "if (!(MENU && MENU.on) && mrHas(cid, n + 1)) mrGet(cid, n + 1);", "try { if (!MENU.on && !BOOT_HOLD && mrHas(cid, n + 1)) mrGet(cid, n + 1); } catch (e) {}")
edit('src/js/gm-loop.js', "function bootPump0() { const A = BOOT_ASYNC,", "function bootPump0() { mrBoot(); /* MAP_READY */ const A = BOOT_ASYNC,")
p = os.path.join(R, 'src/index.html'); t = open(p, encoding='utf-8').read(); u = re.sub(r"BUILD = 'v[0-9.]+'", "BUILD = 'v2.15'", t, count=1)
if u != t: open(p, 'w', encoding='utf-8').write(u)
print('MAP_READY.boot applied')
