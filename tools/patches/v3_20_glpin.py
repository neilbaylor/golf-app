#!/usr/bin/env python3
"""v3.20 (?glpin, a test link): Neil's one-frame flicker as the opening fly-over lands (iPhone). The v3.19 ?prof&black run saw one
and the picture check found no one-frame change in the game's own picture through the landing (194 frames, 16 points each): the
game drew every frame right, so the flash is on the phone's side, where the page's layers are put together. At that moment the
HUD comes back in (opacity and transform transitions on a dozen pieces), which makes the browser re-plan its layers; iOS is known
to show a WebGL canvas empty for a frame when its layer is re-made that way. ?glpin keeps the canvas on a layer of its own that
such re-planning leaves alone (will-change: transform on #gl). Off without the link until his phone says it helps (the rule for
anything a real chip may treat differently). Idempotent."""
import re, os
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'src')
def rd(p): return open(os.path.join(R, p), encoding='utf-8').read()
def wr(p, s): open(os.path.join(R, p), 'w', encoding='utf-8').write(s)
def sub(s, a, b, mark=None):
    if (mark or b) in s: return s
    assert s.count(a) == 1, (a[:70], s.count(a))
    return s.replace(a, b)
h = rd('index.html')
h = sub(h, "#gl{position:absolute;inset:0;width:100%;height:100%;display:block}", "#gl{position:absolute;inset:0;width:100%;height:100%;display:block}html.glPin #gl{will-change:transform} /* (?glpin, v3.20) */", "html.glPin #gl{will-change:transform}")
a = "const TIPS_PILL = true; if (TIPS_PILL) document.documentElement.classList.add('tipsPill');"
h = sub(h, a, "const GL_PIN = /[?&]glpin\\b/.test(location.search); if (GL_PIN) document.documentElement.classList.add('glPin'); /* v3.20 test link: see tools/patches/v3_20_glpin.py */\n" + a, "const GL_PIN = ")
m = re.search(r"BUILD = 'v([0-9.]+)'", h)
if float(m.group(1)) < 3.20 and m.group(1) != '3.20': h = re.sub(r"BUILD = 'v[0-9.]+'", "BUILD = 'v3.20'", h, count=1)
wr('index.html', h)
c = rd('js/gm-course.js'); c = sub(c, "!/^(prof|black|noflickfix|tutdimall|maps|nomaps|", "!/^(prof|black|glpin|noflickfix|tutdimall|maps|nomaps|"); wr('js/gm-course.js', c)
p = rd('js/gm-prof.js')
a = "    try { L.push('', FLICK_FIX ? `flicker fix (FLICK_FIX;"
p = sub(p, a, "    try { L.push('', `canvas kept on its own layer (?glpin): ${GL_PIN ? 'on' : 'off'}`); } catch (e) {}\n" + a, "canvas kept on its own layer (?glpin)")
wr('js/gm-prof.js', p)
print('ok')
