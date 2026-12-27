#!/usr/bin/env python3
"""v3.29 (Neil 27 Dec: 'The fox 9 flag shouldn't have a white circle around the logo' ... 'Clover links too'): the Fox
Nine's and Clover Links' flags carry their crest straight on the cloth, no white / cream oval behind it (the new crests
have their own rim). gm-holes: oval false for hunt and countydown; season.js flagArt's drawn fallback the same.
And ('the osler turtle could shift 0.5px right in its course selector circle') the turtle half a pixel right. Idempotent."""
import re, os
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'src')
def sub(path, pairs):
    p = os.path.join(R, path); s = open(p, encoding='utf-8').read(); o = s
    for a, b in pairs:
        if b in s: continue
        assert s.count(a) == 1, (a, s.count(a)); s = s.replace(a, b)
    if s != o: open(p, 'w', encoding='utf-8').write(s)
sub('js/gm-holes.js', [("flag: () => ({ img: HUNT_IMG, w: 214, oval: true })", "flag: () => ({ img: HUNT_IMG, w: 214, oval: false /* v3.29 (Neil 27 Dec): no white oval behind the Fox Nine crest */ })"),
                       ("return CD_FLAG_CREST ? { img: im, w: 200, oval: true, white: false,", "return CD_FLAG_CREST ? { img: im, w: 200, oval: false /* v3.29 (Neil 27 Dec): no oval behind the crest */, white: false,")])
sub('js/gm-holes.js', [("c.id === 'augusta' ? ';background-position:calc(50% - 1px) 50%' /* v3.27 (Neil 27 Dec): a pixel left */ : '');", "c.id === 'augusta' ? ';background-position:calc(50% - 1px) 50%' /* v3.27 (Neil 27 Dec): a pixel left */ : c.id === 'osler' ? ';background-position:calc(50% + .5px) 50%' /* v3.29 (Neil 27 Dec): the turtle half a pixel right */ : '');")])
sub('js/season.js', [("cr = crest(id), oval = id === 'hunt' || id === 'countydown';", "cr = crest(id), oval = false; /* v3.29 (Neil 27 Dec): no oval behind the Fox Nine's or Clover's crest */")])
p = os.path.join(R, 'index.html'); h = open(p, encoding='utf-8').read(); m = re.search(r"BUILD = 'v([0-9.]+)'", h)
if float(m.group(1)) < 3.29: open(p, 'w', encoding='utf-8').write(re.sub(r"BUILD = 'v[0-9.]+'", "BUILD = 'v3.29'", h, count=1))
print('ok')
