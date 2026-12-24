#!/usr/bin/env python3
"""PROF_STALL (Neil's v2.61 tablet log, 24 Dec: five ~1.4 s stops, the chip's queue 1.3-1.4 s behind each time, on Clover Links 10/11/12 and twice just after arriving home; nothing unusual 'sent meanwhile'):
with ?prof only. (1) the GL counters also count what is FREED (textures, buffers, programs, framebuffers), mipmaps made and render buffers / texture storage set up, and each frame's note says so;
(2) the last few hundred frames' notes are kept, and each 'behind over 1 s' entry lists the notable ones from 2.5 s before the chip fell behind to 0.3 s after. Also: KEEP_WHY says 'ground paintings', not 'maps'
(Neil: 'What? I thought we removed maps': these are the map worker's own kept paintings, not the ready-made maps). Nothing changes without ?prof."""
import os, re
R = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
P = os.path.join(R, 'src/js/gm-prof.js'); s = open(P, encoding='utf-8').read()
def edit(a, b, n=1):
    global s
    if b in s: return
    assert s.count(a) == n, (s.count(a), a[:90]); s = s.replace(a, b)
edit("G0 = P.gl = { tx: 0, tb: 0, bf: 0, bb: 0, sh: 0, lk: 0, rp: 0, gi: 0 },", "G0 = P.gl = { tx: 0, tb: 0, bf: 0, bb: 0, sh: 0, lk: 0, rp: 0, gi: 0, dt: 0, db: 0, dp: 0, df: 0, gm: 0, rb: 0 }, /* PROF_STALL (v2.62): dt/db/dp/df freed, gm mipmaps, rb render buffers + texture storage */")
edit("['linkProgram', 'lk'], ['readPixels', 'rp']]) {", "['linkProgram', 'lk'], ['readPixels', 'rp'], ['deleteTexture', 'dt'], ['deleteBuffer', 'db'], ['deleteProgram', 'dp'], ['deleteFramebuffer', 'df'], ['deleteRenderbuffer', 'df'], ['generateMipmap', 'gm'], ['renderbufferStorage', 'rb'], ['renderbufferStorageMultisample', 'rb'], ['texStorage2D', 'rb']]) {")
edit("if (q.gi) o.push(`getImageData ${q.gi}`); if (P.gq) {", "if (q.gi) o.push(`getImageData ${q.gi}`); if (q.dt || q.db || q.dp || q.df) o.push(`gl freed tex ${q.dt} buf ${q.db} prog ${q.dp} fb ${q.df}`); if (q.gm) o.push(`mipmaps ${q.gm}`); if (q.rb) o.push(`surfaces ${q.rb}`); /* PROF_STALL */ if (P.gq) {")
edit("].filter(Boolean).join(','); P.ts = 0; P.tTop = null;", "].filter(Boolean).join(','); P.ts = 0; P.tTop = null; if (tg) { const R = P.ring || (P.ring = []); R.push([now, tg]); if (R.length > 500) R.splice(0, 100); } /* PROF_STALL: the last few hundred frames' notes */")
edit("links ${A.lk}, biggest frame ${Math.round(A.tri / 1000)}k tris; ${((Q.t - A.hole) / 1000).toFixed(1)} s after the hole arrived]` : '')); } } return; }",
     "links ${A.lk}, biggest frame ${Math.round(A.tri / 1000)}k tris; ${((Q.t - A.hole) / 1000).toFixed(1)} s after the hole arrived]` + (() => { try { const o = []; let pv = ''; for (const [t, w] of P.ring || []) { if (t < Q.t - 2500 || t > Q.t + 300) continue; const k = w.replace(/gl buf \\d+ [\\d.]+(KB|MB)/, '').replace(/gl tex \\d+ [\\d.]+KB/, '').replace(/^,+|,+$/g, '').replace(/,,+/g, ','); if (!k || k === pv || /^browser \\d+ms$/.test(k)) continue; pv = k; o.push(`${((t - Q.t) / 1000).toFixed(2)}s ${k.slice(0, 130)}`); } const M = performance.memory; return ` {the 2.5 s before (PROF_STALL): ${o.length ? o.slice(-16).join(' ; ') : 'nothing but the usual per-frame buffers'}${M ? `; script memory ${Math.round(M.usedJSHeapSize / 1048576)} MB` : ''}}`; } catch (e) { return ''; } })() : '')); } } return; }")
edit("'no numbers were reused' : 'no maps were reused'}", "'no numbers were reused' : 'no ground paintings were reused'}")
edit("reused now: ${used} numbers, ${got} maps${why} · this visit has written numbers for ${V.cur.hk} courses and ${V.cur.mp} maps$", "reused now: ${used} numbers, ${got} ground paintings (painted on this device and kept; NOT the ready-made maps, which are off)${why} · this visit has written numbers for ${V.cur.hk} courses and ${V.cur.mp} ground paintings$")
open(P, 'w', encoding='utf-8').write(s)
p = os.path.join(R, 'src/index.html'); t = open(p, encoding='utf-8').read(); m = re.search(r"BUILD = 'v([0-9.]+)'", t)
if float(m[1]) < 2.62: open(p, 'w', encoding='utf-8').write(t.replace(m[0], "BUILD = 'v2.62'"))
print('PROF_STALL applied')
