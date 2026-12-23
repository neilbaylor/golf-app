#!/usr/bin/env python3
"""PROF_BOOT_STEPS (?prof only; Neil's tablet, 23 Dec: the loader's own page work 10.9 s against 3.5 s on v1.42): the report's step table listed the ten steps with the slowest single slice, over the whole session, so the steps that
cost most in total under the loading screen (many short slices) didn't show and later holes' builds were mixed in. It now also lists the sixteen steps with the most total time as they stood when the loading screen's builds ended.
Nothing changes without ?prof. Idempotent."""
import os, re
R = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
def edit(f, a, b, n=1):
    p = os.path.join(R, f); s = open(p, encoding='utf-8').read()
    if b in s: return
    assert s.count(a) == n, (f, s.count(a), a[:100]); open(p, 'w', encoding='utf-8').write(s.replace(a, b))
P = 'src/js/gm-prof.js'
edit(P, "const stp = (n, d) => { const T = P.steps[n] || (P.steps[n] = [0, 0, 0]);", "const stp = (n, d) => { if (!P.sb) { const b = window.__BM; if (b && b.some(x => x[0] === 'all builds done')) P.sb = JSON.parse(JSON.stringify(P.steps)); } /* PROF_BOOT_STEPS: the table as it stood when the loading screen's builds ended */ const T = P.steps[n] || (P.steps[n] = [0, 0, 0]);")
edit(P, "T.forEach(([n, v]) => L.push(`  ${pad(Math.round(v[2]), 4)} ${pad(Math.round(v[1]), 6)} ${pad(v[0], 5)}  ${n}`)); } }", "T.forEach(([n, v]) => L.push(`  ${pad(Math.round(v[2]), 4)} ${pad(Math.round(v[1]), 6)} ${pad(v[0], 5)}  ${n}`)); } }\n    { const S = P.sb || P.steps || {}, T = Object.entries(S).sort((a, b) => b[1][1] - a[1][1]).slice(0, 16); if (T.length) { L.push(''); L.push('hole-build steps under the loading screen, most time (total ms / slices / worst ms): step'); T.forEach(([n, v]) => L.push(`  ${pad(Math.round(v[1]), 6)} ${pad(v[0], 6)} ${pad(Math.round(v[2]), 4)}  ${n}`)); } } /* PROF_BOOT_STEPS */")
p = os.path.join(R, 'src/index.html'); s = open(p, encoding='utf-8').read(); s2 = re.sub(r"BUILD = 'v[0-9.]+'", "BUILD = 'v2.43'", s, count=1)
if s2 != s: open(p, 'w', encoding='utf-8').write(s2)
print('PROF_BOOT_STEPS applied')
