#!/usr/bin/env python3
r"""v4.06 (Neil 30 Dec 22:25, his slow-tablet v4.05 ?prof report): the report only, nothing in the game.
"the frame started late" was the reason given for 60% of the late frames, and says nothing. A frame starts late because something ran between its refresh and its start:
the frame before it, the browser's work after that one, or a task. That time now goes to whichever it was; only the rest is "nothing of the page's: the browser itself started the frame late".
Found and checked with planted stalls while porting the report to Dangle. Idempotent."""
import os, re
H = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..')
def rd(f): return open(os.path.join(H, f), encoding='utf-8').read()
def wr(f, s): open(os.path.join(H, f), 'w', encoding='utf-8').write(s)
def r(s, a, b): assert s.count(a) == 1, (a[:60], s.count(a)); return s.replace(a, b)
f = 'src/js/gm-prof.js'; s = rd(f)
if 'p.pre[' not in s:
    s = r(s, 'function lateTick(now, wait, js, pm) {', 'function lateTick(now, wait, js, pm, e0) {')
    s = r(s, "parts = [['our script', scr], ['three.js drawing calls (script)', p.rd], ['hole and caddie builds', p.bw], ['culling', p.cu], ['the browser after the frame (style, layout, paint, handing over)', pm || 0], ['tasks between frames', p.ts], ['the frame started late', p.wait]], sum = p.js + (pm || 0) + p.ts + p.wait;",
        "parts = [['our script', scr + p.pre[0]], ['three.js drawing calls (script)', p.rd + p.pre[1]], ['hole and caddie builds', p.bw + p.pre[2]], ['culling', p.cu + p.pre[3]], ['the browser after the frame (style, layout, paint, handing over)', (pm || 0) + p.pre[4]], ['tasks between frames', p.ts + p.pre[5]], ['nothing of the page: the browser itself started the frame late', p.wait]], sum = parts.reduce((a, b) => a + b[1], 0);")
    s = r(s, "    LATE.p = { now, play, pr: glPR, wait: Math.max(0, wait), js,",
        "    /* v4.06: what ran between this frame's refresh and its start: the frame before (split as its script was), the browser's work after it, a task; the rest is the browser's own */\n"
        "    const pre = [0, 0, 0, 0, 0, 0]; let w = Math.max(0, wait); if (w && p && e0) { const a = now + wait, over = (x, y) => Math.max(0, Math.min(a, y) - Math.max(now, x)), j = over(p.a, e0), h = p.js > 0 ? j / p.js : 0; pre[1] = p.rd * h; pre[2] = p.bw * h; pre[3] = p.cu * h; pre[0] = Math.max(0, j - pre[1] - pre[2] - pre[3]); pre[4] = over(e0, e0 + (pm || 0)); w = Math.max(0, w - j - pre[4]); pre[5] = Math.min(w, P.ts0 || 0); w -= pre[5]; }\n"
        "    LATE.p = { now, a: now + wait, pre, play, pr: glPR, wait: w, js,")
    s = r(s, 'lateTick(now, t - now, js, pm);', 'lateTick(now, t - now, js, pm, endT);')
    wr(f, s)
f = 'src/index.html'; s = rd(f); m = re.search(r"BUILD = 'v([0-9.]+)'", s)
if float(m.group(1)) < 4.06: wr(f, s.replace(m.group(0), "BUILD = 'v4.06'"))
