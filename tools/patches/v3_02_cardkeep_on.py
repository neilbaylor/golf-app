#!/usr/bin/env python3
"""v3.02: CARD_KEEP on for everyone (Neil's slow tablet, v3.00 ?cardkeep second visit, 26 Dec: 11 cards reused in 29 ms
instead of 1325 ms of painting, 0 errors; buildOuterG 1721 -> 264 ms in play, no frame over 50 ms in swing / flight / putt).
?nocardkeep = off (as v3.01 without ?cardkeep). ?cardkeep still means on. Idempotent."""
import re, os
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'src')
def rd(p): return open(os.path.join(R, p), encoding='utf-8').read()
def wr(p, s): open(os.path.join(R, p), 'w', encoding='utf-8').write(s)
def sub(s, a, b):
    if b in s: return s
    assert s.count(a) == 1, (a[:70], s.count(a))
    return s.replace(a, b)
f = rd('js/gm-flags.js')
f = sub(f, "const CARD_KEEP = /[?&]cardkeep\\b/.test(location.search) ? { mb: 80, px: 131072, wait: 400 } : null; /* CARD_KEEP (?cardkeep, v2.73, a test switch, OFF without it;",
           "const CARD_KEEP = !/[?&]nocardkeep\\b/.test(location.search) ? { mb: 80, px: 131072, wait: 400 } : null; /* CARD_KEEP (on for everyone since v3.02, Neil's slow tablet 26 Dec: 11 cards reused in 29 ms for 1325 ms of painting; ?nocardkeep = off; was ?cardkeep, v2.73, a test switch;")
wr('js/gm-flags.js', f)
h = rd('index.html')
h = sub(h, "try { if (!/[?&]cardkeep\\b/.test(location.search) || /[?&]nocardboot\\b/.test(location.search) || !window.indexedDB) return;",
           "try { if (/[?&]nocardkeep\\b/.test(location.search) || /[?&]nocardboot\\b/.test(location.search) || !window.indexedDB) return; /* (v3.02: on for everyone) */")
m = re.search(r"BUILD = 'v([0-9.]+)'", h)
if float(m.group(1)) < 3.02: h = re.sub(r"BUILD = 'v[0-9.]+'", "BUILD = 'v3.02'", h, count=1)
wr('index.html', h)
s = rd('js/gm-scenery.js')
s = sub(s, "backdrop cards kept (CARD_KEEP, ?cardkeep): ", "backdrop cards kept (CARD_KEEP on; ?nocardkeep = off): ")
wr('js/gm-scenery.js', s)
c = rd('js/gm-course.js')
c = sub(c, "!/^(prof|maps|nomaps|busyfloor|cardkeep|swipe|", "!/^(prof|maps|nomaps|busyfloor|cardkeep|nocardkeep|swipe|")
wr('js/gm-course.js', c)
print('ok')
