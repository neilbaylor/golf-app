#!/usr/bin/env python3
"""v3.08: (a) ?prsettle (a test link, OFF without it): the render scale never steps DOWN in the first 6 s after a hole swaps in.
Neil's slow tablet (v3.00 reports, 26 Dec) stepped 1 -> 0.75 within a second or two of every round's start, while the new hole's
first draws, uploads and caddie set-up ran, then climbed back 1-2 minutes later: the step was judged on the start's frames.
When the picture softens may change with the link; the levels, the floor and the holds stand. By link until a tablet report.
(b) ?prof: a later hole's numbers 'worked out' no longer says '(the kept ones not read yet)': numbers are kept for the
opening holes only, so there was nothing to read. Idempotent."""
import re, os
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'src')
def rd(p): return open(os.path.join(R, p), encoding='utf-8').read()
def wr(p, s): open(os.path.join(R, p), 'w', encoding='utf-8').write(s)
def sub(s, a, b, mark=None):
    if (mark or b) in s: return s
    assert s.count(a) == 1, (a[:70], s.count(a))
    return s.replace(a, b)
l = rd('js/gm-loop.js')
l = sub(l, "const PR_ALIGN = true; /* (v3.05: its link is gone) */", "const PR_ALIGN = true; /* (v3.05: its link is gone) */ const PR_SETTLE = /[?&]prsettle\\b/.test(location.search) ? { ms: 6000, n: 0, at: 0 } : null; /* PR_SETTLE (v3.08, ?prsettle, a test link, OFF without it): no step down in a hole's first ms (AHEAD_DELAY.at: its swap; at: the last frame on the home screen or the titles); n: steps put off, for ?prof */")
l = sub(l, "> (PR_SOONER || .5) && glPR > PR_FLOOR && ", "> (PR_SOONER || .5) && glPR > PR_FLOOR && !(PR_SETTLE && now - Math.max(AHEAD_DELAY ? AHEAD_DELAY.at : 0, PR_SETTLE.at) < PR_SETTLE.ms && ++PR_SETTLE.n) /* PR_SETTLE */ && ")
l = sub(l, "function scaler(now) {", "function scaler(now) { if (PR_SETTLE && (MENU.on || INTRO.on)) PR_SETTLE.at = now; /* PR_SETTLE: a round's start counts as a hole's first moment too */")
l = sub(l, "function prhLine() { if (!PR_HOLD) return 'render scale holds (PR_HOLD): off (?noprhold): as v2.75'; const P = PRH,", "function prhLine() { const P = PRH,")
wr('js/gm-loop.js', l)
f = rd('js/gm-flags.js')
f = sub(f, "(made && !(window.__hk && window.__hk.at) ? ' (the kept ones not read yet)' : '')", "(made && !(window.__hk && window.__hk.at) ? (HK.fl ? ' (not an opening hole: none kept)' : ' (the kept ones not read yet)') : '')")
f = sub(f, "const go = () => { const e = HK.w.entries().next(); if (e.done) { window.__hk = null;", "const go = () => { const e = HK.w.entries().next(); if (e.done) { window.__hk = null; HK.fl = true; /* (v3.08: the early read let go; for ?prof's wording) */")
wr('js/gm-flags.js', f)
c = rd('js/gm-course.js'); c = sub(c, "|swipe|nine|quickstart|pumpearly|lean|", "|swipe|nine|quickstart|pumpearly|prsettle|lean|"); wr('js/gm-course.js', c)
p = rd('js/gm-prof.js')
a = "L.push(prhLine())"
if "PR_SETTLE" not in p:
    n = p.count(a)
    if n == 1: p = p.replace(a, "L.push(prhLine() + ' · ?prsettle ' + (PR_SETTLE ? 'on: ' + PR_SETTLE.n + ' step-down checks put off in a hole\\'s first 6 s' : 'off'))")
    else:
        m = re.search(r"prhLine\(\)", p); assert m and len(re.findall(r"prhLine\(\)", p)) == 1, len(re.findall(r"prhLine\(\)", p))
        p = p.replace("prhLine()", "(prhLine() + ' · ?prsettle ' + (PR_SETTLE ? 'on: ' + PR_SETTLE.n + ' step-down checks put off in a hole\\'s first 6 s' : 'off'))")
wr('js/gm-prof.js', p)
h = rd('index.html'); m = re.search(r"BUILD = 'v([0-9.]+)'", h)
if float(m.group(1)) < 3.08: wr('index.html', re.sub(r"BUILD = 'v[0-9.]+'", "BUILD = 'v3.08'", h, count=1))
print('ok')
