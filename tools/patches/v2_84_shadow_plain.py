#!/usr/bin/env python3
"""SHADOW_PLAIN (Neil 25 Dec 12:24, picked "C shadow" from three mocks: A hatched as before, B plain, C plain and a touch deeper): the tree shadows painted into the ground are a plain fill,
without the pencil hatching, the fill a little deeper (.3 -> .37) so the shadow keeps its weight. Painted into the map: nothing per frame; fewer strokes to paint. ?shadowhatch = as v2.83."""
import os, re
R = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
p = os.path.join(R, 'src/js/gm-course.js'); s = open(p, encoding='utf-8').read()
a = "g.beginPath(); g.ellipse(0, 0, rx, ry, 0, 0, 7); g.fillStyle = 'rgba(18,58,22,.3)'; g.fill(); g.clip();\n    g.beginPath(); for (let k = -rx; k < rx; k += 3.2) { g.moveTo(k, -ry); g.lineTo(k + ry, ry); } g.strokeStyle = 'rgba(18,50,20,.3)'; g.lineWidth = 1; g.stroke();"
b = "g.beginPath(); g.ellipse(0, 0, rx, ry, 0, 0, 7); g.fillStyle = SHADOW_PLAIN ? 'rgba(18,58,22,.37)' : 'rgba(18,58,22,.3)'; g.fill(); g.clip();\n    if (!SHADOW_PLAIN) { g.beginPath(); for (let k = -rx; k < rx; k += 3.2) { g.moveTo(k, -ry); g.lineTo(k + ry, ry); } g.strokeStyle = 'rgba(18,50,20,.3)'; g.lineWidth = 1; g.stroke(); } /* SHADOW_PLAIN */"
if b not in s: assert s.count(a) == 1; s = s.replace(a, b)
a2 = "  // tree shadows (hatched)\n"
b2 = "  // tree shadows (SHADOW_PLAIN: a plain fill; hatched with ?shadowhatch)\n"
if b2 not in s: assert s.count(a2) == 1; s = s.replace(a2, b2)
open(p, 'w', encoding='utf-8').write(s)
p = os.path.join(R, 'src/js/gm-flags.js'); s = open(p, encoding='utf-8').read()
c = "const SHADOW_PLAIN = !/[?&]shadowhatch\\b/.test(location.search); /* SHADOW_PLAIN (v2.84, Neil 25 Dec, \"C shadow\"): the tree shadows painted into the ground are a plain fill (.37) with no pencil hatching (was a .3 fill under hatched lines). ?shadowhatch = as v2.83 */\n"
if "const SHADOW_PLAIN = " not in s: i = s.index('\n') + 1; assert s.startswith("'use strict';"); s = s[:i] + c + s[i:]; open(p, 'w', encoding='utf-8').write(s)  # (after the 'use strict' line)
p = os.path.join(R, 'src/index.html'); t = open(p, encoding='utf-8').read(); m = re.search(r"BUILD = 'v([0-9.]+)'", t)
if float(m[1]) < 2.84: open(p, 'w', encoding='utf-8').write(t.replace(m[0], "BUILD = 'v2.84'"))
print('SHADOW_PLAIN applied')
