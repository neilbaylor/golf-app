#!/usr/bin/env python3
r"""v3.46 (?prof&probe=other; nothing changes without the link. Neil 27 Dec 23:26: do the 'other' breakdown): the chip
probe's 'other' layer (2.3-2.6 ms at every stand on his Adreno tablet, 15-25 draws) split five ways, each left out in
turn: outer = the outer ground to the horizon (userData.sky); hole see-through / hole solid = what else belongs to the
hole (backdrop cards, tee sign faces / the mountain mesh, markers, sign boxes); loose see-through / loose solid = what
is not the hole's (aim line, tracer, rings / ball, pin, flag). With =other the usual per-layer columns are not measured
(fewer draws a round, so more stands finish). Idempotent."""
import re, os
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'src')
p = os.path.join(R, 'js', 'gm-prof.js'); s = open(p, encoding='utf-8').read()
def sub(a, b, n=1):
    global s
    if b in s: return
    assert s.count(a) == n, (a[:70], s.count(a)); s = s.replace(a, b)
sub("const PRB_CFG = ['all', 'empty', 'grain', 'sky', 'ground', 'trees', 'outlines', 'tufts', 'sprites', 'other', 'flat', 'quarter', 'all'];",
    "const PRB_OTHER = /[?&]probe=other\\b/.test(location.search), PRB_O = ['o_outer', 'o_holeT', 'o_holeO', 'o_looseT', 'o_looseO']; /* v3.46 (?prof&probe=other): the 'other' layer split five ways */\nconst PRB_CFG = PRB_OTHER ? ['all', 'empty'].concat(PRB_O, 'other', 'all') : ['all', 'empty', 'grain', 'sky', 'ground', 'trees', 'outlines', 'tufts', 'sprites', 'other', 'flat', 'quarter', 'all'];\nfunction prbLayer2(o) { if (prbLayer(o) !== 'other') return ''; if (o.userData && o.userData.sky) return 'o_outer'; let h = false; for (let q = o.parent; q; q = q.parent) if (q.name === 'hole') { h = true; break; } const m = Array.isArray(o.material) ? o.material[0] : o.material; return (h ? 'o_hole' : 'o_loose') + (m && m.transparent ? 'T' : 'O'); }")
sub("|| prbLayer(o) !== want) return; if (k === 'flat')", "|| (k.charCodeAt(1) === 95 ? prbLayer2(o) : prbLayer(o)) !== want) return; if (k === 'flat')")
sub("for (const k of ['grain', 'sky', 'ground', 'trees', 'outlines', 'tufts', 'sprites', 'other', 'flat']) { g[k] = all - m(k); tr[k] = R.S.all.tri - R.S[k].tri; cl[k] = R.S.all.calls - R.S[k].calls; }",
    "for (const k of ['grain', 'sky', 'ground', 'trees', 'outlines', 'tufts', 'sprites', 'other', 'flat'].concat(PRB_O)) { if (!R.S[k]) { g[k] = NaN; tr[k] = cl[k] = 0; continue; } g[k] = all - m(k); tr[k] = R.S.all.tri - R.S[k].tri; cl[k] = R.S.all.calls - R.S[k].calls; }")
sub("  if (!B.runs.length) return;\n  L.push('  ms saved by leaving a layer out (bigger",
    "  if (!B.runs.length) return;\n  if (PRB_OTHER) { const nm = { o_outer: 'outer ground', o_holeT: 'hole see-through', o_holeO: 'hole solid', o_looseT: 'loose see-through', o_looseO: 'loose solid', other: 'all of other' }, kk = PRB_O.concat('other'); /* v3.46 */\n    L.push('  ?probe=other: ms saved by leaving out one part of the \"other\" layer (outer ground = the ground beyond the hole, to the horizon; hole see-through / solid = the hole\\'s backdrop cards, sign faces / mountain mesh, markers, sign boxes; loose see-through / solid = aim line, tracer, rings / ball, pin, flag). ms (triangles / draw calls)');\n    for (const R of B.runs) { const o = R.o; L.push(`  ${p('@' + ((R.t - t0) / 1000).toFixed(0) + 's', 6)} ${R.key.padEnd(20).slice(0, 20)} ${R.vw.padEnd(15).slice(0, 15)} full ${p(f(o.all), 5)} read ${p(f(o.emp), 4)} | ` + kk.map(k => `${nm[k]} ${f(o.g[k])} (${o.tr[k] >= 1000 ? Math.round(o.tr[k] / 1000) + 'k' : o.tr[k]} / ${o.cl[k]})`).join(' · ') + ` | spread ${f(o.spread)} rounds ${R.round}${R.why ? ' (cut short: ' + R.why + ')' : ''}`); }\n    const md2 = fn => prbMed(B.runs.map(fn).filter(isFinite)); L.push('  across the stands (medians): full ' + f(md2(R => R.o.all)) + ' ms · ' + kk.map(k => `${nm[k]} ${f(md2(R => R.o.g[k]))}`).join(' · ')); return; }\n  L.push('  ms saved by leaving a layer out (bigger")
open(p, 'w', encoding='utf-8').write(s)
p = os.path.join(R, 'index.html'); h = open(p, encoding='utf-8').read(); m = re.search(r"BUILD = 'v([0-9.]+)'", h)
if float(m.group(1)) < 3.46: open(p, 'w', encoding='utf-8').write(re.sub(r"BUILD = 'v[0-9.]+'", "BUILD = 'v3.46'", h, count=1))
print('ok')
