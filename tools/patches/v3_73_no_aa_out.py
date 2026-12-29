#!/usr/bin/env python3
r"""v3.73: the ?noaa test link (v3.71) is taken out. Neil's Adreno 619 runs of 29 Dec (v3.72, both at full sharpness):
without edge smoothing fly-over 76 / swing 72 / aim 75 / flight 82 / putt 78 fps, with it 75 / 78 / 72 / 86 / 81: no gain,
so smoothing stays on for everyone. The code is as it was before v3.71. Idempotent."""
import re, os
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'src')
def rd(p): return open(os.path.join(R, p), encoding='utf-8').read()
def wr(p, s): open(os.path.join(R, p), 'w', encoding='utf-8').write(s)
s = rd('js/gm-flags.js'); n = re.sub(r"const NO_AA = [^\n]*\n", "", s)
if n != s: wr('js/gm-flags.js', n)
s = rd('js/gm-course.js'); n = s.replace("antialias: !NO_AA /* v3.71 */", "antialias: true")
if n != s: wr('js/gm-course.js', n)
s = rd('js/gm-prof.js'); n = s.replace("${NO_AA ? ' · edge smoothing off (?noaa)' : ''}", "")
if n != s: wr('js/gm-prof.js', n)
h = rd('index.html'); m = re.search(r"BUILD = 'v([0-9.]+)'", h)
if float(m.group(1)) < 3.73: wr('index.html', re.sub(r"BUILD = 'v[0-9.]+'", "BUILD = 'v3.73'", h, count=1))
