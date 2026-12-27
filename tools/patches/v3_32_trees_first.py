#!/usr/bin/env python3
"""v3.32 (?treesfirst, a test link for Neil's tablet; off for everyone else): the slow tablet's ?prof&probe run (27 Dec)
put about 2.3 ms of an 11 ms play frame into the ground, most of it its shading, and the ground is drawn FIRST
(renderOrder -2), so every ground pixel later covered by a tree is shaded for nothing. With the link, a hole's opaque
standing meshes (instanced trees / bushes, tree batches and their ink hulls: depth-tested, depth-writing, not
transparent, at renderOrder 0) are drawn before the lake, ground and reflections (renderOrder -10), so the chip's depth
test drops the ground under them (as SWING_DRAWS.sky did for the sky). Same picture: only the order of opaque,
depth-tested draws changes. treesFirst() runs before each play frame's draw (a walk of the hole's objects; marks what it
moved in userData.tf). The ?prof report says how many it moved. Idempotent."""
import re, os
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'src')
def sub(path, pairs):
    p = os.path.join(R, path); s = open(p, encoding='utf-8').read(); o = s
    for a, b in pairs:
        if b in s: continue
        assert s.count(a) == 1, (a[:60], s.count(a)); s = s.replace(a, b)
    if s != o: open(p, 'w', encoding='utf-8').write(s)
sub('js/gm-course.js', [("const SKYL = { on: false, R: null };", "const TREES_FIRST = /[?&]treesfirst\\b/.test(location.search) ? { n: 0, off: false } : null; /* v3.32 test link (tools/patches/v3_32_trees_first.py): a hole's opaque standing meshes drawn before its ground */\nfunction treesFirst() { const T = TREES_FIRST; if (T.off) return; try { const g = HS && HS.group; if (!g) return; g.traverse(o => { if (o.renderOrder !== 0 || !o.isMesh || o.userData.tf || o.userData.tuft) return; const m = o.material; if (!m || Array.isArray(m) || m.transparent || m.depthWrite === false || m.depthTest === false || m.alphaTest > 0) return; if (!(o.isInstancedMesh || o.userData.treeBatch)) return; o.renderOrder = -10; o.userData.tf = 1; T.n++; }); } catch (e) {} }\nconst SKYL = { on: false, R: null };")])
sub('js/gm-loop.js', [("  try { renderer.clear(); renderer.render(scene, camera); SKYL.on = false; renderer.render(grain.sc, grain.cam); if (FLICK_FIX) FLICK_FIX.d = false;", "  if (TREES_FIRST) treesFirst(); /* v3.32 ?treesfirst */\n  try { renderer.clear(); renderer.render(scene, camera); SKYL.on = false; renderer.render(grain.sc, grain.cam); if (FLICK_FIX) FLICK_FIX.d = false;")])
sub('js/gm-prof.js', [("    try { if (PRB) prbReport(L, P.t0); }", "    try { if (typeof TREES_FIRST !== 'undefined' && TREES_FIRST) L.push('', `trees first (?treesfirst): ${TREES_FIRST.n} standing meshes drawn before the ground so far`); } catch (e) {} /* v3.32 */\n    try { if (PRB) prbReport(L, P.t0); }")])
p = os.path.join(R, 'index.html'); h = open(p, encoding='utf-8').read(); m = re.search(r"BUILD = 'v([0-9.]+)'", h)
if float(m.group(1)) < 3.32: open(p, 'w', encoding='utf-8').write(re.sub(r"BUILD = 'v[0-9.]+'", "BUILD = 'v3.32'", h, count=1))
print('ok')
