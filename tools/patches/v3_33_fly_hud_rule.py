#!/usr/bin/env python3
"""v3.33 (Neil 27 Dec 'do item 1': the slow frames as Play goes into the fly-over, and at a new hole's fly-over): a browser
trace shows the page restyling EVERY element under #app (2147) when `droning` / `flyHud` go on or off, 20-45 ms on a
desktop core, several times that on the slow tablet (its report's 'browser 34 / 41 / 64 ms' frames). The cause is one
rule, `#app.droning.flyHud #top>:not(#player){visibility:hidden}`: its subject is only a :not(), so the browser cannot
tell which elements a change of those classes can touch and restyles the whole subtree. #top has exactly three children
(#player, #dist, #tr), so the rule now names the two it hides: `#top>:is(#dist,#tr)`. Same result, and a change of those
classes restyles only the HUD's own elements. Idempotent."""
import re, os
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'src')
p = os.path.join(R, 'index.html'); h = open(p, encoding='utf-8').read()
a = "#app.droning.flyHud #top>:not(#player){visibility:hidden}"
b = "#app.droning.flyHud #top>:is(#dist,#tr){visibility:hidden} /* v3.33: was #top>:not(#player), whose bare :not() made every change of droning / flyHud restyle all of #app; #top's other two children by name */"
if b not in h:
    assert h.count(a) == 1; h = h.replace(a, b)
m = re.search(r"BUILD = 'v([0-9.]+)'", h)
if float(m.group(1)) < 3.33: h = re.sub(r"BUILD = 'v[0-9.]+'", "BUILD = 'v3.33'", h, count=1)
open(p, 'w', encoding='utf-8').write(h); print('ok')
