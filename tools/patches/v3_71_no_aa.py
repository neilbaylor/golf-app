#!/usr/bin/env python3
r"""v3.71: ?noaa test link (off by default). Neil's Adreno 619 tablet runs at 0.75 sharpness (a step down it took by
itself: a quarter of the frames were late at full sharpness with none of our own work in them: the chip). The canvas
is made with 4x edge smoothing (antialias: true), which that chip pays for on every pixel. ?noaa makes the drawing
surface without it, so that ?pr=1&noaa (full sharpness, no smoothing) can be set beside ?pr=1 (full sharpness,
smoothing) and ?pr=0.75 (today): which looks better, and how fast each runs. A look-and-speed trade for Neil to judge
on the tablet; nothing changes without the link. Without smoothing the grass's soft edges fall back to their plain
cut-out (GRASS_SOFT needs the samples; it checks for itself). ?prof's first lines say "edge smoothing off".
Idempotent."""
import re, os
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'src')
def rd(p): return open(os.path.join(R, p), encoding='utf-8').read()
def wr(p, s): open(os.path.join(R, p), 'w', encoding='utf-8').write(s)
s = rd('js/gm-flags.js'); A = "const SWP_EARLY = "
if 'const NO_AA' not in s:
    assert s.count(A) == 1; wr('js/gm-flags.js', s.replace(A, "const NO_AA = /[?&]noaa\\b/.test(location.search); /* v3.71 test link (tools/patches/v3_71_no_aa.py): the drawing surface without 4x edge smoothing, to try full sharpness without it on the slow tablet (?pr=1&noaa beside ?pr=1 and ?pr=0.75) */\n" + A))
s = rd('js/gm-course.js'); o = s
a = "__SP.renderer = () => (new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' }));"
b = "__SP.renderer = () => (new THREE.WebGLRenderer({ canvas, antialias: !NO_AA /* v3.71 */, powerPreference: 'high-performance' }));"
if b not in s: assert s.count(a) == 1; s = s.replace(a, b)
a = "nr = new THREE.WebGLRenderer({ canvas: c2, antialias: true, powerPreference: 'high-performance' });"
b = "nr = new THREE.WebGLRenderer({ canvas: c2, antialias: !NO_AA /* v3.71 */, powerPreference: 'high-performance' });"
if b not in s: assert s.count(a) == 1; s = s.replace(a, b)
if s != o: wr('js/gm-course.js', s)
s = rd('js/gm-prof.js')
a = "${typeof GROUND_BATCH !== 'undefined' ? ' · ground batch ' + (GROUND_BA"
b = "${NO_AA ? ' · edge smoothing off (?noaa)' : ''}" + a
if b not in s: assert s.count(a) == 1, s.count(a); wr('js/gm-prof.js', s.replace(a, b))
h = rd('index.html'); m = re.search(r"BUILD = 'v([0-9.]+)'", h)
if float(m.group(1)) < 3.71: wr('index.html', re.sub(r"BUILD = 'v[0-9.]+'", "BUILD = 'v3.71'", h, count=1))
print('ok')
