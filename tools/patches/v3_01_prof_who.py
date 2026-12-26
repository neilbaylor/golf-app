#!/usr/bin/env python3
"""v3.01 (?prof only; Neil 25 Dec "Yup" to the report additions):
 (a) the profiler's hot spots name their file and column ("(anon):251" said nothing: every part has such a line);
 (b) the painter's jobs are logged on the page (which hole's build asked, map / texture / floor, when it was opened, sent and back):
     a next hole that waited 300 ms+ on a painter lists the jobs that came back since the swap, and "longest job" names its job.
 Nothing of the painter's own code changes (kept maps stay valid). Idempotent."""
import re, os
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'src')
def rd(p): return open(os.path.join(R, p), encoding='utf-8').read()
def wr(p, s): open(os.path.join(R, p), 'w', encoding='utf-8').write(s)
def sub(s, a, b, mark):
    if mark in s: return s
    assert s.count(a) == 1, (a[:60], s.count(a))
    return s.replace(a, b)

c = rd('js/gm-course.js')
c = sub(c, "const MWL = { L: [], tm: 0, n: 0 };", "const PJL = { k: '', L: [] }; /* PROF_WHO (v3.01, ?prof): the hole build being stepped (k), and the painters' last 80 jobs: [build, kind, opened, sent, back] */\nconst MWL = { L: [], tm: 0, n: 0 };", "const PJL = ")
c = sub(c, "const j = { id, state: 0, buf: null, pending: 0, ended: false, wk, gen, t0: performance.now() };", "const j = { id, state: 0, buf: null, pending: 0, ended: false, wk, gen, t0: performance.now(), lab: PJL.k };", "t0: performance.now(), lab: PJL.k };")
c = sub(c, "t0: performance.now(), pv: true }", "t0: performance.now(), pv: true, lab: PJL.k }", "pv: true, lab: PJL.k }")
c = sub(c, "j.t0 = performance.now(); jobs.set(j.id, j);", "j.t0 = performance.now(); j.lab = PJL.k; jobs.set(j.id, j);", "j.lab = PJL.k; jobs.set(j.id, j);")
c = sub(c, "j.ship(); if (j.bl) j.bl.e = performance.now(); try { w.postMessage({ t: 'end'", "j.ship(); j.ts = performance.now(); if (j.bl) j.bl.e = performance.now(); try { w.postMessage({ t: 'end'", "j.ship(); j.ts = performance.now();")
c = sub(c, "ST.fails = 0; ST.wmax = Math.max(ST.wmax || 0, performance.now() - j.t0);", "ST.fails = 0; { const tn = performance.now(), pe = [j.lab || '', j.tw ? 'texture' : j.pv ? 'floor' : 'map', j.t0, j.ts || j.t0, tn]; if (PJL.L.length >= 80) PJL.L.shift(); PJL.L.push(pe); if (tn - j.t0 > (ST.wmax || 0)) ST.wmaxJ = pe; } /* PROF_WHO */ ST.wmax = Math.max(ST.wmax || 0, performance.now() - j.t0);", "ST.wmaxJ = pe;")
wr('js/gm-course.js', c)

l = rd('js/gm-loop.js')
l = sub(l, "STEP_T0 = t0; /* (MAP_FB_SLICE) */", "STEP_T0 = t0; /* (MAP_FB_SLICE) */ PJL.k = HD.key || ''; /* PROF_WHO */", "PJL.k = HD.key || '';")
l = sub(l, "finally { TW_STEP = false; } HD.idle = r.value === HATCH_WAIT;", "finally { TW_STEP = false; PJL.k = ''; } HD.idle = r.value === HATCH_WAIT;", "TW_STEP = false; PJL.k = ''; }")
l = sub(l, "ab: OR.ab.map(a => a.slice()), first: !OR.t0 };", "ab: OR.ab.map(a => a.slice()), first: !OR.t0, pj: OR.idP >= 300 ? PJL.L.filter(e => e[4] >= OR.t0 && e[4] - e[2] >= 100).sort((a, b) => (b[4] - b[2]) - (a[4] - a[2])).slice(0, 8) : null /* PROF_WHO */ };", "pj: OR.idP >= 300 ?")
wr('js/gm-loop.js', l)

p = rd('js/gm-prof.js')
p = sub(p, "+ (NEXT_CATCH ? `; catch-up raised ${o.cf} fr by ${Math.round(o.cm)} ms` : ''); } catch (e) { return ''; } }",
        "+ (NEXT_CATCH ? `; catch-up raised ${o.cf} fr by ${Math.round(o.cm)} ms` : '') + (o.pj && o.pj.length ? '; painter jobs back since the swap (asked by, kind, ms being written down + ms in the painter, sent at s): ' + o.pj.map(pjLine).join(', ') : ''); } catch (e) { return ''; } }\nfunction pjLine(e) { return `${e[0] || 'the page'} ${e[1]} ${Math.round(e[3] - e[2])}+${Math.round(e[4] - e[3])} @${(e[3] / 1000).toFixed(1)}`; } /* PROF_WHO (v3.01) */",
        "function pjLine(e)")
p = sub(p, "${M.wmax ? ' · longest job ' + (M.wmax / 1000).toFixed(1) + ' s' : ''}", "${M.wmax ? ' · longest job ' + (M.wmax / 1000).toFixed(1) + ' s' + (M.wmaxJ ? ' (' + pjLine(M.wmaxJ) + ')' : '') : ''}", "(M.wmaxJ ? ' (' + pjLine(M.wmaxJ)")
a = "nm = (fr && fr.name || '(anon)') + (fr && fr.line != null ? ':' + fr.line : ''); }"
b = "nm = (fr && fr.name || '(anon)') + (fr && fr.line != null ? ':' + fr.line + (fr.column != null ? ':' + fr.column : '') : '') + (fr && fr.resourceId != null && RS[fr.resourceId] != null ? ' [' + (String(RS[fr.resourceId]).replace(/[?#].*$/, '').replace(/^.*\\//, '').replace(/(\\.[0-9a-f]{6,})?\\.js$/, '') || 'page') + ']' : ''); /* PROF_WHO: line:column [file] */ }"
p = sub(p, a, b, "PROF_WHO: line:column [file]")
p = sub(p, "const F = tr.frames, S = tr.stacks; for (const q of tr.samples)", "const F = tr.frames, S = tr.stacks, RS = tr.resources || []; for (const q of tr.samples)", "RS = tr.resources || [];")
wr('js/gm-prof.js', p)

h = rd('index.html'); m = re.search(r"BUILD = 'v([0-9.]+)'", h)
if float(m.group(1)) < 3.01: wr('index.html', re.sub(r"BUILD = 'v[0-9.]+'", "BUILD = 'v3.01'", h, count=1))
print('ok')
