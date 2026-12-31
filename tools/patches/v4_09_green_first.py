#!/usr/bin/env python3
r"""v4.09 (Neil 31 Dec 04:47 "Yes"):
1. ?greenfirst (a test link, off for everyone else): near the green, its fine mesh (CD_FINE, renderOrder -1) is drawn over the hole's ground (-2), which was shaded under it for
   nothing: 2.15 -> 1.15 layers a pixel on a putt. With the link it's drawn before everything (-4: the lakes are -3), so the chip's depth test drops the ground under it.
   Same opaque, depth-tested meshes, only their order changes. Some chips already skip hidden ground (?treesfirst gave the slow tablet nothing), so it is measured first:
   ?prof&probe=green draws each still view both ways, back to back, and reports the ms saved.
(Also tried, left out: the live yardage as its own layout box, contain:size layout: 39 us a change with and without it, no gain.)
Idempotent."""
import os, re
H = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..')
def rd(f): return open(os.path.join(H, f), encoding='utf-8').read()
def wr(f, s): open(os.path.join(H, f), 'w', encoding='utf-8').write(s)
def r(s, a, b): assert s.count(a) == 1, (a[:80], s.count(a)); return s.replace(a, b)

f = 'src/js/gm-course.js'; s = rd(f)
if 'GREEN_FIRST' not in s:
    s = r(s, "function* cdFineMeshG(cm) {", "const GREEN_FIRST = /[?&]greenfirst\\b/.test(location.search); /* v4.09 test link (tools/patches/v4_09_green_first.py): the green's fine mesh drawn before the ground it covers */\nfunction* cdFineMeshG(cm) {")
    s = r(s, "m.renderOrder = -1; m.userData.cdFine = true;", "m.renderOrder = GREEN_FIRST ? -4 : -1; m.userData.cdFine = true;")
    wr(f, s)

f = 'src/js/gm-prof.js'; s = rd(f)
if 'PRB_GREEN' not in s:
    s = r(s, "function prbVar(m, kind) {", "const PRB_GREEN = /[?&]probe=green\\b/.test(location.search); if (PRB && PRB_GREEN) PRB.rounds = 6; /* v4.09 (?prof&probe=green): the frame against the same frame with the green's fine mesh drawn at the other place in the order */\nfunction prbVar(m, kind) {")
    s, n = re.subn(r"(const PRB_CFG = )", r"\1PRB_GREEN ? ['all', 'empty', 'gf', 'all'] : ", s); assert n == 1, n
    s = r(s, "  try { if (k === 'sky') scene.background = null;\n", "  let gfm = null, gfo = 0;\n  try { if (k === 'sky') scene.background = null;\n    else if (k === 'gf') { const F = HS && HS.ud && HS.ud.cdFine; if (F && F.m.visible) { gfm = F.m; gfo = gfm.renderOrder; gfm.renderOrder = gfo === -4 ? -1 : -4; nsw = 1; } } /* v4.09 */\n")
    s = r(s, "  } finally { if (atex.size) prbAniso(atex, false);", "  } finally { if (gfm) gfm.renderOrder = gfo; if (atex.size) prbAniso(atex, false);")
    s = r(s, "'other', 'flat'].concat(PRB_O, PRB_G)) { if (!R.S[k])", "'other', 'flat', 'gf'].concat(PRB_O, PRB_G)) { if (!R.S[k])")
    s = r(s, "  if (PRB_GROUND && TINT_FAST) {", """  if (PRB_GREEN) { /* v4.09 */ const sv = R => GREEN_FIRST ? -R.o.g.gf : R.o.g.gf, on = R => !!(R.S.gf && R.S.gf.sw);
    L.push('  ?probe=green' + (GREEN_FIRST ? ' with ?greenfirst' : '') + ': ms saved by drawing the green before the ground under it, both ways measured back to back at each stand (bigger = faster; negative = slower). "no green" = its fine mesh was not on at that stand: nothing to compare, its number is the noise');
    for (const R of B.runs) { const o = R.o; L.push(`  ${p('@' + ((R.t - t0) / 1000).toFixed(0) + 's', 6)} ${R.key.padEnd(20).slice(0, 20)} ${R.vw.padEnd(15).slice(0, 15)} ${p(+(R.pr || 0).toFixed(2), 5)} full ${p(f(o.all), 5)} read ${p(f(o.emp), 4)} | saved ${p(f(sv(R)), 5)}${on(R) ? '' : ' (no green)'} | spread ${f(o.spread)} rounds ${R.round}${R.why ? ' (cut short: ' + R.why + ')' : ''}`); }
    const v = B.runs.filter(on).map(sv).filter(isFinite), w = B.runs.filter(R => !on(R)).map(sv).filter(isFinite).map(Math.abs); L.push('  stands with the green: median saved ' + f(prbMed(v)) + ' ms · faster at ' + v.filter(x => x > 0).length + ' of ' + v.length + ' · the noise at stands without it: ' + (w.length ? f(prbMed(w)) + ' ms' : 'none measured')); return; }
  if (PRB_GROUND && TINT_FAST) {""")
    s = r(s, "    try { if (PRB) prbReport(L, P.t0); }", "    try { if (GREEN_FIRST) { let n = 0; scene.traverse(o => { if (o.userData && o.userData.cdFine && o.renderOrder === -4) n++; }); L.push('', `green first (?greenfirst): on · ${n} greens in the scene drawn before their ground`); } } catch (e) {} /* v4.09 */\n    try { if (PRB) prbReport(L, P.t0); }")
    wr(f, s)

f = 'src/index.html'; s = rd(f)
m = re.search(r"BUILD = 'v([0-9.]+)'", s)
if float(m.group(1)) < 4.09: s = s.replace(m.group(0), "BUILD = 'v4.09'")
wr(f, s)
