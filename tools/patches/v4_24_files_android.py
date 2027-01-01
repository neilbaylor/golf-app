"""v4.22: FILES_EARLY + GREENS_EARLY (v4.20's ?filesearly) on for Android (?nofilesearly = off). The slow tablet, 1 Jan: the loading screen lifted
at 5.5 s, its fastest yet (6.2-11.1 s before; v4.19's compile hint is in that too); files in at 0.47-0.49 s (3.5-5.0 s before), the builds' idle
419 ms (600-970 in the last runs), 4 of 6 greens used at once. iPhone, 31 Dec: files in at 0.83 s, no green in time, the kept numbers later:
off there, and off on desktop (not measured). The test link is gone. Run again: no change."""
import os, re
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..')
def rd(f): return open(os.path.join(R, f), encoding='utf-8').read()
def wr(f, s): open(os.path.join(R, f), 'w', encoding='utf-8').write(s)
def sub(s, a, b): assert s.count(a) == 1, (a[:70], s.count(a)); return s.replace(a, b)
s = rd('src/index.html')
if '__filesE' not in s:
    s = sub(s, "if (!/[?&]filesearly\\b/.test(location.search)) return; /* (a test link: off without it) */", "window.__filesE = /Android/.test(navigator.userAgent) && !/[?&]nofilesearly\\b/.test(location.search); if (!window.__filesE) return; /* (Android only: no gain on an iPhone, v4.22; ?nofilesearly = off) */")
    s = sub(s, "which stays without ?filesearly)", "which stays off Android and for ?nofilesearly)")
    m = re.search(r"BUILD = 'v([0-9.]+)'", s)
    if float(m.group(1)) < 4.22: s = s.replace(m.group(0), "BUILD = 'v4.22'")
    wr('src/index.html', s)
s = rd('src/js/gm-scenery.js')
if '__filesE' not in s:
    s = sub(s, "const GREENS_EARLY = GREEN_MAPS && /[?&]filesearly\\b/.test(location.search); /* GREENS_EARLY (v4.20, the test link ?filesearly):", "const GREENS_EARLY = GREEN_MAPS && !!window.__filesE; /* GREENS_EARLY (v4.20; on for Android since v4.22, ?nofilesearly = off):"); wr('src/js/gm-scenery.js', s)
s = rd('src/js/gm-prof.js')
if '?filesearly' in s: wr('src/js/gm-prof.js', sub(s, "(?filesearly: files asked for", "(?nofilesearly = off: files asked for"))
