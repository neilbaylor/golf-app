#!/usr/bin/env python3
"""PROF_HOME_PIC (?prof only; nothing changes without ?prof). Two measurements the report can't give yet.
(1) The home screen's picture. The fly-over is drawn at most 30 times a second by design (HOME_FPS) while the page is asked for every refresh, and under the tour, the lobby or the sky dip the
loop waits on a timer on purpose (HOME_RATE covered). The table's home row and PROF_HOME's list count every gap between refreshes, so they mix planned waits, late spare refreshes that no one
can see and the late pictures that are seen. New: each home refresh is counted as drawing / spare / covered, a gap that was a planned wait is told apart, and the time from one drawn picture
to the next is kept (usual, p95, worst; how many came a refresh or more late; the eight worst with what ran since the picture before). The script's ms is split between drawing and spare
refreshes. PROF_HOME's lines say which kind each frame was.
(2) Two marks in the boot timeline between 'builds done' and 'warm-up start' (0.67 s on the Mali tablet in v2.64, 2.25 s in v2.62, before the loop's first frame, so no frame list sees it):
'first set-up' after the caddie's first set-up and 'first draw' after the hidden first draw of everything (shaders, textures and buffers of the opening hole in one call)."""
import os, re
R = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
def patch(rel, pairs):
    p = os.path.join(R, rel); s = open(p, encoding='utf-8').read(); s0 = s
    for a, b in pairs:
        if b in s: continue
        assert s.count(a) == 1, (rel, s.count(a), a[:90]); s = s.replace(a, b)
    if s != s0: open(p, 'w', encoding='utf-8').write(s)
PIC = ("if (k === 'home') { /* PROF_HOME_PIC (v2.69): the picture's own timing */ const Hp = P.hp || (P.hp = { n: 0, drew: 0, spare: 0, cov: 0, wait: 0, lateD: 0, lateS: 0, dd: [], jsD: [], jsS: [], bld: 0, ld: 0, pf: 0, lp: 0, worst: [] }); "
       "let cov = false, iv = 16.7, wk = 0; try { cov = !!_cov.on; iv = HR.iv || 16.7; wk = HOLESYS.work || 0; } catch (e) {} const drew = i.calls > 0, due = 1000 / (HOME_FPS || 60); if (Hp.pf !== P.last) Hp.ld = 0; /* (the frame before wasn't a home one) */ Hp.pf = now; Hp.n++; "
       "P.hk = hsl ? 'planned wait' : cov ? 'covered' : drew ? 'drew' : 'spare'; if (hsl) Hp.wait++; "
       "if (cov) { Hp.cov++; Hp.ld = 0; } else { if (!hsl && dt > 1.5 * iv) { if (drew) Hp.lateD++; else Hp.lateS++; } if (drew) { Hp.drew++; Hp.jsD.push(js); Hp.bld += wk; if (Hp.jsD.length > 20000) Hp.jsD.splice(0, 5000); "
       "if (Hp.ld) { const d = now - Hp.ld; Hp.dd.push(d); if (Hp.dd.length > 20000) Hp.dd.splice(0, 5000); if (d > due + .75 * iv) { Hp.lp++; const since = Hp.ld, w = [...new Set((P.ring || []).filter(r => r[0] > since).map(r => r[1]))].join(' | ').slice(0, 400); Hp.worst.push([d, now, w]); Hp.worst.sort((a, b) => b[0] - a[0]); if (Hp.worst.length > 8) Hp.worst.length = 8; } } Hp.ld = now; } "
       "else { Hp.spare++; Hp.jsS.push(js); if (Hp.jsS.length > 20000) Hp.jsS.splice(0, 5000); } } } ")
REP = ("\n    if (P.hp && P.hp.n) { const Hp = P.hp, av = a => a.length ? a.reduce((x, y) => x + y, 0) / a.length : 0; /* PROF_HOME_PIC (v2.69) */ "
       "L.push('', `home screen picture (PROF_HOME_PIC: the fly-over is drawn ${HOME_FPS || 'every refresh'} times a second by design, so the home row above counts refreshes, not pictures): ${Hp.n} refreshes · ${Hp.drew} drew · ${Hp.spare} spare · ${Hp.cov} covered (tour / lobby / sky dip: nothing to draw) · ${Hp.wait} of the gaps were planned waits (a timer: not late frames)`, "
       "`  picture to picture ms: usual ${f1(pct(Hp.dd, .5))} · p95 ${f1(pct(Hp.dd, .95))} · worst ${f1(pct(Hp.dd, 1))} · late pictures (a refresh or more behind) ${Hp.lp} of ${Hp.dd.length} · late refreshes: ${Hp.lateD} drawing ones, ${Hp.lateS} spare ones (a late spare one alone is not seen)`, "
       "`  script ms: a drawing refresh avg ${f1(av(Hp.jsD))} p95 ${f1(pct(Hp.jsD, .95))} (hole builds and caddie ${f1(Hp.drew ? Hp.bld / Hp.drew : 0)} of it) · a spare one avg ${f1(av(Hp.jsS))} p95 ${f1(pct(Hp.jsS, .95))}`); "
       "if (Hp.worst.length) { L.push('  latest pictures: gap-ms @s [what ran since the picture before]'); Hp.worst.forEach(r => L.push(`  ${pad(Math.round(r[0]), 4)} @${pad((r[1] / 1000).toFixed(1), 5)}s  ${r[2] || '-'}`)); } }")
patch('src/js/gm-prof.js', [
    ("const a = st(); f0(now); const js = performance.now() - t;",
     "const a = st(); let hsl = false; try { hsl = !!(MENU.on && HR.slept); } catch (e) {} /* PROF_HOME_PIC: the gap before this frame was a planned wait (HOME_RATE's timer) */ f0(now); const js = performance.now() - t;"),
    ("c.rd += P.s.rd; c.cu += P.s.cu; c.cad += P.s.cad; const i = renderer.info.render; c.tris += i.triangles; c.calls += i.calls;",
     "c.rd += P.s.rd; c.cu += P.s.cu; c.cad += P.s.cad; const i = renderer.info.render; c.tris += i.triangles; c.calls += i.calls; " + PIC.strip()),
    ("if (k === 'home') { const H = P.hs || (P.hs = []); H.push(P.recent[P.recent.length - 1]);",
     "if (k === 'home') { const H = P.hs || (P.hs = []); P.recent[P.recent.length - 1][6] = P.hk || ''; /* PROF_HOME_PIC: its kind */ H.push(P.recent[P.recent.length - 1]);"),
    ("P.hs.forEach(r => { L.push(`  ${pad(Math.round(r[0]), 4)} @${pad((r[5] / 1000).toFixed(1), 5)}s ${pad(f1(r[2]), 5)}  ${r[3] || '-'}`);",
     "P.hs.forEach(r => { L.push(`  ${pad(Math.round(r[0]), 4)} @${pad((r[5] / 1000).toFixed(1), 5)}s ${pad(f1(r[2]), 5)}  ${r[6] ? '(' + r[6] + ') ' : ''}${r[3] || '-'}`);"),
    ("if (SJ.length && r[4] != null) { const t = top(r[4], r[5], 3); if (t) L.push(`         js: ${t}`); } }); }",
     "if (SJ.length && r[4] != null) { const t = top(r[4], r[5], 3); if (t) L.push(`         js: ${t}`); } }); }" + REP)])
patch('src/js/gm-loop.js', [
    ("__SP.$d77f4af8 = () => { setupShot(0, 0, 'tee');",
     "__SP.$d77f4af8 = () => { setupShot(0, 0, 'tee'); if (/[?&]prof\\b/.test(location.search)) BMARK('first set-up'); /* PROF_HOME_PIC (v2.69, ?prof only) */"),
    ("renderer.setScissorTest(false); renderer.clear(); } })();",
     "renderer.setScissorTest(false); renderer.clear(); } })(); if (/[?&]prof\\b/.test(location.search)) BMARK('first draw'); /* PROF_HOME_PIC (v2.69, ?prof only) */")])
p = os.path.join(R, 'src/index.html'); t = open(p, encoding='utf-8').read(); m = re.search(r"BUILD = 'v([0-9.]+)'", t)
if float(m[1]) < 2.69: open(p, 'w', encoding='utf-8').write(t.replace(m[0], "BUILD = 'v2.69'"))
print('PROF_HOME_PIC applied')
