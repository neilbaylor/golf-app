#!/usr/bin/env python3
"""PROF_LAG (Neil's v2.56 tablet log, 24 Dec: the graphics chip 5.3-6.3 s behind once on each Clover Links hole just after arriving, never on Peach National): with ?prof, each 'behind over 250 ms' entry also says
what was sent to the chip while it was behind (texture and buffer MB, shader links, the biggest frame's triangles) and how long after the hole arrived. ?warmwhole draws Clover Links' hidden warm-up whole
(CD_WARM_BIG off), to compare on the tablet. Nothing changes without those."""
import os, re
R = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
def edit(f, a, b):
    p = os.path.join(R, f); s = open(p, encoding='utf-8').read()
    if b in s: return
    assert s.count(a) == 1, (f, s.count(a), a[:110]); open(p, 'w', encoding='utf-8').write(s.replace(a, b))
P, I = 'src/js/gm-prof.js', 'src/index.html'
edit(I, "const CD_WARM_BIG = true;", "const CD_WARM_BIG = !/[?&]warmwhole\\b/.test(location.search); /* (?warmwhole: off, to compare on a device: PROF_LAG) */")
edit(P, "if (q.gi) o.push(`getImageData ${q.gi}`); for (const k in q) q[k] = 0;", "if (q.gi) o.push(`getImageData ${q.gi}`); if (P.gq) { const A = P.gq.acc; A.tb += q.tb || 0; A.bb += q.bb || 0; A.lk += q.lk || 0; A.tri = Math.max(A.tri, renderer.info.render.triangles); A.hole = holeAt; } /* PROF_LAG */ for (const k in q) q[k] = 0;")
edit(P, "const Q = P.gq = { lag: [],", "const Q = P.gq = { acc: { tb: 0, bb: 0, lk: 0, tri: 0, hole: 0 }, lag: [],")
edit(P, "if (d > 250 && Q.lag.length < 60) Q.lag.push(`${(Q.t / 1000).toFixed(1)}s ${Math.round(d)}ms ${Q.at}`); } return; }", "if (d > 250 && Q.lag.length < 60) { const A = Q.acc; Q.lag.push(`${(Q.t / 1000).toFixed(1)}s ${Math.round(d)}ms ${Q.at}` + (d > 1000 ? ` [sent meanwhile: tex ${(A.tb / 1048576).toFixed(1)} MB, buf ${(A.bb / 1048576).toFixed(1)} MB, links ${A.lk}, biggest frame ${Math.round(A.tri / 1000)}k tris; ${((Q.t - A.hole) / 1000).toFixed(1)} s after the hole arrived]` : '')); } } return; }")
edit(P, "Q.s = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0); gl.flush(); Q.t = now;", "Q.s = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0); gl.flush(); Q.t = now; Q.acc.tb = Q.acc.bb = Q.acc.lk = Q.acc.tri = 0;")
p = os.path.join(R, I); t = open(p, encoding='utf-8').read(); m = re.search(r"BUILD = 'v([0-9.]+)'", t)
if float(m[1]) < 2.57: open(p, 'w', encoding='utf-8').write(t.replace(m[0], "BUILD = 'v2.57'"))
print('PROF_LAG applied')
