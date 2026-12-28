#!/usr/bin/env python3
r"""v3.54 (Neil 28 Dec 14:54: "sometimes warming up shows up in the wrong font. Any way to fix that?").
CAP_FONT_WAIT: the loader's caption is set in Patrick Hand, which the font sheet loads with display=swap, so on a load
where the font is not in yet the words showed in the fallback face (Comic Sans / Chalkboard) and then swapped. Now, as
the title has done since v745 (TITLE_FONT_WAIT), when the font is not ready at the first paint the caption stays hidden
(the bouncing ball still shows) until it is, at most 1.5 s. false = as before.
Idempotent."""
import re, os
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'src')
p = os.path.join(R, 'index.html'); s = open(p, encoding='utf-8').read(); o = s
A = "html.btWait #boot .bt{opacity:0;transition:none}"
assert A in s or 'bcWait #boot' in s
if 'html.bcWait #boot .bcap' not in s: s = s.replace(A, A + "html.bcWait #boot .bcap{visibility:hidden}", 1)
B = "  (function () { var TITLE_FONT_WAIT = true;"
N = "  (function () { var CAP_FONT_WAIT = true; /* CAP_FONT_WAIT (v3.54, Neil 28 Dec 14:54, \"sometimes warming up shows up in the wrong font\"; tools/patches/v3_54_cap_font_wait.py): the loader's caption waits (hidden; the ball still bounces) for Patrick Hand when it isn't in at the first paint, at most 1.5 s, as the title does for its own font below. false = as v3.53 */ try { if (!CAP_FONT_WAIT || !document.fonts || !document.fonts.load) return; var H = document.documentElement, f = '17px \"Patrick Hand\"'; if (document.fonts.check && document.fonts.check(f)) return; H.classList.add('bcWait'); var done = function () { H.classList.remove('bcWait'); }; document.fonts.load(f).then(done, done); setTimeout(done, 1500); } catch (e) {} })();\n"
if 'var CAP_FONT_WAIT' not in s:
    assert s.count(B) == 1; s = s.replace(B, N + B, 1)
m = re.search(r"BUILD = 'v([0-9.]+)'", s)
if float(m.group(1)) < 3.54: s = re.sub(r"BUILD = 'v[0-9.]+'", "BUILD = 'v3.54'", s, count=1)
if s != o: open(p, 'w', encoding='utf-8').write(s)
print('ok')
