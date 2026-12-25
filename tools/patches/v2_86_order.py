#!/usr/bin/env python3
"""ORDER_NEXT (ON; ?noorder = as v2.85) + NEXT_CATCH (?catchup, OFF) + PROF_ORDER (?prof only): in a round the next hole's background build comes first.

Neil's tablets (Adreno 619, Mali-G615, 90 Hz): the next hole 'NOT built' at the swap, waits of 0.25-3.4 s.

ORDER_NEXT. tick() took the FIRST unfinished job in the jobs list (the order they were started in). In a round the list also holds the other courses' first holes
(BOOT_ALL) and the current course's first hole built again on the round's pins (KEEP_HOME1): started at one swap, they sit AHEAD of the next hole started at the
swap after it, so the next hole waited behind them (and behind any of them that was waiting on a painter). Now, in a round (not on the home screen, not a hole
that is waited for, not ?lean's own order), the next hole's job is picked first whenever it is unfinished; the others follow in the old order. The same jobs run
the same steps under the same budgets in the same kinds of frame: only which job goes first changes. ?noorder = the list's order, as v2.85.

NEXT_CATCH (?catchup or ?catchup=<ms>, OFF: it raises the build's time in moving frames, which this machine cannot judge). See the flag's comment in gm-loop.js.

PROF_ORDER: each 'hole swaps' line also says, for the hole played before it: when the next hole's build began, how many frames it was held and why, how long it
waited on a painter / the chip, and every job that had build frames (so a job that took frames while the next hole was unfinished shows by name)."""
import os, sys
R = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
LOOP, PROF = 'src/js/gm-loop.js', 'src/js/gm-prof.js'


def rd(rel): return open(os.path.join(R, rel), encoding='utf-8').read()


if 'const ORDER_NEXT' in rd(LOOP):
    print('v2_86_order: already applied'); sys.exit(0)


def edit(rel, a, b, n=1):
    p = os.path.join(R, rel); s = open(p, encoding='utf-8').read()
    assert s.count(a) == n, (rel, a[:70], s.count(a)); s = s.replace(a, b); open(p, 'w', encoding='utf-8').write(s)


# 1. the switches: their own statements, before AHEAD_GPU's
edit(LOOP, "const AHEAD_GPU = true;",
     "const ORDER_NEXT = !/[?&]noorder\\b/.test(location.search); /* ORDER_NEXT (v2.86; Neil's tablets, 25 Dec: the next hole 'NOT built' at the swap, 0.25-3.4 s under the pill): the background build took the first unfinished job in the order the jobs were started, and in a round the other courses' first holes (BOOT_ALL) and the course's own first hole built again on the round's pins (KEEP_HOME1) are started a swap earlier than the next hole, so they went first. In a round the next hole's job now goes first whenever it is unfinished; the others after it, in the old order. The same jobs, steps, budgets and kinds of frame: only which job has the frame. ?noorder = as v2.85 */\n"
     "const NEXT_CATCH = (() => { const m = /[?&]catchup(?:=([0-9.]+))?(?:&|$)/.exec(location.search); return m ? { ms: Math.min(4, +m[1] > 0 ? +m[1] : 2), at: .3, hole: 20000, late: .02, n: 60, settle: true } : null; })(); /* NEXT_CATCH (v2.86, ?catchup or ?catchup=<ms>; OFF: to try on Neil's 90 Hz tablets, whose reports show a 17-25 s hole giving the next hole's build 150-220 of its ~1800 frames and 300-800 ms, when it needs 450-900 ms on the Mali and 800-1350 on the Adreno): BUILD_BUSY's share in a moving frame is half a refresh less the game's own frame work (the most of the last 4 frames), often nothing at 90 Hz. With ?catchup the next hole's script steps (never its trip to the graphics chip, which keeps its one step a frame after its 4 s wait) get at least ms (2; 4 at most) in BUILD_BUSY's moments only (ball in the air or rolling, camera moves, the fly-over, the result card: never a swing, a finger down or within 250 ms of a touch), rising from 1 ms once `at` of a `hole`-ms hole has gone to ms at its end (ms at once on the green), and only while (a) no frame came late in the last few (BUILD_ADAPT's back-off above .7, no hold) and (b) the frames it raised have not come late more often than the moving frames that built nothing, by more than `late` (both counted as it goes, the last ~600 of each; after n raised frames; when it stops it tries again some seconds later). settle: after a hole that was NOT built at its swap the next hole's script steps start after 1.5 s as after a built one, not 4 s (its trip to the chip still waits the 4 s). It takes ?busyfloor's place (that is a flat floor in flight frames only, with rule (a) alone): with both in the link the larger applies in flight. ?prof's 'hole swaps' lines and summary say what it added and both late rates. null = as v2.85 */\n"
     "const AHEAD_GPU = true;")

# 2. inside HOLESYS: the pick, and ?prof's notes
edit(LOOP, "  const keyOf = (cid, i) => cid + ':' + i;\n",
     "  const keyOf = (cid, i) => cid + ':' + i;\n"
     "  function ordNext() { /* ORDER_NEXT: in a round, the next hole's unfinished job (null: none, or not in a round) */ if (!cur || MENU.on || INTRO.on) return null; for (let k = 1; k <= AHEAD; k++) { const j = jobs.get(keyOf(cur.cid, cur.i + k)); if (j && !j.ready) return j; } return null; }\n"
     "  const OR = { t0: 0, st: -1, h: [0, 0, 0, 0, 0], ia: 0, ig: false, idP: 0, idG: 0, j: {}, on: 0, om: 0, cf: 0, cm: 0, dn: -1, pc: -1, ab: [[0, 0], [0, 0], [0, 0]], cx: 0 }; /* PROF_ORDER (?prof): since the last swap: when the next hole's build began; frames it was held (start wait, chip wait, protected moment, no room, another job first); its waits on a painter / the chip; each job's frames and ms; frames and ms other jobs had while it was unfinished; NEXT_CATCH's frames and added ms */\n"
     "  function ordHeld(HD, W, r) { if (!SWAPP || W) return; const N = ordNext(); if (N && (N === HD || r === 4)) OR.h[r]++; }\n"
     "  function ordRan(HD, W, d, now) { if (!SWAPP) return; const N = W ? null : ordNext(), e = OR.j[HD.key] || (OR.j[HD.key] = [0, 0, 0]); e[0]++; e[1] += d; if (HD.idle) e[2]++; if (HD.ready && N === null && !W && cur && HD.key === keyOf(cur.cid, cur.i + 1) && OR.dn < 0) OR.dn = performance.now() - OR.t0;\n"
     "    if (N && N !== HD) { OR.on++; OR.om += d; OR.h[4]++; } if (N === HD || (!W && HD.ready && OR.ia && OR.ik === HD.key)) { if (OR.st < 0) OR.st = performance.now() - OR.t0; if (HD.idle && !HD.ready) { if (!OR.ia) { OR.ia = performance.now(); OR.ig = !!HD.gpu; OR.ik = HD.key; } } else if (OR.ia) { OR[OR.ig ? 'idG' : 'idP'] += performance.now() - OR.ia; OR.ia = 0; } } }\n"
     "  function ordTake() { const t = performance.now(); if (OR.ia) { OR[OR.ig ? 'idG' : 'idP'] += t - OR.ia; OR.ia = 0; } const o = { s: (t - OR.t0) / 1000, st: OR.st, dn: OR.dn, h: OR.h.slice(), idP: OR.idP, idG: OR.idG, j: OR.j, on: OR.on, om: OR.om, cf: OR.cf, cm: OR.cm, ab: OR.ab.map(a => a.slice()), first: !OR.t0 }; OR.t0 = t; OR.st = -1; OR.dn = -1; OR.h = [0, 0, 0, 0, 0]; OR.idP = OR.idG = 0; OR.j = {}; OR.on = OR.om = OR.cf = OR.cm = 0; return o; }\n"
     "  function catchB(now) { /* NEXT_CATCH: this moving frame's floor for the next hole's script steps (0: none) */ const C = NEXT_CATCH, A = OR.ab; if (FB.hold > 0 || FB.scale < .7) return 0; if (A[2][0] >= C.n && A[2][1] / A[2][0] > (A[0][0] > 50 ? A[0][1] / A[0][0] : 0) + C.late) { if (++OR.cx % 300 === 0) { A[2][0] /= 2; A[2][1] /= 2; } return 0; } /* (b): raised frames come late more often than plain ones: none, and another try later */ let green = false; try { green = !!G.ball && (G.mode === 'putt' || G.lie === 'green'); } catch (e) {} const u = green ? 1 : clamp(((now - AHEAD_DELAY.at) / C.hole - C.at) / (1 - C.at), 0, 1); return u > 0 || green ? Math.max(1, C.ms * u) : 0; }\n")

# 3. tick: the late-frame window NEXT_CATCH goes by (counted every frame, cheap), the pick, the notes
edit(LOOP, "    if (fbOn) fbStart(now); /* BUILD_ADAPT / WAIT_SLICE */ const wr0 =",
     "    const ol0 = FB.st.late; if (fbOn) fbStart(now); /* BUILD_ADAPT / WAIT_SLICE */ if (NEXT_CATCH) { if (OR.pc >= 0) { const a = OR.ab[OR.pc]; a[0]++; if (FB.st.late > ol0) a[1]++; if (a[0] > 600) { a[0] /= 2; a[1] /= 2; } } OR.pc = !want && cur && busyOK(now) && !calm(now) ? 0 : -1; } /* NEXT_CATCH: was the frame before late, by what it did (a moving frame that built nothing / built / built with the floor) */ const wr0 =")
edit(LOOP, "(AHEAD_DELAY.w || AHEAD_ALL)", "((AHEAD_DELAY.w && !(NEXT_CATCH && NEXT_CATCH.settle)) /* NEXT_CATCH settle */ || AHEAD_ALL)")
edit(LOOP, "LEAN_ROUND ? leanNext() : [...jobs.values()].find(j => !j.ready);",
     "LEAN_ROUND ? leanNext() : (ORDER_NEXT && ordNext()) /* ORDER_NEXT: in a round, the next hole first */ || [...jobs.values()].find(j => !j.ready);")
edit(LOOP, "&& now - AHEAD_DELAY.at < Math.max(SWAP_SETTLE.ms, AHEAD_DELAY.ms)) return; /* AHEAD_GPU */",
     "&& now - AHEAD_DELAY.at < Math.max(SWAP_SETTLE.ms, AHEAD_DELAY.ms)) { ordHeld(HD, W, 1); return; } /* AHEAD_GPU */")
edit(LOOP, ": AHEAD_DELAY.ms)) return; /* AHEAD_ALL */",
     ": AHEAD_DELAY.ms)) { ordHeld(HD, W, 0); return; } /* AHEAD_ALL */")
edit(LOOP, "if (!W && !cm && !hm && !bz) return;",
     "if (!W && !cm && !hm && !bz) { ordHeld(HD, W, 2); return; }")
edit(LOOP, "if (budget < .5) return;",
     "let cb0 = 0; if (NEXT_CATCH && bz && !HD.gpu && HD === ordNext()) { const f = catchB(now); if (f > budget) { cb0 = budget > .5 ? budget : .01; budget = f; } } /* NEXT_CATCH (?catchup) */ if (budget < .5) { ordHeld(HD, W, 3); return; }")
edit(LOOP, "FB.bt += d; FB.st[k]++; FB.st[k + 'Ms'] += d; }",
     "FB.bt += d; FB.st[k]++; FB.st[k + 'Ms'] += d; ordRan(HD, W, d, now); if (cb0) { OR.cf++; OR.cm += Math.max(0, d - cb0); } if (NEXT_CATCH && OR.pc === 0 && bz) OR.pc = cb0 ? 2 : 1; /* PROF_ORDER */ }")
edit(LOOP, "cancel, ahead, forget, replay, isReady,", "cancel, ahead, forget, replay, isReady, ordTake, /* PROF_ORDER */")

# 4. ?prof: the notes taken at each swap, and printed on its line
edit(PROF, "P.sw.stg = r.stg || '';", "P.sw.stg = r.stg || ''; try { P.sw.ord = HOLESYS.ordTake(); } catch (e) {} /* PROF_ORDER */")
edit(PROF, "+ (w.stg ? `; this hole's build was at: ${w.stg}` : '') : ''))); } /* PROF_SWAP (PROF_TRUE: the build's share) */",
     "+ (w.stg ? `; this hole's build was at: ${w.stg}` : '') : '') + ordLine(w))); L.push(ordSum(P.swaps)); } /* PROF_SWAP (PROF_TRUE: the build's share) */")
edit(PROF, "'use strict';",
     "'use strict';\n"
     "function ordLine(w) { /* PROF_ORDER (v2.86): the next hole's build while the hole before was played */ const o = w.ord; if (!o || o.first) return ''; try { const J = Object.keys(o.j).map(k => `${k} ${o.j[k][0]} fr ${Math.round(o.j[k][1])} ms` + (o.j[k][2] ? ` (${o.j[k][2]} waiting)` : '')), h = o.h;\n"
     "  return ` || order: ${o.st < 0 ? 'this hole had no background step' : 'this hole began ' + (o.st / 1000).toFixed(1) + ' s after the swap' + (o.dn >= 0 ? ', done at ' + (o.dn / 1000).toFixed(1) + ' s' : '')}; held ${h[0]} fr start wait, ${h[1]} chip wait, ${h[2]} protected, ${h[3]} no room, ${h[4]} behind another job (${o.on} fr ${Math.round(o.om)} ms went to others first); waited on a painter ${Math.round(o.idP)} ms, on the chip ${Math.round(o.idG)} ms; jobs: ${J.join(', ') || 'none'}` + (NEXT_CATCH ? `; catch-up raised ${o.cf} fr by ${Math.round(o.cm)} ms` : ''); } catch (e) { return ''; } }\n"
     "function ordSum(S) { /* PROF_ORDER: the round's swaps in one line */ try { const R = S.filter(w => w.ord && !w.ord.first && w.bld && w.bld.s > 6 && Object.keys(w.ord.j).length), nb = R.filter(w => w.ready === false), sum = f => R.reduce((a, w) => a + f(w), 0);\n"
     "  return `  next hole first (ORDER_NEXT) ${ORDER_NEXT ? 'on' : 'off (?noorder)'} · catch-up (NEXT_CATCH, ?catchup) ${NEXT_CATCH ? 'on, ' + NEXT_CATCH.ms + ' ms: raised ' + sum(w => w.ord.cf) + ' frames by ' + Math.round(sum(w => w.ord.cm)) + ' ms' : 'off'}${NEXT_CATCH && S.length && S[S.length - 1].ord ? ' · late after a moving frame that built nothing / built / built with the floor: ' + S[S.length - 1].ord.ab.map(a => a[0] >= 1 ? (100 * a[1] / a[0]).toFixed(1) + '% of ' + Math.round(a[0]) : '-').join(' / ') : ''}${BUSY_FLOOR ? ' · ?busyfloor ' + BUSY_FLOOR.ms + ' ms' : ''} · holes played over 6 s: ${R.length}, next hole NOT built ${nb.length}, waited ${Math.round(nb.reduce((a, w) => a + w.wait, 0))} ms in all · frames that went to another job while the next hole was unfinished: ${sum(w => w.ord.on)} (${Math.round(sum(w => w.ord.om))} ms) · late frames ${sum(w => w.bld.l)}`; } catch (e) { return ''; } }")
print('v2_86_order: applied')
