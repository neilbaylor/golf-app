#!/usr/bin/env python3
"""CARD_WORKER (Neil 23 Dec 'Do 1,2,5': lighter Clover Links 10-14): the farmland card (and the mountain card) behind Clover Links painted by the map worker, like the other big textures (TEX_WORKER2: the same strokes
written down, drawn off the page's thread, checked by its probe), when the hole is built in the background or waited for by nobody. Built straight away, or without the worker, they're painted here as before."""
import os, re
R = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
F, G = os.path.join(R, 'src/js/gm-flags.js'), os.path.join(R, 'src/js/gm-scenery.js'); s = open(G, encoding='utf-8').read(); f = open(F, encoding='utf-8').read()
def ed(a, b, n=1):
    global s
    if b in s: return
    assert s.count(a) == n, (s.count(a), a[:110]); s = s.replace(a, b)
k = "const CD_BACK_SLICE = 200;"
if 'const CARD_WORKER' not in f:
    assert f.count(k) == 1; f = f.replace(k, "const CARD_WORKER = true; /* CARD_WORKER (Neil 23 Dec 'Do 1,2,5'): the farmland and mountain cards painted by the map worker in a background build (TEX_WORKER2's way: the same strokes). false = here, as v2.50 */\n" + k); open(F, 'w', encoding='utf-8').write(f)
# the farmland
ed("const pcG = function* () { let k9 = 0; const due = () => ck && CD_BACK_SLICE && k9 >= CD_BACK_SLICE && (k9 = 0, flushCv(c), true); /* CD_BACK_SLICE */ const c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d', ck && CARD_CPU ? { willReadFrequently: true } : undefined); let sd = 4177",
   "const pcG = function* (rc) { /* (rc: CARD_WORKER's recorder) */ let k9 = 0; const due = () => ck && CD_BACK_SLICE && k9 >= CD_BACK_SLICE * (rc ? 3 : 1) && (k9 = 0, rc || flushCv(c), true); /* CD_BACK_SLICE */ const c = rc ? null : document.createElement('canvas'); if (c) { c.width = W; c.height = H; } const x = rc || c.getContext('2d', ck && CARD_CPU ? { willReadFrequently: true } : undefined); let sd = 4177")
ed("if (ck && CD_BACK_SLICE) { flushCv(c); yield; } return c; }, pc = () =>", "if (ck && CD_BACK_SLICE) { if (c) flushCv(c); yield; } return c; }, pc = () =>")
ed("  const tex = new THREE.CanvasTexture(yield* pcG()); tex.anisotropy = 4; memFree(tex, pc, true); /* (this hole's own picture: freed with it) */", "  const tex = yield* cdCardG(W, H, pcG, ck); tex.anisotropy = 4; memFree(tex, pc, true); /* (this hole's own picture: freed with it) */")
ed("function* cdNorthG(ck) {", """function* cdCardG(W, H, pcG, ck) { /* CARD_WORKER: a card's texture: its strokes written down for the map worker (a build nobody waits for), or painted here */
  const cv = () => { const c = document.createElement('canvas'); c.width = W; c.height = H; return c; }, c = CARD_WORKER && ck && TEX_WORKER2 && TW_STEP ? cv() : null, j = c && MAPW.texOpen(c); if (j) { j.cpu = true; yield* pcG(j.rc); const r = MAPW.texEnd(j); if (r === 0) return new THREE.CanvasTexture(c); if (r) return MAPW.twOn(new THREE.CanvasTexture(c), j); } return new THREE.CanvasTexture(yield* pcG()); }
function* cdNorthG(ck) {""")
# the mountains
ed("const pcG = function* () { const c = document.createElement('canvas'); c.width = ZW ? ZW.CW : W; c.height = H; const x = c.getContext('2d', ck && CARD_CPU ? { willReadFrequently: true } : undefined); let sd = 977;",
   "const pcG = function* (rc) { /* (rc: CARD_WORKER's recorder) */ const c = rc ? null : document.createElement('canvas'); if (c) { c.width = ZW ? ZW.CW : W; c.height = H; } const x = rc || c.getContext('2d', ck && CARD_CPU ? { willReadFrequently: true } : undefined); let sd = 977;")
ed("paint(); x.restore(); if (ck && CD_BACK_SLICE) { flushCv(c); yield; } } else paint();", "paint(); x.restore(); if (ck && CD_BACK_SLICE) { if (c) flushCv(c); yield; } } else paint();")
ed("  const tex = MS ? MS.t : new THREE.CanvasTexture(yield* pcG()); if (!MS) { tex.anisotropy = 4; if (MEM_SHARE)", "  const tex = MS ? MS.t : yield* cdCardG(ZW ? ZW.CW : W, H, pcG, ck); if (!MS) { tex.anisotropy = 4; if (MEM_SHARE)")
open(G, 'w', encoding='utf-8').write(s)
G = os.path.join(R, 'src/js/gm-course.js'); s = open(G, encoding='utf-8').read()
ed("(rc.cl >= 0 && !V.clip)", "(rc.cl >= 0 && !V.clip && !j.cpu /* CARD_WORKER: a card, painted in ordinary memory here too: the same rasterizer as the worker's */)")
ed("{ t: 'tx', id: j.id, w: j.W,", "{ t: 'tx', cpu: j.cpu ? 1 : 0, id: j.id, w: j.W,")
ed("g = cv.getContext('2d'); if (!g) throw new Error('no 2d'); texRun", "g = cv.getContext('2d', d.cpu ? { willReadFrequently: true } : undefined); if (!g) throw new Error('no 2d'); texRun")
open(G, 'w', encoding='utf-8').write(s)
p = os.path.join(R, 'src/index.html'); t = open(p, encoding='utf-8').read(); m = re.search(r"BUILD = 'v([0-9.]+)'", t)
if float(m[1]) < 2.51: open(p, 'w', encoding='utf-8').write(t.replace(m[0], "BUILD = 'v2.51'"))
print('CARD_WORKER applied')
