#!/usr/bin/env python3
r"""v4.15 (Neil's v4.14 reports, 31 Dec: iPhone 15:08, slow tablet 15:40): the memory links on for everyone, the green-first test deleted.
On: ready-made greens (v4.10), spare shape copies out (v4.11), ready-made pictures (v4.12/13), other courses' later text on the device (v4.14). Undo: ?nogreenmaps ?nofreeshapes ?nopicfiles ?noleantext.
Tablet, graphics chip: Coniferous 3 146 -> 76 MB, Coniferous 4 153 -> 80 MB, peak 166 -> 128 MB; every picture and green matched on both devices, course switches as before.
Deleted: ?greenfirst and ?prof&probe=green (v4.09): 0.7 ms saved on the tablet against 0.9 ms of noise, faster at 6 of 9 stands: no proven gain. Idempotent."""
import os, re
H = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..')
def rd(f): return open(os.path.join(H, f), encoding='utf-8').read()
def wr(f, s): open(os.path.join(H, f), 'w', encoding='utf-8').write(s)
def r(s, a, b): assert s.count(a) == 1, (a[:80], s.count(a)); return s.replace(a, b)

f = 'src/js/gm-flags.js'; s = rd(f)
if 'nopicfiles' not in s:
    for k, v in (('SHAPES_OUT', 'freeshapes'), ('PIC_FILES', 'picfiles'), ('GREEN_MAPS', 'greenmaps')):
        s = r(s, "const %s = /[?&]%s\\b/.test(location.search) &&" % (k, v), "const %s = !/[?&]no%s\\b/.test(location.search) &&" % (k, v))
    s, n = re.subn(r"/\* (v4\.1[012]) test link \((tools/patches/v4_1[012]_[a-z_]+\.py)\) \*/", r"/* \1, on for everyone since v4.15 (\2) */", s); assert n == 3, n
    wr(f, s)
f = 'src/js/gm-holes.js'; s = rd(f)
if 'noleantext' not in s:
    s = r(s, "const LTR_LEAN = /[?&]leantext\\b/.test(location.search) && !!window.caches; /* (a test link: ?leantext) */", "const LTR_LEAN = !/[?&]noleantext\\b/.test(location.search) && !!window.caches; /* (on for everyone since v4.15) */"); wr(f, s)
f = 'src/js/gm-course.js'; s = rd(f)
if 'GREEN_FIRST' in s:
    s, n = re.subn(r"const GREEN_FIRST = [^\n]*\n", "", s); assert n == 1, n
    s = r(s, "m.renderOrder = GREEN_FIRST ? -4 : -1;", "m.renderOrder = -1;"); wr(f, s)
f = 'src/js/gm-prof.js'; s = rd(f)
if 'PRB_GREEN' in s:
    s, n = re.subn(r"const PRB_GREEN = [^\n]*\n", "", s); assert n == 1, n
    s = r(s, "PRB_GREEN ? ['all', 'empty', 'gf', 'all'] : ", ""); s = r(s, "  let gfm = null, gfo = 0;\n", "")
    s, n = re.subn(r"    else if \(k === 'gf'\)[^\n]*\n", "", s); assert n == 1, n
    s = r(s, "if (gfm) gfm.renderOrder = gfo; ", ""); s = r(s, "'flat', 'gf'].concat", "'flat'].concat")
    i = s.index("  if (PRB_GREEN) { /* v4.09 */"); j = s.index("  if (PRB_GROUND && TINT_FAST) {", i); s = s[:i] + s[j:]
    s, n = re.subn(r"    try \{ if \(GREEN_FIRST\)[^\n]*\n", "", s); assert n == 1, n
    for v in ('picfiles', 'freeshapes', 'greenmaps'): s = r(s, "(?%s): $" % v, "(?no%s = off): $" % v)
    assert 'gfm' not in s and 'GREEN_FIRST' not in s; wr(f, s)
f = 'src/index.html'; s = rd(f); m = re.search(r"BUILD = 'v([0-9.]+)'", s)
if float(m.group(1)) < 4.15: wr(f, s.replace(m.group(0), "BUILD = 'v4.15'"))
