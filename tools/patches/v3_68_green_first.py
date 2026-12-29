#!/usr/bin/env python3
r"""v3.68: ?greenfirst test link (off by default). The tablet's three v3.62 loads (28 Dec): while the other courses'
opening holes build under the loader, each one's green is painted by a background painter, and its build waits for
it. The pump works the holes in list order: a hole further down the list only reaches the point where it asks for its
green once the holes above it have stopped for theirs or finished. So the last three greens were asked for 1.1-1.3 s
after the first (2858 / 3414 / 3987 / 4046 / 4106 ms), two of the four painters sat free until then, and later every
build was waiting at once: "builds with nothing to do" 600-750 ms a load, most of it on a painter.
GREEN_FIRST: each pump pass steps the holes that have not yet asked for their green before the ones that have, so
all five greens are with the painters within the first few slices and the long work goes on while they paint. Same
steps, same results, another order. ?prof's loading line says which holes asked when (it already does) and whether
the switch is on.
Idempotent."""
import re, os
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'src')
def rd(p): return open(os.path.join(R, p), encoding='utf-8').read()
def wr(p, s): open(os.path.join(R, p), 'w', encoding='utf-8').write(s)
s = rd('js/gm-flags.js')
A = "const SWP_EARLY = "
if 'const GREEN_FIRST' not in s:
    assert s.count(A) == 1; wr('js/gm-flags.js', s.replace(A, "const GREEN_FIRST = /[?&]greenfirst\\b/.test(location.search); const GREEN_ASKED = {}; /* v3.68 test link (tools/patches/v3_68_green_first.py): under the loader, the opening holes that have not yet asked a painter for their green are stepped first (GREEN_ASKED: by build key), so the painters start on all of them at once; the tablet had every build waiting at once for 600-750 ms a load */\n" + A))
s = rd('js/gm-course.js')
A = "  let ph = null; for (let k = 0; ; k++) { ph = yield* (BOOT_WIDE ? mapwLane(true) : MAPW).paint((chunk, wcv, wg) => greenTexG0(chunk, wcv, wg), W, H, true, { direct: true, noMini: true });"
if 'GREEN_ASKED[PJL.k]' not in s:
    assert s.count(A) == 1; wr('js/gm-course.js', s.replace(A, "  if (PJL.k) GREEN_ASKED[PJL.k] = 1; /* GREEN_FIRST (v3.68) */\n" + A))
s = rd('js/gm-loop.js')
A = "for (const J of (BOOT_WIDE ? L : L.slice(0, A.par))) {"
B = "for (const J of (GREEN_FIRST && BOOT_WIDE ? L.filter(J => !GREEN_ASKED[J.key]).concat(L.filter(J => GREEN_ASKED[J.key])) /* GREEN_FIRST (v3.68): the holes still to ask for their green go first */ : BOOT_WIDE ? L : L.slice(0, A.par))) {"
if B not in s:
    assert s.count(A) == 1; wr('js/gm-loop.js', s.replace(A, B))
s = rd('js/gm-prof.js')
A = "loading screen, builds with nothing to do (BOOT_IDLE:"
B = "loading screen, builds with nothing to do (GREEN_FIRST ${GREEN_FIRST ? 'on' : 'off'}; BOOT_IDLE:"
if B not in s:
    assert s.count(A) == 1; i = s.index(A); q = s[i - 1]; assert q == '`', repr(s[i-3:i+5]); wr('js/gm-prof.js', s.replace(A, B))
h = rd('index.html'); m = re.search(r"BUILD = 'v([0-9.]+)'", h)
if float(m.group(1)) < 3.68: wr('index.html', re.sub(r"BUILD = 'v[0-9.]+'", "BUILD = 'v3.68'", h, count=1))
print('ok')
