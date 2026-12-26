#!/usr/bin/env python3
"""v2.93 LANE_AWARE (Neil 25 Dec 19:40, "Yes look into it"). Every iPhone ?prof report: the first map painter (worker) doesn't answer for about 2 s while loading (its store "opens" in 2.2-3 s, its own 0.3 s timer
fires as late), the second one answers in 0.1-0.3 s; the greens of two courses given to the first held the loading screen from ~1.9 to ~3.3 s. Now each painter is asked for a sign of life when it starts and while
it has nothing to do; one that stays silent gets no new painting under the loading screen as long as another answers. The same painting code in either: the same pixels. ?nolaneaware = as v2.92.
With ?prof the report says how long each took to answer and which messages held it."""
import os, re
R = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
C = 'src/js/gm-course.js'
def edit(f, a, b):
    p = os.path.join(R, f); s = open(p, encoding='utf-8').read()
    if b in s: return
    assert s.count(a) == 1, (f, s.count(a), a[:80]); open(p, 'w', encoding='utf-8').write(s.replace(a, b))
a = "const MWL = { L: [], tm: 0, n: 0 };"
edit(C, a, "const LANE_AWARE = !/[?&]nolaneaware\\b/.test(location.search) ? { ms: 120 } : null; /* LANE_AWARE (v2.93, Neil's iPhone reports): under the loading screen a painter that has nothing to do and still doesn't answer (ms) gets no new painting while another one answers. null = as v2.92 */\n" + a)
edit(C, "for (const l of MWL.L) if (l.busy < bn && !l.bad && l.ok()) { b = l; bn = l.busy; }", "let mu = false; if (LANE_AWARE) { MAPW.ask(); mu = MAPW.mute; try { if (mu && !sm) for (const S of [NEEDLES, FESCUE_TILE]) if (S && S.st === 0) mu = false; } catch (e) {} if (mu) bn += 1e3; } /* (a whole map while it has a tile to draw: as before; sm: a green, a small job, always goes to one that answers) */ for (const l of MWL.L) { if (LANE_AWARE && !l.bad) l.ask(); const lb = l.busy + (LANE_AWARE && l.mute ? 1e3 : 0); if (lb < bn && !l.bad && l.ok()) { b = l; bn = lb; } } if (mu && b !== MAPW) MWL.av = (MWL.av || 0) + 1; /* LANE_AWARE */")
edit(C, 'function mapwLane() {', 'function mapwLane(sm) {')
edit(C, '(BOOT_WIDE ? mapwLane() : MAPW)', '(BOOT_WIDE ? mapwLane(true) : MAPW)')
# the page's side of a painter
edit(C, "  function open(W, H) { const wk = get();", "  const LA = { out: 0, mute: false, log: [], n: 0 }; /* LANE_AWARE: out: asked at; mute: no answer though it had nothing to do */\n  function ask(first) { if (!LANE_AWARE || !w || LA.out || (!first && jobs.size) || !(BOOT_HOLD || first)) return; const me = w, n = ++LA.n, t0 = LA.out = performance.now(); try { w.postMessage({ t: 'ping', n, tr: BOOT_LINE ? 1 : 0 }); } catch (e) { LA.out = 0; return; } setTimeout(() => setTimeout(() => { if (LA.out === t0 && w === me) LA.mute = true; }, 0), LANE_AWARE.ms); } /* (the second turn: an answer already in the queue is heard first) */\n  function heard(d) { const t = performance.now(); if (d.n !== LA.n) return; if (LA.log.length < 6 || t - LA.out > 200) LA.log.push({ at: LA.out, ms: t - LA.out, tr: d.tr }); LA.out = 0; LA.mute = false; }\n  function open(W, H) { const wk = get();")
edit(C, "const d = e.data; if (d && d.t === 'prog') return; /* MAPW_LIVE", "const d = e.data; if (d && d.t === 'pong') { heard(d); return; } /* LANE_AWARE */ if (d && d.t === 'prog') return; /* MAPW_LIVE")
edit(C, "ST.off = e === 0 ? 'not supported here' : 'no start: ' + String(e && e.message || e).slice(0, 50); } return w; }", "ST.off = e === 0 ? 'not supported here' : 'no start: ' + String(e && e.message || e).slice(0, 50); } LA.out = 0; LA.mute = false; ask(true); /* LANE_AWARE */ return w; }")
edit(C, "get busy() { return jobs.size; },", "get busy() { return jobs.size; }, ask, get mute() { return LA.mute; }, la: LA, /* LANE_AWARE */")
# the worker's side
edit(C, "  onmessage = e => { const d = e.data; if (d.t === 'tile')", "  const TRC = { on: 0, L: [] }; /* LANE_AWARE, ?prof: the messages that held this painter 20 ms or more */\n  onmessage = e => { const d = e.data; if (d.t === 'ping') { TRC.on = d.tr; setTimeout(() => { postMessage({ t: 'pong', n: d.n, tr: TRC.L.splice(0) }); }, 0); return; } if (!TRC.on) { onMsg(e); return; } const t = performance.now(); try { onMsg(e); } finally { const q = performance.now() - t; if (q >= 20 && TRC.L.length < 40) TRC.L.push([d.t + (d.k && typeof d.k === 'string' ? ' ' + d.k : ''), Math.round(performance.timeOrigin + t), Math.round(q)]); } };\n  const onMsg = e => { const d = e.data; if (d.t === 'tile')")
# ?prof
P = os.path.join(R, 'src/js/gm-prof.js'); s = open(P, encoding='utf-8').read()
if 'LANE_AWARE' not in s:
    a = "  try { if (BLN.p.length) { L.push('  painter jobs under the loading screen"
    assert s.count(a) == 1
    s = s.replace(a, "  try { const o = performance.timeOrigin, r = Math.round, one = (nm, S) => nm + ': ' + (S.la.log.map(g => 'asked ' + r(g.at) + ', answered after ' + r(g.ms) + ' ms' + (g.tr && g.tr.length ? ' (held by ' + g.tr.map(q => q[0] + ' ' + q[2] + ' ms @' + r(q[1] - o)).join(', ') + ')' : '')).join(' | ') || '-') + (S.la.out ? ' | asked ' + r(S.la.out) + ', no answer yet' : ''); if (LANE_AWARE) L.push('  painters answering (LANE_AWARE; ?nolaneaware = off): ' + (MWL.av || 0) + ' paintings kept from a silent first painter · ' + one('first', MAPW) + (MWL.L0 || []).map((l, i) => ' · ' + one('extra ' + (i + 1), l)).join('')); } catch (e) {} /* LANE_AWARE */\n" + a)
    open(P, 'w', encoding='utf-8').write(s)
edit(C, "MWL.L.push(__SP.MAPW(MAPW.st)); let b = MAPW", "{ const l = __SP.MAPW(MAPW.st); MWL.L.push(l); (MWL.L0 || (MWL.L0 = [])).push(l); /* (?prof) */ } let b = MAPW")
p = os.path.join(R, 'src/index.html'); t = open(p, encoding='utf-8').read(); m = re.search(r"BUILD = 'v([0-9.]+)'", t)
if float(m[1]) < 2.93: open(p, 'w', encoding='utf-8').write(t.replace(m[0], "BUILD = 'v2.93'"))
print('LANE_AWARE applied')
