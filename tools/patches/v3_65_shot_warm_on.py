#!/usr/bin/env python3
r"""v3.65: SHOT_WARM on for everyone (?noshotwarm = off); the ?shotwarm test link is gone.
Neil's Adreno tablet, two fresh loads of v3.62 on 28 Dec, Play then a full tee shot:
  plain      first strike 64-67 ms (34 ms in the strike's own handler, 28 ms the frame after), 1 flight frame over 50 ms
  ?shotwarm  flight's worst frame 45 ms, none over 50, no long frame at the strike; the rehearsal: 8 frames, 219 ms
             behind the loader. Neil 21:23: "shotwarm seemed to work".
Three earlier plain runs (v3.54, v3.59, v3.62) all had the first-strike frame.
Idempotent."""
import re, os
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'src')
def rd(p): return open(os.path.join(R, p), encoding='utf-8').read()
def wr(p, s): open(os.path.join(R, p), 'w', encoding='utf-8').write(s)
s = rd('js/gm-flags.js')
a = "const SHOT_WARM = /[?&]shotwarm\\b/.test(location.search) ? { n: 8 } : null; /* v3.60 test link (tools/patches/v3_60_shot_warm.py):"
b = "const SHOT_WARM = /[?&]noshotwarm\\b/.test(location.search) ? null : { n: 8 }; /* on since v3.65 (the tablet: first strike 64-67 ms -> no frame over 45 ms, for 219 ms of loading; ?noshotwarm = off; tools/patches/v3_60_shot_warm.py, v3_65_shot_warm_on.py):"
if b not in s:
    assert s.count(a) == 1; wr('js/gm-flags.js', s.replace(a, b))
s = rd('js/gm-prof.js')
a = "'hidden rehearsal shot (SHOT_WARM, ?shotwarm): '"; b = "'hidden rehearsal shot (SHOT_WARM; ?noshotwarm = off): '"
if b not in s:
    assert s.count(a) == 1; s = s.replace(a, b)
a = "    if (SHOT_WARM) L.push('', 'hidden rehearsal shot"; b = "    L.push('', SHOT_WARM ? 'hidden rehearsal shot"
if b not in s:
    assert s.count(a) == 1; s = s.replace(a, b)
    a2 = ": 'did not run')); /* v3.60 */"; assert s.count(a2) == 1; s = s.replace(a2, ": 'did not run (a room, an auto round, reduced motion or a putt)') : 'hidden rehearsal shot: off (?noshotwarm)'); /* v3.60, v3.65 */")
wr('js/gm-prof.js', s)
h = rd('index.html'); m = re.search(r"BUILD = 'v([0-9.]+)'", h)
if float(m.group(1)) < 3.65: wr('index.html', re.sub(r"BUILD = 'v[0-9.]+'", "BUILD = 'v3.65'", h, count=1))
print('ok')
