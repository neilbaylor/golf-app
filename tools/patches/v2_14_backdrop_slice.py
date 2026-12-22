#!/usr/bin/env python3
"""CD_BACK_SLICE (Neil's v2.10 iPhone ?prof log, 22 Dec 13:21: 69-95 ms frames on Clover Links 11, 12 and 13, each just after a shot, while the next hole was being built): holes 10-14 each paint their own farmland card
(cdNorth: ~10,000 little strokes) and mountain card (cdMourne) in one build step: 66-88 ms on the test machine, and on the phone the strokes all land on the graphics side at once. In a background build they're now painted
a few hundred strokes at a time, each lot rasterized before the next. The same strokes in the same order: the same pictures. false = in one go, as v2.13. Idempotent."""
import os, re
R = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
def edit(f, a, b, n=1):
    p = os.path.join(R, f); s = open(p, encoding='utf-8').read()
    if b in s: return
    assert s.count(a) == n, (f, s.count(a), a[:90]); open(p, 'w', encoding='utf-8').write(s.replace(a, b))
S, C, F = 'src/js/gm-scenery.js', 'src/js/gm-course.js', 'src/js/gm-flags.js'
edit(F, "const READ_APP = 0;", "const CD_BACK_SLICE = 300; /* CD_BACK_SLICE (Neil's log, 22 Dec 13:21: 69-95 ms frames on Clover Links 11-13): the farmland and mountain cards painted this many strokes a build step in the background. 0 = in one go, as v2.13 */\nconst READ_APP = 0;")
edit(S, "function cdNorth() { /* CD_NORTH:", "function* cdNorthG(ck) { /* (ck: CD_BACK_SLICE) CD_NORTH:")
p = os.path.join(R, S); s = open(p, encoding='utf-8').read(); i = s.index('function* cdNorthG(ck)'); j = s.index('function cdMourne()' if 'function cdMourne()' in s else 'function* cdMourneG(ck)'); t = s[i:j]
if 'const pcG = function* ()' not in t:
    def r(a, b, n=1):
        global t
        assert t.count(a) == n, (t.count(a), a[:80]); t = t.replace(a, b)
    r("  const pc = () => { const c = document.createElement('canvas');", "  const pcG = function* () { let k9 = 0; const due = () => ck && CD_BACK_SLICE && k9 >= CD_BACK_SLICE && (k9 = 0, flushCv(c), true); /* CD_BACK_SLICE */ const c = document.createElement('canvas');")
    r("bush = (X, y, r, col) => { x.fillStyle", "bush = (X, y, r, col) => { k9++; x.fillStyle")
    r("const strips = (k, n, lo) => { for", "const strips = function* (k, n, lo) { for")
    r("mix(pick(hedge), k2)); } X += w; } } };", "mix(pick(hedge), k2)); } X += w; if (due()) yield; } } };")
    r("    strips(1, 6, -.25); x.restore();", "    yield* strips(1, 6, -.25); x.restore();")
    r("x.clip(); strips(0, 3, -.5); x.restore();", "x.clip(); yield* strips(0, 3, -.5); x.restore();")
    r("if (Rn() < .6) bush(X, py(at(1, a0 + X / ppd)) - .8, 2 + Rn() * 3.6, mix(pick(hedge), hz(X) + .1));", "{ if (Rn() < .6) bush(X, py(at(1, a0 + X / ppd)) - .8, 2 + Rn() * 3.6, mix(pick(hedge), hz(X) + .1)); if (due()) yield; }")
    r("rr * .5, mix('#56703f', hz(X) * .7)); }", "rr * .5, mix('#56703f', hz(X) * .7)); if (due()) yield; }")
    r("    return c; };\n  const tex = new THREE.CanvasTexture(pc());", "    if (ck && CD_BACK_SLICE) { flushCv(c); yield; } return c; }, pc = () => { const it = pcG(); let q; do q = it.next(); while (!q.done); return q.value; }; /* (memFree's: painted again in one go) */\n  const tex = new THREE.CanvasTexture(yield* pcG());")
    s = s[:i] + t + s[j:]
i = s.index('function cdMourne()') if 'function cdMourne()' in s else -1
if i >= 0:
    j = s.index('function labRivBackdrop()'); t = s[i:j]
    def r(a, b, n=1):
        global t
        assert t.count(a) == n, (t.count(a), a[:80]); t = t.replace(a, b)
    r("function cdMourne() { /*", "function* cdMourneG(ck) { /* (ck: CD_BACK_SLICE) */ /*")
    r("  const pc = () => { const c = document.createElement('canvas');", "  const pcG = function* () { const c = document.createElement('canvas');")
    r("paint(); x.restore(); } else paint(); /* (CD_BLD9: each stretch", "paint(); x.restore(); if (ck && CD_BACK_SLICE) { flushCv(c); yield; } } else paint(); /* (CD_BLD9: each stretch")
    r("    return c; };\n  const tex = MS ? MS.t : new THREE.CanvasTexture(pc());", "    return c; }, pc = () => { const it = pcG(); let q; do q = it.next(); while (!q.done); return q.value; };\n  const tex = MS ? MS.t : new THREE.CanvasTexture(yield* pcG());")
    s = s[:i] + t + s[j:]
open(p, 'w', encoding='utf-8').write(s)
edit(C, "AUGD.LAB.mourne) cdMourne(); if (CD_NORTH && AUGD.LAB && AUGD.LAB.north) cdNorth(); /* CD_NORTH */", "AUGD.LAB.mourne) { if (ck && CD_BACK_SLICE) yield; yield* cdMourneG(ck); } if (CD_NORTH && AUGD.LAB && AUGD.LAB.north) { yield* cdNorthG(ck); if (ck && CD_BACK_SLICE) yield; } /* CD_NORTH */")
p = os.path.join(R, 'src/index.html'); t = open(p, encoding='utf-8').read(); u = re.sub(r"BUILD = 'v[0-9.]+'", "BUILD = 'v2.14'", t, count=1)
if u != t: open(p, 'w', encoding='utf-8').write(u)
print('CD_BACK_SLICE applied')
