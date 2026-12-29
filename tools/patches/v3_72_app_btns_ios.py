#!/usr/bin/env python3
r"""v3.72: the home screen's top buttons (Multiplayer, Tour, sound) sit 2 px lower in the iPhone home-screen app only
(Neil 29 Dec 09:43, "should we lower the top buttons a bit? just like 2px or so? they are maybe a touch close to
Dynamic Island" / "for add to home only"). They started 10 px above the safe line (49 pt on his phone; the island
ends about 48). The page marks the iPhone home-screen app with a class (html.iosApp, from navigator.standalone: no
:has, no media query that an Android app or the full-screen button could match) and the buttons' top becomes the
safe line - 8 px there. Safari, Android and every other screen are unchanged. APP_BTNS_IOS = 0 = as v3.71.
Idempotent."""
import re, os
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'src')
h = open(os.path.join(R, 'index.html'), encoding='utf-8').read(); o = h
A = "  (function () { var SPLASH_CARD = true;"
if 'APP_BTNS_IOS' not in h:
    assert h.count(A) == 1
    h = h.replace(A, "  (function () { var APP_BTNS_IOS = 2; /* APP_BTNS_IOS (v3.72, Neil 29 Dec 09:43; tools/patches/v3_72_app_btns_ios.py): in the iPhone home-screen app the home screen's top buttons sit this many px lower, clear of the Dynamic Island (the class html.iosApp; the rule is beside .appBtns'). 0 = as v3.71 */ try { if (APP_BTNS_IOS && navigator.standalone) document.documentElement.classList.add('iosApp'); } catch (e) {} })();\n" + A)
    a = "#boot .appBtns{position:absolute;top:max(6px,calc(max(env(safe-area-inset-top,0px),var(--sat0,0px)) - 10px));"
    assert h.count(a) == 1
    i = h.index(a); j = h.index('\n', i)
    h = h[:j] + "\n.iosApp #boot .appBtns{top:max(6px,calc(max(env(safe-area-inset-top,0px),var(--sat0,0px)) - 8px))} /* APP_BTNS_IOS (v3.72) */" + h[j:]
m = re.search(r"BUILD = 'v([0-9.]+)'", h)
if float(m.group(1)) < 3.72: h = re.sub(r"BUILD = 'v[0-9.]+'", "BUILD = 'v3.72'", h, count=1)
if h != o: open(os.path.join(R, 'index.html'), 'w', encoding='utf-8').write(h)
