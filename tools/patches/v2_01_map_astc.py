#!/usr/bin/env python3
"""MAP_ASTC (Neil 21 Dec 23:31: "Light looks like a clear win"): the painted maps of the holes held ready are kept compressed on the GPU (ASTC 4x4, a quarter the memory), encoded by the GPU itself.
The encoder is ours (gm-scenery's ASTC_FS): one colour line a block, or two groups where three colours meet; checked against ARM's decoder. Idempotent."""
import os, re
R = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
def edit(f, a, b):
    p = os.path.join(R, f); s = open(p, encoding='utf-8').read()
    if b in s: return
    assert s.count(a) == 1, (f, s.count(a), a[:90]); open(p, 'w', encoding='utf-8').write(s.replace(a, b))
CODE = open(os.path.join(R, 'tools', 'patches', 'v2_01_map_astc.js'), encoding='utf-8').read()
A = "const PROG_PIN = true; /* perf508:"
edit('src/js/gm-scenery.js', A, CODE + A)
L = 'src/js/gm-loop.js'
edit(L, "/* (NINE_PRE: the other nine's hole after everything else) */\n", "/* (NINE_PRE: the other nine's hole after everything else) */\n    if (MAP_ASTC && !W && !HD && astcTick(now)) return; /* MAP_ASTC: nothing left to build */\n")
edit(L, "  function warmOne(HD) {", """  function astcTick(now) { /* MAP_ASTC: a held hole's map to its compressed copy, a strip a frame, only while nothing on screen moves because of the player */
    if (ASTCM.off || !((MENU.on && !INTRO.on && !down && now - lastPtr > 1500 && now > (INTRO.calm || 0) && !(HOME_SWAP_SETTLE && now - homeSwapAt < 1500)) || calm(now))) return false;
    if (!ASTCM.it) { const J = [...jobs.values()].find(j => { if (!j.ready || j.err || j === cur || !j.v || !j.v.courseTex) return false; const t = j.v.courseTex, p = renderer.properties.get(t); return !!(p.__webglTexture && p.__webglTexture !== t.__astcTex && p.__version === t.version && !t.__glr && glGone(t) && j.v.MAP); }); if (!J || !astcReady()) return false; ASTCM.job = J; ASTCM.it = astcG(J.v.courseTex, Math.floor(J.v.MAP.W), Math.floor(J.v.MAP.H)); }
    const J = ASTCM.job; if (J.dead || J === cur) { try { ASTCM.it.return(); } catch (e) {} ASTCM.it = null; return false; } /* (dropped, or the hole on screen now: it stays as it is) */ let r; try { r = ASTCM.it.next(); } catch (e) { console.error(e); ASTCM.off = 'error'; r = { done: true }; } if (r.done) ASTCM.it = ASTCM.job = null; return true; }
  function warmOne(HD) {""")
edit('src/js/gm-prof.js', "if (PROF_MAPW) try { const M = MAPW.st; L.push('');", "try { if (MAP_ASTC) L.push('', `compressed maps: ${ASTCM.done} done${ASTCM.off ? ' (off: ' + ASTCM.off + ')' : ''}${ASTCM.log.length ? '; size, average / big misses %, ms: ' + ASTCM.log.slice(-12).map(x => x.join(' ')).join(', ') : ''}`); } catch (e) {} /* MAP_ASTC */ if (PROF_MAPW) try { const M = MAPW.st; L.push('');")
q = os.path.join(R, 'src/index.html'); t = open(q, encoding='utf-8').read(); u = re.sub(r"BUILD = 'v[0-9.]+'", "BUILD = 'v2.01'", t, count=1)
if u != t: open(q, 'w', encoding='utf-8').write(u)
print('MAP_ASTC applied')
