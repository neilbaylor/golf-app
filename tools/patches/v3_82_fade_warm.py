#!/usr/bin/env python3
r"""v3.82: the trees' fade copies are drawn in the hidden warm-up too (Neil 29 Dec 14:21: the tutorial's hitch as the first
spotlight comes in "is still there"; his M4 Max ?prof log: one 217 ms gap there, no script of ours in it). A log of first
draws on the tutorial's opening fly-over: three shaders used for the first time ever as the camera comes down, all of them
LOD_FADE's fade copies (lfPool). They are compiled with the hole, but the 1-px warm-up draw (warm / warmG / prewarm) left them out:
an instanced mesh with no instances (count 0) draws nothing, so the graphics chip built their pipelines in the first live
frame a tree changed shape. They now draw one instance (an empty matrix: no pixel) there, as every other mesh does. On every
hole; nothing on screen changes. ?nofadewarm = off (FADE_WARM). Idempotent."""
import re, os
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'src')
def rd(p): return open(os.path.join(R, p), encoding='utf-8').read()
def wr(p, s): open(os.path.join(R, p), 'w', encoding='utf-8').write(s)
s = rd('js/gm-loop.js'); a = "if (W1 && o.isInstancedMesh && o.count > 1) { W1.push([o, o.count]); o.count = 1; }"
b = "if (W1 && o.isInstancedMesh && (o.count > 1 || (FADE_WARM && o.count === 0 && o.userData.lodFade && o.instanceMatrix.count > 0))) { W1.push([o, o.count]); o.count = 1; }"
if b not in s: assert s.count(a) == 3, s.count(a); wr('js/gm-loop.js', s.replace(a, b))
s = rd('js/gm-flags.js'); A = "const TUT_REH = "
if 'const FADE_WARM' not in s:
    assert s.count(A) == 1; wr('js/gm-flags.js', s.replace(A, "const FADE_WARM = !/[?&]nofadewarm\\b/.test(location.search); /* v3.82 (Neil 29 Dec 14:21; tools/patches/v3_82_fade_warm.py): the trees' fade copies (LOD_FADE) drawn once in each hole's hidden warm-up, one instance each; they were left out (no instances yet), so the chip built their pipelines in the first live frame they showed. ?nofadewarm = as v3.81 */\n" + A))
h = rd('index.html'); m = re.search(r"BUILD = 'v([0-9.]+)'", h)
if float(m.group(1)) < 3.82: wr('index.html', re.sub(r"BUILD = 'v[0-9.]+'", "BUILD = 'v3.82'", h, count=1))
