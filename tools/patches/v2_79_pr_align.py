#!/usr/bin/env python3
"""PR_ALIGN (Neil 25 Dec 09:35, "3"): when a round starts (setHome(false), prUnder) the sharpness scaler's frame history SC.hist was emptied but its two side lists were not (SC.ownH: was the frame our own
work; SC.vH: the frame's view), so for the next 90 frames the flags were read against the wrong frames (stLate, stHeld, the smooth-stretch count, the step's worst view). All three are now emptied together.
Only the first 90 frames of a round can decide differently. ?nopralign = as v2.78."""
import os, re
R = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
p = os.path.join(R, 'src/js/gm-loop.js'); s = open(p, encoding='utf-8').read()
a = "function prhClear() { SC.hist.length = 0;"
b = "const PR_ALIGN = !/[?&]nopralign\\b/.test(location.search); /* PR_ALIGN (v2.79, Neil 25 Dec): a round's start empties the scaler's frame history; its own-work and view lists (SC.ownH, SC.vH) are now emptied with it, so a frame's flags are never read against another frame (they were, for a round's first 90 frames). ?nopralign = as v2.78 */\n" + a
if "const PR_ALIGN = " not in s: assert s.count(a) == 1; s = s.replace(a, b); open(p, 'w', encoding='utf-8').write(s)
p = os.path.join(R, 'src/js/gm-home.js'); s = open(p, encoding='utf-8').read()
X = " if (PR_ALIGN) { if (SC.ownH) SC.ownH.length = 0; if (SC.vH) SC.vH.length = 0; } /* PR_ALIGN */"
if "/* PR_ALIGN */" not in s:
    for a in ["applyPendingPR(); SC.hist.length = 0;", "SC.pending = MENU.pr || GLMAX; SC.hist.length = 0;"]:
        assert s.count(a) == 1, a; s = s.replace(a, a + X)
    open(p, 'w', encoding='utf-8').write(s)
p = os.path.join(R, 'src/index.html'); t = open(p, encoding='utf-8').read(); m = re.search(r"BUILD = 'v([0-9.]+)'", t)
if float(m[1]) < 2.79: open(p, 'w', encoding='utf-8').write(t.replace(m[0], "BUILD = 'v2.79'"))
print('PR_ALIGN applied')
