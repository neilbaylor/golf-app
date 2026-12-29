#!/usr/bin/env python3
r"""v3.70: ?greenfirst deleted (25 Dec 20:41: every test switch is turned on or deleted).
Neil's tablet, two fresh loads of v3.68 (28 Dec 23:39):
                         greens asked for, ms after the builds began   builds took   nothing to do
  plain                  260  1048  1096  1707  1790                    3931 ms       697 ms
  ?greenfirst            172   772   853   965  1013                    3912 ms       624 ms
It did what it was written to do (the last greens went out about 0.75 s sooner) and the loading time did not move:
the answers then sat until their builds' turn came (Turtle Bay's: back at 4280, taken in at 6178). The idle time is
not the late asking; it is that every build stops at its green until the painter answers, and the first answer takes
0.7-0.85 s. This patch runs v3.68's edits backwards.
Idempotent."""
import re, os
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'src')
def rd(p): return open(os.path.join(R, p), encoding='utf-8').read()
def wr(p, s): open(os.path.join(R, p), 'w', encoding='utf-8').write(s)
s = rd('js/gm-flags.js'); i = s.find("const GREEN_FIRST = ")
if i >= 0: j = s.index("\n", i) + 1; wr('js/gm-flags.js', s[:i] + s[j:])
s = rd('js/gm-course.js'); a = "  if (PJL.k) GREEN_ASKED[PJL.k] = 1; /* GREEN_FIRST (v3.68) */\n"
if a in s: wr('js/gm-course.js', s.replace(a, ""))
s = rd('js/gm-loop.js')
b = "for (const J of (GREEN_FIRST && BOOT_WIDE ? L.filter(J => !GREEN_ASKED[J.key]).concat(L.filter(J => GREEN_ASKED[J.key])) /* GREEN_FIRST (v3.68): the holes still to ask for their green go first */ : BOOT_WIDE ? L : L.slice(0, A.par))) {"
if b in s: wr('js/gm-loop.js', s.replace(b, "for (const J of (BOOT_WIDE ? L : L.slice(0, A.par))) {"))
s = rd('js/gm-prof.js'); b = "loading screen, builds with nothing to do (GREEN_FIRST ${GREEN_FIRST ? 'on' : 'off'}; BOOT_IDLE:"
if b in s: wr('js/gm-prof.js', s.replace(b, "loading screen, builds with nothing to do (BOOT_IDLE:"))
for f in ('js/gm-flags.js', 'js/gm-course.js', 'js/gm-loop.js', 'js/gm-prof.js'):
    assert 'GREEN_FIRST' not in rd(f) and 'GREEN_ASKED' not in rd(f), f
h = rd('index.html'); m = re.search(r"BUILD = 'v([0-9.]+)'", h)
if float(m.group(1)) < 3.70: wr('index.html', re.sub(r"BUILD = 'v[0-9.]+'", "BUILD = 'v3.70'", h, count=1))
print('ok')
