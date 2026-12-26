#!/usr/bin/env python3
"""v3.11 (test links only): Neil's ?prof&black run on Coniferous 11 (iPhone) saw a one-frame flicker before his opening shot while the
report found 0 black frames in 1399 draws: the game's picture was fine, and three render-scale steps (canvas resizes) fell in that
stretch. ?prflip forces a render-scale change every 2 s during play (between two neighbouring levels), so he can see whether each
change flickers on his phone. With ?prflip or ?black the play level is not saved for the next visit (the read-backs of ?black slow
frames and stepped his phone down). Nothing changes without the links. Idempotent."""
import re, os
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'src')
def rd(p): return open(os.path.join(R, p), encoding='utf-8').read()
def wr(p, s): open(os.path.join(R, p), 'w', encoding='utf-8').write(s)
def sub(s, a, b, mark=None):
    if (mark or b) in s: return s
    assert s.count(a) == 1, (a[:70], s.count(a))
    return s.replace(a, b)
p = rd('js/gm-loop.js')
p = sub(p, "function prhSave(lv, why) { const P = PRH; if (!PR_REMEMBER || P.S === lv) return;",
        "const PR_FLIP = /[?&]prflip\\b/.test(location.search) ? { t: 0, i: 0, n: 0 } : null, PR_NOSAVE = /[?&](prflip|black)\\b/.test(location.search); /* v3.11 test links: see tools/patches/v3_11_prflip.py */\n"
        "function prhSave(lv, why) { const P = PRH; if (!PR_REMEMBER || P.S === lv || PR_NOSAVE) return;", "const PR_FLIP = ")
p = sub(p, "if (ROT_CHEAP) rzTick(now); applyPendingPR(true);",
        "if (ROT_CHEAP) rzTick(now); if (PR_FLIP && !PR_FORCE && !MENU.on && !BOOT.on && now - PR_FLIP.t > 2000) { PR_FLIP.t = now; const hi = Math.min(GLMAX, 1.5); SC.pending = (PR_FLIP.i++ & 1) ? hi : hi - .25; PR_FLIP.n++; } /* (?prflip) */ applyPendingPR(true);", "(?prflip) */")
p = sub(p, "&& !(FPS_CAP && SC.cap && SC.cap.probe)) try { localStorage.setItem('tp_pr', String(glPR)); }", "&& !(FPS_CAP && SC.cap && SC.cap.probe) && !PR_NOSAVE) try { localStorage.setItem('tp_pr', String(glPR)); }")
wr('js/gm-loop.js', p)
c = rd('js/gm-course.js'); c = sub(c, "!/^(prof|black|maps|nomaps|", "!/^(prof|black|prflip|maps|nomaps|"); wr('js/gm-course.js', c)
h = rd('index.html'); m = re.search(r"BUILD = 'v([0-9.]+)'", h)
if float(m.group(1)) < 3.11: wr('index.html', re.sub(r"BUILD = 'v[0-9.]+'", "BUILD = 'v3.11'", h, count=1))
print('ok')
