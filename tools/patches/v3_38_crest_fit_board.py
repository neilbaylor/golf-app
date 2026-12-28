#!/usr/bin/env python3
"""v3.38 (Neil 27 Dec: 'Coniferous is 0.5px too high. Make sure those same circle ratios are shown in the leaderboard
modal that appears when you click on a row'): the tour hub's per-course crest fit (88% of the circle; Palisade 102%, the
turtle 84%, Peach 80%, Coniferous 76%, each centred on its drawing) is one set of rules for the hub's cards AND the
event board that opens from a card (.sea-lbm); and Coniferous sits 0.5 px lower in both. Idempotent."""
import re, os
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'src')
p = os.path.join(R, 'js', 'season.js'); s = open(p, encoding='utf-8').read(); o = s
i = s.find("#season .sea-hub .sea-ev .sea-crest img{width:88%;height:88%}"); j = s.find("/* v3.37: smaller, each centred on its own drawing */")
NEW = ('#season :is(.sea-hub .sea-ev,.sea-lbm) .sea-crest img{width:88%;height:88%}'
       '#season :is(.sea-hub .sea-ev,.sea-lbm) .sea-crest[data-c="riviera"] img{width:102%;height:102%;max-width:none}'
       '#season :is(.sea-hub .sea-ev,.sea-lbm) .sea-crest[data-c="osler"] img{width:84%;height:84%;translate:0 2.93%}'
       '#season :is(.sea-hub .sea-ev,.sea-lbm) .sea-crest[data-c="augusta"] img{width:80%;height:80%;translate:-.31% -.34%}'
       '#season :is(.sea-hub .sea-ev,.sea-lbm) .sea-crest[data-c="pinevalley"] img{width:76%;height:76%;translate:0 .5px} /* v3.38: the crests\' fit, the same on the hub\'s cards and on the board a card opens (v3.35-v3.37); Coniferous half a pixel lower */')
if NEW not in s:
    assert i > 0 and j > i, (i, j); s = s[:i] + NEW + s[j + len("/* v3.37: smaller, each centred on its own drawing */"):]
if s != o: open(p, 'w', encoding='utf-8').write(s)
p = os.path.join(R, 'index.html'); h = open(p, encoding='utf-8').read(); m = re.search(r"BUILD = 'v([0-9.]+)'", h)
if float(m.group(1)) < 3.38: open(p, 'w', encoding='utf-8').write(re.sub(r"BUILD = 'v[0-9.]+'", "BUILD = 'v3.38'", h, count=1))
print('ok')
