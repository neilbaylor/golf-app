#!/usr/bin/env python3
"""v3.37 (Neil 27 Dec: 'Coniferous peach and turtle still too big And make sure they're perfectly centered'): on the tour
hub's cards the Coniferous shield is 76% of its circle (was 88), the Peach crest 80% (was 96) and the turtle 84% (was
96); and each is centred on its own drawing, measured from the crest pictures: the turtle's drawing sits 2.93% above its
picture's middle and Peach's 0.31% right / 0.34% low, so they are shifted back by that (the others are already centred).
Idempotent."""
import re, os
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'src')
p = os.path.join(R, 'js', 'season.js'); s = open(p, encoding='utf-8').read(); o = s
a = "#season .sea-hub .sea-ev .sea-crest[data-c=\"osler\"] img,#season .sea-hub .sea-ev .sea-crest[data-c=\"augusta\"] img{width:96%;height:96%}#season .sea-hub .sea-ev .sea-crest[data-c=\"osler\"] img{position:relative;top:.5px}"
b = "#season .sea-hub .sea-ev .sea-crest[data-c=\"osler\"] img{width:84%;height:84%;translate:0 2.93%}#season .sea-hub .sea-ev .sea-crest[data-c=\"augusta\"] img{width:80%;height:80%;translate:-.31% -.34%}#season .sea-hub .sea-ev .sea-crest[data-c=\"pinevalley\"] img{width:76%;height:76%} /* v3.37: smaller, each centred on its own drawing */"
if b not in s:
    assert s.count(a) == 1; s = s.replace(a, b)
if s != o: open(p, 'w', encoding='utf-8').write(s)
p = os.path.join(R, 'index.html'); h = open(p, encoding='utf-8').read(); m = re.search(r"BUILD = 'v([0-9.]+)'", h)
if float(m.group(1)) < 3.37: open(p, 'w', encoding='utf-8').write(re.sub(r"BUILD = 'v[0-9.]+'", "BUILD = 'v3.37'", h, count=1))
print('ok')
