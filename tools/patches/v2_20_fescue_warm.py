#!/usr/bin/env python3
"""FESC_WARM (Neil's v2.19 iPhone log, 22 Dec 17:14: a 141 ms frame on Clover Links 11, 'shader+1 ... map 64x128', js 120 ms: his first ball in the fescue): the clump that a ball in the fescue sits in had its shader
set up at that moment. Its very material is now set up on a quiet home-screen frame with SHADER_WARM_PLAY's others. Nothing visible changes. false = as v2.19. Idempotent."""
import os, re
R = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
def edit(f, a, b):
    p = os.path.join(R, f); s = open(p, encoding='utf-8').read()
    if b in s: return
    assert s.count(a) == 1, (f, s.count(a), a[:90]); open(p, 'w', encoding='utf-8').write(s.replace(a, b))
edit('src/js/gm-course.js', "  return { buildG, atBall, strawG }; })());", "  const warm = () => { const m = new THREE.InstancedMesh(geo(), material(), 1); m.frustumCulled = false; m.setMatrixAt(0, new THREE.Matrix4()); m.setColorAt(0, new THREE.Color(1, 1, 1)); return m; }; /* FESC_WARM: atBall's clump, one tuft of it, for the shader warm-up */\n  return { buildG, atBall, strawG, warm }; })());")
edit('src/js/gm-scenery.js', "  for (const o of out) SWP.objs.push(o); return out; }", "  if (FESC_WARM) try { out.push(FESCUE_FX.warm()); } catch (e) { console.error(e); } /* the blades round a ball in the fescue (placeBall) */\n  for (const o of out) SWP.objs.push(o); return out; }")
edit('src/js/gm-flags.js', "const CD_BACK_SLICE = 300;", "const FESC_WARM = true; /* FESC_WARM (Neil's log, 22 Dec 17:14: 141 ms at his first ball in the fescue): that clump's shader set up ahead (SHADER_WARM_PLAY). false = at its first use, as v2.19 */\nconst CD_BACK_SLICE = 300;")
p = os.path.join(R, 'src/index.html'); t = open(p, encoding='utf-8').read(); u = re.sub(r"BUILD = 'v[0-9.]+'", "BUILD = 'v2.20'", t, count=1)
if u != t: open(p, 'w', encoding='utf-8').write(u)
print('FESC_WARM applied')
