#!/usr/bin/env python3
"""NINE_EARLY off by default (v2.87): it runs build slices, the trip to the graphics chip included, during the home fly-over's visible frames after a nine is picked, and holds one more hole until Play.
The test machine has no graphics chip, so by Neil's 24 Dec rule it waits for a tablet ?prof run. ?nine = on for this tab."""
import os
R = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
p = os.path.join(R, 'src/js/gm-holes.js'); s = open(p, encoding='utf-8').read()
a = "const NINE_EARLY = /[?&]nonine\\b/.test(location.search) ? null : { ltr: true };"; b = "const NINE_EARLY = /[?&]nine\\b/.test(location.search) && !/[?&]nonine\\b/.test(location.search) ? { ltr: true } : null; /* (v2.87: OFF without ?nine until a tablet run) */"
if b not in s: assert s.count(a) == 1; open(p, 'w', encoding='utf-8').write(s.replace(a, b))
print('NINE_EARLY off')
