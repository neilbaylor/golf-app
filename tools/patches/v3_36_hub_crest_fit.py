#!/usr/bin/env python3
"""v3.36 (Neil 27 Dec, the tour hub's cards: 'Fox and clover look good have palisade fill the circle and turtle and peach
are a touch bi[gger] also turtle needs to come down by 0.5px'): on the hub's event cards Palisade's round crest fills its
circle (102%), the turtle and the Peach crest are a touch bigger (96%, the others 88%), and the turtle sits 0.5 px lower.
crestEl marks each crest's course (data-c) for it. Idempotent."""
import re, os
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'src')
p = os.path.join(R, 'js', 'season.js'); s = open(p, encoding='utf-8').read(); o = s
for a, b in [('const crestEl = (cid, sz) => `<span class="sea-crest" style=', 'const crestEl = (cid, sz) => `<span class="sea-crest" data-c="${cid}" style='),
             ("#season .sea-hub .sea-ev .sea-crest img{width:88%;height:88%}", "#season .sea-hub .sea-ev .sea-crest img{width:88%;height:88%}#season .sea-hub .sea-ev .sea-crest[data-c=\"riviera\"] img{width:102%;height:102%;max-width:none}#season .sea-hub .sea-ev .sea-crest[data-c=\"osler\"] img,#season .sea-hub .sea-ev .sea-crest[data-c=\"augusta\"] img{width:96%;height:96%}#season .sea-hub .sea-ev .sea-crest[data-c=\"osler\"] img{position:relative;top:.5px} /* v3.36 (Neil 27 Dec): Palisade fills its circle, the turtle and Peach a touch bigger, the turtle half a pixel lower */")]:
    if b in s: continue
    assert s.count(a) == 1, a[:50]; s = s.replace(a, b)
if s != o: open(p, 'w', encoding='utf-8').write(s)
p = os.path.join(R, 'index.html'); h = open(p, encoding='utf-8').read(); m = re.search(r"BUILD = 'v([0-9.]+)'", h)
if float(m.group(1)) < 3.36: open(p, 'w', encoding='utf-8').write(re.sub(r"BUILD = 'v[0-9.]+'", "BUILD = 'v3.36'", h, count=1))
print('ok')
