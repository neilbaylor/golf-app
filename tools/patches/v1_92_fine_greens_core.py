#!/usr/bin/env python3
"""v1.92 FINE_GREENS core (Neil 20-21 Dec: 'finer ground on the greens of all courses, as Course 6 got' ... Peach: 'finer data only around the greens').
v1.68's CD_FINE (Course 6's fine greens) generalised to a per-course config: FINE_GREENS[course] = { on, near, band, edge, step, drop, k, light } (the same fields as CD_FINE, plus k: per hole, a
scale on the green's relief K while the fine green is on, so the greens keep the softness they were tuned to; light: the relief light, null). The data: each course's data file ends with
(window.FG_DATA = window.FG_DATA || {})[course] = { hole: GF } (tools/finegreens/build_fg.py: the lidar's sub-2-yd shape, zero at every node of the course's 2-yd grid, so its ground is unchanged
at the nodes). Course 6 keeps CD_FINE, its own GF and CD_FINE_LIGHT: fgCfg gives it exactly what v1.68 used (its K x 1, its drop, near, step, edge and light), so its output is unchanged.
Each course's own patch (v1_92_<course>_fine_greens.py) adds its entry. FINE_GREENS = {} (or an entry's on: false) = that course exactly as v1.68.
Idempotent: each edit is skipped when its result is already there."""
import os, re
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
P = lambda *a: os.path.join(ROOT, *a)
def edit(p, a, b, n=1):
    s = open(p, encoding='utf-8').read()
    if b in s: return False
    m = re.match(r'const (\w+) = ', b)
    if m and re.search(r'(?m)^const ' + m.group(1) + ' = ', s): return False
    c = s.count(a); assert c == n, f'{p}: expected {n} of {a[:80]!r}, found {c}'
    open(p, 'w', encoding='utf-8').write(s.replace(a, b)); return True
IDX = P('src', 'index.html'); HO = P('src', 'js', 'gm-holes.js'); FL = P('src', 'js', 'gm-flags.js'); CO = P('src', 'js', 'gm-course.js'); SC = P('src', 'js', 'gm-scenery.js')
assert 'const CD_FINE = ' in open(FL, encoding='utf-8').read(), 'needs v1.68 (CD_FINE)'

s = open(IDX, encoding='utf-8').read(); s2 = re.sub(r"BUILD = 'v[0-9.]+'", "BUILD = 'v1.92'", s, count=1)
if s2 != s: open(IDX, 'w', encoding='utf-8').write(s2)

# the config (each course's patch adds its entry before the /* FG_END */ mark)
edit(FL, "const RIV_GREEN_K = {", "const FINE_GREENS = { /* FG_END */ }; /* v1.92 FINE_GREENS (Neil 20-21 Dec, 'finer ground on the greens of all courses, as Course 6 got'): per course, CD_FINE's settings for its greens' 0.5-yd lidar grids (window.FG_DATA[course], written by tools/finegreens/build_fg.py at the end of the course's data file): { on, near, band, edge, step, drop } as CD_FINE, k: per hole a scale on the green's relief while the fine green is on (so it keeps the slopes it was tuned to), light: CD_FINE_LIGHT's relief light for that course (null). A course missing here (or on: false) plays and draws exactly as v1.68. Course 6 keeps CD_FINE */\nconst RIV_GREEN_K = {")
# the hole: its fine grid (Course 6: CD_FINE and its own GF, as v1.68; other courses: FINE_GREENS + FG_DATA)
edit(HO, "function* buildDataHoleG(d) {", """function fgCfg(d) { /* FINE_GREENS: this hole's fine-green settings, data and relief scale, or null. Course 6: CD_FINE with the hole's own GF (as v1.68); Peach 7: the long hole's grid ('7L', AUG7_LONG) */
  if (d.course === 'countydown') return CD_FINE && CD_FINE.on && d.GF ? { c: CD_FINE, gf: d.GF, k: 1 } : null;
  const c = FINE_GREENS && FINE_GREENS[d.course], D = c && c.on && typeof window !== 'undefined' && window.FG_DATA ? window.FG_DATA[d.course] : null, n = d.HOLE && d.HOLE.n, key = d.course === 'augusta' && n === 7 ? (AUG7_LONG ? '7L' : null) : n, gf = D && key != null ? D[key] : null;
  return gf ? { c, gf: d.off ? Object.assign({}, gf, { u0: gf.u0 - d.off[0], v0: gf.v0 - d.off[1] }) : gf, k: (c.k && c.k[n]) || 1 } : null; } /* (d.off: a re-origined hole, H4_TIPS: the grid moves with it) */
function* buildDataHoleG(d) {""")
edit(HO, "  const AN = d.course === 'augusta' ? d.HOLE.n : 0, box = P =>", "  const FGC = fgCfg(d); /* FINE_GREENS */\n  const AN = d.course === 'augusta' ? d.HOLE.n : 0, box = P =>")
edit(HO, "* (SSL ? SSL.gk ?? 1 : 1) /* (SOFT_SLOPES.gk) */,", "* (SSL ? SSL.gk ?? 1 : 1) /* (SOFT_SLOPES.gk) */ * (FGC ? FGC.k : 1) /* (FINE_GREENS k: the fine green keeps the green's tuned slopes) */,")
edit(HO, "GFD: CD_FINE && CD_FINE.on && d.course === 'countydown' && d.GF ? cdFineDec(d.GF) : null, /* CD_FINE: the green's fine grid */", "GFD: FGC ? cdFineDec(FGC.gf) : null, GFC: FGC ? FGC.c : null, /* CD_FINE / FINE_GREENS: the green's fine grid and its settings */")
# the drawn green: its settings (step, edge, near, drop, light) from the hole's own config
edit(CO, "function cdFineMat(src) {", "function fgLight() { return AUGD && AUGD.GFC && AUGD.GFC !== CD_FINE ? AUGD.GFC.light || null : CD_FINE_LIGHT; } /* FINE_GREENS: the relief light of this hole's fine green (Course 6: CD_FINE_LIGHT) */\nfunction cdFineMat(src) {")
s = open(CO, encoding='utf-8').read(); a = s.index('function cdFineMat(src) {'); b = s.index('function terrainH(u, v) {')
blk = s[a:b]; new = blk.replace('const g = AUGD.GFD, s = CD_FINE.step, E = CD_FINE.edge,', 'const g = AUGD.GFD, FC = AUGD.GFC || CD_FINE, s = FC.step, E = FC.edge,')
new = new.replace('near = d < CD_FINE.near,', 'near = d < F.nr,').replace('clamp((CD_FINE.near - d) / CD_FINE_LIGHT.band, 0, 1)', 'clamp((F.nr - d) / fgLight().band, 0, 1)')
new = new if 'nr: FC.near,' in new else new.replace('hy: hy / N, cut:', 'nr: FC.near, hy: hy / N, cut:')
new = re.sub(r'(?<![\w])CD_FINE_LIGHT(?![\w])', 'fgLight()', new).replace('with fgLight(), the relief light', 'with CD_FINE_LIGHT (FINE_GREENS: its light), the relief light').replace('/* (fgLight(): the relief light;', '/* (CD_FINE_LIGHT: the relief light;').replace('(off) and, with fgLight() (FINE_GREENS: its light)', '(off) and, with CD_FINE_LIGHT (FINE_GREENS: its light)')
if new != blk: s = s[:a] + new + s[b:]; open(CO, 'w', encoding='utf-8').write(s)
assert 'CD_FINE.' not in open(CO, encoding='utf-8').read()[a:b + 200].replace('CD_FINE.drop', ''), 'cdFine block still reads CD_FINE settings'
edit(CO, "wp.y-=' + CD_FINE.drop.toFixed(2) + ';'", "wp.y-=' + (AUGD && AUGD.GFC ? AUGD.GFC.drop : CD_FINE.drop).toFixed(2) + ';'")
edit(CO, "groundMat(courseTex, 1, !!(CD_FINE && CD_FINE.on && AUGD && AUGD.GFD)))", "groundMat(courseTex, 1, !!(AUGD && AUGD.GFD)))")
edit(CO, "  if (CD_FINE && AUGD && AUGD.GFD) yield* cdFineMeshG(course.material); /* CD_FINE: the green's fine mesh */", "  if (AUGD && AUGD.GFD) yield* cdFineMeshG(course.material); /* CD_FINE / FINE_GREENS: the green's fine mesh */")
edit(CO, "  if (CD_FINE && HS && HS.ud && HS.ud.cdFine) cdFineCull(HS.ud.cdFine, camera.position); /* CD_FINE */", "  if (HS && HS.ud && HS.ud.cdFine) cdFineCull(HS.ud.cdFine, camera.position); /* CD_FINE / FINE_GREENS */")
edit(SC, ".concat(CD_FINE && HS.ud && HS.ud.cdFine ? [HS.ud.cdFine.m] : [])", ".concat(HS.ud && HS.ud.cdFine ? [HS.ud.cdFine.m] : [])")
print('v1.92 FINE_GREENS core applied')
