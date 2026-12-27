#!/usr/bin/env python3
"""v3.35 (Neil 27 Dec: 'In the tour hub cards could the logos be a bit bigger'): the tour hub's event cards draw their
crest circle 6-8 px bigger (42 -> 48 px; short screens 40 -> 46; six events on a short screen 36 -> 44), let into the
card's own top and bottom padding (margin -5px), so the cards keep their height and all six still fit; and the crest fills 88% of its circle there (was 78%). Idempotent."""
import os
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'src')
p = os.path.join(R, 'js', 'season.js'); s = open(p, encoding='utf-8').read(); o = s
for a, b in [("#season .sea-hub{--crest:42px}", "#season .sea-hub{--crest:48px}#season .sea-hub .sea-ev .sea-crest{margin:-5px 0}#season .sea-hub .sea-ev .sea-crest img{width:88%;height:88%} /* v3.35 (Neil 27 Dec): the hub cards' crests bigger (was 42 / 40 / 36), let into the card's padding */"),
             ("@media (max-height:720px){#season .sea-hub{--crest:40px}", "@media (max-height:720px){#season .sea-hub{--crest:46px}"),
             ("@media (max-height:720px){#season .sea-hub.six{--crest:36px}", "@media (max-height:720px){#season .sea-hub.six{--crest:44px}")]:
    if b in s: continue
    assert s.count(a) == 1, a; s = s.replace(a, b)
if s != o: open(p, 'w', encoding='utf-8').write(s)
print('ok')
