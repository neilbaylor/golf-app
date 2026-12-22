"""HOME_SPREAD (perf, 21 Dec; Neil's v1.86 iPhone ?prof log: going home from Peach 10, two frames of 140 and 132 ms, 'browser', not our script). Quitting to a ready hole 1 let go of the round's
hole and its next one in the same frame as the hole swap and the canvas's resize: 23 textures, ~60 MB. Now those textures go one a frame, from HOME_SPREAD.free ms on. The swap and the resize stay in the
frames they're in (a resize wipes the canvas, so it must land on a frame that draws, and nothing covers the home view then). Nothing on screen differs. HOME_SPREAD = null: as before."""
import sys
F = {}
def sub(p, a, b, n=1):
    s = F.get(p) or open(p, encoding='utf-8').read(); assert s.count(a) == n, (p, s.count(a), a[:90]); F[p] = s.replace(a, b)
H, L = 'src/js/gm-home.js', 'src/js/gm-loop.js'
if 'HOME_SPREAD' in open(L, encoding='utf-8').read(): sys.exit('already in')
sub(L, "const BOOT_AHEAD_HOLD = true;\n", "const HOME_SPREAD = { free: 400 }; /* HOME_SPREAD (Neil's v1.86 iPhone ?prof log, 21 Dec: 140 + 132 ms frames going home, none of it our script): quitting to a ready hole 1, the textures of the holes let go are freed one a frame from free ms on, not all in the swap's frame. (The canvas's resize stays where it is: moved later, it landed on a frame that isn't drawn, a black flash.) null = as v1.93 */\nconst HOMSP = { free: 0 }; /* HOME_SPREAD: until when */\nconst BOOT_AHEAD_HOLD = true;\n")
sub(L, "  function disposeG(grp) { const O = [], G0 = new Set(), M0 = new Set(), T0 = new Set(), tex = t => { if (t && t.isTexture && !SHARED.has(t) && !T0.has(t)) { T0.add(t); t.dispose(); } };", "  function disposeG(grp) { const late = !!HOME_SPREAD && performance.now() < HOMSP.free, O = [], G0 = new Set(), M0 = new Set(), T0 = new Set(), tex = t => { if (t && t.isTexture && !SHARED.has(t) && !T0.has(t)) { T0.add(t); if (!late) t.dispose(); } };")
sub(L, "    return (function* () { let k = 0; for (const o of O) {", "    return (function* () { if (late) for (const t of T0) { t.dispose(); yield 1; } /* HOME_SPREAD: one a frame */ let k = 0; for (const o of O) {")
sub(L, "function disposeTick() { const t0 = performance.now(); while (disQ.length && performance.now() - t0 < DISPOSE_LATER.ms) { let r; try { r = disQ[0].next(); } catch (e) { r = { done: true }; } if (r.done) disQ.shift(); } }", "function disposeTick() { const t0 = performance.now(); if (HOME_SPREAD && t0 < HOMSP.free) return; while (disQ.length && performance.now() - t0 < DISPOSE_LATER.ms) { let r; try { r = disQ[0].next(); } catch (e) { r = { done: true }; } if (r.done) disQ.shift(); else if (r.value === 1) break; /* HOME_SPREAD */ } }")
sub(H, "if (HOLE_N !== NINE.first(CID)) { if (HOME_BG_WARM) try { HOMESNAP.cover(CID); }", "if (HOLE_N !== NINE.first(CID)) { if (HOME_SPREAD && HOLESYS.isReady(CID, NINE.first(CID))) HOMSP.free = performance.now() + HOME_SPREAD.free; /* HOME_SPREAD */ if (HOME_BG_WARM) try { HOMESNAP.cover(CID); }")
for p, t in F.items(): open(p, 'w', encoding='utf-8').write(t)
print('HOME_SPREAD in')
import re  # (the label, for the ship)
q = 'src/index.html'; t = open(q, encoding='utf-8').read(); u = re.sub(r"BUILD = 'v[0-9.]+'", "BUILD = 'v1.97'", t, count=1)
if u != t: open(q, 'w', encoding='utf-8').write(u)
