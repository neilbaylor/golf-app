#!/usr/bin/env python3
"""v3.21 (Neil 26 Dec, 'Yes'): ?glpin deleted. On his iPhone it changed the landing flicker instead of removing it, and a layer
hint on the canvas is a perf risk on other devices. The flicker (barely noticeable; the game's own picture is right, the phone's
layering flashes as the HUD comes back) is parked. FLICK_FIX and ?prof&black stay. Idempotent."""
import re, os
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'src')
def rd(p): return open(os.path.join(R, p), encoding='utf-8').read()
def wr(p, s): open(os.path.join(R, p), 'w', encoding='utf-8').write(s)
def cut(s, a, b=''):
    if a not in s: return s
    assert s.count(a) == 1, (a[:70], s.count(a))
    return s.replace(a, b)
h = rd('index.html')
h = cut(h, "html.glPin #gl{will-change:transform} /* (?glpin, v3.20) */")
h = cut(h, "const GL_PIN = /[?&]glpin\\b/.test(location.search); if (GL_PIN) document.documentElement.classList.add('glPin'); /* v3.20 test link: see tools/patches/v3_20_glpin.py */\n")
m = re.search(r"BUILD = 'v([0-9.]+)'", h)
if float(m.group(1)) < 3.21: h = re.sub(r"BUILD = 'v[0-9.]+'", "BUILD = 'v3.21'", h, count=1)
wr('index.html', h)
c = rd('js/gm-course.js'); c = cut(c, "!/^(prof|black|glpin|noflickfix|", "!/^(prof|black|noflickfix|"); wr('js/gm-course.js', c)
p = rd('js/gm-prof.js'); p = cut(p, "    try { L.push('', `canvas kept on its own layer (?glpin): ${GL_PIN ? 'on' : 'off'}`); } catch (e) {}\n"); wr('js/gm-prof.js', p)
for fn in ('index.html', 'js/gm-course.js', 'js/gm-prof.js'):
    if re.search(r'glpin|GL_PIN|glPin', rd(fn)): print('left', fn)
print('ok')
