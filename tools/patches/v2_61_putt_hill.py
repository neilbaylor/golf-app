#!/usr/bin/env python3
"""PUTT_HILL (Neil 24 Dec: 'Golfer hud should mention uphill downhill in addition to break (they don't seem to much now)'; earlier: 'my player said a putt broke right, which was true but more so it was way up hill'):
the putt read names the hill far more often. Two tiers: a gentle hill (0.8% and 3 in over 8 ft or more) is added after the break in milder words; a steep one (2.5% and 4 in, as before) is said FIRST, then the break."""
import os, re
R = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
p = os.path.join(R, 'src/js/gm-caddie.js'); s = open(p, encoding='utf-8').read()
def edit(a, b):
    global s
    if b in s: return
    assert s.count(a) == 1, a[:60]; s = s.replace(a, b)
edit("""down: [['Quick downhill.', 'Downhill, nice and soft.'], ['Downhill! Soft hands!']],
""", """down: [['Quick downhill.', 'Downhill, nice and soft.'], ['Downhill! Soft hands!']],
  up1: [['A touch uphill.', 'Slightly uphill.', 'Uphill a little.'], ['A little bit uphill!']], down1: [['A touch downhill.', 'Slightly downhill.', 'Downhill a little.'], ['A little bit downhill!']], /* PUTT_HILL (v2.61): a gentle hill */
""")
edit("""dh = Math.abs(r.up) * r.d * 12, steep = Math.abs(r.up) >= .025 && dh >= 4 && r.d >= 8; let t = ''; /* o: inches */""",
     """dh = Math.abs(r.up) * r.d * 12, steep = Math.abs(r.up) >= .025 && dh >= 4 && r.d >= 8, mild = !steep && Math.abs(r.up) >= .008 && dh >= 3 && r.d >= 8; let t = ''; /* o: inches; PUTT_HILL (v2.61, Neil: 'should mention uphill downhill in addition to break'): mild = a gentle hill, said after the break; a steep one is said first */""")
edit("""else if (r.d >= 12 && !steep) return say2('flat');
  if (!steep) return t; return (t ? t + ' ' : '') + say2(r.up > 0 ? 'up' : 'down'); }""",
     """else if (r.d >= 12 && !steep && !mild) return say2('flat');
  if (mild) return (t ? t + ' ' : '') + say2(r.up > 0 ? 'up1' : 'down1'); if (!steep) return t; return say2(r.up > 0 ? 'up' : 'down') + (t ? ' ' + t : ''); }""")
open(p, 'w', encoding='utf-8').write(s)
p = os.path.join(R, 'src/index.html'); s = open(p, encoding='utf-8').read()
m = re.search(r"BUILD = 'v([0-9.]+)'", s)
if float(m[1]) < 2.61: s = s.replace(m[0], "BUILD = 'v2.61'")
open(p, 'w', encoding='utf-8').write(s); print('PUTT_HILL applied')
